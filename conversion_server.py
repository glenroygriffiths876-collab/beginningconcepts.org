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
