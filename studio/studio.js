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
const add=[
['Restaurant','Island Table','A taste of home.','Join us for jerk chicken, garden sides and Sunday lunch.','Our menu|Reservations|Catering','#773620'],
['Fitness','Move Club','Find your rhythm.','Small group workouts and personal coaching in Montego Bay.','Classes|Coaching|Membership','#142937'],
['Boutique','Marigold','Carry something special.','Everyday pieces with a Caribbean spirit.','New arrivals|Collections|Visit us','#813e29'],
['Fragrance','Salt & Grove','Take the coast home.','Discover island-inspired scents.','Collection|Our story|Stockists','#77471f'],
['Entertainment','Play House','Make time for fun.','Plan a party or bring your friends for a games night.','Games|Packages|Opening hours','#462195'],
['Guest house','Villa Sol','Wake up by the sea.','Plan a quiet getaway on the north coast.','Rooms|Local experiences|Book a stay','#105366'],
['Weddings','Petal & Palm','Your day, beautifully planned.','Celebrations from intimate garden ceremonies to seaside receptions.','Planning|Flowers|Meet us','#74445a'],
['Tutoring','Bright Steps','Learn at your pace.','One-to-one lessons for students across Jamaica.','Subjects|Teachers|Schedule','#234487'],
['Coaching','Next Chapter','Make your next move.','Personal coaching for entrepreneurs.','Sessions|Workshops|Contact','#493066'],
['Landscaping','Green Yard','Make room for nature.','Design and maintain your own tropical retreat.','Gardens|Maintenance|Consultations','#285538'],
['Catering','The Lunch Box','Lunch is sorted.','Fresh menus for offices, birthdays and family gatherings.','Menu|Group orders|Delivery','#723720'],
['Creative agency','Frame Studio','Give your brand a voice.','Photography and creative direction for local brands.','Portfolio|Our process|Request a shoot','#21324b'],
['Charity','Helping Hands','Share what you can.','Join neighbours supporting local gardens and food drives.','Our projects|Volunteer|Donate','#204f45']]
const blank=presets.pop();presets.push(...add,blank)
const tiles=[0,1,2,4,3,5,6,7,8,9,10,11,12,13,14,15,3,9,7,5,6,11,8,6,null]
const looks=['cinema','arch','magazine','cover','split','bold','postcard','portrait','stripe','arch','stripe','postcard','stripe','magazine','portrait','cinema','center','cover','split','portrait','arch','bold','magazine','postcard','split']
const styles={cinema:'Photo backdrop',arch:'Arch',split:'Side by side',magazine:'Magazine',portrait:'Circle',stripe:'Slant',center:'Centred',cover:'Full cover',bold:'Bold colour',postcard:'Postcard'}
const subjects=[
[0,'Hospitality','Welcome every guest','Help visitors feel at home.','Ask about their plans before suggesting an activity.','What should you ask about?','Their plans\nYour favourite trip'],
[5,'Business','Know your customer','Learn to listen before you sell.','Start by asking about a problem the customer needs to solve.','What should you learn first?','The customer’s needs\nThe colour of their office'],
[1,'Baking','Decorating a cake','Get ready for your first layer cake.','Let the cake cool before spreading the icing.','When should you ice the cake?','After it cools\nStraight from the oven'],
[8,'Photography','Frame your first photo','Practise simple composition.','Check the edges of the frame for distractions before taking the photo.','What should you check?','The edges of the frame\nThe price of the camera'],
[6,'Gardening','Start a kitchen garden','Find the right spot for your herbs.','Notice which parts of your yard get morning sun.','What should you observe?','Sunlight\nThe garden gate'],
[7,'Study skills','Plan your week','Build a short study routine.','Choose a specific task for your first study session.','What is a clear task?','Read chapter one\nDo something later']]
const stores=[[14,'Fragrance','Golden Hour|Sea Mist|Wild Ginger',4200],[1,'Bakery','Chocolate cake|Birthday cake|Cupcake box',3500],[13,'Boutique','Weekend bag|Tote bag|Mini clutch',5400],[11,'Restaurant','Jerk chicken|Lunch special|Family platter',1250],[12,'Fitness','Day pass|Training session|Monthly pass',1800],[9,'Flowers','Bridal bouquet|Table arrangement|Garden bouquet',6000]]
const gameSets=[['All games',games],['Sports & racing',[games[0],games[5],games[9],games[10]]],['Puzzles',[games[7],games[8],games[12]]],['Adventure',[games[3],games[4],games[11]]]]
const titles={website:'website',shop:'store',course:'course',arcade:'arcade'}
const palette=['#153758','#2256b4','#075e50','#682c92','#9a365d','#9c451d','#222222','#957124']
function layout(q,l){q.design=2;q.layout=['split','cover','center','bold'].includes(l)?l:'split';q.look=q.layout===l?'':l}
function make(i){
 const n=kind==='course'?subjects[i][0]:kind==='shop'?stores[i][0]:kind==='arcade'?15:i
 const q=fresh(kind,n)
 q.tile=tiles[n];q.scale=1;q.curve=2;q.color=presets[n][5];q.font=[5,7,10,12,15].includes(n)?'1':'0'
 layout(q,looks[n])
 if(kind==='website'){q.pages='together';q.items.forEach((r,j)=>{if(!r.text)r.text=detailsFor(n,j)})}
 if(kind==='course'){
 const [,tag,title,description,text,question,answers]=subjects[i]
 Object.assign(q,{tag,title,description,brand:'Island Learning',items:[{title,module:'Getting started',question,text,options:answers,correct:'1'}]})
 }
 if(kind==='shop'){
 const [,tag,items,price]=stores[i]
 Object.assign(q,{brand:presets[n][1],title:presets[n][2],description:presets[n][3],tag,items:items.split('|').map((title,j)=>({title,module:tag,price:price*(j+1),text:'',tile:j?null:tiles[n]}))})
 }
 if(kind==='arcade'){q.items=gameSets[i][1].map(title=>({title}));q.title=gameSets[i][0];q.color=['#38269c','#103b71','#6b277d','#16585d'][i];layout(q,['cinema','stripe','postcard','bold'][i])}
 return q
}
const chosen=q=>q.look||q.layout
const safe=v=>/^#[a-f0-9]{6}$/i.test(v)?v:'#173956'
const photo=q=>typeof q.photo==='string'&&/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(q.photo)?q.photo:Number.isInteger(q.tile)&&q.tile>=0&&q.tile<16?'photos/'+q.tile+'.webp':''
function scene(q,small=false){
 return `<div class="scene ${Object.hasOwn(styles,chosen(q))?chosen(q):'split'} ${small?'compact':''}" style="--t:${safe(q.color)}">${photo(q)?`<img alt="" src="${photo(q)}">`:''}<span><small>${esc(String(q.brand||'Your name').slice(0,24))}</small><strong>${esc(String(q.title||'Your headline').slice(0,42))}</strong><i></i></span></div>`
}
let saved=false,inGallery=true,group=0,selected=0,noticeTimer
function notify(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('toast').hidden=true,3800)}
function menu(show){$('drawer').hidden=!show;$('menu').setAttribute('aria-expanded',show)}
$('menu').onclick=()=>menu($('drawer').hidden)
document.addEventListener('click',e=>{if(!e.target.closest('header'))menu(false)})
function gallery(){
 inGallery=true;menu(false);$('work').hidden=true;$('gallery').hidden=false;$('undo').hidden=$('redo').hidden=true;$('save').hidden=!saved;$('restart').hidden=true
 const groups=[['All',[]],['Food & shops',[1,11,13,14,21]],['Services',[2,4,5,8,10,12,19,20,22]],['Travel & events',[0,3,9,15,16,17]],['Community',[6,7,18,23]]]
 const choices={website:presets,course:subjects,shop:stores,arcade:gameSets}[kind]
 const name=titles[kind]
 $('gallery').innerHTML=`<div class="splash"><div><div class="eyebrow">${name} designer</div><h1>${kind==='arcade'?'Choose your games.':'Choose a starting design.'}</h1><p>Tap a picture, then add your own words and photos.</p></div><a class="button" href="/${samples[kind]}/" target="_blank" rel="noopener">${kind==='arcade'?'Play the games':kind==='course'?'Try a sample course':kind==='shop'?'Visit a sample store':'View a sample website'} ↗</a></div>
 ${saved?`<div class="resume"><span>Saved on this device<br><b>${esc(p.brand||p.title)}</b></span><button class="primary" id="resume">Continue →</button></div>`:''}
 ${kind==='website'?`<div class="wrap filters">${groups.map(([label],i)=>`<button data-group="${i}" aria-pressed="${i===group}">${label}</button>`).join('')}</div>`:''}
 <div class="cards">${choices.map((a,i)=>{if(group&&!groups[group][1].includes(i))return ''
 const q=make(i);return `<button class="template" data-start="${i}">${scene(q)}<div class="cardfoot">${esc(kind==='arcade'?a[0]:kind==='website'?a[0]:a[1])}<b>Use this →</b></div></button>`}).join('')}</div>`
}
$('gallery').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.group!==undefined){group=+b.dataset.group;gallery();return}
 if(b.dataset.start!==undefined){
 if(saved&&!confirm('Start a new design in place of your saved draft? You can use Undo to bring it back while editing.'))return
 if(saved)record();p=make(+b.dataset.start);saved=true
 }
 go(0)
}
function loadDraft(){
 p=fresh(kind);saved=false;group=0
 try{const q=JSON.parse(localStorage.getItem(key()));if(valid(q)&&q.kind===kind){saved=!!q.design||JSON.stringify(q)!==JSON.stringify(p);p=q}}catch{}
 reset(false)
}
function reset(edit=true){
 menu(false);historyBack=[];future=[];tab=0;last='';$('kind').value=kind;$('demo').href='/'+samples[kind]+'/';$('demo').target='_blank'
 history.replaceState(null,'','?type='+kind)
 if(edit){saved=true;go(0)}else gallery()
}
function steps(){return ['Name','Look',{shop:'Products',course:'Lessons',arcade:'Games',website:'Sections'}[kind],...(kind==='course'?['Certificate']:[]),'Review']}
function go(i){
 menu(false);inGallery=false;tab=i;selected=0;$('work').hidden=false;$('gallery').hidden=true
 for(const id of ['save','undo','redo','restart'])$(id).hidden=false
 draw();update();window.scrollTo(0,0)
}
$('restart').onclick=()=>{persist();gallery();window.scrollTo(0,0)}
$('back').onclick=()=>tab?go(tab-1):$('restart').click()
$('next').onclick=()=>{if(tab===steps().length-1)return $('request').click()
 if(tab===0)for(const k of ['brand','title'])if(!String(p[k]||'').trim()){notify('Please fill in the highlighted box first.');$('controls').querySelector('[data-key='+k+']').focus();return}
 if(!checkStep())return; if(tab===2&&!p.items.length){notify('Please add at least one item first.');return}
 go(tab+1)}
