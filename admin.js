(()=>{
const API='https://api.github.com/repos/Applecreaten3d/appys-website/contents/',KEY='appy-admin-token';
let token,cfg,sha,cat,root,armed=0,queue={},gone=new Set(),dirty=false,busy=false;
const enc=new TextEncoder(),b64=u=>{let s='';u=new Uint8Array(u);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function key(p,salt){const k=await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function gh(path,method='GET',body){const r=await fetch(API+path,{method,cache:'no-store',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'},body:body&&JSON.stringify(body)});if(!r.ok)throw Error('GitHub '+r.status+' on '+path);return r.json()}
const h=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const btn=(t,f,c='')=>h('button',{textContent:t,onclick:f,className:c});
const field=(label,obj,k,area)=>h('label',{},label,h(area?'textarea':'input',{value:obj[k]||'',oninput:e=>{obj[k]=e.target.value;dirty=true}}));
const items=w=>{if(!Array.isArray(w.mediaItems)||!w.mediaItems.length)w.mediaItems=w.media?[{media:w.media,mediaType:w.mediaType||'image',name:w.media.split('/').pop()}]:[];return w.mediaItems};
const urls=new Map(),src=m=>{const f=queue[m.media];if(!f)return m.media;if(!urls.has(f))urls.set(f,URL.createObjectURL(f));return urls.get(f)};
function view(m){const v=m.mediaType==='video';const box=h('div',{className:'view',onclick:e=>{if(e.target===box)box.remove()}},h(v?'video':'img',v?{src:src(m),controls:true,autoplay:true}:{src:src(m)}),btn('Close preview',()=>box.remove()));root.append(box)}
function thumb(m){const v=m.mediaType==='video';const t=h(v?'video':'img',v?{src:src(m),muted:true,preload:'metadata'}:{src:src(m),loading:'lazy',alt:'No preview'});t.className='thumb';t.draggable=false;t.onclick=()=>view(m);return t}
async function download(m){try{const r=await fetch(src(m));if(!r.ok)throw 0;const a=h('a',{href:URL.createObjectURL(await r.blob()),download:m.name||m.media.split('/').pop()});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}catch{alert('Could not download this file.')}}
let drag;
function sortable(el,arr,item,handle=el){handle.draggable=true;handle.style.cursor='grab';handle.addEventListener('dragstart',e=>{e.stopPropagation();drag={arr,item};e.dataTransfer.setData('text','')});handle.addEventListener('dragend',()=>drag=null);el.addEventListener('dragover',e=>{if(drag?.arr===arr){e.preventDefault();e.stopPropagation()}});el.addEventListener('drop',e=>{if(drag?.arr!==arr)return;e.preventDefault();e.stopPropagation();const to=arr.indexOf(item);arr.splice(to,0,arr.splice(arr.indexOf(drag.item),1)[0]);drag=null;dirty=true;draw()});return el}
const ICON='assets/favicon.png';
const setIcon=u=>document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]').forEach(l=>l.href=u);
if(window.SITE_CONFIG?.favicon)setIcon(window.SITE_CONFIG.favicon);
async function changeIcon(f){if(!f||!confirm('Replace the website tab icon now?'))return;try{let blob=f;if(f.type!=='image/png'){const b=await createImageBitmap(f),c=h('canvas',{width:b.width,height:b.height});c.getContext('2d').drawImage(b,0,0);blob=await new Promise(r=>c.toBlob(r,'image/png'))}const old=await gh(ICON);await gh(ICON,'PUT',{message:'Change tab icon',sha:old.sha,content:b64(await blob.arrayBuffer())});cfg.favicon=ICON+'?v='+Date.now();dirty=true;setIcon(URL.createObjectURL(blob));alert('Icon uploaded. Now click Publish.')}catch(e){alert('Icon not changed: '+e.message)}}
const iconCard=()=>h('div',{className:'card'},h('h3',{textContent:'Website tab icon'}),h('img',{src:cfg.favicon||ICON,className:'thumb'}),h('label',{},'Change icon (square image)',h('input',{type:'file',accept:'image/*',onchange:e=>changeIcon(e.target.files[0])})),btn('Download current icon',()=>download({media:ICON+'?t='+Date.now(),name:'favicon.png'})));
function shell(){if(root)root.remove();root=h('div',{id:'appy-admin'});const s=h('style',{textContent:`#appy-admin{position:fixed;inset:0;z-index:2147483647;background:#161614f2;color:#eee;font:14px system-ui;overflow:auto;padding:24px;cursor:auto}#appy-admin *{box-sizing:border-box;cursor:auto}#appy-admin button{background:#333;color:#eee;border:0;border-radius:8px;padding:8px 14px;margin:3px;cursor:pointer}#appy-admin .on,#appy-admin .go{background:#d7a188;color:#111}#appy-admin input,#appy-admin textarea{display:block;width:100%;background:#222;color:#eee;border:1px solid #444;border-radius:8px;padding:9px;margin:4px 0 10px}#appy-admin .cols{display:grid;grid-template-columns:minmax(140px,220px) 1fr;gap:20px}#appy-admin .side button{display:block;width:100%;text-align:left}#appy-admin .card{background:#1f1f1d;border-radius:12px;padding:16px;margin-bottom:14px}#appy-admin .file{display:flex;justify-content:space-between;align-items:center;border-top:1px solid #333;word-break:break-all;gap:12px;padding:6px 0}#appy-admin .file span{flex:1}#appy-admin .thumb{width:96px;height:72px;object-fit:cover;background:#000;border-radius:8px;cursor:zoom-in;flex:none}#appy-admin .view{position:fixed;inset:0;z-index:5;background:#000e;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}#appy-admin .view img,#appy-admin .view video{max-width:92vw;max-height:82vh}`});root.append(s);document.body.append(root);['keydown','wheel','touchmove','click','pointerdown'].forEach(t=>root.addEventListener(t,e=>e.stopPropagation()))}
function login(){shell();const saved=localStorage.getItem(KEY),p=h('input',{type:'password',placeholder:'Password'}),t=h('input',{type:'password',placeholder:'GitHub token (first time only)'}),m=h('p');
const go=async()=>{try{if(saved){const o=JSON.parse(saved);token=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(o.iv)},await key(p.value,un(o.salt)),un(o.data)))}else{token=t.value.trim();if(!token||p.value.length<8)return m.textContent='Enter a password (8+ characters) and your token.'}m.textContent='Loading…';await load();if(!saved){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));localStorage.setItem(KEY,JSON.stringify({salt:b64(salt),iv:b64(iv),data:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(p.value,salt),enc.encode(token)))}))}draw()}catch(e){m.textContent=e.name==='OperationError'?'Wrong password.':e.message}};
p.onkeydown=e=>{if(e.key==='Enter')go()};root.append(h('div',{className:'card',style:'max-width:380px;margin:15vh auto'},h('h2',{textContent:'Admin'}),p,...(saved?[]:[t]),btn('Unlock',go,'go'),btn('Close',()=>root.remove()),btn('Reset token',()=>{localStorage.removeItem(KEY);login()}),m));p.focus()}
async function load(){if(cfg&&dirty)return;const f=await gh('site-config.js');sha=f.sha;const text=new TextDecoder().decode(un(f.content.replace(/\n/g,'')));cfg=new Function('window',text+';return window.SITE_CONFIG')({});cfg.works||=[];cfg.categories||=['All',...new Set(cfg.works.map(w=>w.category))];cfg.identity||={};cat=cfg.categories.find(c=>c!=='All')}
function add(w,files){for(const f of files){if(f.size>25e6){alert(f.name+' is over 25 MB and was skipped.');continue}const path='portfolio/media/'+Date.now()+'-'+f.name.replace(/[^\w.-]/g,'_');queue[path]=f;items(w).push({media:path,name:f.name,mediaType:f.type.startsWith('video/')?'video':'image'});dirty=true}draw()}
function drop(list){for(const m of list){if(m.media?.startsWith('portfolio/media/'))gone.add(m.media);delete queue[m.media]}dirty=true}
function draw(){const style=root.firstChild,y=root.scrollTop;root.replaceChildren(style);
const side=h('div',{className:'side'});for(const c of cfg.categories.filter(c=>c!=='All')){const n=cfg.works.filter(w=>w.category===c).reduce((a,w)=>a+items(w).length,0);side.append(sortable(btn(`📁 ${c} (${n})`,()=>{cat=c;draw()},c===cat?'on':''),cfg.categories,c))}
side.append(btn('+ New category',()=>{const n=prompt('Category name');if(n&&!cfg.categories.includes(n)){cfg.categories.push(n);cat=n;dirty=true;draw()}}),btn('👤 Profile',()=>{cat=null;draw()}));
const main=h('div');if(!cat){main.append(h('div',{className:'card'},field('Name',cfg.identity,'name'),field('Subtitle',cfg.identity,'subtitle'),field('Bio',cfg.identity,'bio',true)),iconCard())}else{
for(const w of cfg.works.filter(w=>w.category===cat)){const card=h('div',{className:'card'},field('Project title',w,'title'),field('Description',w,'description',true));
const grip=h('div',{textContent:'⠿ Drag to reorder project'});card.prepend(grip);sortable(card,cfg.works,w,grip);items(w).forEach((m,i)=>card.append(sortable(h('div',{className:'file'},thumb(m),h('span',{textContent:(m.mediaType==='video'?'🎬 ':'🖼 ')+(m.name||m.media)+(queue[m.media]?' (new)':'')}),btn('Download',()=>download(m)),btn('Delete',()=>{drop(w.mediaItems.splice(i,1));w.media='';draw()})),w.mediaItems,m)));
card.append(h('label',{},'Add files',h('input',{type:'file',multiple:true,accept:'image/*,video/*',onchange:e=>add(w,e.target.files)})),btn('Delete project',()=>{if(confirm('Delete this project and its files?')){drop(items(w));cfg.works.splice(cfg.works.indexOf(w),1);draw()}}));main.append(card)}
main.append(btn('+ New project',()=>{cfg.works.push({title:'Untitled',category:cat,description:'',link:'',media:'',mediaItems:[]});dirty=true;draw()}))}
root.append(h('div',{},btn('Publish',publish,'go'),btn('Close',()=>root.remove())),h('div',{className:'cols'},side,main));root.scrollTop=y}
async function publish(){if(busy)return;busy=true;const status=h('h3');root.insertBefore(status,root.children[1]);root.scrollTop=0;
try{for(const [path,file] of Object.entries(queue)){status.textContent='Uploading '+file.name;await gh(path,'PUT',{message:'Add '+file.name,content:b64(await file.arrayBuffer())});delete queue[path]}
for(const w of cfg.works){const f=items(w)[0];w.media=f?f.media:'';w.mediaType=f?f.mediaType:'image';w.asset=''}
status.textContent='Saving content';const r=await gh('site-config.js','PUT',{message:'Update portfolio',sha,content:b64(enc.encode('window.SITE_CONFIG='+JSON.stringify(cfg,null,1)+';'))});sha=r.content.sha;dirty=false;
const used=JSON.stringify(cfg);for(const path of gone){if(!used.includes(path)){try{const f=await gh(path);await gh(path,'DELETE',{message:'Delete '+path,sha:f.sha})}catch(e){console.warn(e)}}gone.delete(path)}
status.textContent='Published. Wait 1–2 minutes, then reload the page.'}catch(e){status.textContent='Not published: '+e.message}busy=false}
addEventListener('keydown',e=>{if(e.key==='F5'&&e.ctrlKey){e.preventDefault();armed=Date.now()}else if(e.key==='Enter'&&Date.now()-armed<5000){e.preventDefault();armed=0;login()}},true);
addEventListener('beforeunload',e=>{if(dirty)e.preventDefault()});
if(location.hash==='#admin')addEventListener('load',login);
})();

