/* Beginning Concepts Learning Studio — original, self-contained vector artwork.
   No remote image services, tracking, licence dependencies or learner information. */
const BCArt=(()=>{
const themes=[
['#102f51','#255a87','#c8e8ed','#ed9c8d','#f1c778','Public health'],
['#18243f','#3f55a2','#cce5ff','#acafff','#8be2d1','AI & digital skills'],
['#193641','#39717a','#e6f1e9','#e9b785','#a8c8c1','Professional development'],
['#245357','#5a9181','#e8f6e8','#f1be84','#b5d5ec','Inclusive education'],
['#172b47','#315b78','#d7effb','#8bd3c8','#edbd80','Digital safety'],
['#553b36','#986a48','#fcead5','#e9b383','#b5cfc5','Service excellence'],
['#302c50','#66548c','#ede8fb','#b8abd7','#efc18e','Leadership'],
['#4c3549','#936b85','#f9e7ed','#e8b9a9','#b8d9d0','Safeguarding'],
['#233c58','#527d9b','#e8f1f8','#95c9cb','#e6bf86','Research & data'],
['#244b43','#45836b','#e5f3e7','#a9d1b6','#efcb88','Programme management']
];
// Each pictogram is a hand-authored diagram in a 120 by 120 coordinate system.
const shapes={
virus:'<circle cx="60" cy="60" r="31" fill="A" opacity=".55"/><circle cx="60" cy="60" r="30" fill="none"/><path d="M60 17v12m0 62v12M17 60h12m62 0h12M30 30l9 9m42 42 9 9m0-60-9 9M39 81l-9 9"/><circle cx="60" cy="17" r="4" fill="B"/><circle cx="103" cy="60" r="4" fill="B"/><circle cx="60" cy="103" r="4" fill="B"/><circle cx="17" cy="60" r="4" fill="B"/><circle cx="50" cy="51" r="6" fill="B"/><circle cx="70" cy="65" r="7" fill="C"/>',
shield:'<path d="M60 14 99 29v30c0 24-16 38-39 50C37 97 21 83 21 59V29Z" fill="A"/><path d="m43 62 12 12 24-29" fill="none" stroke="C" stroke-width="7"/>',
ribbon:'<path d="M61 18c-18 0-28 13-24 27 2 8 10 20 22 34l23 27 14-12-25-30C54 43 53 35 61 30c8-5 16 2 15 10-1 9-14 25-26 39L24 106 12 93l26-31C54 44 58 36 52 31" fill="B" stroke="C" stroke-width="2.5"/><path d="m56 57 12 14" stroke="#fff" stroke-width="3" opacity=".7"/>',
test:'<rect x="27" y="29" width="66" height="73" rx="12" fill="A"/><path d="M42 29V17h36v12M45 54h30m-30 13h21"/><rect x="41" y="79" width="38" height="10" rx="5" fill="B"/><path d="m86 18 12-7m-2 20 14-1" stroke="B"/>',
drop:'<path d="M60 12C47 34 27 56 27 74a33 33 0 0 0 66 0C93 56 73 34 60 12Z" fill="B"/><path d="M42 75c0 10 5 17 14 19" stroke="#fff" opacity=".8" fill="none"/>',
medicine:'<g transform="rotate(-35 60 60)"><rect x="37" y="14" width="46" height="92" rx="23" fill="A"/><path d="M37 60h46v23a23 23 0 0 1-46 0Z" fill="B" stroke="none"/><rect x="37" y="14" width="46" height="92" rx="23" fill="none"/><path d="M47 33v13" stroke="#fff"/></g>',
spiral:'<path d="M16 80c14-59 34 40 49-19s35 34 42-20" fill="none" stroke="B" stroke-width="13"/><path d="M16 80c14-59 34 40 49-19s35 34 42-20" fill="none" stroke="C" stroke-width="2.5"/><circle cx="17" cy="80" r="4" fill="C"/>',
calendar:'<rect x="19" y="25" width="82" height="77" rx="10" fill="A"/><path d="M19 48h82M38 18v17m44-17v17"/><path d="M35 62h10m14 0h10m14 0h4M35 77h10m14 0h10m14 0h4M35 90h10" stroke="C"/><circle cx="83" cy="77" r="9" fill="B" stroke="none"/>',
chat:'<path d="M18 25h70a13 13 0 0 1 13 13v37a13 13 0 0 1-13 13H48L28 105V88H18A13 13 0 0 1 5 75V38A13 13 0 0 1 18 25Z" fill="A"/><path d="M24 45h58M24 58h46M24 71h27"/><path d="m95 9 3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" fill="B" stroke="none"/>',
chip:'<rect x="26" y="26" width="68" height="68" rx="14" fill="A"/><rect x="41" y="41" width="38" height="38" rx="8" fill="B"/><path d="M42 13v13m18-13v13m18-13v13M42 94v13m18-13v13m18-13v13M13 42h13M13 60h13M13 78h13m68-36h13M94 60h13M94 78h13"/><path d="m49 64 11-13 11 13M54 59h12" stroke="C"/>',
search:'<circle cx="49" cy="48" r="29" fill="A"/><circle cx="49" cy="48" r="18" fill="none" opacity=".4"/><path d="m71 70 29 29" stroke="B" stroke-width="13"/><path d="m38 48 8 8 15-18" stroke="C"/>',
lock:'<rect x="23" y="50" width="74" height="56" rx="12" fill="A"/><path d="M38 50V35a22 22 0 0 1 44 0v15" fill="none" stroke-width="9"/><circle cx="60" cy="72" r="7" fill="B"/><path d="M60 78v13"/>',
workflow:'<rect x="12" y="18" width="36" height="30" rx="7" fill="A"/><rect x="72" y="18" width="36" height="30" rx="7" fill="B"/><rect x="42" y="76" width="36" height="30" rx="7" fill="A"/><path d="M48 33h24M30 48v13h30v15m30-28v13H60m-6 21 6 7 11-13" fill="none"/>',
brief:'<rect x="13" y="39" width="94" height="62" rx="11" fill="A"/><path d="M42 39V24h36v15M13 65h94"/><rect x="52" y="59" width="16" height="14" rx="3" fill="B"/><path d="M27 83h16m34 0h16" stroke="C" opacity=".6"/>',
people:'<circle cx="60" cy="27" r="14" fill="B"/><path d="M37 99V65c0-15 10-24 23-24s23 9 23 24v34Z" fill="A"/><circle cx="22" cy="45" r="11" fill="A"/><path d="M5 99V76c0-12 8-18 17-18 8 0 13 4 15 9v32Z" fill="B"/><circle cx="98" cy="45" r="11" fill="A"/><path d="M83 99V67c3-5 7-9 15-9 9 0 17 6 17 18v23Z" fill="B"/><path d="M48 77h24" stroke="C"/>',
scale:'<path d="M60 17v80M30 100h60M23 33h74M60 18l-8 15h16Z" fill="A"/><path d="M30 33 13 70h34Zm60 0L73 70h34Z" fill="B"/><path d="M13 70c4 12 30 12 34 0m26 0c4 12 30 12 34 0" fill="A"/>',
checklist:'<rect x="25" y="19" width="70" height="89" rx="9" fill="A"/><rect x="42" y="10" width="36" height="18" rx="6" fill="B"/><path d="m37 46 6 6 11-13m-17 25 6 6 11-13m-17 25 6 6 11-13M62 47h20M62 65h20M62 83h20"/>',
growth:'<path d="M18 99h88M25 93V67h18v26m9 0V49h18v44m9 0V28h18v65" fill="A"/><path d="m19 53 30-20 17 1 36-24m-18 1 18-1-2 17" stroke="B" stroke-width="5" fill="none"/>',
heart:'<path d="M60 101 17 59C-4 34 27 8 47 29l13 14 13-14c20-21 51 5 30 30Z" fill="B"/><path d="M25 63h20l9-19 12 32 8-13h22" fill="none" stroke="#fff" stroke-width="4"/>',
clock:'<circle cx="60" cy="60" r="43" fill="A"/><circle cx="60" cy="60" r="34" fill="none" opacity=".35"/><path d="M60 31v30l22 12" stroke="C" stroke-width="6"/><circle cx="60" cy="60" r="4" fill="B"/>',
aac:'<rect x="15" y="13" width="90" height="94" rx="13" fill="A"/><rect x="26" y="24" width="34" height="33" rx="6" fill="B"/><rect x="64" y="24" width="30" height="33" rx="6" fill="#fff"/><rect x="26" y="61" width="34" height="32" rx="6" fill="#fff"/><rect x="64" y="61" width="30" height="32" rx="6" fill="B"/><circle cx="43" cy="40" r="9" fill="none"/><path d="M39 42q4 5 8 0M73 48l7-15 7 15M35 77h16m-8-8v16M72 73l7 8 9-13" stroke="C" stroke-width="3.5"/>',
choice:'<rect x="10" y="24" width="45" height="73" rx="10" fill="A"/><rect x="65" y="24" width="45" height="73" rx="10" fill="B"/><circle cx="32" cy="51" r="12" fill="#fff"/><path d="m22 76 7 7 14-16" stroke="C"/><path d="m78 43 20 20m0-20L78 63" stroke="#fff" stroke-width="6"/><path d="M78 81h20" stroke="C"/>',
home:'<path d="m10 53 50-39 50 39v48H10Z" fill="A"/><path d="M0 59 60 11l60 48" stroke="C" stroke-width="7"/><rect x="47" y="69" width="27" height="32" rx="3" fill="B"/><rect x="21" y="61" width="18" height="18" rx="3" fill="#fff"/>',
folder:'<path d="M12 30h35l11 13h50v60H12Z" fill="A"/><path d="M12 47h96M28 68h64m-64 14h38"/><circle cx="94" cy="92" r="16" fill="B"/><path d="m86 92 6 6 9-12" stroke="C"/>',
mail:'<rect x="10" y="25" width="100" height="69" rx="11" fill="A"/><path d="m12 33 48 36 48-36M11 89l35-31m63 31L74 58"/><circle cx="94" cy="89" r="16" fill="B"/><path d="M94 80v10m0 6v1" stroke="C" stroke-width="5"/>',
alert:'<path d="M60 14 111 103H9Z" fill="B"/><path d="M60 43v29m0 13v3" stroke="C" stroke-width="7"/><path d="M15 16h24m-12-8v16m63 2 14-14" stroke="A"/>',
headset:'<path d="M20 64V53a40 40 0 0 1 80 0v11" fill="none" stroke-width="9"/><rect x="12" y="55" width="25" height="35" rx="9" fill="A"/><rect x="83" y="55" width="25" height="35" rx="9" fill="A"/><path d="M95 90v7c0 6-7 10-24 10" fill="none"/><rect x="53" y="100" width="22" height="11" rx="5" fill="B"/>',
book:'<path d="M60 27C44 14 27 15 10 22v80c19-8 36-6 50 4 14-10 31-12 50-4V22c-17-7-34-8-50 5Z" fill="A"/><path d="M60 27v79M22 42h25M22 56h25M22 70h25M73 42h25M73 56h25M73 70h25"/><path d="M85 17v37l8-6 8 6V19" fill="B"/>',
target:'<circle cx="57" cy="63" r="43" fill="A"/><circle cx="57" cy="63" r="29" fill="#fff"/><circle cx="57" cy="63" r="15" fill="B"/><path d="m57 63 47-47m-17 0h17v17" fill="none" stroke="C" stroke-width="7"/>',
network:'<path d="M60 26 21 80m39-54 39 54M21 80h78" stroke="C" stroke-width="5"/><circle cx="60" cy="26" r="19" fill="A"/><circle cx="21" cy="80" r="19" fill="B"/><circle cx="99" cy="80" r="19" fill="A"/><path d="m53 25 5 5 8-9" stroke="C"/>',
report:'<path d="M29 13h43l20 20v74H29Z" fill="A"/><path d="M72 13v20h20M41 48h39M41 60h29"/><path d="M42 93V79h8v14m10 0V72h8v21m10 0V66h8v27" fill="B"/>',
chart:'<path d="M17 14v89h94" fill="none"/><rect x="28" y="65" width="18" height="38" rx="3" fill="A"/><rect x="54" y="48" width="18" height="55" rx="3" fill="B"/><rect x="80" y="26" width="18" height="77" rx="3" fill="A"/><path d="m27 50 34-22 36-9" stroke="C" opacity=".7"/>',
table:'<rect x="12" y="22" width="96" height="78" rx="8" fill="A"/><path d="M12 42h96M12 62h96M12 81h96M44 22v78M76 22v78"/><rect x="45" y="63" width="30" height="17" fill="B" stroke="none"/><path d="m52 71 5 4 11-9" stroke="C"/>',
cycle:'<path d="M94 36a40 40 0 1 0 5 44" fill="none" stroke="A" stroke-width="16"/><path d="m80 17 22 19-25 12" fill="B" stroke="C"/><path d="m43 60 11 11 22-27" stroke="C" stroke-width="6"/>',
ear:'<path d="M42 76c-9-15-18-24-13-42C35 14 64 9 83 24c16 13 13 35-1 47L65 86c-3 5 0 14-11 17-9 2-16-4-16-13" fill="A"/><path d="M45 47c0-15 20-20 28-8 8 13-6 23-15 29-5 4-5 12-5 14" fill="none"/><path d="M98 35q13 25-2 48" stroke="B" stroke-width="7"/>',
question:'<circle cx="60" cy="60" r="44" fill="A"/><path d="M42 44c1-22 39-23 39 0 0 14-21 16-21 29" stroke="C" stroke-width="9" fill="none"/><circle cx="60" cy="88" r="5" fill="B"/>',
link:'<g transform="rotate(-38 60 60)"><rect x="10" y="40" width="59" height="40" rx="20" fill="A"/><rect x="51" y="40" width="59" height="40" rx="20" fill="B"/><path d="M44 60h32" stroke="C" stroke-width="8"/></g>',
flag:'<path d="M27 108V15" stroke-width="8"/><path d="M30 19h74L85 40l19 23H30Z" fill="B"/><path d="m40 39 9 9 18-20" stroke="C" stroke-width="5"/>'
};
const heroes=[['ribbon','test','medicine'],['chip','chat','workflow'],['brief','people','checklist'],['aac','people','heart'],['shield','lock','mail'],['headset','chat','heart'],['people','target','growth'],['home','shield','heart'],['chart','search','table'],['workflow','chart','cycle']];
const lessonSymbols=[
[['virus','shield'],['drop','link'],['shield','test'],['medicine','calendar'],['spiral','test'],['calendar','search'],['link','test'],['medicine','shield']],
[['chip','chat'],['chat','checklist'],['search','report'],['lock','shield'],['workflow','checklist']],
[['brief','clock'],['chat','ear'],['scale','lock'],['checklist','chat'],['growth','target']],
[['choice','heart'],['ear','clock'],['aac','chat'],['choice','people'],['home','people']],
[['folder','shield'],['lock','shield'],['mail','alert'],['alert','checklist']],
[['headset','ear'],['chat','aac'],['chat','checklist'],['growth','chart']],
[['flag','target'],['people','workflow'],['chat','growth'],['scale','network']],
[['home','shield'],['ear','heart'],['report','alert'],['people','shield']],
[['question','search'],['table','lock'],['chart','search'],['report','chart']],
[['workflow','target'],['target','table'],['table','chart'],['cycle','growth']]
];
function symbol(name,x,y,size,a,b,ink){
 const html=shapes[name]||shapes.book;
 return '<g transform="translate('+x+' '+y+') scale('+size/120+')" fill="none" stroke="'+ink+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+html.replace(/"A"/g,'"'+a+'"').replace(/"B"/g,'"'+b+'"').replace(/"C"/g,'"'+ink+'"')+'</g>';
}
// Human subjects are stylised, inclusive illustrations, not photographs or depictions of patients.
function person(x,y,s,skin,hair,shirt,child=false){
 return '<g transform="translate('+x+' '+y+') scale('+s+')"><ellipse cx="53" cy="188" rx="48" ry="8" fill="#10243a" opacity=".14"/><path d="M20 105q33-20 66 0l12 68H8Z" fill="'+shirt+'"/><path d="M28 170v18m50-18v18" stroke="#1d3343" stroke-width="12" stroke-linecap="round"/><path d="M33 96v18q20 16 40 0V96" fill="'+skin+'"/><ellipse cx="53" cy="66" rx="'+(child?33:30)+'" ry="36" fill="'+skin+'"/><path d="M22 65C2 24 32 10 56 12c25 0 43 14 33 53L79 40q-33 16-52 4Z" fill="'+hair+'"/><circle cx="42" cy="66" r="2.5" fill="#23313a"/><circle cx="65" cy="66" r="2.5" fill="#23313a"/><path d="M44 81q10 9 20 0" stroke="#793f37" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M19 111 8 145l27 8m51-42 10 35-22 8" stroke="'+skin+'" stroke-width="12" fill="none" stroke-linecap="round"/></g>';
}
function panel(x,y,w,h,rx=22){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="#0a1b2b" opacity=".17" transform="translate(0 9)"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="#fff" fill-opacity=".95" stroke="#fff" stroke-opacity=".8" stroke-width="2"/>'}
function cover(i){
 const [dark,mid,pale,a,b]=themes[i],names=heroes[i];let fg='';
 const p=(x,y,w,h)=>panel(x,y,w,h);
 const ic=(name,x,y,size)=>symbol(name,x,y,size,pale,a,dark);
 if(i===0){fg=p(324,96,270,280)+ic('ribbon',378,132,160)+p(126,177,170,186)+ic('test',146,210,130)+p(628,177,172,186)+ic('medicine',650,207,130)+'<path d="M295 275h29m270 0h34" stroke="'+b+'" stroke-width="5" stroke-dasharray="6 8"/>'}
 else if(i===1){fg=p(155,105,650,288)+'<rect x="172" y="122" width="616" height="254" rx="12" fill="'+dark+'"/><circle cx="192" cy="140" r="4" fill="'+a+'"/><circle cx="207" cy="140" r="4" fill="'+b+'"/><circle cx="222" cy="140" r="4" fill="'+pale+'"/><path d="M320 260H640M480 180v140" stroke="'+b+'" stroke-width="3" opacity=".5"/>'+ic('chip',381,157,198)+ic('chat',200,178,135)+ic('workflow',625,178,135)+'<path d="m120 393h720l-35 23H155Z" fill="'+pale+'"/>'}
 else if(i===2||i===6){fg='<rect x="130" y="112" width="700" height="256" rx="24" fill="'+pale+'" opacity=".9"/><path d="M180 146h600v115H180Z" fill="#fff" opacity=".85"/>'+ic(i===6?'target':'checklist',390,139,130)+person(212,163,1.06,'#a76c4e','#222c39',mid)+person(554,157,1.1,'#e8b390','#57362d',a)+'<ellipse cx="480" cy="354" rx="260" ry="29" fill="'+dark+'" opacity=".8"/><rect x="417" y="285" width="126" height="61" rx="6" fill="#fff"/>'+ic(i===6?'growth':'brief',437,293,81)}
 else if(i===3){fg='<rect x="110" y="110" width="740" height="277" rx="34" fill="'+pale+'" opacity=".95"/>'+person(207,156,1.12,'#8f563f','#29292b',mid)+person(628,181,.94,'#d39a71','#3c2927',b,true)+p(352,155,256,181)+ic('aac',388,171,142)+'<path d="M328 224q-19-16-38-8M626 244q20-17 38-5" stroke="'+dark+'" stroke-width="3" stroke-dasharray="5 6" fill="none"/><circle cx="695" cy="141" r="15" fill="'+a+'"/><circle cx="267" cy="140" r="9" fill="'+b+'"/>'}
 else if(i===4){fg=p(230,123,500,279)+ic('shield',360,130,245)+p(124,217,161,163)+ic('lock',141,231,127)+p(675,217,161,163)+ic('mail',692,231,127)+'<path d="M286 263h50m289 0h50" stroke="'+b+'" stroke-width="5" stroke-dasharray="6 7"/>'}
 else if(i===5){fg='<rect x="122" y="122" width="716" height="260" rx="30" fill="'+pale+'"/>'+person(213,172,1.05,'#9b6245','#302b29',mid)+person(630,173,1.05,'#e2ae83','#54382a',b)+p(355,117,250,177)+ic('chat',408,139,144)+'<rect x="156" y="338" width="648" height="44" rx="18" fill="'+dark+'"/>'+ic('headset',157,133,97)+ic('heart',720,126,92)}
 else if(i===7){fg='<rect x="140" y="102" width="680" height="288" rx="38" fill="'+pale+'"/>'+ic('home',337,114,286)+person(197,192,.86,'#bd845e','#282929',mid,true)+person(654,183,.91,'#744832','#242d30',a,true)+ic('shield',428,249,105)}
 else if(i===8){fg=p(142,112,676,280)+'<rect x="158" y="127" width="644" height="38" rx="10" fill="'+pale+'"/><circle cx="182" cy="146" r="6" fill="'+a+'"/><path d="M200 145h122" stroke="'+mid+'" stroke-width="5" stroke-linecap="round"/>'+ic('table',182,177,169)+ic('chart',384,168,206)+ic('search',630,188,142)}
 else{fg=p(132,123,696,259)+ic('workflow',165,168,172)+ic('chart',402,168,172)+ic('cycle',640,168,172)+'<path d="M338 254h58m179 0h59" stroke="'+mid+'" stroke-width="5" stroke-linecap="round" stroke-dasharray="7 7"/>'}
 return wrap(i,fg,960,480);
}
function wrap(i,fg,w,h){
 const [dark,mid,pale,a,b]=themes[i];
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="img"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="'+dark+'"/><stop offset="1" stop-color="'+mid+'"/></linearGradient><pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#fff" opacity=".13"/></pattern></defs><rect width="100%" height="100%" fill="url(#bg)"/><rect width="100%" height="100%" fill="url(#dots)"/><circle cx="'+w*.91+'" cy="'+h*.07+'" r="'+h*.43+'" fill="'+b+'" opacity=".15"/><circle cx="'+w*.08+'" cy="'+h*.93+'" r="'+h*.37+'" fill="'+a+'" opacity=".13"/><path d="M-20 '+h*.73+'Q'+w*.5+' '+h*.18+' '+(w+20)+' '+h*.62+'" fill="none" stroke="#fff" stroke-width="2" opacity=".12"/>'+fg+'</svg>';
}
function lesson(i,j){
 const [dark,mid,pale,a,b]=themes[i],pair=lessonSymbols[i][j],left=pair[0],right=pair[1];
 // Two meaningful visual concepts, with a linking motif, form each lesson illustration.
 const x=j%2===0?182:200,y=j%2===0?37:46;
 const fg=panel(x,y,252,230,28)+panel(526,44,252,230,28)+symbol(left,x+51,y+37,150,pale,a,dark)+symbol(right,576,81,152,pale,b,dark)+'<path d="M441 155H519" stroke="'+b+'" stroke-width="4" stroke-linecap="round" stroke-dasharray="4 9"/><circle cx="480" cy="155" r="16" fill="'+pale+'"/><path d="m475 149 7 6-7 6" stroke="'+dark+'" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="109" cy="88" r="10" fill="'+a+'" opacity=".8"/><circle cx="847" cy="234" r="14" fill="'+b+'" opacity=".8"/>';
 return wrap(i,fg,960,312);
}
const uri=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
return {cover:i=>uri(cover(i)),lesson:(i,j)=>uri(lesson(i,j)),coverAlt:i=>themes[i][5]+' themed illustration',lessonAlt:(i,j)=>lessonSymbols[i][j].map(x=>({aac:'visual communication board',brief:'briefcase',chip:'AI processor',scale:'balance scales',spiral:'spiral bacterium',drop:'blood droplet',ribbon:'awareness ribbon',mail:'message envelope',ear:'listening ear',test:'test kit',people:'group of people',growth:'growth chart',cycle:'improvement cycle',choice:'choice cards'}[x]||x)).join(' and '),counts:lessonSymbols.map(a=>a.length)};
})();
