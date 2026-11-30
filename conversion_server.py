import os,tempfile,subprocess,shutil,threading,time,zipfile,json,math
from pathlib import Path
from flask import Flask,request,send_file,jsonify
app=Flask(__name__)
app.config['MAX_CONTENT_LENGTH']=1024*1024*1024
lock=threading.Lock()
last_requests={}
@app.before_request
def protect():
    if request.path.startswith('/admin'): return None
    if request.method=='POST':
        if request.headers.get('Origin') not in {'https://beginningconcepts.org','https://www.beginningconcepts.org','https://beginning-concepts-tools-preview.onrender.com'}: return {'error':'Origin not permitted'},403
        now=time.monotonic()
        for k,v in list(last_requests.items()):
            if now-v>60: last_requests.pop(k,None)
        key=request.headers.get('X-Forwarded-For',request.remote_addr).split(',')[0].strip()
        if key in last_requests or len(last_requests)>=20: return {'error':'Please wait before another conversion'},429
        last_requests[key]=now
@app.get('/')
def health(): return {'status':'ok','engines':['ffmpeg','libreoffice']}
@app.after_request
def cors(r):
    if request.headers.get('Origin') in {'https://beginningconcepts.org','https://www.beginningconcepts.org','https://beginning-concepts-tools-preview.onrender.com'}:
        r.headers['Access-Control-Allow-Origin']=request.headers['Origin']
    r.headers['Cache-Control']='no-store'
    r.headers['Vary']='Origin'
    return r
