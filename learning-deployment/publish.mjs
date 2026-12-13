// Node 22+: publish a saved course JSON and its PDFs to a configured client Worker.
// Usage: BC_LEARNING_ORIGIN=https://training.example.org BC_LEARNING_ADMIN_TOKEN=... node publish.mjs course.json course-id
import {readFile} from 'node:fs/promises';
const [file,id]=process.argv.slice(2),origin=process.env.BC_LEARNING_ORIGIN,token=process.env.BC_LEARNING_ADMIN_TOKEN;
if(!file||!/^[a-zA-Z0-9_-]{1,80}$/.test(id||'')||!origin||new URL(origin).protocol!=='https:'||!token)throw Error('Provide course file, course ID and server-side environment variables.');
const q=JSON.parse(await readFile(file,'utf8'));if(q.kind!=='course'||!Array.isArray(q.items)||!q.items.length)throw Error('Expected a saved Learning Studio course.');
const docs=[],seen=new Set(),prefix='data:application/pdf;base64,';
function add(r,id){if(typeof r.pdf!=='string'||!r.pdf.startsWith(prefix))throw Error('Missing PDF for '+r.title);if(seen.has(id)||!/^[a-zA-Z0-9_-]{1,80}$/.test(id))throw Error('Invalid or duplicate document identifier');const bytes=Buffer.from(r.pdf.slice(prefix.length),'base64');if(bytes.length>80000000||bytes.subarray(0,5).toString()!=='%PDF-')throw Error('Invalid PDF: '+r.title);seen.add(id);docs.push({id,bytes});const {pdf,...metadata}=r;return {...metadata,id}}
q.library=(q.library||[]).map(r=>add(r,r.id));
q.items=q.items.map((r,i)=>{const {pdf,...metadata}=r;if(pdf){const doc=add({title:r.title+' · Lesson PDF',kind:'Lesson material',pdf},'lesson-'+i);q.library.push(doc);metadata.lessonPdfId=doc.id}return metadata});
for(const k of ['contact','phone','email','notes','requestToken','ref'])delete q[k];
async function call(path,method,body,type){const r=await fetch(new URL(path,origin),{method,headers:{Authorization:'Bearer '+token,'Content-Type':type},body});if(!r.ok)throw Error(path+' '+r.status+' '+await r.text());return r.json()}
await call('/admin/courses/'+id,'POST',JSON.stringify(q),'application/json');for(const d of docs){await call('/admin/documents/'+id+'/'+d.id,'PUT',d.bytes,'application/pdf');console.log('Uploaded',d.id)}
console.log('Published '+id+'. Issue invitations only after testing the course and all documents. If an upload fails, retry that PUT using the document ID; do not recreate the course.');
