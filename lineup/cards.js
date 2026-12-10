import { ingredientPose } from '../ingredient-motion.js';
import {flavors,sheetURL} from './flavors.js?v=weekly-2';
const fruitSpecs=[['Raspberry Lychee','lychee',[61,59,610,616]],['Fresh Durian','durian',[66,80,576,579]],['Fresh Mango','mango',[55,78,601,591]],['Signature Strawberry','strawberry',[34,45,620,600]],['Pomegranate Dragonfruit Sorbet','dragonfruit',[53,71,590,604]]];
const fruitColors={durian:'#eeead5',mango:'#f8e6b5',strawberry:'#f4dce3',dragonfruit:'#efd3e5',lychee:'#f2e1e7'};
const all=[...flavors,...fruitSpecs.map(([name,id,bounds])=>({name,id,accent:'#a14c65',color:fruitColors[id],scoop:{sheet:id,cols:2,rows:2,cell:0,bounds},ingredients:[1,2,1,2].map((cell,i)=>({sheet:id,cols:2,rows:2,cell:id==='durian'&&i>1?3:cell,size:140+i*8}))}))];
const images=new Map();const media=matchMedia('(prefers-reduced-motion: reduce)');let reduced=media.matches;try{reduced||=sessionStorage.getItem('sugar-motion')==='reduced'}catch{}
const mounted=new Map();let frame=0;
function request(){if(!frame&&!document.hidden)frame=requestAnimationFrame(tick)}
function asset(sheet){if(images.has(sheet))return images.get(sheet);const img=new Image();images.set(sheet,img);img.onload=request;img.src=sheetURL(sheet);return img;}
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
function mount(card){const name=card.querySelector('h4').textContent,f=all.find(f=>f.name===name),poster=card.querySelector('.product-art');if(!f||!poster)return;const art=document.createElement('div');art.className='menu-motion';art.dataset.flavor=f.id;const canvas=document.createElement('canvas');canvas.setAttribute('role','img');canvas.setAttribute('aria-label',name+' soft serve with its ingredients');art.append(canvas);poster.replaceWith(art);const ctx=canvas.getContext('2d');if(!ctx)return;let W=0,H=0,active=false,replay=0;
function drawIngredient(p){const img=asset(p.sheet);if(!img.naturalWidth||p.alpha<=.001)return;const cw=img.naturalWidth/p.cols,ch=img.naturalHeight/p.rows,pad=Math.min(cw,ch)*.012;ctx.save();ctx.globalAlpha=p.alpha;ctx.translate(p.x,p.y);ctx.rotate(p.rotation);ctx.scale(p.aspect,1);ctx.drawImage(img,p.cell%p.cols*cw+pad,Math.floor(p.cell/p.cols)*ch+pad,cw-pad*2,ch-pad*2,-p.size/2,-p.size/2,p.size,p.size);ctx.restore()}
function render(now) {
  if (!active) return false;
  const rect = art.getBoundingClientRect();
  const phase = reduced ? .42 : replay ? clamp((now-replay)/3500)
    : clamp((innerHeight*.88-rect.top)/(innerHeight*.8+rect.height*.35));
  if (replay && phase >= 1) replay = 0;
  const dpr = Math.min(devicePixelRatio || 1,3);
  W = art.clientWidth;
  H = art.clientHeight;
  if (!W || !H) return false;
  if (canvas.width !== Math.round(W*dpr) || canvas.height !== Math.round(H*dpr)) {
    canvas.width = Math.round(W*dpr);
    canvas.height = Math.round(H*dpr);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,W,H);
  ctx.imageSmoothingQuality = 'high';
  const unit = Math.min(W/660,H/690);
  ctx.save();
  ctx.translate(W/2-360*unit,H/2-355*unit);
  ctx.scale(unit,unit);
  const pieces = f.ingredients.map((ingredient,i) => ({
    ...ingredient,
    ...ingredientPose(i,ingredient.size*.88,phase,smooth(0,.24,phase),smooth(.64,1,phase),W/(2*unit))
  })).sort((a,b) => a.z-b.z);
  pieces.filter(p => p.z<0).forEach(drawIngredient);
  window.drawSoftServe(ctx,f.id);
  pieces.filter(p => p.z>=0).forEach(drawIngredient);
  ctx.restore();
  canvas.dataset.flavor = f.id;
  canvas.dataset.progress = phase.toFixed(3);
  return !!replay && !reduced;
}
const button=card.querySelector('.menu-explore');button.textContent='Replay flavor animation ↻';button.setAttribute('aria-label','Replay '+name+' animation');button.addEventListener('click',e=>{e.stopPropagation();replay=performance.now();request()});
const observer=new IntersectionObserver(entries=>{active=entries[0].isIntersecting;if(active){f.ingredients.forEach(it=>asset(it.sheet));request()}},{rootMargin:'100px'});observer.observe(art);mounted.set(card,{render,dispose:()=>observer.disconnect()});}
function sync(){for(const [card,v] of mounted)if(!card.isConnected){v.dispose();mounted.delete(card)}document.querySelectorAll('#flavor-list .menu-item').forEach(card=>{if(!mounted.has(card))mount(card)});request()}
function tick(now){frame=0;let again=false;for(const v of mounted.values())again=v.render(now)||again;if(again)request()}
new MutationObserver(sync).observe(document.querySelector('#flavor-list'),{childList:true});window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',request);document.addEventListener('sugar-motion-change',e=>{reduced=e.detail.reduced;request()});media.addEventListener('change',e=>{reduced=e.matches;request()});document.addEventListener('visibilitychange',request);document.addEventListener('soft-serve-ready',request);sync();