@app.post('/convert')
def convert():
    if not lock.acquire(False): return {'error':'Busy; retry later'},429
    folder=tempfile.mkdtemp()
    try:
        f=request.files.get('file')
        target=request.form.get('target','').lower()
        if not f: raise ValueError('Missing file')
        ext=Path(f.filename).suffix.lower()
        if not ext or not ext[1:].isalnum(): raise ValueError('Unsupported extension')
        src=Path(folder)/('input'+ext)
        f.save(src)
        out=Path(folder)/('output.'+target)
        if target=='meetingzip':
            probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(src)],timeout=30))
            if any(x.get('codec_type')=='video' and not x.get('disposition',{}).get('attached_pic') for x in probe['streams']): raise ValueError('Audio recordings only')
            duration=float(probe['format']['duration'])
            if not math.isfinite(duration) or not 0<duration<=21600: raise ValueError('Recording must be at most six hours')
            count=math.ceil(duration/1799)
            out=Path(folder)/'meeting.zip'
            with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_STORED) as z:
                for i in range(count):
                    part=Path(folder)/f'Meeting_Part_{i+1:02d}.mp3'
                    subprocess.run(['ffmpeg','-nostdin','-v','error','-ss',str(i*1799),'-i',str(src),'-t',str(min(1799,duration-i*1799)),'-map','0:a:0','-vn','-ac','1','-ar','16000','-c:a','libmp3lame','-b:a','64k',str(part)],check=True,timeout=120,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
                    z.write(part,part.name)
                    part.unlink()
                z.writestr('manifest.json',json.dumps({'parts':count,'duration_seconds':duration,'segment_seconds':1799}))
            cmd=None
        elif target in {'wav','mp3','flac','ogg','m4a','opus','aac','wma','aiff','ac3','mp4','mov','avi','mkv','webm','wmv','flv','mpeg','mpg','m4v','3gp','ts','gif'}:
            if src.stat().st_size > 100*1024*1024: raise ValueError('Media limit is 100 MB')
            if ext not in {'.wav','.mp3','.flac','.ogg','.m4a','.opus','.aac','.wma','.aiff','.ac3','.amr','.mp4','.mov','.avi','.mkv','.webm','.wmv','.flv','.mpeg','.mpg','.m4v','.3gp','.ts','.gif'}: raise ValueError('Unsupported media input')
            base=['ffmpeg','-nostdin','-v','error','-protocol_whitelist','file,pipe','-threads','1']
            probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-protocol_whitelist','file,pipe','-show_streams','-show_format','-of','json',str(src)],timeout=20))
            duration=float(probe['format'].get('duration',0))
            if not math.isfinite(duration) or not 0<duration<=1800: raise ValueError('Media must be at most 30 minutes')
            video=any(s.get('codec_type')=='video' and not s.get('disposition',{}).get('attached_pic') for s in probe['streams'])
            audio=any(s.get('codec_type')=='audio' for s in probe['streams'])
            start=float(request.form.get('start') or 0)
            end=float(request.form.get('end') or duration)
            if not all(math.isfinite(x) for x in (start,end)) or not 0<=start<end<=duration+0.1: raise ValueError('Invalid trim range')
            quality=request.form.get('quality','standard')
            if quality not in {'standard','compact'}: raise ValueError('Invalid quality')
            if target in {'wav','mp3','flac','ogg','m4a','opus','aac','wma','aiff','ac3'}:
                if not audio: raise ValueError('No audio stream')
                cmd=base+['-i',str(src),'-map','0:a:0','-vn',str(out)]
            else:
                if not video:
                    if not audio or target=='gif': raise ValueError('No video stream')
                    cmd=base+['-f','lavfi','-i','color=c=0x102d43:s=640x360:r=24','-i',str(src),'-map','0:v:0','-map','1:a:0','-shortest']
                else:
                    cmd=base+['-i',str(src),'-map','0:v:0','-map','0:a:0?']
                cmd+=['-filter_threads','1','-vf','scale=1280:720:force_original_aspect_ratio=decrease:force_divisible_by=2','-threads','1']
                if target=='gif': cmd+=['-an','-t','30','-r','10']
                if target in {'mp4','mov','m4v'}: cmd+=['-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart']
                if target=='webm': cmd+=['-c:v','libvpx-vp9','-deadline','realtime','-cpu-used','6','-c:a','libopus']
                cmd+=['-fs','150M',str(out)]
        elif target in {'pdf','docx','xlsx','pptx','odt','ods','odp'} and ext in {'.doc','.docx','.odt','.rtf','.txt','.html','.xls','.xlsx','.ods','.csv','.ppt','.pptx','.odp'}:
            cmd=['libreoffice','-env:UserInstallation=file://'+folder+'/profile','--headless','--convert-to',target,'--outdir',folder,str(src)]
            out=Path(folder)/('input.'+target)
            if out==src: raise ValueError('Choose a different format')
        else: raise ValueError('Unsupported conversion pair')
        if cmd:
            if cmd[0]=='ffmpeg' and target!='meetingzip':
                extra=['-ss',str(start),'-t',str(end-start)]
                if quality=='compact':
                    if target in {'mp4','mov','m4v'}: extra+=['-crf','30','-b:a','96k']
                    elif target=='webm': extra+=['-crf','36','-b:v','0','-b:a','64k']
                    elif target in {'mp3','aac','m4a','wma','ogg','opus'}: extra+=['-b:a','64k']
                cmd[-1:-1]=extra
            subprocess.run(cmd,check=True,timeout=600,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        if not out.is_file() or not out.stat().st_size: raise ValueError('No conversion output')
        stream=open(out,'rb')
        response=send_file(stream,as_attachment=True,download_name='meeting.zip' if target=='meetingzip' else 'converted.'+target)
        response.call_on_close(stream.close)
        return response
    except (ValueError,subprocess.SubprocessError): return {'error':'Conversion failed or unsupported format pair'},422
    finally:
        shutil.rmtree(folder,ignore_errors=True)
        lock.release()

# Owner-only administration. Authentication never runs in public JavaScript.
import hashlib,hmac,secrets,re,base64,urllib.request,urllib.error
from flask import session,redirect,render_template_string
from datetime import timedelta
app.secret_key=os.environ.get('BC_ADMIN_SESSION_KEY') or secrets.token_hex(48)
app.config.update(SESSION_COOKIE_SECURE=True,SESSION_COOKIE_HTTPONLY=True,SESSION_COOKIE_SAMESITE='Strict',PERMANENT_SESSION_LIFETIME=timedelta(hours=2),SESSION_COOKIE_NAME='bc_admin_session')
admin_attempts=[]
admin_lock=threading.Lock()
ADMIN_ORIGIN='https://bc-converter-production.up.railway.app'
SITE='https://beginningconcepts.org'
REPO='https://github.com/glenroygriffiths876-collab/beginningconcepts.org'
API='https://api.github.com/repos/glenroygriffiths876-collab/beginningconcepts.org'
def admin_password_ok(password):
    try:
        salt,expected=os.environ['BC_ADMIN_PASSWORD_HASH'].split(':')
        actual=hashlib.pbkdf2_hmac('sha256',password.encode(),bytes.fromhex(salt),600000).hex()
        return hmac.compare_digest(actual,expected)
    except (KeyError,ValueError): return False
def admin_csrf():
    if 'csrf' not in session: session['csrf']=secrets.token_urlsafe(32)
    return session['csrf']
def admin_post_ok():
    origin=request.headers.get('Origin')
    if origin not in (None,'null',ADMIN_ORIGIN): return False
    if request.headers.get('Sec-Fetch-Site') in ('cross-site','same-site'): return False
    token=session.get('csrf')
    return bool(token) and hmac.compare_digest(request.form.get('csrf',''),token)
def admin_page(body,**kwargs):
    page="""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Beginning Concepts | Private Administration</title><link rel="icon" type="image/svg+xml" href="https://beginningconcepts.org/assets/bc-app-icon.svg"><link rel="icon" type="image/avif" href="https://beginningconcepts.org/assets/brand-logo-hd.avif"><link rel="apple-touch-icon" href="https://beginningconcepts.org/assets/brand-logo-hd.avif"><style>
    *{box-sizing:border-box}body{margin:0;background:#f7f4ee;color:#102d43;font:16px/1.55 system-ui,sans-serif}main{max-width:760px;margin:6vh auto;padding:20px}.hero{background:linear-gradient(125deg,#082336,#21485c);color:#fff;padding:32px;border:1px solid #c4a065;border-radius:24px;box-shadow:0 18px 45px #102d4320}.hero img{width:65px;height:65px;object-fit:contain;background:#fcfaf6;border-radius:13px;padding:5px}h1{font:500 clamp(29px,6vw,44px) Georgia,serif;margin:12px 0}h2{font:500 28px Georgia,serif}section{background:#fff;border:1px solid #ded4c2;border-radius:18px;margin:18px 0;padding:24px}label{display:grid;gap:6px;margin:14px 0;font-weight:650}input,button,.btn{font:inherit;max-width:100%;padding:12px;border:1px solid #c9b58f;border-radius:10px;color:#102d43}input:not([type=checkbox]){width:100%}button,.btn{display:inline-block;background:#102d43;color:white;text-decoration:none;cursor:pointer;font-weight:700}.primary{background:linear-gradient(110deg,#e5c58c,#faecd0,#d5aa60);color:#102d43}.muted{color:#536779;font-size:14px}.message{padding:12px;border-left:3px solid #b68a45;background:#f5efe5;overflow-wrap:anywhere}.check{display:flex;align-items:flex-start}.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.brand{font-size:12px;letter-spacing:.15em;color:#e7c58a;font-weight:700}a{color:inherit}footer{font-size:13px;text-align:center;padding:12px;color:#536779}:focus-visible{outline:3px solid #b68a45;outline-offset:3px}</style></head><body><main><div class="hero"><img src="https://beginningconcepts.org/assets/brand-logo-hd.avif" alt="Beginning Concepts"><p class="brand">PRIVATE ADMINISTRATION</p><h1>Beginning Concepts</h1><p>Owner workspace</p></div>"""+body+"""<footer><a href="https://beginningconcepts.org/">Return to Beginning Concepts</a></footer></main></body></html>"""
    return render_template_string(page,**kwargs)
@app.after_request
def admin_headers(response):
    if request.path.startswith('/admin'):
        response.headers['Cache-Control']='no-store, private'
        response.headers['X-Frame-Options']='DENY'
        response.headers['X-Content-Type-Options']='nosniff'
        response.headers['Referrer-Policy']='same-origin'
        response.headers['Content-Security-Policy']="default-src 'none'; style-src 'unsafe-inline'; img-src https://beginningconcepts.org; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"
    return response
@app.route('/admin',methods=['GET','POST'])
@app.route('/admin/',methods=['GET','POST'])
def admin():
    error='Your session expired. Please sign in again.' if request.args.get('expired') else ''
    if request.method=='POST':
        if not admin_post_ok():
            session.clear()
            return redirect('/admin/?expired=1',303)
        now=time.monotonic()
        with admin_lock:
            admin_attempts[:]=[t for t in admin_attempts if now-t<900]
            if len(admin_attempts)>=5: return admin_page('<section><h2>Try again later</h2><p>Too many sign-in attempts. Please retry after 15 minutes.</p></section>'),429
            admin_attempts.append(now)
        if admin_password_ok(request.form.get('password','')[:200]):
            session.clear()
            session['owner']=True
            with admin_lock: admin_attempts.clear()
            session.permanent=True
            return redirect('/admin/',303)
        error='Incorrect password.'
    if not session.get('owner'):
        return admin_page("""<section><h2>Owner sign-in</h2><p class="muted">Authorised owner access only.</p>{% if error %}<p class="message">{{error}}</p>{% endif %}<form method="post" action="/admin/"><input type="hidden" name="csrf" value="{{csrf}}"><label>Password<input name="password" type="password" required autocomplete="current-password" maxlength="200"></label><button class="primary">Sign in</button></form></section>""",csrf=admin_csrf(),error=error)
    return admin_dashboard()
def admin_dashboard(message='',url=''):
    return admin_page("""<section><div class="row"><h2>Digital Programmes</h2></div><p>Publish approved event programmes and generate attendee QR codes.</p>{% if message %}<p class="message">{{message}}</p>{% endif %}{% if url %}<p><a class="btn primary" href="{{url}}" target="_blank" rel="noopener">Open event reader &amp; download QR</a></p>{% endif %}{% if direct %}<form method="post" action="/admin/publish" enctype="multipart/form-data"><input type="hidden" name="csrf" value="{{csrf}}"><label>Event name<input name="title" maxlength="120" required></label><label>Approved programme PDF (15 MB maximum)<input type="file" name="pdf" accept="application/pdf,.pdf" required></label><label class="check"><input type="checkbox" name="approved" required> I have permission to publish this document publicly.</label><button class="primary">Publish programme</button></form>{% else %}<p class="muted">Direct server publishing is not connected yet. Use your signed-in GitHub account to upload the approved PDF.</p><a class="btn primary" href="{{repo}}/upload/main/programmes/events" target="_blank" rel="noopener">Upload approved PDF</a><p class="muted">Name the file with lowercase letters, numbers and hyphens (e.g. annual-awards-2026.pdf).</p>{% endif %}<hr><h2>Open an existing programme</h2><form method="get" action="/admin/open"><label>Programme filename or link name<input name="slug" placeholder="annual-awards-2026" required maxlength="90"></label><button>Open reader &amp; QR</button></form><p><a href="{{repo}}/tree/main/programmes/events" target="_blank" rel="noopener">Manage published programmes</a></p></section><section><h2>Website</h2><p><a href="{{site}}/programmes/" target="_blank" rel="noopener">Public programme service</a></p><form method="post" action="/admin/logout"><input type="hidden" name="csrf" value="{{csrf}}"><button>Sign out</button></form></section>""",csrf=admin_csrf(),direct=bool(os.environ.get('BC_PROGRAMMES_GITHUB_TOKEN')),message=message,url=url,site=SITE,repo=REPO)
@app.get('/admin/open')
def admin_open():
    if not session.get('owner'): return redirect('/admin/',303)
    slug=request.args.get('slug','').strip().lower().removesuffix('.pdf')
    if not re.fullmatch('[a-z0-9-]{3,90}',slug): return admin_dashboard('Enter a valid programme filename.')
    return redirect(SITE+'/programmes/?event='+slug,303)
@app.post('/admin/logout')
def admin_logout():
    if not admin_post_ok(): return 'Invalid request',403
    session.clear()
    return redirect('/admin/',303)
def admin_git(path,method='GET',data=None):
    token=os.environ.get('BC_PROGRAMMES_GITHUB_TOKEN')
    if not token: raise ValueError('Publishing is not configured')
    req=urllib.request.Request(API+path,data=json.dumps(data).encode() if data is not None else None,headers={'Authorization':'Bearer '+token,'Accept':'application/vnd.github+json','Content-Type':'application/json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'Beginning-Concepts-Admin'},method=method)
    with urllib.request.urlopen(req,timeout=40) as response: return json.load(response)
@app.post('/admin/publish')
def admin_publish():
    if not session.get('owner'): return redirect('/admin/',303)
    if request.content_length is None or request.content_length>16*1024*1024: return admin_dashboard('Upload a PDF smaller than 15 MB.'),413
    if not admin_post_ok(): return 'Invalid request',403
    if not os.environ.get('BC_PROGRAMMES_GITHUB_TOKEN'): return admin_dashboard('Direct publishing is not connected.')
    title=request.form.get('title','').strip()[:120]
    slug=re.sub('[^a-z0-9]+','-',title.lower()).strip('-')[:70]
    f=request.files.get('pdf')
    if not title or len(slug)<3 or not f or not request.form.get('approved'): return admin_dashboard('Complete all fields and confirm approval.')
    data=f.read(15*1024*1024+1)
    if len(data)>15*1024*1024 or not data.startswith(b'%PDF-'): return admin_dashboard('Choose a valid PDF smaller than 15 MB.')
    try:
        # Unique ID avoids overwriting existing programmes.
        slug+='-'+secrets.token_hex(4)
        head=admin_git('/git/ref/heads/main')['object']['sha']
        tree=admin_git('/git/commits/'+head)['tree']['sha']
        path='programmes/events/'+slug+'.pdf'
        blob=admin_git('/git/blobs','POST',{'content':base64.b64encode(data).decode(),'encoding':'base64'})['sha']
        manifest=json.dumps({'id':slug,'title':title,'pdf':'/'+path,'published':True,'download':True})
        new_tree=admin_git('/git/trees','POST',{'base_tree':tree,'tree':[{'path':path,'mode':'100644','type':'blob','sha':blob},{'path':'programmes/events/'+slug+'.json','mode':'100644','type':'blob','content':manifest}]})['sha']
        commit=admin_git('/git/commits','POST',{'message':'Publish event programme: '+slug,'tree':new_tree,'parents':[head]})['sha']
        admin_git('/git/refs/heads/main','PATCH',{'sha':commit,'force':False})
        return admin_dashboard('Committed. Check the event reader after deployment before sharing the QR.',SITE+'/programmes/?event='+slug)
    except (urllib.error.URLError,ValueError,KeyError,TimeoutError):
        return admin_dashboard('Publishing failed or branch changed. No new event link was confirmed. Please check the repository and retry.')