function expand(){const wide=document.body.classList.toggle('wide');$('expand').textContent=wide?'← Keep editing':'Expand ↗';update()}
$('expand').onclick=$('preview').onclick=expand
document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu(false);if(document.body.classList.contains('wide'))expand()}})

function record(id=''){
 if(!id||last!==id||Date.now()-lastTime>750){historyBack.push(p);if(historyBack.length>24)historyBack.shift()}
 last=id;lastTime=Date.now();future=[]
 p={...p,items:p.items.map(x=>({...x}))}
}
function move(a,b){if(!a.length)return;b.push(p);p=a.pop();last='';draw();update()}
$('undo').onclick=()=>move(historyBack,future)
$('redo').onclick=()=>move(future,historyBack)
function persist(){if(!saved)return;
 try{localStorage.setItem(key(),JSON.stringify(p));$('status').textContent='Saved on device'}catch{$('status').textContent='Use Save file · storage full'}
}
function update(){
 mini();revision++;$('undo').disabled=!historyBack.length;$('redo').disabled=!future.length
 clearTimeout(timer);timer=setTimeout(persist,350)
 const data=JSON.stringify({...p,startLesson:0,showCert:kind==='course'&&tab===3}).replaceAll('<','\\u003c')
 $('frame').srcdoc=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body><script>(${render.toString()})(${data})<\/script>`
}
window.addEventListener('pagehide',persist)
$('kind').onchange=e=>{persist();kind=e.target.value;loadDraft()}
$('size').onchange=e=>$('frame').style.maxWidth=e.target.value
function field(k,label,type='',i=-1){
 let value=(i<0?p:p.items[i])[k]??'',data=`data-key="${k}" data-i="${i}"`
 let html=Array.isArray(type)?`<select ${data}>${type.map(([v,t])=>`<option value="${v}" ${v==value?'selected':''}>${t}</option>`).join('')}</select>`:
 type==='area'?`<textarea rows="4" maxlength="15000" ${data}>${esc(value)}</textarea>`:
 type==='image'||type==='pdf'?`<input type="file" accept="${type==='pdf'?'application/pdf':'image/*'}" ${data}>${value?`<button data-clear="${k}" data-i="${i}">Remove upload</button>`:''}`:
 `<input ${data} type="${type||'text'}" maxlength="200" min="${k==='tries'||k==='correct'?1:0}" ${k==='pass'?'max="100"':''} value="${esc(value)}">`
 return `<label>${label}${html}</label>`
}
function pick(k,label,i=-1){
 const q=i<0?p:p.items[i],v=q[k],image=photo({photo:v})
 return `<label class="upload">${image?`<img alt="" src="${image}">`:'＋ '}${v?'Change': 'Add'} ${label}<input type="file" data-key="${k}" data-i="${i}" accept="${k==='pdf'?'application/pdf':'image/*'}"></label>${v?`<button data-clear="${k}" data-i="${i}">Remove ${label}</button>`:''}`
}
function buttons(k,values){
 return `<div class="wrap">${values.map(([v,t])=>`<button data-choice="${k}" data-value="${v}" aria-pressed="${p[k]==v}">${t}</button>`).join('')}</div>`
}
function box(label,inside){return `<details><summary>${label}</summary>${inside}</details>`}
function draw(){
 const course=kind==='course',shop=kind==='shop',arc=kind==='arcade',unit=course?'lesson':shop?'product':'section'
 const names=steps()
 $('progress').style.width=(tab+1)*100/names.length+'%'
 $('step').textContent=`Step ${tab+1} of ${names.length} · ${names[tab]}`
 $('next').textContent=tab===names.length-1?'Get a quote':'Next →'
 let h=''
 if(tab===0){
 h=`<h2>Make it yours</h2><p>Tap a box and type your own words. Scroll down to add photos.</p><div id="mini"></div>`+field('brand',course?'Who is teaching this course?':'What is your business called?')+field('title',course?'What is the course called?':'What should visitors see first?')+field('description',course?'What will people learn?':'Introduce yourself in a few words','area')+pick('logo','your logo')+pick('photo','a cover photo')+box('More things you can change',field('tag','Small heading')+field('button','Words on the button')+(kind==='website'?field('url','Link for your button (https://)','url'):'')+field('footer','Message at the bottom')+(!course?field('publicEmail','Public email address','email')+field('whatsapp','WhatsApp number with country code (digits only)','tel'):''))
 }else if(tab===1){
 h=`<h2>Choose your look</h2><p>Try different colours and layouts. Your words and photos stay in place.</p><div id="mini"></div><h3>Main colour</h3><div class="wrap palette">${palette.map((v,j)=>`<button aria-label="${['Navy','Blue','Green','Purple','Berry','Rust','Black','Gold'][j]}" data-choice="color" data-value="${v}" aria-pressed="${p.color===v}" style="--t:${v}"></button>`).join('')}</div>`+box('Mix your own colour',field('color','Choose a colour','color'))+`<h3>Layout</h3><div class="styles">${Object.entries(styles).map(([l,t])=>{const sample={...p,brand:'',title:'Your story',photo:'',tile:p.tile??0};layout(sample,l);return `<button data-choice="layout" data-value="${l}" aria-pressed="${chosen(p)===l}">${scene(sample)}${t}</button>`}).join('')}</div>`+box('Choose another picture',`<div class="photos">${Array.from({length:16},(_,i)=>`<button aria-label="${presets[i][0]}" data-choice="tile" data-value="${i}"><img alt="" src="photos/${i}.webp"></button>`).join('')}</div>`+pick('photo','your own photo'))+box('Lettering, buttons and photos','<p>Lettering</p>'+buttons('font',[[0,'Classic'],[1,'Modern'],[2,'Friendly']])+'<p>Headline size</p>'+buttons('scale',[[0,'Small'],[1,'Medium'],[2,'Large']])+'<p>Button shape</p>'+buttons('curve',[[0,'Square'],[1,'Soft'],[2,'Round']])+'<p>Focus of the picture</p>'+buttons('crop',[['top','Top'],['center','Middle'],['bottom','Bottom']])+(!course?'<p>How to display your content</p>'+buttons('cards',[['grid','Cards'],['plain','Simple'],['list','List']]):''))
 }else if(tab===2&&arc){
 h=`<h2>Pick your games</h2><p>Tick the games you want. Your preview is a list of choices for our team.</p><a href="/arcade/" target="_blank">Try the games ↗</a><div class="wrap"><button id="all">Select all</button><button id="none">Clear selection</button></div>`+games.map((t,i)=>`<label class="check"><input type="checkbox" data-game="${i}" ${p.items.some(x=>x.title===t)?'checked':''}>${t}</label>`).join('')
 }else if(tab===2){
 h=`<h2>${course?'Plan your lessons':shop?'What do you sell?':'What do you offer?'}</h2><p>Tap a ${unit} to change it. Add more below, or keep the examples for now.</p>`
 if(kind==='website')h+=buttons('pages',[['together','One page'],['separate','Separate views']])
 h+=p.items.map((r,i)=>{
 const f=(k,t,y)=>field(k,t,y,i),ans=String(r.options||'').split('\n')
 const quiz=course?`<details ${r.question?'open':''}><summary>Quiz question (optional)</summary>${f('question','Ask a question')}<p>Tick the correct answer.</p>${Array.from({length:Math.max(2,ans.length)},(_,j)=>`<div class="line"><input type="radio" aria-label="Mark answer ${j+1} correct" name="right${i}" data-key="correct" data-i="${i}" value="${j+1}" ${r.correct==j+1?'checked':''}><input style="width:90%" aria-label="Answer ${j+1}" placeholder="Answer ${j+1}" value="${esc(ans[j])}" data-answer="${j}" data-i="${i}"></div>`).join('')}<div class="wrap"><button data-op="answer" data-i="${i}">+ Answer</button><button data-op="true" data-i="${i}">True / False</button><button data-op="clearQuiz" data-i="${i}">Clear quiz</button></div></details>`:''
 return `<details data-row="${i}" class="rowedit" ${selected===i?'open':''}><summary>${i+1}. ${esc(r.title||'New '+unit)}</summary>${f('title',shop?'Product name':course?'Lesson name':'Section name')}${shop?f('price','Price in Jamaican dollars','number'):''}${f('text',course?'What should the learner read?':'Description','area')}${pick('photo','a picture',i)}${quiz}${box('More options',f('module',course?'Module name':shop?'Category':'Small heading')+f('video','Video link (https://)','url')+(course?pick('pdf','a PDF',i):'')+`<div class="wrap"><button data-op="up" data-i="${i}" ${i?'':'disabled'}>↑ Up</button><button data-op="down" data-i="${i}" ${i===p.items.length-1?'disabled':''}>↓ Down</button><button data-op="copy" data-i="${i}">Duplicate</button></div>`)}<button class="danger" data-op="delete" data-i="${i}">Remove ${unit}</button></details>`
 }).join('')+`<button id="add">＋ Add a ${unit}</button>`
 h+=course?box('Quiz settings',field('pass','Pass mark (%)','number')+field('tries','How many attempts?','number')):field('heading','Heading above the '+unit+'s')
 if(shop)h+=field('delivery','How will customers get their items?')+field('payment','How can customers pay?')
 }else if(course&&tab===3){
 h='<h2>Design a certificate</h2><p>Choose a style and add your details. Tap Preview to see the full sample.</p><div id="mini"></div>'+buttons('border',[['classic','Classic'],['modern','Modern'],['seal','Gold'],['night','Midnight'],['ribbon','Ribbon']])+field('cert','Certificate title')+field('wording','Words above the name')+field('learner','Sample learner name')+field('signer','Who signs it?')+pick('signature','a sample signature')
 }else{
 h=`<h2>Ready for a quote?</h2><p>Check your design and tell us what else you need. You can ask for changes later.</p><div class="box"><strong>${esc(p.brand)}</strong><p>${esc(p.title)}</p><button id="review">Preview my ${titles[kind]} ↗</button></div><h3>Optional extras</h3><p>We’ll price these separately before development.</p>`+options[kind].map((t,i)=>`<label class="check"><input type="checkbox" data-feature="${i}" ${p.features.includes(t)?'checked':''}>${t}</label>`).join('')+'<h3>Change something?</h3><div class="wrap">'+names.slice(0,-1).map((t,i)=>`<button data-jump="${i}">${t}</button>`).join('')+'</div><p>Get a quote to send your design to Beginning Concepts. No payment is required.</p>'
 }
 $('controls').innerHTML=h
}

async function upload(file,pdf){
 if(file.size>(pdf?2000000:15000000))throw Error('Choose an image under 15 MB or PDF under 2 MB.')
 if(pdf){if(file.type!=='application/pdf'||await file.slice(0,5).text()!=='%PDF-')throw Error('Choose a PDF.');return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(file)})}
 const b=await createImageBitmap(file),scale=Math.min(1,1440/Math.max(b.width,b.height)),c=document.createElement('canvas')
 c.width=Math.max(1,b.width*scale);c.height=Math.max(1,b.height*scale);c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close()
 return c.toDataURL(file.type==='image/png'?'image/png':'image/jpeg',.83)
}
$('controls').onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset,i=+d.i
 if(b.id==='review')return expand()
 if(d.jump!==undefined)return go(+d.jump)
 if(d.choice){
 record();p.design=2
 if(d.choice==='layout')layout(p,d.value)
 else if(d.choice==='tile'){p.tile=+d.value;delete p.photo;notify('Picture selected. Tap Undo to restore the last one.')}
 else p[d.choice]=d.value
 b.parentNode.querySelectorAll('button[data-choice]').forEach(x=>x.setAttribute('aria-pressed',x===b))
 if(['tile','color','layout'].includes(d.choice))draw()
 update();return
 }
 if(d.clear){record();delete (i<0?p:p.items[i])[d.clear];if(i>=0)selected=i}
 else if(b.id==='all'||b.id==='none'){record();p.items=b.id==='all'?games.map(title=>({title})):[]}
 else if(d.op||b.id==='add'){
 if((b.id==='add'||d.op==='copy')&&p.items.length>=100)return notify('You have reached 100 items.')
 record();selected=i
 const r=p.items[i]
 if(b.id==='add'){p.items.push({title:'',text:'',correct:1,price:0});selected=p.items.length-1}
 else if(d.op==='delete'){p.items.splice(i,1);selected=-1;notify('Removed. Tap Undo to bring it back.')}
 else if(d.op==='copy'){selected=i+1;p.items.splice(selected,0,{...r})}
 else if(d.op==='answer'){r.options=(r.options||'\n')+'\n'}
 else if(d.op==='true'){r.options='True\nFalse';r.correct=1}
 else if(d.op==='clearQuiz'){r.question='';r.options='';r.correct=1}
 else {selected=i+(d.op==='up'?-1:1);p.items.splice(selected,0,...p.items.splice(i,1))}
 }else return
 draw();update()
 const row=$('controls').querySelector('[data-row="'+selected+'"]')
 if(row){if(['answer','true'].includes(d.op))row.querySelector('details').open=true;else row.scrollIntoView({block:'start'})}
}
$('controls').oninput=async e=>{
 const t=e.target,d=t.dataset,i=+d.i
 if(d.feature!==undefined){record();const v=options[kind][+d.feature];p.features=t.checked?[...p.features,v]:p.features.filter(x=>x!==v)}
 else if(d.game!==undefined){record();const title=games[+d.game];p.items=t.checked?[...p.items,{title}]:p.items.filter(x=>x.title!==title)}
 else if(d.answer!==undefined){record(i+'answer'+d.answer);const a=String(p.items[i].options||'').split('\n');a[+d.answer]=t.value;p.items[i].options=a.join('\n')}
 else if(d.key){
 let v=t.value
 if(t.type==='file'){
 if(!t.files[0])return
 const rev=revision
 try{v=await upload(t.files[0],d.key==='pdf');if(rev!==revision||!t.isConnected)throw Error('The draft changed. Select your file again.')}catch(err){notify(err.message||'Could not open file');return}
 }
 record(i+d.key);(i<0?p:p.items[i])[d.key]=v
 if(i>=0&&d.key==='title')t.closest('[data-row]').querySelector('summary').textContent=(i+1)+'. '+v
 if(t.type==='file'){if(i>=0)selected=i;draw();if(d.key==='pdf')$('controls').querySelector('[data-row="'+i+'"] details:last-of-type').open=true;notify('File added')}
 }else return
 update()
}
function mini(){
 if(!$('mini'))return
 $('mini').innerHTML=tab===3?`<div class="award ${['modern','seal','night','ribbon'].includes(p.border)?p.border:''}" style="--t:${safe(p.color)}"><small>${esc(p.brand)}</small><h3>${esc(p.cert)}</h3>${esc(p.wording)}<strong>${esc(p.learner)}</strong>${esc(p.title)}</div>`:scene(p,true)
}

function checkStep(){
 if(tab!==2)return true
 if(!p.items.length){notify('Choose or add at least one item.');return false}
 function focus(i,key,msg){
 selected=i;draw()
 const f=$('controls').querySelector('[data-row="'+i+'"] [data-key="'+key+'"]')||$('controls').querySelector('[data-key="'+key+'"]')
 if(f){for(let a=f.parentElement;a;a=a.parentElement)if(a.tagName==='DETAILS')a.open=true;f.focus();f.scrollIntoView({block:'center'})}
 notify(msg);return false
 }
 if(kind==='course'&&(!p.pass||+p.pass<0||+p.pass>100))return focus(-1,'pass','Choose a pass mark between 0 and 100.')
 if(kind==='course'&&(!Number.isInteger(+p.tries)||+p.tries<1))return focus(-1,'tries','Allow at least one attempt.')
 for(const [i,r] of p.items.entries()){
 if(!String(r.title||'').trim())return focus(i,'title','Give this item a name, or remove it.')
 if(kind==='shop'&&(r.price===''||!Number.isFinite(+r.price)||+r.price<0))return focus(i,'price','Enter a price of zero or more.')
 if(kind==='course'&&r.question){
 const a=String(r.options||'').split('\n')
 if(a.length<2||a.some(x=>!x.trim())||!Number.isInteger(+r.correct)||+r.correct<1||+r.correct>a.length)return focus(i,'question','Fill in every answer and tick the right one, or clear this quiz.')
 }
 }
 return true
}
$('controls').addEventListener('focusin',e=>{
 const t=e.target
 if(!t.matches('input[type=text],textarea')||t.dataset.touched)return
 t.dataset.touched='yes'
 if(t.value&&[...presets.flat(),...subjects.flat(),...stores.flat(),...gameSets.map(x=>x[0]),'Island Learning','Your brand','Your own arcade'].includes(t.value))requestAnimationFrame(()=>{if(document.activeElement===t)t.select()})
})
$('controls').addEventListener('click',e=>{
 if(tab!==0||!e.target.closest('#mini'))return
 const name=e.target.closest('small')?'brand':'title'
 $('controls').querySelector('[data-key="'+name+'"]').focus()
})
function detailsFor(n,j){
 const lines=[
 [],
 ['Choose your size and favourite flavour for birthdays and celebrations.','Ask about today’s freshly baked treats.','Tell us your date, serving count and design ideas.'],
 ['Choose a hair or skincare service for your next visit.','Get to know the people who will look after you.','Tell us which day works best for you.'],
 ['Ask about appointments and the services our team provides.','Contact reception to check our hours before visiting.','Ask for directions or nearby landmarks.'],
 ['Explore homes and lots ready for viewing.','Tell us your preferred area and monthly budget.','Arrange a viewing with a member of our team.'],
 ['Set priorities for the next quarter.','Simplify how your team handles daily work.','Meet the advisers who will work with you.'],
 ['We bring neighbours together to support families.','Share your time and skills with a local project.','Talk to our team about ways to help.'],
 ['Ask about enrolment and upcoming visits.','Find the right programme for your goals.','Explore clubs, activities and community days.'],
 ['Personal and professional portraits on location.','Photography from the ceremony to the last dance.','Share your date and location to check availability.'],
 ['See how we arrange the garden for different group sizes.','Plan the details around your guest list.','Send your preferred date to check availability.'],
 ['Explore recent building and renovation projects.','Plan a new build, extension or renovation.','Share your location and project size.'],
 ['Try our jerk chicken with rice and peas.','Send your party size and preferred time.','Choose a menu for your next celebration.'],
 ['Join a small group session at your pace.','Book one-to-one time with a trainer.','Choose between a day pass and a monthly plan.'],
 ['Discover the latest additions to our shop.','Browse everyday bags and occasion pieces.','Ask for directions and opening hours.'],
 ['Discover your next everyday scent.','Learn about the places that inspire our fragrances.','Find a shop carrying our collection.'],
 ['Explore our arcade and group challenges.','Choose a party package for your group.','Contact us to plan your next visit.'],
 ['Choose a space for two or bring the family.','Discover beaches and places to eat nearby.','Send your dates and number of guests.'],
 ['Start with a date, guest list and budget.','Select a colour palette and seasonal blooms.','Tell us how you imagine your day.'],
 ['Choose the topics you want to practise.','Meet a tutor who fits your learning style.','Arrange a weekly session.'],
 ['Set a goal for your first coaching session.','Bring your team to a practical group session.','Ask about dates and fees.'],
 ['Plan a welcoming green space.','Arrange regular garden care.','Tell us about your yard and what you want to grow.'],
 ['Pick a favourite from our daily specials.','Order lunch for the whole team.','Check delivery times for your area.'],
 ['See selected campaigns and stories.','From the first idea to the final edit.','Share your idea, budget and date.'],
 ['See where your support makes a difference.','Join a community event near you.','Ask how to contribute supplies.']]
 return lines[n]?.[j]||''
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
 if(localStorage.getItem('bc.studio.v1.'+q.kind)&&!confirm('Replace your saved '+q.kind+' draft with this project?'))return
 persist();kind=q.kind;for(const k of ['contact','phone','email','notes','ref','showCert'])delete q[k]
 p=q;reset()
 }catch{alert('Choose a valid Beginning Concepts project JSON file under 24 MB.')}
}
$('request').onclick=()=>{
 if(!String(p.brand||'').trim()||!String(p.title||'').trim()||!p.items.length)return notify('Check your name, title and list of items.')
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

