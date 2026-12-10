import { ingredientPose } from './ingredient-motion.js?v=orbit-1';
// Photographic fruit follows 3D paths with perspective projection and depth sorting.
// Canvas2D keeps the complete sequence available on devices without WebGL.
const journey=document.querySelector('#scoop-journey'),stage=journey.querySelector('.motion-stage'),art=document.querySelector('#motion-art');
const [backdrop, nextBackdrop] = stage.querySelectorAll('.flavor-backdrop');
const canvas=document.querySelector('#scoop-canvas'),ctx=canvas.getContext('2d');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const flavors=[
 {id:'strawberry',title:'Signature<br><em>Strawberry.</em>',name:'Signature Strawberry',description:'Half a pound of organic, locally grown strawberries in every pint. Watch the fruit become the flavor.',note:'Bright fruit. Real strawberry pieces. Pure nostalgia.',color:'#241018',accent:'#ff719b',path:0},
 {id:'mango',title:'Fresh mango.<br><em>Golden joy.</em>',name:'Fresh Mango',description:'A little tropical escape, one scoop at a time. Big golden pieces meet a beautifully creamy finish.',note:'A sunshine-colored Sugar Mama favorite.',color:'#261b0d',accent:'#ffc66b',path:1},
 {id:'lychee',title:'Raspberry.<br><em>Meet lychee.</em>',name:'Raspberry Lychee',description:'Bright berry meets delicate lychee. Two fruits, one delicious little discovery.',note:'A fruit-filled meeting of sweet and floral.',color:'#281324',accent:'#ff91b8',path:2},
 {id:'dragonfruit',title:'Pomegranate.<br><em>Dragonfruit.</em>',name:'Pomegranate Dragonfruit Sorbet',description:'A jewel-toned fruit pairing with a refreshing sorbet finish. A little bold. A lot to love.',note:'Dairy-free · Flavor availability rotates.',color:'#210e25',accent:'#f778dc',path:3},
 {id:'durian',title:'Fresh durian.<br><em>Pure discovery.</em>',name:'Fresh Durian',description:'A global favorite, handcrafted here. Golden fruit folds into a rich, creamy scoop.',note:'For the flavor explorer in all of us.',color:'#182019',accent:'#c5d785',path:4}
];
const media=matchMedia('(prefers-reduced-motion: reduce)');let reduced=media.matches;
try{reduced||=sessionStorage.getItem('sugar-motion')==='reduced';}catch{}
let target=0,current=0,raf=0,last=0,displayKey='',W=0,H=0,start=0,distance=1;
let buttonSeek=null,seekFrame=0;
const images=new Map();
function asset(name){
 if(images.has(name))return images.get(name);
 const img=new Image();img.onload=()=>{requestTick();};img.onerror=()=>{art.dataset.assetError=name;};
 img.src=`assets/motion/${name}-atlas.png`;images.set(name,img);return img;
}
asset('strawberry');
function preloadOthers(){flavors.forEach(f=>asset(f.id));}document.addEventListener('sugar-intro-ended',preloadOthers,{once:true});setTimeout(preloadOthers,1000);
function requestTick(){if(!raf&&!document.hidden)raf=requestAnimationFrame(tick);}
function measureScroll(){
 const header=document.querySelector('.header').getBoundingClientRect().height;
 start=journey.getBoundingClientRect().top+window.scrollY-header;
 distance=Math.max(1,journey.offsetHeight-stage.offsetHeight);
}
function updateTarget(){
 // Scroll positions can settle asynchronously; only real input cancels a seek.
 target=clamp((window.scrollY-start)/distance);requestTick();
}
function tick(now){
 raf=0;const dt=Math.min(40,now-last||16);last=now;
 current=reduced?target:lerp(current,target,1-Math.exp(-dt/38));
 if(Math.abs(current-target)<.0001)current=target;
 render(current);if(Math.abs(current-target)>.0001)requestTick();
}
// Button navigation has its own gentle pace; direct scrolling keeps its original timing.
function cancelFlavorSeek(){
 if(seekFrame)cancelAnimationFrame(seekFrame);
 seekFrame=0;buttonSeek=null;canvas.dataset.navigation='scroll';
 document.documentElement.classList.remove('flavor-seeking');
}
function advanceFlavorSeek(now){
 seekFrame=0;if(!buttonSeek)return;
 const {origin,destination,started,duration}=buttonSeek;
 const t=clamp((now-started)/duration),eased=t*t*(3-2*t);
 window.scrollTo({top:lerp(origin,destination,eased),behavior:'auto'});
 updateTarget();
 if(t<1)seekFrame=requestAnimationFrame(advanceFlavorSeek);
 else cancelFlavorSeek();
}
function seekFlavor(index){
 document.dispatchEvent(new Event('sugar-navigation-start'));
 cancelFlavorSeek();asset(flavors[index].id);measureScroll();
 const origin=window.scrollY,destination=start+(index+.24)/5*distance;
 if(Math.abs(destination-origin)<1)return;
 document.documentElement.classList.add('flavor-seeking');
 if(reduced){window.scrollTo({top:destination,behavior:'auto'});updateTarget();cancelFlavorSeek();return;}
 const duration=Math.min(4800,2200+Math.abs(destination-origin)/distance*3000);
 buttonSeek={origin,destination,started:performance.now(),duration};
 canvas.dataset.navigation='button';canvas.dataset.seekDuration=String(Math.round(duration));
 seekFrame=requestAnimationFrame(advanceFlavorSeek);
}
// Every fifth of the scroll range is one flavor. Buttons only seek; they never lock it.
function getScene(p){const q=clamp(p)*5,index=Math.min(4,Math.floor(q)),t=p>=1?1:q-index;return{index,t,intro:p<.018,end:false};}
function updateCopy(s){const f=flavors[s.index],key=s.intro?'intro':s.end?'end':f.id;if(key===displayKey)return;displayKey=key;
 document.querySelector('#scene-eyebrow').textContent=s.intro?'HANDCRAFTED IN MILPITAS · SINCE 2012':s.end?'YOUR NEXT HAPPY MOMENT':`0${s.index+1} / FROM FRUIT TO SCOOP`;
 document.querySelector('#hero-title').innerHTML=s.intro?'A little scoop.<br><em>A whole world.</em>':s.end?'Life is sweeter.<br><em>Share a scoop.</em>':f.title;
 document.querySelector('#scene-description').textContent=s.intro?'Made with love. Meant to be savored. Scroll to watch the good stuff go in.':s.end?'Meet us in Milpitas, take home a pint, or bring a little sweetness to your next celebration.':f.description;
 const link=document.querySelector('#scene-link');link.href=s.intro?'#ingredients':'#flavors';link.innerHTML=s.intro?'Discover the craft <span aria-hidden="true">↓</span>':s.end?'Explore the menu <span aria-hidden="true">↓</span>':'See the flavor menu <span aria-hidden="true">↓</span>';
 document.querySelector('#scene-note').textContent=s.intro?'Keep scrolling — all five flavors unfold automatically.':s.end?'Handcrafted happiness, made to share.':f.note;
 document.querySelector('#motion-step').textContent=`0${s.index+1} OF 05 / ${f.name.toUpperCase()}`;
 document.querySelectorAll('[data-scene]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s.index)));
}
function sprite(image,q,x,y,size,angle=0,alpha=1,aspect=1){if(!image?.naturalWidth||alpha<=0)return;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(aspect,1);ctx.globalAlpha=alpha;const w=image.naturalWidth/2,h=image.naturalHeight/2;ctx.drawImage(image,(q%2)*w,Math.floor(q/2)*h,w,h,-size/2,-size/2,size,size);ctx.restore();}
function drawScene(s) {
  if (!W || !H) return;
  const mobile = innerWidth <= 700;
  const position = s.index + s.t;
  const unit = mobile ? Math.min(W/720,H/620)*1.10
    : Math.min(W/720*1.22,H/790*1.22,(H-130)/539);
  const verticalOrigin = mobile ? H/2-390*unit : (H-110-539*unit)/2-90*unit;
  const currentFlavor = flavors[s.index];
  const atlas = asset(currentFlavor.id);
  const cells = currentFlavor.id === 'durian' ? [2,1,2,1,3,3] : [2,1,2,1,2,1];
  const phase = reduced ? .36 : s.t;
  const particles = cells.map((cell, i) => {
    const size = (cell === 3 ? 160 : 146) * (mobile ? .92 : .86);
    const pose = ingredientPose(i, size, phase, currentFlavor.path, mobile ? .72 : 1, s.index === 0);
    return {...pose, cell, atlas};
  }).filter(piece => piece.alpha > .001);
  particles.sort((a,b) => a.z - b.z);
  const drawFruit = p => sprite(p.atlas,p.cell,p.x,p.y,p.size,p.rotation,p.alpha,p.aspect);
  ctx.clearRect(0,0,W,H);
  ctx.save();
  ctx.translate(W / 2 - 360 * unit, verticalOrigin);
  ctx.scale(unit,unit);
  particles.filter(p => p.z < 0).forEach(drawFruit);
  // Crossfade the same registered silhouette across the entire flavor handoff.
  let ready;
  const boundary = Math.round(position);
  if (!reduced && boundary > 0 && boundary < flavors.length && Math.abs(position-boundary) < .19) {
    const mix = smooth(boundary-.19,boundary+.19,position);
    backdrop.dataset.flavor = flavors[boundary-1].id;
    nextBackdrop.dataset.flavor = flavors[boundary].id;
    nextBackdrop.style.opacity = mix;
    ready = window.drawSoftServe(ctx,flavors[boundary].id,flavors[boundary-1].id,mix);
  } else {
    backdrop.dataset.flavor = currentFlavor.id;
    nextBackdrop.style.opacity = 0;
    ready = window.drawSoftServe(ctx,currentFlavor.id);
  }
  if (ready) art.classList.add('ready');
  particles.filter(p => p.z >= 0).forEach(drawFruit);
  ctx.restore();
  canvas.dataset.flavor = currentFlavor.id;
  canvas.dataset.phase = s.t.toFixed(3);
  canvas.dataset.fruitVisible = particles.length;
  canvas.dataset.progress = current.toFixed(4);
}
function render(p){const s=getScene(p),f=flavors[s.index];updateCopy(s);window.renderFlavorType?.(f.id,s.t,reduced);stage.dataset.flavorName=f.name;stage.dataset.flavor=f.id;stage.style.backgroundColor=f.color;stage.style.setProperty('--flavor-accent',f.accent);document.querySelector('#motion-progress-bar').style.width=`${p*100}%`;drawScene(s,p);}
function resize(){W=art.clientWidth;H=art.clientHeight;const dpr=Math.min(devicePixelRatio||1,3,Math.sqrt(8500000/Math.max(1,W*H)));canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);measureScroll();updateTarget();}
function setReduced(v){cancelFlavorSeek();reduced=v;journey.classList.toggle('motion-reduced',v);const b=document.querySelector('#motion-toggle');b.textContent=v?'Enable motion':'Reduce motion';b.setAttribute('aria-pressed',String(v));displayKey='';resize();}
document.querySelector('#motion-toggle').addEventListener('click',()=>{setReduced(!reduced);document.dispatchEvent(new CustomEvent('sugar-motion-change',{detail:{reduced,source:'hero'}}));try{sessionStorage.setItem('sugar-motion',reduced?'reduced':'full');}catch{}});
document.querySelectorAll('[data-scene]').forEach(button=>button.addEventListener('click',()=>seekFlavor(Number(button.dataset.scene))));
// A swipe, wheel, pointer action or navigation key immediately restores manual control.
['wheel','touchstart','pointerdown'].forEach(type=>window.addEventListener(type,cancelFlavorSeek,{passive:true}));
window.addEventListener('keydown',event=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key))cancelFlavorSeek();});
media.addEventListener('change',e=>setReduced(e.matches));
window.addEventListener('scroll',updateTarget,{passive:true});
document.addEventListener('scroll',updateTarget,{capture:true,passive:true});
window.addEventListener('resize',resize,{passive:true});window.addEventListener('pageshow',resize);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelFlavorSeek();else{measureScroll();updateTarget();}});
document.addEventListener('sugar-intro-reset',()=>{cancelFlavorSeek();current=target=0;displayKey='';resize();render(0);});
document.addEventListener('sugar-intro-ended',resize);
document.addEventListener('soft-serve-ready',requestTick);
art.dataset.renderer='perspective-depth-canvas';setReduced(reduced);

document.addEventListener('sugar-navigation-start',cancelFlavorSeek);document.addEventListener('sugar-quick-scroll',cancelFlavorSeek);document.addEventListener('sugar-motion-change',e=>{if(e.detail.source!=='hero')setReduced(e.detail.reduced)});

document.addEventListener('sugar-flavor-request',e=>{if(e.detail.scope==='hero'&&Number.isInteger(e.detail.index)&&e.detail.index>=0&&e.detail.index<5)seekFlavor(e.detail.index);});
