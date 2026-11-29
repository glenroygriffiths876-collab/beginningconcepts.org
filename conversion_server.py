import os,tempfile,subprocess,shutil,threading,time,zipfile,json,math
from pathlib import Path
from flask import Flask,request,send_file,jsonify
app=Flask(__name__)
app.config['MAX_CONTENT_LENGTH']=1024*1024*1024
lock=threading.Lock()
last_requests={}
@app.before_request
def protect():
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
        elif target in {'wav','mp3','flac','ogg','m4a','opus'}:
            cmd=['ffmpeg','-nostdin','-v','error','-i',str(src),'-map','0:a:0','-vn',str(out)]
        elif target in {'pdf','docx','xlsx','pptx','odt','ods','odp'} and ext in {'.doc','.docx','.odt','.rtf','.txt','.html','.xls','.xlsx','.ods','.csv','.ppt','.pptx','.odp'}:
            cmd=['libreoffice','-env:UserInstallation=file://'+folder+'/profile','--headless','--convert-to',target,'--outdir',folder,str(src)]
            out=Path(folder)/('input.'+target)
            if out==src: raise ValueError('Choose a different format')
        else: raise ValueError('Unsupported conversion pair')
        if cmd: subprocess.run(cmd,check=True,timeout=600,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        if not out.is_file() or not out.stat().st_size: raise ValueError('No conversion output')
        stream=open(out,'rb')
        response=send_file(stream,as_attachment=True,download_name='meeting.zip' if target=='meetingzip' else 'converted.'+target)
        response.call_on_close(stream.close)
        return response
    except (ValueError,subprocess.SubprocessError): return {'error':'Conversion failed or unsupported format pair'},422
    finally:
        shutil.rmtree(folder,ignore_errors=True)
        lock.release()
