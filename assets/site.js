(()=>{
const nav=document.querySelector('#nav'), menu=document.querySelector('#menu');
function toggle(open){
 nav.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',String(open));
 menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
}
menu.onclick=()=>toggle(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}});
menu.addEventListener('keydown',e=>{if(e.key==='Tab'&&!e.shiftKey&&nav.classList.contains('open')){e.preventDefault();nav.firstElementChild.focus()}});
nav.addEventListener('keydown',e=>{if(e.key==='Tab'&&e.shiftKey&&e.target===nav.firstElementChild&&nav.classList.contains('open')){e.preventDefault();toggle(false);menu.focus()}});
window.addEventListener('pageshow',()=>toggle(false));
document.querySelector('#year').textContent=new Date().getFullYear();
document.querySelector('#share').onclick=()=>document.querySelector('#bc-share-open').click();
function legacy(){
 const route={'#features':'design-studio','#work':'our-work','#about':'about','#contact':'contact','#services':'services'}[location.hash];
 if(route&&document.body.classList.contains('home'))location.replace('/'+route+'/');
}
legacy();window.addEventListener('hashchange',legacy);
})();
