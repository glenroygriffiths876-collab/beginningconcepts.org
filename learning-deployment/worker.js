// Learning Studio production API. Deploy to a dedicated client Worker with DB and PRIVATE_DOCS bindings.
// The public Design Studio does not use this API until a client deployment is configured.
const enc=new TextEncoder(), now=()=>Math.floor(Date.now()/1000);
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const digest=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
const passwordHash=async (p,s,env)=>{const key=await crypto.subtle.importKey('raw',enc.encode(env.PASSWORD_PEPPER),{name:'HMAC',hash:'SHA-256'},false,['sign']);const input=await crypto.subtle.sign('HMAC',key,enc.encode(p));return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(s),iterations:100000},await crypto.subtle.importKey('raw',input,'PBKDF2',false,['deriveBits']),256))};
const same=(a,b)=>{if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0};
const json=(v,status=200,extra={})=>new Response(JSON.stringify(v),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra}});
const error=(msg,status=400)=>json({error:msg},status);
const idOK=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(s);
const emailOK=s=>typeof s==='string'&&s.length<=180&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s);
const one=(env,s,...args)=>env.DB.prepare(s).bind(...args).first();
const run=(env,s,...args)=>env.DB.prepare(s).bind(...args).run();
const all=async(env,s,...args)=>(await env.DB.prepare(s).bind(...args).all()).results;
const admin=(req,env)=>env.ADMIN_TOKEN&&same(req.headers.get('Authorization')||'','Bearer '+env.ADMIN_TOKEN);
async function body(req,max=2000000){if(+(req.headers.get('Content-Length')||0)>max)throw Error('Request too large');const raw=await req.text();if(raw.length>max)throw Error('Request too large');return JSON.parse(raw)}
const cookie=req=>req.headers.get('Cookie')?.match(/(?:^|;\s*)bc_session=([a-f0-9]{64})(?:;|$)/)?.[1];
async function learner(req,env){const token=cookie(req);if(!token)return null;return one(env,'SELECT l.id,l.name,l.email FROM sessions s JOIN learners l ON l.id=s.learner_id WHERE s.hash=? AND s.expires_at>?',await digest(token),now())}
async function session(env,id){const token=random();await run(env,'INSERT INTO sessions(hash,learner_id,expires_at) VALUES(?,?,?)',await digest(token),id,now()+604800);return 'bc_session='+token+'; Path=/; Max-Age=604800; HttpOnly; Secure; SameSite=Strict'}
function validate(q){
 if(!q||typeof q.title!=='string'||!q.title.trim()||q.title.length>200||typeof q.brand!=='string'||!q.brand.trim()||q.brand.length>160||!Array.isArray(q.items)||!q.items.length||q.items.length>100)return false;
 if(!Number.isInteger(+q.pass)||+q.pass<1||+q.pass>100||!Number.isInteger(+q.tries)||+q.tries<1||+q.tries>20)return false;
 if(!q.items.every(r=>r&&typeof r.title==='string'&&r.title.trim()&&r.title.length<=250&&typeof r.text==='string'&&r.text.length<=40000&&(!r.question||(typeof r.question==='string'&&r.question.length<=2000&&typeof r.options==='string'&&r.options.length<=5000&&r.options.split('\n').length>=2&&Number.isInteger(+r.correct)&&+r.correct>=1&&+r.correct<=r.options.split('\n').length))))return false;
 if(q.library&&!Array.isArray(q.library))return false;
 return (q.library||[]).length<=100&&(q.library||[]).every(d=>d&&idOK(d.id)&&typeof d.title==='string'&&d.title.length<=200);
}
function safeConfig(q){
 // Store only fields intended for the published learner app. PDF bytes belong in private R2.
 const pick=(obj,keys)=>Object.fromEntries(keys.filter(k=>obj[k]!==undefined).map(k=>[k,obj[k]]));
 return {...pick(q,['title','brand','description','color','pass','tries','cert','wording','signer','border','logo','certificateLogo','signature','photo','illustration','illustrationAlt']),items:q.items.map(r=>pick(r,['title','module','text','question','options','correct','readingId','readingPages','lessonPdfId','video','photo','illustration','illustrationAlt'])),library:(q.library||[]).map(d=>pick(d,['id','title','kind','pages','note','filename']))};
}
async function courseFor(env,id,person){const c=await one(env,'SELECT * FROM courses WHERE id=?',id);if(!c)return null;const enrolled=await one(env,'SELECT 1 AS ok FROM enrollments WHERE learner_id=? AND course_id=? AND revision=?',person.id,id,c.revision);return enrolled?{...c,q:JSON.parse(c.config)}:null}
async function grades(env,c,person){return all(env,'SELECT unit,MAX(score) AS score,COUNT(*) AS attempts FROM attempts WHERE learner_id=? AND course_id=? AND revision=? GROUP BY unit',person.id,c.id,c.revision)}
const passed=(g,i,p)=>g.some(x=>x.unit===i&&x.score>=p);
async function handler(req,env){
 const url=new URL(req.url),parts=url.pathname.split('/').filter(Boolean),method=req.method;
 if(method!=='GET'&&method!=='HEAD'&&req.headers.get('Origin')&&req.headers.get('Origin')!==url.origin)return error('Cross-origin request denied',403);
 if(method==='GET'&&url.pathname==='/health')return json({service:'Beginning Concepts Learning Studio',ready:!!env.DB&&!!env.PRIVATE_DOCS&&!!env.ADMIN_TOKEN&&!!env.PASSWORD_PEPPER&&!!env.AUTH_LIMIT});
 if(method==='POST'&&(['/login','/register'].includes(url.pathname)||parts[0]==='verify')){if(!env.AUTH_LIMIT||!env.PASSWORD_PEPPER)return error('Authentication service not configured',503);const ip=req.headers.get('CF-Connecting-IP')||'unknown';const result=await env.AUTH_LIMIT.limit({key:ip});if(!result.success)return error('Too many requests. Try again shortly.',429)}
 if(parts[0]==='admin'){
 if(!admin(req,env))return error('Unauthorized',401);
 if(method==='POST'&&parts[1]==='courses'&&idOK(parts[2])){
 const q=await body(req);if(!validate(q))return error('Invalid course configuration');
 const id=parts[2],exists=await one(env,'SELECT id FROM courses WHERE id=?',id);if(exists)return error('Course already exists. Publish a new course ID for a revised curriculum.',409);
 await run(env,'INSERT INTO courses(id,revision,config) VALUES(?,1,?)',id,JSON.stringify(safeConfig(q)));return json({id,revision:1},201)}
 if(method==='POST'&&parts[1]==='invite'&&idOK(parts[2])){
 const email=String((await body(req,5000)).email||'').trim().toLowerCase();if(!emailOK(email))return error('Invalid email');
 if(!await one(env,'SELECT id FROM courses WHERE id=?',parts[2]))return error('Unknown course',404);
 const token=random();await run(env,'INSERT INTO invites(hash,course_id,email,expires_at) VALUES(?,?,?,?)',await digest(token),parts[2],email,now()+604800);return json({invitation:token,expiresInDays:7},201)}
 if(method==='PUT'&&parts[1]==='documents'&&idOK(parts[2])&&idOK(parts[3])){
 const c=await one(env,'SELECT config FROM courses WHERE id=?',parts[2]);if(!c||!JSON.parse(c.config).library.some(d=>d.id===parts[3]))return error('Unknown document',404);
 if(+(req.headers.get('Content-Length')||0)>80000000)return error('Document too large',413);
 const buf=await req.arrayBuffer();if(buf.byteLength>80000000||new TextDecoder().decode(buf.slice(0,5))!=='%PDF-')return error('Expected a PDF under 80 MB');
 await env.PRIVATE_DOCS.put(parts[2]+'/'+parts[3],buf,{httpMetadata:{contentType:'application/pdf'}});return json({stored:true})}
 if(method==='POST'&&parts[1]==='revoke'&&idOK(parts[2])){await run(env,'UPDATE certificates SET revoked=1 WHERE id=?',parts[2]);return json({ok:true})}
 return error('Unknown administration route',404)
 }
 if(method==='GET'&&parts[0]==='verify'&&idOK(parts[1])){
 const c=await one(env,'SELECT id,course_title,issuer,issued_at,revoked FROM certificates WHERE id=?',parts[1]);
 if(req.headers.get('Accept')?.includes('text/html')&&env.ASSETS)return env.ASSETS.fetch(new Request(new URL('/verify.html',url),{headers:req.headers}));
 return c?json({valid:!c.revoked,reference:c.id,course:c.course_title,issuer:c.issuer,issued:c.issued_at}):json({valid:false},404)
 }
 if(method==='POST'&&parts[0]==='verify'&&idOK(parts[1])){
 const x=await body(req,2000);if(typeof x.name!=='string'||x.name.length>120)return error('Invalid name');
 const c=await one(env,'SELECT learner_name,revoked FROM certificates WHERE id=?',parts[1]);
 const norm=s=>s.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('en');
 return json({matches:!!c&&!c.revoked&&norm(c.learner_name)===norm(x.name)})}
 if(method==='POST'&&url.pathname==='/register'){
 const x=await body(req,10000),email=String(x.email||'').trim().toLowerCase(),name=String(x.name||'').trim(),pass=x.password;
 if(!emailOK(email)||!name||name.length>120||typeof pass!=='string'||pass.length<12||pass.length>256||!/^[a-f0-9]{64}$/.test(x.invitation||''))return error('Invalid registration details');
 const hash=await digest(x.invitation),invite=await one(env,'SELECT * FROM invites WHERE hash=? AND email=? AND expires_at>? AND redeemed_at IS NULL',hash,email,now());if(!invite)return error('Invitation invalid or expired',403);
 const c=await one(env,'SELECT revision FROM courses WHERE id=?',invite.course_id);if(!c)return error('Course unavailable',404);
 let l=await one(env,'SELECT * FROM learners WHERE email=?',email);
 if(l){if(!same(l.password_hash,await passwordHash(pass,l.salt,env)))return error('Registration not authorized',403)}
 else{const salt=random(),id=crypto.randomUUID();await run(env,'INSERT INTO learners(id,email,name,password_hash,salt) VALUES(?,?,?,?,?)',id,email,name,await passwordHash(pass,salt,env),salt);l={id}}
 // Conditional claim prevents duplicate redemption. A failed enrollment can be re-invited by the administrator.
 const claimed=await run(env,'UPDATE invites SET redeemed_at=? WHERE hash=? AND redeemed_at IS NULL AND expires_at>?',now(),hash,now());if(!claimed.meta.changes)return error('Invitation already used',409);
 await run(env,'INSERT OR IGNORE INTO enrollments(learner_id,course_id,revision) VALUES(?,?,?)',l.id,invite.course_id,c.revision);
 return json({course:invite.course_id},201,{'Set-Cookie':await session(env,l.id)})
 }
 if(method==='POST'&&url.pathname==='/login'){
 const x=await body(req,10000),email=String(x.email||'').trim().toLowerCase(),p=x.password;
 if(!emailOK(email)||typeof p!=='string'||p.length>256)return error('Invalid credentials',401);
 const l=await one(env,'SELECT * FROM learners WHERE email=?',email);
 const computed=await passwordHash(p,l?.salt||'dummy-salt-for-timing',env);
 if(!l||!same(computed,l.password_hash))return error('Invalid credentials',401);
 return json({name:l.name},200,{'Set-Cookie':await session(env,l.id)})
 }
 if(method==='GET'&&!['me','courses','admin','verify','health'].includes(parts[0]))return env.ASSETS?env.ASSETS.fetch(url.pathname==='/'?new Request(new URL('/index.html',url),{headers:req.headers}):req):error('Learner application not configured',404);
 const person=await learner(req,env);if(!person)return error('Sign in required',401);
 if(method==='POST'&&url.pathname==='/logout'){await run(env,'DELETE FROM sessions WHERE hash=?',await digest(cookie(req)));return json({ok:true},200,{'Set-Cookie':'bc_session=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict'})}
 if(method==='GET'&&url.pathname==='/me')return json({name:person.name,courses:(await all(env,'SELECT c.id,c.revision,c.config FROM courses c JOIN enrollments e ON c.id=e.course_id AND c.revision=e.revision WHERE e.learner_id=?',person.id)).map(c=>({id:c.id,revision:c.revision,title:JSON.parse(c.config).title}))});
 if(parts[0]!=='courses'||!idOK(parts[1]))return error('Unknown route',404);
 const c=await courseFor(env,parts[1],person);if(!c)return error('Course not available',404);
 const q=c.q,g=await grades(env,c,person),p=+q.pass,done=q.items.every((_,i)=>passed(g,i,p)),questions=q.items.filter(r=>r.question);
 if(method==='GET'&&parts.length===2){return json({course:{...q,items:q.items.map(({correct,...r})=>r)},progress:g})}
 if(method==='GET'&&parts[2]==='documents'&&idOK(parts[3])){
 if(!q.library.some(d=>d.id===parts[3]))return error('Unknown document',404);
 const obj=await env.PRIVATE_DOCS.get(c.id+'/'+parts[3]);if(!obj)return error('Document not available',404);
 return new Response(obj.body,{headers:{'Content-Type':'application/pdf','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})}
 if(method==='POST'&&parts[2]==='pretest'){
 const x=await body(req,20000);
 if(!Array.isArray(x.answers)||x.answers.length!==questions.length||x.answers.some((v,j)=>!Number.isInteger(v)||v<1||v>questions[j].options.split('\n').length))return error('Invalid answers');
 return json({score:questions.length?Math.round(questions.filter((r,j)=>+r.correct===x.answers[j]).length*100/questions.length):100})}
 if(method==='POST'&&parts[2]==='assessment'){
 const x=await body(req,20000),i=x.unit;
 if(!Number.isInteger(i)||i<-1||i>=q.items.length)return error('Invalid assessment');
 if(i===-1&&!done)return error('Finish every module first',403);
 if(i>=0&&!q.items.slice(0,i).every((_,j)=>passed(g,j,p)))return error('Complete previous modules',403);
 const list=i===-1?questions:(q.items[i].question?[q.items[i]]:[]),prior=g.find(a=>a.unit===i);
 if(prior?.score>=p)return json({score:prior.score,passed:true,alreadyComplete:true});
 if((prior?.attempts||0)>=+q.tries)return error('Attempt limit reached',409);
 if(!Array.isArray(x.answers)||x.answers.length!==list.length||x.answers.some((v,j)=>!Number.isInteger(v)||v<1||v>list[j].options.split('\n').length))return error('Invalid answers');
 const score=list.length?Math.round(list.filter((r,j)=>+r.correct===x.answers[j]).length*100/list.length):100;
 try{await run(env,'INSERT INTO attempts(learner_id,course_id,revision,unit,attempt,score) VALUES(?,?,?,?,?,?)',person.id,c.id,c.revision,i,(prior?.attempts||0)+1,score)}catch{return error('Assessment already submitted; reload progress',409)}
 return json({score,passed:score>=p})}
 if(method==='POST'&&parts[2]==='certificate'){
 if(!done||questions.length&&!passed(g,-1,p))return error('Certificate is locked',403);
 const ref='BC-'+random().slice(0,32).toUpperCase();await run(env,'INSERT OR IGNORE INTO certificates(id,learner_id,course_id,revision,learner_name,course_title,issuer) VALUES(?,?,?,?,?,?,?)',ref,person.id,c.id,c.revision,person.name,q.title,q.brand);
 const cert=await one(env,'SELECT id,learner_name,course_title,issuer,issued_at,revoked FROM certificates WHERE learner_id=? AND course_id=? AND revision=?',person.id,c.id,c.revision);
 if(cert.revoked)return error('Certificate revoked',403);
 return json({...cert,verificationUrl:url.origin+'/verify/'+cert.id})}
 return error('Unknown route',404)
}
export default {async fetch(req,env){try{return await handler(req,env)}catch(e){return error('Request could not be completed',500)}}};
