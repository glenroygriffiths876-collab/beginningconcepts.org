function render(p){
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const img=(v,cls='')=>typeof v==='string'&&/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(v)?`<img class="${cls}" alt="" src="${v}">`:''
const color=/^#[0-9a-f]{6}$/i.test(p.color)?p.color:'#165857'
const rows=Array.isArray(p.items)?p.items.filter(x=>x&&typeof x==='object'):[]
const course=p.kind==='course',shop=p.kind==='shop',arc=p.kind==='arcade'
const layout=['split','cover','center','bold'].includes(p.layout)?p.layout:'split'
const cash=v=>'J$'+Number(v||0).toLocaleString('en-JM',{maximumFractionDigits:2})
const font=['Georgia,serif','system-ui','Trebuchet MS,sans-serif'][+p.font]||'Georgia,serif'
const light=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255).reduce((t,n,i)=>t+[.2126,.7152,.0722][i]*Math.pow((n+.055)/1.055,2.4),0)>.18
const art=`<svg viewBox="0 0 520 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="520" height="460" fill="#f4d5ad"/><circle cx="330" cy="144" r="88" fill="#fffae5"/><path fill="${color}" opacity=".5" d="M0 242Q104 125 200 212T520 168V460H0"/><path fill="${color}" d="M0 172Q150 180 252 268T520 256V460H0"/><path fill="#fff9e5" d="M0 310H520V460H0"/><path fill="${color}" opacity=".72" d="M0 318H520Q500 344 200 375T60 460H0"/><path fill="#112d32" d="M0 0Q140 35 188 148Q104 55 0 58Q101 91 120 184Q60 106 0 92Q52 162 45 229L0 135M520 323Q390 320 315 450L520 395M520 370Q475 360 364 460H520"/></svg>`
const tile=Number.isInteger(p.tile)&&p.tile>=0&&p.tile<32?p.tile:null
const stock=tile===null?'':`<img alt="" src="https://beginningconcepts.org/studio/photos/${tile}.webp">`
const style=['arch','postcard','stripe','portrait','cinema','magazine'].includes(p.look)?p.look:''
const align=['top','center','bottom'].includes(p.crop)?p.crop:'center'
const size=[.8,1,1.22][p.scale]||1
const radius=[0,14,48][p.curve]??48
const extra=p.design===2?`
body{background:#fff;color:#192633}header{padding:17px 5%;background:white}header strong{letter-spacing:-.03em}nav{max-width:72%;line-height:1.5}header nav a:hover{text-decoration:underline}
main{min-height:390px}.visual img{object-position:50% ${align}}.visual{overflow:hidden}.intro{padding:11%}.intro p{max-width:42em;font-size:clamp(16px,1.5vw,21px)}h1{font-size:clamp(34px,5.3vw,86px);font-size:calc(clamp(34px,5.3vw,86px) * ${size});text-wrap:balance;line-height:1.04}button{border-radius:${radius}px}#list article{border:0;border-radius:${Math.min(24,radius)}px;padding:22px;background:color-mix(in srgb,var(--c) 6%,white)}.grid article img{aspect-ratio:4/3}.grid article h3{margin-top:8px}.grid article p{margin-bottom:12px}#list article img{display:block;margin-bottom:14px}footer{background:var(--c);color:var(--ink)}
.arch main{padding:4%;background:color-mix(in srgb,var(--c) 10%,#fff8eb)}.arch .intro{padding:6%}.arch .visual{border-radius:50% 50% 4px 4px;min-height:420px}
.postcard main{padding:4%;background:var(--c);color:var(--ink)}.postcard .visual{order:-1;border:10px solid white;box-shadow:0 12px 25px #0003;transform:rotate(-3deg);margin:4% 5%;height:90%}.postcard #go,.stripe #go{background:var(--ink);color:var(--c)}
.stripe main{background:var(--c);color:var(--ink);grid-template-columns:42% 58%}.stripe .visual{clip-path:polygon(16% 0,100% 0,100% 100%,0 100%)}.stripe h1{text-transform:uppercase;letter-spacing:-.06em;font-weight:900}
.portrait main{background:white;padding:4% 6%}.portrait .visual{border-radius:50%;aspect-ratio:1;width:100%;height:auto;min-height:0;box-shadow:12px 12px var(--c)}
.cinema main{position:relative;display:grid;grid-template-columns:1fr;align-items:end;color:white;min-height:500px;background:#061726}.cinema .visual{position:absolute;inset:0;z-index:-1}.cinema .visual:after,.cover .visual:after{content:'';position:absolute;inset:0;background:linear-gradient(18deg,#071626ed,transparent 90%)}.cinema .intro{max-width:790px;padding:8% 6%}.cinema .intro p{max-width:32em}.cover .visual{opacity:.88}
.magazine main{padding:4% 6%;background:#fff9f1;grid-template-columns:44% 56%}.magazine .visual{order:-1}.magazine .intro{margin-left:-12%;z-index:1;background:#fff9f1;padding:8%}.magazine h1{font-weight:400;font-style:italic}
.center .intro p{margin:20px auto}.center .visual{margin-bottom:4%;border-radius:22px}
${p.cards==='list'?'.grid{display:block}.grid article{margin-bottom:16px;display:flow-root}.grid article img{float:left;width:32%;margin:0 20px 10px 0}':''}
${p.cards==='plain'?'.grid article{padding:20px 0!important;background:transparent!important;border-top:2px solid var(--c)!important;border-radius:0!important}':''}
#award .night{background:#102842;color:#ffebc4;border:10px double #d3ad69}#award .ribbon{border:none;background:linear-gradient(125deg,var(--c) 9%,#fff 9% 91%,var(--c) 91%);box-shadow:0 4px 26px #12294e23}
@media(max-width:620px){header{gap:6px}header nav{max-width:100%;font-size:12px;gap:10px}main{min-height:0}.intro,.arch .intro,.postcard .intro,.portrait .intro,.magazine .intro,.cover .intro{padding:30px 6%;margin:0}.arch .visual,.portrait .visual{min-height:0;aspect-ratio:1.3;width:85%;margin:0 auto 20px}.portrait .visual{aspect-ratio:1}.postcard .visual{margin-bottom:8%}.stripe .visual{clip-path:polygon(0 16%,100% 0,100% 100%,0 100%)}.cinema main{min-height:440px}.cover main{min-height:350px;display:flex}.magazine .visual{min-height:320px}#list{padding:25px 5%}.center .visual{height:240px}.intro p{font-size:16px}#list article{padding:16px}}
`:''

