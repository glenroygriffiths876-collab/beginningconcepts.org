'use strict'
const $=id=>document.getElementById(id),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const samples={website:'website-demo',course:'course-demo',shop:'shop',arcade:'arcade'}
const games=['Coast Run','Orbit Break','Mango Trail','Cloud Hop','Reef Rush','Goal Rush','Sky Stack','Flip Pairs','Double Up','Sand Rally','Island Dash','Star Sail','Prism Falls']
const presets=[
['Tours','Blue Cove Tours','Meet Jamaica beyond the beach.','Private day trips from Montego Bay to the rivers, markets and hills of the west.','River day|Taste of Lucea|Sunset cruise','#15595b'],
['Bakery','Honey & Spice','Fresh from our ovens.','Small batches, real Jamaican ginger and a little extra love.','Cakes|Pastries|Custom orders','#8f462e'],
['Beauty','The Palm Room','Time for yourself.','A quiet space for hair and skin care in Kingston.','Treatments|Our stylists|Appointments','#713854'],
['Healthcare','Bay Family Care','Care close to home.','Meet your neighbourhood care team.','Services|Opening hours|Find us','#165892'],
['Property','West Coast Homes','Find your next address.','Homes and land across western Jamaica.','For sale|Rentals|Our agents','#193957'],
['Consulting','Bridge Advisory','Make your next move.','Practical support for growing businesses.','Strategy|Operations|Our team','#3447a2'],
['Community','One Parish','Together we grow.','Supporting local families through community projects.','Our mission|Volunteer|Get involved','#306346'],
['Education','Cedar Academy','Room to discover.','Explore our school and meet the teachers.','Admissions|Programmes|School life','#4c3679'],
['Portfolio','Studio West','Stories in pictures.','A collection of portraits from across Jamaica.','Portraits|Weddings|Enquiries','#283746'],
['Events','The Garden','Celebrate with us.','A tropical setting for your special occasion.','Venue|Packages|Availability','#875368'],
['Construction','Stone Works','Built for island life.','From first drawings to final finishes.','Our work|Services|Contact','#85481d'],
['Blank canvas','','','','','#283953']]
const options={website:['WhatsApp','Booking calendar','Card payments','Enquiry form','Domain & hosting','Additional pages'],shop:['Card payments','Bank transfer receipt','WhatsApp checkout','Stock management','Delivery tracking'],course:['Learner accounts','Progress tracking','Verified certificates with QR','Paid enrolment','Offline lessons'],arcade:['Custom branding','Music & sound effects','Leaderboard','New game design','Embed on my site']}
function fresh(kind,i=0){
 const [tag,brand,title,description,titles,color]=presets[i]
 const base={version:1,kind,brand,title,tag,description,color,layout:['split','cover','center','bold'][i%4],font:'0',button:'Explore',heading:'Discover more',footer:'Get in touch',features:[],items:titles.split('|').map((title,j)=>({title,text:i?'':['Take a bamboo raft down the river with a local guide.','Visit the market and share a traditional lunch.','End your day on the water in Negril.'][j]}))}
 if(kind==='course')Object.assign(base,{brand:'Island Learning',tag:'Short course',title:'Welcome every guest',description:'Learn how to turn a first enquiry into a memorable welcome.',button:'Start lesson',pass:'80',tries:'3',border:'classic',signer:'Course Director',learner:'Alex Brown',cert:'Certificate of Completion',wording:'Presented to',items:[{module:'First impressions',title:'Start with a welcome',text:'Greet your guest by name. Ask what they would like to do before offering a tour.',question:'What should you do first?',options:'Ask about their interests\nList every price',correct:'1'}]})
 if(kind==='shop')Object.assign(base,{brand:'Salt & Grove',title:'Take the coast home.',description:'Island-inspired fragrances in small batches.',button:'Browse collection',tag:'Jamaica · Fragrance',heading:'The collection',delivery:'Pickup or islandwide delivery',payment:'Bank transfer',items:['Golden Hour','Sea Mist','Wild Ginger'].map((title,i)=>({title,module:'Fragrance',price:4200+500*i,text:'Eau de parfum · 50 ml'}))})
 if(kind==='arcade')Object.assign(base,{brand:'Your brand',title:'Your own arcade',description:'Choose the games and branding for your website.',tag:'Arcade request',button:'View games',heading:'Game selection',layout:'bold',color:'#333387',items:games.map(title=>({title}))})
 return base
}
let kind=new URLSearchParams(location.search).get('type')
if(!Object.hasOwn(samples,kind))kind='website'
let p,tab=0,historyBack=[],future=[],timer,last='',lastTime=0,revision=0
const key=()=> 'bc.studio.v1.'+kind
function valid(q){return q&&q.version===1&&Object.hasOwn(samples,q.kind)&&Array.isArray(q.items)&&q.items.length<=100&&q.items.every(r=>r&&typeof r==='object'&&!Array.isArray(r))&&Array.isArray(q.features)}
function loadDraft(){
 p=fresh(kind)
 try{const q=JSON.parse(localStorage.getItem(key()));if(valid(q)&&q.kind===kind)p=q}catch{}
 reset()
}
function reset(){
 historyBack=[];future=[];tab=0;last='';$('kind').value=kind;$('demo').href='/'+samples[kind]+'/';$('demo').target='_blank'
 history.replaceState(null,'','?type='+kind);draw();update()
}
function record(id=''){
 if(!id||last!==id||Date.now()-lastTime>750){historyBack.push(p);if(historyBack.length>24)historyBack.shift()}
 last=id;lastTime=Date.now();future=[]
 p={...p,items:p.items.map(x=>({...x}))}
}
function move(a,b){if(!a.length)return;b.push(p);p=a.pop();last='';draw();update()}
$('undo').onclick=()=>move(historyBack,future)
$('redo').onclick=()=>move(future,historyBack)
function persist(){
 try{localStorage.setItem(key(),JSON.stringify(p));$('status').textContent='Saved on device'}catch{$('status').textContent='Use Save file · storage full'}
}
function update(){
 revision++;$('undo').disabled=!historyBack.length;$('redo').disabled=!future.length
 clearTimeout(timer);timer=setTimeout(persist,350)
 const data=JSON.stringify({...p,showCert:kind==='course'&&tab===2&&!document.body.classList.contains('wide')}).replaceAll('<','\\u003c')
 $('frame').srcdoc=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body><script>(${render.toString()})(${data})<\/script>`
}
window.addEventListener('pagehide',persist)
$('kind').onchange=e=>{persist();kind=e.target.value;loadDraft()}
$('size').onchange=e=>$('frame').style.maxWidth=e.target.value
$('mobile').onclick=()=>{$('mobile').textContent=document.body.classList.toggle('fold')?'Show':'Hide'}
$('preview').onclick=()=>{const wide=document.body.classList.toggle('wide');document.body.classList.remove('fold');$('mobile').textContent='Hide';$('preview').textContent=wide?'Edit design':'Preview ↗';window.scrollTo(0,0);update()}
function field(k,label,type='',i=-1){
 let value=(i<0?p:p.items[i])[k]??'',data=`data-key="${k}" data-i="${i}"`
 let html=Array.isArray(type)?`<select ${data}>${type.map(([v,t])=>`<option value="${v}" ${v==value?'selected':''}>${t}</option>`).join('')}</select>`:
 type==='area'?`<textarea rows="4" maxlength="15000" ${data}>${esc(value)}</textarea>`:
 type==='image'||type==='pdf'?`<input type="file" accept="${type==='pdf'?'application/pdf':'image/*'}" ${data}>${value?`<button data-clear="${k}" data-i="${i}">Remove upload</button>`:''}`:
 `<input ${data} type="${type||'text'}" maxlength="200" min="${k==='tries'||k==='correct'?1:0}" ${k==='pass'?'max="100"':''} value="${esc(value)}">`
 return `<label>${label}${html}</label>`
}
function draw(){
 const course=kind==='course',shop=kind==='shop',arc=kind==='arcade',unit=course?'lesson':shop?'product':'section'
 const tabs=['Design',course?'Lessons':shop?'Products':arc?'Games':'Sections',...(course?['Certificate']:[]),'Extras']
 $('tabs').innerHTML=tabs.map((t,i)=>`<button aria-pressed="${tab===i}" data-tab="${i}">${t}</button>`).join('')
 let h=''
 if(tab===0){
 h=`<h2>${arc?'Request an arcade':course?'Create a course':shop?'Build a store':'Build a website'}</h2><p>${arc?'Try sample opens the playable arcade. This preview shows your brief.':'Personalise the sample below or open a saved project.'}</p>`
 if(kind==='website')h+=`<details><summary>Choose a template · 12 designs</summary><p>Replaces the current content. Undo to restore.</p><div class="tiles">${presets.map(([name,,,,,c],i)=>`<button data-template="${i}"><b style="--tone:${c};--angle:${i*32}deg"></b>${name}</button>`).join('')}</div></details>`
 h+=field('brand','Business or organisation')+field('logo','Upload logo','image')+field('layout','Layout',[['split','Side by side'],['cover','Full image'],['center','Editorial'],['bold','Colour block']])+`<div class="line">${field('color','Brand colour','color')}${field('font','Typeface',[['0','Classic'],['1','Modern'],['2','Friendly']])}</div>`+field('tag','Label')+field('title',course?'Course title':'Headline')+field('description','Introduction','area')+field('photo','Cover photo','image')+field('button','Button text')+(kind==='website'?field('url','Button link (https://)','url'):'')+field('footer','Footer or public contact details')+'<p>One draft per project type on this browser. Save a file to keep more versions.</p><button id="clearDraft">Start again</button>'
 }else if(tab===1&&arc){
 h='<h2>Choose your games</h2>'+games.map((t,i)=>`<label><input type="checkbox" data-game="${i}" ${p.items.some(x=>x.title===t)?'checked':''}>${t}</label>`).join('')
 }else if(tab===1){
 h=course?'<h2>Course outline</h2><p>Group lessons by module name. Quiz attempts reset when the preview reloads.</p>'+field('pass','Pass mark (%)','number')+field('tries','Attempts','number'):field('heading','Section heading')
 h+=p.items.map((r,i)=>{
 const f=(k,t,y)=>field(k,t,y,i)
 return `<details data-row="${i}" ${!i?'open':''}><summary>${i+1}. ${esc(r.title||unit)}</summary><div class="line"><button data-op="up" data-i="${i}" ${i?'':'disabled'}>↑ Up</button><button data-op="down" data-i="${i}" ${i===p.items.length-1?'disabled':''}>↓ Down</button><button data-op="delete" data-i="${i}">Delete</button></div>${f('module',course?'Module':shop?'Category':'Subtitle')}${f('title','Title')}${shop?f('price','Price (JMD)','number'):''}${f('text',course?'Lesson content':'Description','area')}${f('photo','Image','image')}${f('video','Video link (https://)','url')}${course?f('pdf','Resource PDF','pdf')+f('question','Optional quiz question')+f('options','Answers · one per line','area')+f('correct','Correct answer number','number'):''}</details>`
 }).join('')+`<button id="add" class="primary">+ Add ${unit}</button>`
 if(shop)h+=field('delivery','Delivery options')+field('payment','Payment options')
 }else if(course&&tab===2){
 h='<h2>Certificate design</h2><p>Preview a sample with your logo and brand colour. Use a sample signature.</p>'+field('border','Style',[['classic','Classic'],['modern','Modern'],['seal','Gold parchment']])+field('cert','Certificate title')+field('wording','Wording','area')+field('learner','Sample learner')+field('signer','Authorised signatory')+field('signature','Signature image','image')
 }else{
 h='<h2>Request features</h2><p>These services are quoted separately and connected during development.</p>'+options[kind].map((t,i)=>`<label><input type="checkbox" data-feature="${i}" ${p.features.includes(t)?'checked':''}>${t}</label>`).join('')+'<button class="primary" id="quote">Request a quote →</button>'
 }
 $('controls').innerHTML=h
}
$('tabs').onclick=e=>{if(e.target.dataset.tab!==undefined){tab=+e.target.dataset.tab;draw();update()}}
$('controls').onclick=e=>{
 const d=(e.target.closest("button")||e.target).dataset,i=+d.i
 if(e.target.id==='quote')return $('request').click()
 if(e.target.id==='clearDraft'){if(!confirm('Start a fresh design? Save a file first to keep this draft.'))return;record();p=fresh(kind)}
 else if(d.template!==undefined){record();p=fresh(kind,+d.template)}
 else if(d.clear){e.preventDefault();record();delete (i<0?p:p.items[i])[d.clear]}
 else if(d.op){record();if(d.op==='delete')p.items.splice(i,1);else p.items.splice(i+(d.op==='up'?-1:1),0,...p.items.splice(i,1))}
 else if(e.target.id==='add'){if(p.items.length>=100)return alert('Limit of 100 entries');record();p.items.push({title:'',text:'',correct:1,price:0})}
 else return
 draw();update()
 if(e.target.id==='add'){const el=$('controls').querySelector('details:last-of-type');el.open=true;el.scrollIntoView({block:'center'})}
}
async function upload(file,pdf){
 if(file.size>(pdf?2000000:15000000))throw Error('Choose an image under 15 MB or PDF under 2 MB.')
 if(pdf){if(file.type!=='application/pdf'||await file.slice(0,5).text()!=='%PDF-')throw Error('Choose a PDF.');return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)})}
 const b=await createImageBitmap(file),scale=Math.min(1,1440/Math.max(b.width,b.height)),c=document.createElement('canvas')
 c.width=Math.max(1,b.width*scale);c.height=Math.max(1,b.height*scale);c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close()
 return c.toDataURL(file.type==='image/png'?'image/png':'image/jpeg',.83)
}
$('controls').oninput=async e=>{
 const t=e.target,d=t.dataset,i=+d.i
 if(d.feature!==undefined){record();const v=options[kind][+d.feature];p.features=t.checked?[...p.features,v]:p.features.filter(x=>x!==v)}
 else if(d.game!==undefined){record();const title=games[+d.game];p.items=t.checked?[...p.items,{title}]:p.items.filter(x=>x.title!==title)}
 else if(d.key){
 let v=t.value
 if(t.type==='file'){
 if(!t.files[0])return
 const rev=revision
 try{v=await upload(t.files[0],d.key==='pdf');if(rev!==revision)throw Error('The draft changed. Select your file again.')}catch(err){alert(err.message||'Could not open file');return}
 }
 record(i+d.key);(i<0?p:p.items[i])[d.key]=v
 if(i>=0&&d.key==='title')t.closest('details').querySelector('summary').textContent=(i+1)+'. '+v
 if(t.type==='file'){draw();const row=$('controls').querySelector('[data-row="'+i+'"]');if(row)row.open=true}
 }else return
 update()
}

function saveFile(obj,name){
 const link=document.createElement('a');link.download=name+'.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(obj)],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
$('save').onclick=()=>saveFile(p,'BC-'+kind+'-'+Date.now())
$('openFile').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value=''
 try{
 if(f.size>24000000)throw Error()
 const q=JSON.parse(await f.text());if(!valid(q))throw Error()
 if(!confirm('Replace your saved '+q.kind+' draft with this project?'))return
 persist();kind=q.kind;for(const k of ['contact','phone','email','notes','ref','showCert'])delete q[k]
 p=q;reset()
 }catch{alert('Choose a valid Beginning Concepts project JSON file under 24 MB.')}
}
$('request').onclick=()=>{
 if(!String(p.brand||'').trim()||!String(p.title||'').trim()||!p.items.length)return alert('Enter a brand and title and include at least one item.')
 if(kind==='course'&&(+p.pass<0||+p.pass>100||!p.pass||+p.tries<1||p.items.some(r=>r.question&&(!Number.isInteger(+r.correct)||+r.correct<1||+r.correct>String(r.options||'').split('\n').length||!String(r.options||'').includes('\n')||String(r.options||'').split('\n').some(x=>!x.trim())))))return alert('Check the pass mark, attempts and quiz answers. Include two or more options and the correct answer number.')
 if(kind==='shop'&&p.items.some(r=>r.price===''||!Number.isFinite(+r.price)||+r.price<0))return alert('Enter a valid price for every product.')
 $('form').hidden=false;$('result').replaceChildren();$('message').textContent=''
 $('price').textContent=p.brand+' · '+kind+' · '+(JSON.stringify(p).length/1e6).toFixed(2)+' MB of 6 MB. '+(kind==='website'?'Basic one-page design starts at J$10,000. Extras and hosting are quoted separately. ':'')+'Requested extras: '+(p.features.join(', ')||'None')
 $('dialog').showModal()
}
$('close').onclick=()=>$('dialog').close()
$('dialog').oncancel=e=>{if($('send').disabled)e.preventDefault()}
$('form').onsubmit=async e=>{
 e.preventDefault()
 const q={...p,...Object.fromEntries(new FormData(e.target))},body=JSON.stringify(q)
 const size=new Blob([body]).size
 $('send').disabled=$('close').disabled=true;$('message').textContent='Saving your design… Please wait.';$('result').replaceChildren()
 let ref=''
 try{
 if(size>6000000)throw Error('Project exceeds 6 MB. Remove some uploads or use the file option.')
 const response=await fetch('https://bc-converter-production.up.railway.app/studio/submit',{method:'POST',body,signal:AbortSignal.timeout(55000)})
 if(response.status===429)throw Error('Too many requests. Try again in ten minutes.')
 if(!response.ok)throw Error('The server could not save this project.')
 ref=(await response.json()).ref
 if(!/^BC-[A-Z]{3}-[A-F0-9]{12}$/.test(ref)){ref='';throw Error()}
 $('form').hidden=true;$('message').textContent='Project received · '+ref+'\nKeep this reference. You can also send us an email with the reference below.'
 }catch(err){$('message').textContent='Submission unconfirmed. '+(err.name==='Error'?err.message:'')+'\nDownload your project and attach it manually to an email to beginningconcepts.org@gmail.com.'}
 finally{$('send').disabled=$('close').disabled=false}
 const email=document.createElement('a');email.className='btn primary';email.textContent=ref?'Open email with reference':'Open email draft'
 const summary=['Please quote for my '+kind+' project.',ref||'I will attach my design file.',q.brand,q.contact,q.email,q.phone,q.features.join(', '),q.notes].join('\n')
 email.href='mailto:beginningconcepts.org@gmail.com?subject='+encodeURIComponent('Design request · '+(ref||kind))+'&body='+encodeURIComponent(Array.from(summary).slice(0,950).join(''))
 const download=document.createElement('button');download.textContent='Download project';download.onclick=()=>saveFile({...q,ref},ref||'BC-'+kind)
 $('result').append(download,email)
}
loadDraft()