(()=>{
const css=document.createElement('style');css.textContent=`body img,body video{-webkit-user-drag:none;-webkit-touch-callout:none;user-select:none}
#appy-view{position:fixed;inset:0;width:100%;height:100%;z-index:2147483646;background:#000;overflow:hidden;cursor:auto}
#appy-view .m{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;cursor:auto}
#appy-view.fit .m,#appy-view video.m.portrait{object-fit:contain}
#works .work--category-gallery{grid-column:1/-1!important;display:block!important;width:100%!important}
#works .category-gallery{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-height:42vh;overflow-y:auto;overscroll-behavior:contain;padding:2px}
#works .category-gallery-item{display:block;aspect-ratio:4/3;overflow:hidden;border-radius:12px;cursor:zoom-in}
#works .category-gallery-item img,#works .category-gallery-item video{width:100%;height:100%;object-fit:cover}
.final-work-panel{background:#e9e5db!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
#appy-view button{position:absolute;z-index:2;background:#0008;color:#fff;border:0;border-radius:40px;padding:12px 18px;font:16px system-ui;cursor:pointer}`;
document.head.append(css);
for(const t of ['contextmenu','dragstart'])addEventListener(t,e=>{if(e.target.closest?.('img,video,.category-gallery-item,#appy-view')&&!e.target.closest('#appy-admin'))e.preventDefault()},true);
const protect=()=>document.querySelectorAll('video').forEach(v=>{if(!v.closest('#appy-admin')){v.setAttribute('controlsList','nodownload noremoteplayback');v.disablePictureInPicture=true}});
new MutationObserver(protect).observe(document.documentElement,{childList:true,subtree:true});protect();
let box,list,n,from;
function touch(el){let z=1,x=0,y=0,moved=0,pinched=false,tap=0,sx=0,sy=0;const p=new Map(),W=()=>innerWidth/2,H=()=>innerHeight/2;el.style.touchAction='none';
const paint=(smooth)=>{el.style.transition=smooth?'transform .25s ease-out':'none';el.style.transformOrigin='center';el.style.transform=`translate(${x}px,${y}px) scale(${z})`};
const limit=()=>{const mx=W()*(z-1),my=H()*(z-1);x=Math.max(-mx,Math.min(mx,x));y=Math.max(-my,Math.min(my,y))};
const zoom=(nz,cx,cy)=>{nz=Math.max(.6,Math.min(8,nz));const k=nz/z;x=cx-W()-(cx-W()-x)*k;y=cy-H()-(cy-H()-y)*k;z=nz};
const pair=()=>{const [a,b]=[...p.values()];return{d:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
el.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;el.setPointerCapture(e.pointerId);p.set(e.pointerId,{x:e.clientX,y:e.clientY});if(p.size===1){sx=e.clientX;sy=e.clientY;moved=0;pinched=false}else pinched=true});
el.addEventListener('pointermove',e=>{const o=p.get(e.pointerId);if(!o)return;const before=p.size===2?pair():null,dx=e.clientX-o.x,dy=e.clientY-o.y;p.set(e.pointerId,{x:e.clientX,y:e.clientY});moved+=Math.abs(dx)+Math.abs(dy);
if(before){const now=pair();zoom(z*now.d/(before.d||1),before.x,before.y);x+=now.x-before.x;y+=now.y-before.y}else if(p.size===1){x+=dx;y+=dy;if(z>1)limit()}paint()});
const up=e=>{if(!p.delete(e.pointerId)||p.size)return;const dx=e.clientX-sx,dy=e.clientY-sy;
if(!pinched&&z===1){if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)&&list.length>1)return step(dx<0?1:-1);if(dy>110&&dy>Math.abs(dx))return close();
if(moved<12){if(Date.now()-tap<300){zoom(2.5,e.clientX,e.clientY);tap=0}else tap=Date.now()}}else if(!pinched&&moved<12){if(Date.now()-tap<300){z=1;tap=0}else tap=Date.now()}
if(z<=1.02){z=1;x=y=0}limit();paint(true)};
el.addEventListener('pointerup',up);el.addEventListener('pointercancel',e=>{p.delete(e.pointerId);if(!p.size){if(z<=1){z=1;x=y=0}paint(true)}})}
function show(dir){const s=list[n],v=s.tagName==='VIDEO',el=document.createElement(v?'video':'img');el.className='m';el.src=s.currentSrc||s.src;if(v){el.controls=el.autoplay=el.loop=el.playsInline=true;el.setAttribute('controlsList','nodownload noremoteplayback');el.disablePictureInPicture=true}
if(v)el.onloadedmetadata=()=>el.classList.toggle('portrait',el.videoHeight>el.videoWidth);box.querySelector('.m')?.remove();box.prepend(el);box.classList.toggle('fit',matchMedia('(pointer:coarse)').matches);if(!v)touch(el);
if(!v){let z=1;box.onwheel=e=>{e.preventDefault();e.stopPropagation();z=Math.min(8,Math.max(.3,z*Math.exp(-e.deltaY*.0015)));if(z<1)box.classList.add('fit');else if(e.deltaY<0)box.classList.remove('fit');el.style.transition='transform .15s ease-out';el.style.transformOrigin=`${e.clientX/innerWidth*100}% ${e.clientY/innerHeight*100}%`;el.style.transform=`scale(${z})`}}else box.onwheel=e=>e.preventDefault();
el.animate([{opacity:0,transform:`translateX(${v?0:dir*60}px) scale(${v?1:1.03})`},{opacity:1,transform:'none'}],{duration:450,easing:'cubic-bezier(.2,.8,.2,1)'})}
function close(){if(!box)return;const b=box;box=null;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});b.querySelector('video')?.pause();b.animate([{opacity:1},{opacity:0,transform:`scale(.96)`}],{duration:250}).onfinish=()=>b.remove()}
const step=d=>{n=(n+d+list.length)%list.length;show(d)};
function open(media){close();from=media.getBoundingClientRect();const g=media.closest('.category-gallery-item')?.parentElement;
list=g?[...g.querySelectorAll('.category-gallery-item')].map(i=>i.querySelector('img,video')).filter(Boolean):[media];n=Math.max(0,list.indexOf(media));
document.querySelectorAll('video').forEach(v=>{if(!v.muted)v.pause()});
box=document.createElement('div');box.id='appy-view';
const add=(t,style,f)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText=style;b.onclick=e=>{e.stopPropagation();f()};box.append(b)};
add('✕','top:20px;right:20px',close);add('Fit / Fill','top:20px;left:20px',()=>box.classList.toggle('fit'));
if(list.length>1){add('‹','left:20px;top:50%',()=>step(-1));add('›','right:20px;top:50%',()=>step(1))}
box.onpointermove=e=>{if(e.pointerType==='touch')return;const m=box.querySelector('.m');if(m&&m.style.transform)m.style.transformOrigin=`${e.clientX/innerWidth*100}% ${e.clientY/innerHeight*100}%`;if(m&&m.tagName==='IMG')m.style.objectPosition=`${e.clientX/innerWidth*100}% ${e.clientY/innerHeight*100}%`};
box.style.touchAction='none';document.body.append(box);show(0);
box.animate([{clipPath:`inset(${from.top}px ${innerWidth-from.right}px ${innerHeight-from.bottom}px ${from.left}px round 12px)`},{clipPath:'inset(0 0 0 0 round 0)'}],{duration:500,easing:'cubic-bezier(.2,.8,.2,1)'});
box.requestFullscreen?.().catch(()=>{})}
addEventListener('click',e=>{if(e.target.closest('#appy-admin,#appy-view'))return;const item=e.target.closest('.category-gallery-item');const media=item?item.querySelector('img,video'):e.target.closest('#mm img,#mm video');if(!media)return;e.preventDefault();e.stopImmediatePropagation();open(media)},true);
addEventListener('keydown',e=>{if(!box)return;if(e.key==='Escape')close();else if(e.key==='ArrowRight'&&list.length>1)step(1);else if(e.key==='ArrowLeft'&&list.length>1)step(-1);else return;e.preventDefault();e.stopImmediatePropagation()},true);
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)close()});
})();