const modern=p.edition===3
const more=modern?`
body{background:#fff}header{gap:12px}nav{max-width:65%;flex-wrap:nowrap;overflow:auto;padding:6px 0}nav a{white-space:nowrap}header strong{line-height:1.15}h1,h2,h3{overflow-wrap:anywhere}main{overflow:hidden}
#list>h2{margin:0 0 .7em}article{scroll-margin-top:18px}#list .grid article{display:flex;flex-direction:column;align-items:start;gap:6px}#list .grid article[hidden]{display:none}#list .grid article p{margin:4px 0 15px}#list .grid article button{margin-top:auto}#list .grid article a{font-weight:bold}
#list .grid article:has(img){padding:0 0 22px;overflow:hidden;background:color-mix(in srgb,var(--c) 5%,white)}
#list .grid article:has(img)>:not(img){margin-left:20px;margin-right:20px}
#list .grid article img{width:100%;object-fit:cover;border-radius:0}
#list .grid article small{padding-top:6px}#list h3{margin:6px 0}
${p.cards==='list'?'.grid article{display:block!important;min-height:140px}.grid article[hidden]{display:none!important}.grid article img{width:30%!important;margin-right:25px!important}.grid article small{display:inline-block;margin-top:20px}':''}
${p.cards==='plain'?'.grid article img{border-radius:12px!important}.grid article>*{margin-left:0!important;margin-right:0!important}':''}
#list .grid .quote{font:italic 24px/1.4 Georgia}#list details{width:100%;padding:12px 0}#list summary{cursor:pointer;font-weight:700;font-size:20px}#list details p{padding:16px 0}
#list form label{padding:14px;border-radius:12px;border:1px solid #d2d9df;cursor:pointer}#list form label:has(input:checked){border-color:var(--c);background:color-mix(in srgb,var(--c) 8%,white)}progress{width:100%;accent-color:var(--c)}
#bag{position:sticky;top:8px;left:95%;z-index:2;box-shadow:0 3px 18px #05142e30}
#cart:not(:empty){padding:22px;border:1px solid #dde3eb;border-radius:18px;margin-top:25px}
${arc?'.grid article{background:linear-gradient(130deg,#171b39,#353170)!important;color:#fff;border-radius:18px!important}.grid article small{color:#73efdd;font-size:16px}.grid article h3{font-family:system-ui}':''}
${p.announcement?'.notice{background:var(--c);color:var(--ink);text-align:center;font-size:14px;padding:9px 5%;font-weight:600}':''}
@media(max-width:650px){nav{max-width:100%}header{display:block}header strong{margin-bottom:4px}.cover main{min-height:420px}#list .grid article img{max-height:260px}.grid article img{float:none;width:100%!important}}
`:''
function detail(r){
 const link=typeof r.link==='string'&&/^https:\/\/[^\s]+$/i.test(r.link)?`<a href="${esc(r.link)}" target="_blank" rel="noopener">${esc(r.action||'Learn more')} ↗</a>`:''
 if(!shop&&!arc&&r.type==='faq')return `<details><summary>${esc(r.title)}</summary><p>${esc(r.text)}</p>${link}</details>`
 if(!shop&&!arc&&r.type==='quote')return `<p class="quote">“${esc(r.text)}”</p><b>— ${esc(r.title)}</b>`
 return `<h3>${esc(r.title)}</h3><p>${esc(r.text)}</p>${r.amount?`<strong>${esc(r.amount)}</strong>`:''}${link}`
}

