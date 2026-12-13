function render(p){
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const img=(v,cls='')=>typeof v==='string'&&/^data:image\/(png|jpeg);base64,[a-zA-Z0-9+/=]+$/.test(v)?`<img class="${cls}" alt="" src="${v}">`:''
const color=/^#[0-9a-f]{6}$/i.test(p.color)?p.color:'#165857'
const rows=Array.isArray(p.items)?p.items.filter(x=>x&&typeof x==='object'):[]
const course=p.kind==='course',shop=p.kind==='shop',arc=p.kind==='arcade'
const layout=['split','cover','center','bold'].includes(p.layout)?p.layout:'split'
const cash=v=>'J$'+Number(v||0).toLocaleString('en-JM',{maximumFractionDigits:2})
const font=['Georgia,serif','system-ui','Trebuchet MS,sans-serif'][+p.font]||'Georgia,serif'
const light=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255).reduce((t,n,i)=>t+[.2126,.7152,.0722][i]*Math.pow((n+.055)/1.055,2.4),0)>.18
const art=`<svg viewBox="0 0 520 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="520" height="460" fill="#f4d5ad"/><circle cx="330" cy="144" r="88" fill="#fffae5"/><path fill="${color}" opacity=".5" d="M0 242Q104 125 200 212T520 168V460H0"/><path fill="${color}" d="M0 172Q150 180 252 268T520 256V460H0"/><path fill="#fff9e5" d="M0 310H520V460H0"/><path fill="${color}" opacity=".72" d="M0 318H520Q500 344 200 375T60 460H0"/><path fill="#112d32" d="M0 0Q140 35 188 148Q104 55 0 58Q101 91 120 184Q60 106 0 92Q52 162 45 229L0 135M520 323Q390 320 315 450L520 395M520 370Q475 360 364 460H520"/></svg>`
document.title=String(p.brand||'Beginning Concepts')
document.body.className=layout
document.body.innerHTML=`<style>
*{box-sizing:border-box}body{margin:0;color:#152833;background:#fffdf8;font:16px/1.55 system-ui;--c:${color};--ink:${light?'#101823':'white'};overflow-wrap:anywhere}header,footer,nav{display:flex;align-items:center;gap:14px;flex-wrap:wrap}header,footer{justify-content:space-between;padding:20px 6%}header strong{font:700 21px ${font};display:flex;align-items:center;gap:10px;max-width:100%}nav{font-size:13px;font-weight:600}a{color:inherit}nav a{text-decoration:none}.logo{width:48px;height:48px;object-fit:contain}main{display:grid;grid-template-columns:1fr 1fr;position:relative;isolation:isolate;align-items:center;background:color-mix(in srgb,var(--c) 9%,#fffdf8)}.intro{padding:12%;min-width:0}.visual{height:100%;min-height:340px;position:relative}.visual>*{position:absolute;width:100%;height:100%;object-fit:cover}.cover main{display:block;color:white;background:#17263a}.cover .visual{position:absolute;inset:0;opacity:.48;z-index:-1;min-height:0}.cover .intro{padding:10% 7%;max-width:850px;text-shadow:0 2px 15px #0009}.center main{display:block;text-align:center}.center .intro{padding:6% 10%}.center .visual{height:320px;margin:0 6%;min-height:0}.bold main{background:var(--c);color:var(--ink)}.bold .intro{order:1}.bold main button{background:#fff;color:#132636}small{letter-spacing:.16em;text-transform:uppercase;font:bold 11px system-ui}h1,h2,h3{font-family:${font};line-height:1.08;margin:16px 0;letter-spacing:-.035em}h1{font-size:clamp(36px,5.4vw,87px)}h2{font-size:clamp(28px,4vw,60px)}h3{font-size:25px}p{white-space:pre-line}button,.action{display:inline-block;font:600 15px system-ui;cursor:pointer;border:none;background:var(--c);color:var(--ink);padding:14px 21px;border-radius:50px;text-decoration:none;margin:6px 0}section{padding:5% 6%}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(235px,100%),1fr));gap:22px}article{border-top:2px solid var(--c);padding:20px 0;min-width:0}article img{width:100%;max-height:420px;object-fit:cover;border-radius:8px}label{display:block;margin:12px 0}footer{background:#132532;color:white}.cert{text-align:center;background:white;color:#142c40;border:10px double var(--c);padding:6%;margin:16px auto;max-width:850px}.modern{border:0;border-left:20px solid var(--c);background:#edf2f5}.seal{border:4px solid var(--c);outline:1px solid var(--c);outline-offset:-13px;background:#fff9e8}.signature{height:62px;max-width:100%;object-fit:contain}input{font:inherit;max-width:100%;padding:8px}video{width:100%}@media(max-width:620px){main{display:block}.intro{padding:40px 6%}.visual{min-height:230px}header{padding:14px 6%}.cert{padding:10% 6%}}@media print{body>*:not(#award){display:none!important}#award{padding:0}.cert{break-inside:avoid}}
</style><header><strong>${img(p.logo,'logo')}${esc(p.brand)}</strong><nav>${!course&&!shop&&!arc?rows.map((r,i)=>`<a href="#row${i}">${esc(r.title)}</a>`).join(''):esc(p.tag)}</nav></header>
<main><div class="intro"><small>${esc(p.tag)}</small><h1>${esc(p.title)}</h1><p>${esc(p.description)}</p><button id="go">${esc(p.button)} ↗</button></div><div class="visual">${img(p.photo)||(shop?'<img alt="Sample product" src="https://beginningconcepts.org/shop/coast.webp">':art)}</div></main><section id="list"></section><section id="award" hidden></section><footer><b>${esc(p.footer)}</b><a href="https://beginningconcepts.org/">Made by Beginning Concepts</a></footer>`
const $=id=>document.getElementById(id),list=$('list')
const go=()=>list.scrollIntoView()
$('go').onclick=()=>{if(!course&&!shop&&/^https:\/\/[^\s]+$/i.test(p.url))window.open(p.url,'_blank','noopener');else go()}
const media=r=>img(r.photo)+(/^https:\/\/[^\s]+$/i.test(r.video)?`<p><a target="_blank" rel="noopener" href="${esc(r.video)}">Watch video ↗</a></p>`:'')+(/^data:application\/pdf;base64,[a-zA-Z0-9+/=]+$/.test(r.pdf)?`<a download="resource.pdf" href="${r.pdf}">Download PDF</a>`:'')
if(course){
 let index=0,marks=0,attempt=1
 function lesson(){
 const r=rows[index]
 if(!r)return
 list.innerHTML=`<small>Lesson ${index+1} of ${rows.length} · ${esc(r.module)}</small><h2>${esc(r.title)}</h2><article>${media(r)}<p>${esc(r.text)}</p></article><form>${r.question?`<h3>${esc(r.question)}</h3>${String(r.options||'').split('\n').map((x,i)=>`<label><input type="radio" name="answer" value="${i+1}" required> ${esc(x)}</label>`).join('')}`:''}<button>${index===rows.length-1?'Finish course':'Next lesson'} →</button></form>`
 list.querySelector('form').onsubmit=e=>{e.preventDefault();if(r.question&&+new FormData(e.target).get('answer')===+r.correct)marks++
 if(++index<rows.length){lesson();go();return}
 const total=rows.filter(x=>x.question).length, score=total?Math.round(100*marks/total):100,pass=score>=Number(p.pass)
 list.innerHTML=`<h2>${pass?'Course complete':'Keep practising'} · ${score}%</h2><p>Pass mark ${esc(p.pass)}% · Attempt ${attempt}</p>`
 if(pass){list.innerHTML+='<label>Your name <input id="learner" maxlength="100"></label><button id="print">Print certificate</button>';certificate(p.learner);$('learner').oninput=e=>certificate(e.target.value);$('print').onclick=()=>window.print()}
 else if(attempt<+p.tries){list.innerHTML+='<button id="retry">Try again</button>';$('retry').onclick=()=>{attempt++;index=marks=0;lesson()}}
 go()}
 }
 function certificate(name){$('award').hidden=false;$('award').innerHTML=`<div class="cert ${['modern','seal'].includes(p.border)?p.border:''}">${img(p.logo,'logo')}<p>${esc(p.brand)}</p><h2>${esc(p.cert)}</h2><p>${esc(p.wording)}</p><h2>${esc(name)}</h2><h3>${esc(p.title)}</h3>${img(p.signature,'signature')}<p>${esc(p.signer)} · ${new Date().toLocaleDateString('en-GB')}</p><small>Sample · For design review</small></div>`}
 lesson();if(p.showCert){certificate(p.learner);$('award').scrollIntoView()}return
}
const bag=rows.map(()=>0)
list.innerHTML=`<h2>${esc(p.heading)}</h2><div class="grid">${rows.map((r,i)=>`<article id="row${i}">${media(r)}<small>${esc(r.module||String(i+1).padStart(2,'0'))}</small><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p>${shop?`<button data-add="${i}">Add · ${cash(r.price)}</button>`:''}</article>`).join('')}</div><div id="cart" aria-live="polite"></div>`
if(shop){
 function cart(){
 $('cart').innerHTML=`<h3>Your bag · ${cash(bag.reduce((s,q,i)=>s+q*Number(rows[i].price),0))}</h3>${rows.map((r,i)=>bag[i]?`<p>${esc(r.title)} × ${bag[i]} <button data-remove="${i}">Remove one</button></p>`:'').join('')}<p>${esc(p.delivery)}</p>${bag.some(Boolean)?'<button id="review">Review demo order</button><p id="checkout"></p>':''}`
 if($('review'))$('review').onclick=()=>$('checkout').textContent='Demo only · '+p.payment+' · No payment or order has been made.'
 }
 list.onclick=e=>{const d=e.target.dataset;if(d.add!==undefined)bag[d.add]++;else if(d.remove!==undefined)bag[d.remove]--;else return;cart()};cart()
}
}