document.title=String(p.brand||'Beginning Concepts')
document.body.className=layout+' '+style
document.body.innerHTML=`<style>
*{box-sizing:border-box}body{margin:0;color:#152833;background:#fffdf8;font:16px/1.55 system-ui;--c:${color};--ink:${light?'#101823':'white'};overflow-wrap:anywhere}header,footer,nav{display:flex;align-items:center;gap:14px;flex-wrap:wrap}header,footer{justify-content:space-between;padding:20px 6%}header strong{font:700 21px ${font};display:flex;align-items:center;gap:10px;max-width:100%}nav{font-size:13px;font-weight:600}a{color:inherit}nav a{text-decoration:none}.logo{width:48px;height:48px;object-fit:contain}main{display:grid;grid-template-columns:1fr 1fr;position:relative;isolation:isolate;align-items:center;background:color-mix(in srgb,var(--c) 9%,#fffdf8)}.intro{padding:12%;min-width:0}.visual{height:100%;min-height:340px;position:relative}.visual>*{position:absolute;width:100%;height:100%;object-fit:cover}.cover main{display:block;color:white;background:#17263a}.cover .visual{position:absolute;inset:0;opacity:.48;z-index:-1;min-height:0}.cover .intro{padding:10% 7%;max-width:850px;text-shadow:0 2px 15px #0009}.center main{display:block;text-align:center}.center .intro{padding:6% 10%}.center .visual{height:320px;margin:0 6%;min-height:0}.bold main{background:var(--c);color:var(--ink)}.bold .intro{order:1}.bold main button{background:#fff;color:#132636}small{letter-spacing:.16em;text-transform:uppercase;font:bold 11px system-ui}h1,h2,h3{font-family:${font};line-height:1.08;margin:16px 0;letter-spacing:-.035em}h1{font-size:clamp(36px,5.4vw,87px)}h2{font-size:clamp(28px,4vw,60px)}h3{font-size:25px}p{white-space:pre-line}button,.action{display:inline-block;font:600 15px system-ui;cursor:pointer;border:none;background:var(--c);color:var(--ink);padding:14px 21px;border-radius:50px;text-decoration:none;margin:6px 0}section{padding:5% 6%}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(235px,100%),1fr));gap:22px}article{border-top:2px solid var(--c);padding:20px 0;min-width:0}article img{width:100%;max-height:420px;object-fit:cover;border-radius:8px}label{display:block;margin:12px 0}footer{background:#132532;color:white}.cert{text-align:center;background:white;color:#142c40;border:10px double var(--c);padding:6%;margin:16px auto;max-width:850px}.modern{border:0;border-left:20px solid var(--c);background:#edf2f5}.seal{border:4px solid var(--c);outline:1px solid var(--c);outline-offset:-13px;background:#fff9e8}.signature{height:62px;max-width:100%;object-fit:contain}input{font:inherit;max-width:100%;padding:8px}video{width:100%}@media(max-width:620px){main{display:block}.intro{padding:40px 6%}.visual{min-height:230px}header{padding:14px 6%}.cert{padding:10% 6%}}@media print{body>*:not(#award){display:none!important}#award{padding:0}.cert{break-inside:avoid}}
${extra}${more}</style>${p.announcement?`<div class="notice">${esc(p.announcement)}</div>`:''}<header><strong>${img(p.logo,'logo')}${esc(p.brand)}</strong><nav>${!course&&!shop&&!arc?rows.map((r,i)=>`<a href="#row${i}">${esc(r.title)}</a>`).join(''):esc(p.tag)}</nav></header>
<main><div class="intro"><small>${esc(p.tag)}</small><h1>${esc(p.title)}</h1><p>${esc(p.description)}</p><button id="go">${esc(p.button)} ↗</button></div><div class="visual">${img(p.photo)||stock||(shop?'<img alt="Sample product" src="https://beginningconcepts.org/shop/coast.webp">':art)}</div></main><section id="list"></section><section id="award" hidden></section><footer><b>${esc(p.footer)}</b><a href="https://beginningconcepts.org/">Made by Beginning Concepts</a></footer>`
const $=id=>document.getElementById(id),list=$('list')
const go=()=>list.scrollIntoView()
$('go').onclick=()=>{if(!course&&!shop&&/^https:\/\/[^\s]+$/i.test(p.url))window.open(p.url,'_blank','noopener');else go()}
const media=r=>(img(r.photo)||(Number.isInteger(r.tile)&&r.tile>=0&&r.tile<32?'<img alt="" src="https://beginningconcepts.org/studio/photos/'+r.tile+'.webp">':''))+(/^https:\/\/[^\s]+$/i.test(r.video)?`<p><a target="_blank" rel="noopener" href="${esc(r.video)}">Watch video ↗</a></p>`:'')+(/^data:application\/pdf;base64,[a-zA-Z0-9+/=]+$/.test(r.pdf)?`<a download="resource.pdf" href="${r.pdf}">Download PDF</a>`:'')
if(modern&&course&&!p.showCert){
 const outline=document.createElement('details')
 outline.style.cssText='margin:24px 6% 0;padding:17px;border:1px solid #dde3ed;border-radius:14px'
 outline.innerHTML='<summary style="cursor:pointer;font-weight:700">Course outline · '+rows.length+' lessons</summary><ol>'+rows.map(r=>'<li>'+esc(r.title)+'</li>').join('')+'</ol>'
 list.before(outline)
}
if(course){
 let index=Number.isInteger(p.startLesson)&&rows[p.startLesson]?p.startLesson:0,marks=0,attempt=1
 function lesson(){
 const r=rows[index]
 if(!r)return
 list.innerHTML=`<progress aria-label="Lesson progress" max="${rows.length}" value="${index+1}"></progress><small>Lesson ${index+1} of ${rows.length} · ${esc(r.module)}</small><h2>${esc(r.title)}</h2><article>${media(r)}<p>${esc(r.text)}</p></article><form>${r.question?`<h3>${esc(r.question)}</h3>${String(r.options||'').split('\n').map((x,i)=>`<label><input type="radio" name="answer" value="${i+1}" required> ${esc(x)}</label>`).join('')}`:''}<button>${index===rows.length-1?'Finish course':'Next lesson'} →</button></form>`
 list.querySelector('form').onsubmit=e=>{e.preventDefault();if(r.question&&+new FormData(e.target).get('answer')===+r.correct)marks++
 if(++index<rows.length){lesson();go();return}
 const total=rows.filter(x=>x.question).length, score=total?Math.round(100*marks/total):100,pass=score>=Number(p.pass)
 list.innerHTML=`<h2>${pass?'Course complete':'Keep practising'} · ${score}%</h2><p>Pass mark ${esc(p.pass)}% · Attempt ${attempt}</p>`
 if(pass){list.innerHTML+='<label>Your name <input id="learner" maxlength="100"></label><button id="print">Print certificate</button>';certificate(p.learner);$('learner').oninput=e=>certificate(e.target.value);$('print').onclick=()=>window.print()}
 else if(attempt<+p.tries){list.innerHTML+='<button id="retry">Try again</button>';$('retry').onclick=()=>{attempt++;index=marks=0;lesson()}}
 go()}
 }
 function certificate(name){$('award').hidden=false;$('award').innerHTML=`<div class="cert ${['modern','seal','night','ribbon'].includes(p.border)?p.border:''}">${img(p.logo,'logo')}<p>${esc(p.brand)}</p><h2>${esc(p.cert)}</h2><p>${esc(p.wording)}</p><h2>${esc(name)}</h2><h3>${esc(p.title)}</h3>${img(p.signature,'signature')}<p>${esc(p.signer)} · ${new Date().toLocaleDateString('en-GB')}</p><small>Sample · For design review</small></div>`}
 if(p.showCert){document.querySelector('main').hidden=true;list.hidden=true;document.querySelector('header').style.display='none';document.querySelector('main').style.display='none'}else lesson();if(p.showCert){certificate(p.learner);$('award').scrollIntoView()}return
}
if(p.publicEmail&&/^[^\s@?]+@[^\s@?]+$/.test(p.publicEmail)){
 const a=document.createElement('a');a.href='mailto:'+encodeURIComponent(p.publicEmail);a.textContent=p.publicEmail;document.querySelector('footer').prepend(a)
}
if(/^\d{8,15}$/.test(p.whatsapp)){
 const a=document.createElement('a');a.href='https://wa.me/'+p.whatsapp;a.textContent='WhatsApp us';a.target='_blank';a.rel='noopener';document.querySelector('footer').prepend(a)
}
if(modern&&p.whatsapp&&/^\d{8,15}$/.test(p.whatsapp)&&p.buttonMode==='whatsapp')$('go').onclick=()=>window.open('https://wa.me/'+p.whatsapp,'_blank','noopener')
const bag=rows.map(()=>0)
list.innerHTML=`<h2>${esc(p.heading)}</h2><div class="grid">${rows.map((r,i)=>`<article id="row${i}">${media(r)}<small>${esc(r.module||String(i+1).padStart(2,'0'))}</small>${detail(r)}${shop?`<button data-add="${i}">Add · ${cash(r.price)}</button>`:''}</article>`).join('')}</div><div id="cart" aria-live="polite"></div>`
if(p.pages==='separate'&&!shop&&!arc&&rows.length){
 const grid=list.querySelector('.grid')
 grid.style.display='block'
 const links=[...document.querySelectorAll('nav a')]
 function page(i){
   grid.querySelectorAll('article').forEach((el,j)=>el.hidden=i!==j)
   links.forEach((a,j)=>a.style.textDecoration=j===i?'underline':'none')
 }
 page(0)
 links.forEach((a,i)=>a.onclick=e=>{e.preventDefault();page(i);go()})
 const controls=document.createElement('div')
 rows.forEach((r,i)=>{const b=document.createElement('button');b.textContent=r.title;b.onclick=()=>{page(i);go()};controls.append(b,' ')})
 list.prepend(controls)
}
if(shop){
 const summary=document.createElement('button');summary.id='bag';list.prepend(summary)
 summary.onclick=()=>$('cart').scrollIntoView({block:'center'})
 function cart(){
 summary.textContent='Bag · '+bag.reduce((a,b)=>a+b,0)+' · '+cash(bag.reduce((s,q,i)=>s+q*Number(rows[i].price),0))
 
 $('cart').innerHTML=`<h3>Your bag · ${cash(bag.reduce((s,q,i)=>s+q*Number(rows[i].price),0))}</h3>${rows.map((r,i)=>bag[i]?`<p>${esc(r.title)} × ${bag[i]} <button data-remove="${i}">Remove one</button></p>`:'').join('')}<p>${esc(p.delivery)}</p>${bag.some(Boolean)?'<button id="review">Review demo order</button><p id="checkout"></p>':''}`
 if($('review'))$('review').onclick=()=>$('checkout').textContent='Demo only · '+p.payment+' · No payment or order has been made.'
 }
 list.onclick=e=>{const d=e.target.dataset;if(d.add!==undefined){bag[d.add]++;e.target.textContent='Added ✓ · Add another'}else if(d.remove!==undefined)bag[d.remove]--;else return;cart()};cart()
}
}
