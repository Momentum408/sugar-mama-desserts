import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

export async function initializeCakesicle(root){
const canvas = root.querySelector('#cake-scene');
const wrap = root.querySelector('#cake-scene-wrap');
const slider = root.querySelector('#cake-rotation');
const angleLabel = root.querySelector('#cake-angle');
const layerButton = root.querySelector('#cake-layers');
const motionMedia=matchMedia('(prefers-reduced-motion: reduce)');
let reducedMotion=motionMedia.matches;
try{reducedMotion ||= sessionStorage.getItem('sugar-motion')==='reduced';}catch{}

let renderer;
try {
  renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true, powerPreference:'high-performance'});
} catch (e) { throw e; }

renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setClearColor(0x000000,0);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.08;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const roomEnvironment=new RoomEnvironment();
const pmrem=new THREE.PMREMGenerator(renderer);
const environmentTarget=pmrem.fromScene(roomEnvironment,.035);
scene.environment=environmentTarget.texture;scene.environmentIntensity=.48;
roomEnvironment.dispose();pmrem.dispose();
const camera=new THREE.PerspectiveCamera(31,1,0.1,100);
camera.position.set(0,0.1,16);
camera.lookAt(0,0.1,0);
scene.add(new THREE.HemisphereLight(0xfff8f0,0x988b82,.65));
const key=new THREE.DirectionalLight(0xfff4e8,2.25);
key.position.set(-5,7,8);key.castShadow=true;
key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-7;key.shadow.camera.right=7;key.shadow.camera.top=7;key.shadow.camera.bottom=-7;key.shadow.normalBias=.025;scene.add(key);
const fill=new THREE.DirectionalLight(0xf6e9ed,.55);fill.position.set(5,2,4);scene.add(fill);
const rim=new THREE.DirectionalLight(0xffffff,1.65);rim.position.set(3,5,-7);scene.add(rim);
const model=new THREE.Group();scene.add(model);
let seed=92341;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function texture(kind){
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
 g.fillStyle=kind==='wood'?'#d4a16e':kind==='cake'?'#eac789':kind==='cream'?'#fff1d5':'#d6b28a';g.fillRect(0,0,512,512);
 if(kind==='wood'){
  for(let i=0;i<320;i++){let x=rnd()*512;g.strokeStyle=`rgba(108,58,24,${.04+rnd()*.13})`;g.lineWidth=.2+rnd()*1.3;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+Math.sin(i)*4,170,x-3,350,x+4,512);g.stroke();}
 }else if(kind==='cake'){
  for(let i=0;i<13000;i++){let x=rnd()*512,y=rnd()*512,r=.3+rnd()*2.4;g.fillStyle=rnd()<.5?`rgba(112,68,26,${rnd()*.22})`:`rgba(255,247,208,${rnd()*.65})`;g.beginPath();g.ellipse(x,y,r,r*(.6+rnd()),rnd()*3,0,7);g.fill();}
  for(let i=0;i<180;i++){let x=rnd()*512,y=rnd()*512,r=1+rnd()*3;g.fillStyle='#a8793b55';g.beginPath();g.ellipse(x,y,r,r*.6,0,0,7);g.fill();}
 }else if(kind==='cream'){
  for(let i=0;i<100;i++){let y=rnd()*512;g.strokeStyle=`rgba(199,163,113,${rnd()*.12})`;g.lineWidth=.5+rnd()*2;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(160,y+25,350,y-13,512,y+8);g.stroke();}
 }else{
  for(let i=0;i<10000;i++){g.fillStyle=rnd()>.5?'#ffffff12':'#6846220b';g.fillRect(rnd()*512,rnd()*512,1,1);}
 }
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
// High-resolution photographic food surfaces, extracted from the generated material atlas.
const atlasImage=await new THREE.ImageLoader().loadAsync(new URL('./assets/food-materials.png',import.meta.url).href);
function foodTexture(col,row,{repeatY=1,bump=false}={}){
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
 const tw=atlasImage.width/2,th=atlasImage.height/3;
 g.drawImage(atlasImage,col*tw+2,row*th+2,tw-4,th-4,0,0,512,512);
 if(bump){const pixels=g.getImageData(0,0,512,512);for(let i=0;i<pixels.data.length;i+=4){const v=pixels.data[i]*.2126+pixels.data[i+1]*.7152+pixels.data[i+2]*.0722;pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;}g.putImageData(pixels,0,0);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=bump?THREE.NoColorSpace:THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,repeatY);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;
}
const shellTexture=foodTexture(1,2),cakeTexture=foodTexture(0,0,{repeatY:1.85}),creamTexture=foodTexture(1,0,{repeatY:1.6}),woodTexture=texture('wood');
const cakeBump=foodTexture(0,0,{repeatY:1.85,bump:true}),creamBump=foodTexture(1,0,{repeatY:1.6,bump:true});
const berrySkin=foodTexture(0,1),berrySkinBump=foodTexture(0,1,{bump:true}),berryCut=foodTexture(1,1),mangoTexture=foodTexture(0,2),mangoBump=foodTexture(0,2,{bump:true});
const mats={
 shell:new THREE.MeshPhysicalMaterial({color:0xfff8ec,map:shellTexture,roughness:.35,metalness:0,clearcoat:.2,clearcoatRoughness:.30,envMapIntensity:.7}),
 cake:new THREE.MeshStandardMaterial({color:0xfff4dc,map:cakeTexture,bumpMap:cakeBump,bumpScale:.085,roughness:.94,envMapIntensity:.45}),
 cream:new THREE.MeshPhysicalMaterial({color:0xffffff,map:creamTexture,bumpMap:creamBump,bumpScale:.055,roughness:.66,clearcoat:.08,clearcoatRoughness:.45,envMapIntensity:.7}),
 pink:new THREE.MeshPhysicalMaterial({color:0xe78aa5,roughness:.31,clearcoat:.32,clearcoatRoughness:.27,envMapIntensity:1.2}),
 drizzle:new THREE.MeshPhysicalMaterial({color:0xf3dec0,roughness:.42,clearcoat:.12,envMapIntensity:.7}),
 wood:new THREE.MeshStandardMaterial({map:woodTexture,roughness:.85,envMapIntensity:.5}),
 mango:new THREE.MeshPhysicalMaterial({color:0xfff9e3,map:mangoTexture,bumpMap:mangoBump,bumpScale:.012,roughness:.34,clearcoat:.23,clearcoatRoughness:.28,envMapIntensity:.9}),
 berry:new THREE.MeshPhysicalMaterial({color:0xffe9e5,map:berrySkin,bumpMap:berrySkinBump,bumpScale:.012,roughness:.36,clearcoat:.25,clearcoatRoughness:.30,envMapIntensity:1}),
 berryCut:new THREE.MeshPhysicalMaterial({color:0xffffff,map:berryCut,roughness:.45,clearcoat:.18,clearcoatRoughness:.35,envMapIntensity:.85}),
 seed:new THREE.MeshStandardMaterial({color:0xe7ba76,roughness:.6})
};
function roundShape(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;}
function slab(w,h,d,r,mat,bevel=.06){
 const geo=new THREE.ExtrudeGeometry(roundShape(w-2*bevel,h-2*bevel,Math.max(.02,r-bevel)),{depth:Math.max(.01,d-2*bevel),bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:4,steps:1,curveSegments:20});geo.translate(0,0,-Math.max(.01,d-2*bevel)/2);
 planarUV(geo,w,h);const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}
function planarUV(geo,w,h){const p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;for(let i=0;i<p.count;i++){if(Math.abs(n.getZ(i))>.45)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);else if(Math.abs(n.getX(i))>.5)uv.setXY(i,p.getZ(i)/w+.5,p.getY(i)/h+.5);else uv.setXY(i,p.getX(i)/w+.5,p.getZ(i)/w+.5);}return geo;}
function organicSlab(w,h,d,r,mat,amount){
 const geo=new THREE.BoxGeometry(w,h,d,44,84,6);const p=geo.attributes.position;
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const cx=Math.max(-w/2+r,Math.min(w/2-r,x)),cy=Math.max(-h/2+r,Math.min(h/2-r,y));
  const dx=x-cx,dy=y-cy,len=Math.hypot(dx,dy);
  if(len>r){x=cx+dx/len*r;y=cy+dy/len*r;}
  const noise=(Math.sin(x*34+y*27)*Math.sin(y*42-x*23)*.45+Math.sin(x*91+y*74)*.18+Math.cos(x*13-y*16)*.37)*amount;
  if(Math.abs(z)>d*.45)z+=Math.sign(z)*noise;
  p.setXYZ(i,x,y,z);
 }
 geo.computeVertexNormals();planarUV(geo,w,h);
 const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}

const W=2.28,H=4.15,Y=.65;
function layer(name,z,spread){const g=new THREE.Group();g.name=name;g.position.set(0,Y,z);g.userData={z,spread};model.add(g);return g;}
const back=layer('Back coating',-.63,-2.15);
back.add(slab(W,H,.18,.5,mats.shell,.08));
const fruit=layer('Fruit',-.38,-1.1);
const cream=layer('Ice cream',0,0);
cream.add(organicSlab(W-.18,H-.18,.42,.43,mats.cream,.023));
const cake=layer('Cake',.36,.95);
cake.add(organicSlab(W-.18,H-.18,.27,.43,mats.cake,.014));
const front=layer('Front coating',.62,2.05);
front.add(slab(W,H,.18,.5,mats.shell,.08));
const allLayers=[back,fruit,cream,cake,front];
// Thin side edging closes the coating when assembled; it travels with its shell halves.
function rimEdges(parent,forward){
 const outline=roundShape(W-.04,H-.04,.48);const hole=roundShape(W-.20,H-.20,.40);outline.holes.push(new THREE.Path(hole.getPoints(70)));
 const g=new THREE.ExtrudeGeometry(outline,{depth:.66,bevelEnabled:false,curveSegments:20});
 g.translate(0,0,forward?-.66:0);planarUV(g,W,H);const m=new THREE.Mesh(g,mats.shell);m.castShadow=true;m.receiveShadow=true;parent.add(m);
}
rimEdges(front,true);rimEdges(back,false);
const stick=slab(.39,2.55,.13,.18,mats.wood,.025);stick.position.set(0,-2.37,0);model.add(stick);
// The drip cap follows the front shell without changing the vertical stick axis.
const drip=new THREE.Shape();
drip.moveTo(-1.1,1.51);drip.quadraticCurveTo(-1.10,2.04,-.64,2.06);drip.lineTo(.65,2.06);drip.quadraticCurveTo(1.1,2.04,1.1,1.62);drip.lineTo(1.1,.89);drip.bezierCurveTo(1.08,.58,.80,.61,.80,.92);drip.lineTo(.80,1.17);drip.bezierCurveTo(.8,1.36,.56,1.36,.54,1.14);drip.lineTo(.51,.58);drip.bezierCurveTo(.5,.23,.18,.23,.17,.61);drip.lineTo(.17,1.04);drip.bezierCurveTo(.16,1.25,-.06,1.30,-.09,1.06);drip.lineTo(-.13,.91);drip.bezierCurveTo(-.16,.64,-.43,.67,-.46,.93);drip.lineTo(-.49,1.23);drip.bezierCurveTo(-.52,1.42,-.73,1.37,-.76,1.14);drip.bezierCurveTo(-.79,.89,-1.11,.98,-1.1,1.28);drip.closePath();
const dripGeometry=new THREE.ExtrudeGeometry(drip,{depth:.055,bevelEnabled:true,bevelThickness:.038,bevelSize:.035,bevelSegments:4,curveSegments:22});
const pinkCap=new THREE.Mesh(dripGeometry,mats.pink);pinkCap.position.z=.13;pinkCap.castShadow=true;front.add(pinkCap);
// A pink crown wraps over the top so the topping has volume at every angle.
const crown=slab(W-.18,.31,.8,.15,mats.pink,.09);crown.position.set(0,1.91,-.20);front.add(crown);
function addDrizzles(group,z,reverse=false){
 for(let direction of [-1,1]) for(let k=0;k<9;k++){
  const points=[];const base=-2.15+k*.4;
  for(let i=0;i<=36;i++){const x=-1.04+i*2.08/36;const y=base+direction*x*.40;if(y< -1.95||y>1.4)continue;const lowerEdge=Math.abs(y)>1.6?1.00:1.08;if(Math.abs(x)>lowerEdge)continue;points.push(new THREE.Vector3(x,y,z+Math.sin(i*.2+k)*.012));}
  if(points.length<2)continue;const mesh=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),32,.018,6,false),mats.drizzle);mesh.castShadow=true;group.add(mesh);
 }
}
addDrizzles(front,.112);addDrizzles(back,-.112);
const sprinkleColors=[0xe84363,0x529a64,0xffc13a,0xfff6e9,0xb72252,0xee7834];
const sprinkleGeo=new THREE.CapsuleGeometry(.033,.15,3,7);
for(let i=0;i<34;i++){
 const x=(rnd()-.5)*1.83,y=1.21+rnd()*.68;
 const s=new THREE.Mesh(sprinkleGeo,new THREE.MeshStandardMaterial({color:sprinkleColors[i%sprinkleColors.length],roughness:.4}));
 s.position.set(x,y,.255+rnd()*.015);s.rotation.set(rnd()*.18,rnd()*.3,(rnd()-.5)*2.6);s.castShadow=true;front.add(s);
}
// Cut strawberry halves and softly irregular mango pieces replace the primitive fruit grid.
const fruitBase=slab(W-.28,H-.27,.065,.40,mats.cream,.024);fruit.add(fruitBase);
function strawberryHalf(size=1){
 const group=new THREE.Group();
 const outline=new THREE.Shape();
 outline.moveTo(0,-.37);outline.bezierCurveTo(-.10,-.34,-.28,-.13,-.29,.08);outline.bezierCurveTo(-.31,.27,-.17,.36,0,.29);outline.bezierCurveTo(.17,.36,.31,.27,.29,.08);outline.bezierCurveTo(.28,-.13,.10,-.34,0,-.37);
 const geo=new THREE.ExtrudeGeometry(outline,{depth:.16,bevelEnabled:true,bevelThickness:.035,bevelSize:.025,bevelSegments:5,curveSegments:24});geo.translate(0,0,-.08);
 const p=geo.attributes.position,uv=geo.attributes.uv;
 for(let i=0;i<p.count;i++){uv.setXY(i,p.getX(i)/.66+.5,p.getY(i)/.80+.5);}
 const flesh=new THREE.Mesh(geo,[mats.berryCut,mats.berry]);flesh.castShadow=true;flesh.receiveShadow=true;group.add(flesh);
 group.scale.setScalar(size);return group;
}
function mangoChunk(size=1){
 const shape=new THREE.Shape();shape.moveTo(-.22,-.15);shape.lineTo(-.14,.20);shape.quadraticCurveTo(.01,.24,.18,.14);shape.lineTo(.22,-.08);shape.quadraticCurveTo(.08,-.23,-.22,-.15);
 const geo=new THREE.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:true,bevelThickness:.026,bevelSize:.025,bevelSegments:4,curveSegments:10});geo.translate(0,0,-.06);
 const p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/.52+.5,p.getY(i)/.52+.5);
 const m=new THREE.Mesh(geo,mats.mango);m.scale.set(size,size*(.85+rnd()*.25),size);m.castShadow=true;m.receiveShadow=true;return m;
}
const pieces=[];
for(let row=0;row<6;row++)for(let col=0;col<3;col++){
 const isBerry=(row+col)%3!==1;
 const piece=isBerry?strawberryHalf(.77+rnd()*.18):mangoChunk(1.05+rnd()*.20);
 const x=-.67+col*.65+(rnd()-.5)*.16;
 const y=-1.52+row*.60+(rnd()-.5)*.13;
 piece.position.set(x,y,.045+(rnd()-.5)*.035);
 piece.rotation.set((rnd()-.5)*.15,(rnd()-.5)*.3,(rnd()-.5)*.8);
 fruit.add(piece);pieces.push(piece);
}
// Small edge pieces prevent a repeated checkerboard appearance.
for(let i=0;i<9;i++){const chunk=mangoChunk(.48+rnd()*.25);chunk.position.set((rnd()-.5)*1.65,-1.58+rnd()*3.1,.11);chunk.rotation.set(.1,rnd()*.4,rnd()*3);fruit.add(chunk);}

// Contact shadow is rendered independently, keeping the upright silhouette grounded.
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;const sg=shadowCanvas.getContext('2d');const gradient=sg.createRadialGradient(64,64,4,64,64,64);gradient.addColorStop(0,'rgba(77,40,24,.24)');gradient.addColorStop(1,'rgba(77,40,24,0)');sg.fillStyle=gradient;sg.fillRect(0,0,128,128);
const shadow=new THREE.Mesh(new THREE.PlaneGeometry(3.6,.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));shadow.position.set(0,-3.85,-.5);scene.add(shadow);

let progress=0,targetRotation=0,currentRotation=0,currentExplosion=0,manualOpen=null,lastChapter=-1,dragging=false,pointerStart=0,rotationStart=0,dragMoved=false,manualRotation=false;
let active=false,renderFrame=0,lastTime=0;
const stage=root.querySelector('.cakesicle-stage');
const chapters=[
 ['Love at first sprinkle.','Pink topping, a delicate drizzle, and a rainbow of little details.'],
 ['A soft spot for cake.','A golden cake layer, tucked beneath the sweet outer coating.'],
 ['The coolest little center.','Vanilla ice cream, ripe strawberry pieces, and juicy mango.'],
 ['Good from every angle.','Keep turning. Every layer has a little something to reveal.'],
 ['All together. All delicious.','Cake, ice cream, and fruit. One happy little concept.']
];
function smooth(a,b,x){const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);}
function sectionStart(){const header=document.querySelector('.header').getBoundingClientRect().height;return root.getBoundingClientRect().top+window.scrollY-header;}
function scrollDistance(){return Math.max(1,root.offsetHeight-stage.offsetHeight);}
function scrollProgress(){return Math.max(0,Math.min(1,(window.scrollY-sectionStart())/scrollDistance()));}
function requestFrame(){if(!renderFrame&&active&&!document.hidden)renderFrame=requestAnimationFrame(frame);}
function onScroll(){progress=scrollProgress();targetRotation=progress*Math.PI*2;manualRotation=false;manualOpen=null;updateControls();requestFrame();}
function updateControls(){const deg=Math.round(((targetRotation/(Math.PI*2)*360)%360+360)%360);const display=progress>.998&&!manualRotation?360:deg;slider.value=display;angleLabel.textContent=display+'°';root.querySelector('#cake-page-progress').style.width=progress*100+'%';}
window.addEventListener('scroll',onScroll,{passive:true});
slider.addEventListener('input',()=>{targetRotation=Number(slider.value)/360*Math.PI*2;manualRotation=true;angleLabel.textContent=slider.value+'°';requestFrame();});
layerButton.addEventListener('click',()=>{manualOpen=!(currentExplosion>.5);if(manualOpen){const turns=Math.floor(targetRotation/(Math.PI*2));targetRotation=turns*Math.PI*2+Math.PI*.16;manualRotation=true;updateControls();}layerButton.setAttribute('aria-pressed',String(manualOpen));requestFrame();});
root.querySelector('#cake-explore').addEventListener('click',()=>window.scrollTo({top:sectionStart()+scrollDistance()*.30,behavior:reducedMotion?'instant':'smooth'}));
canvas.addEventListener('pointerdown',e=>{dragging=true;dragMoved=false;pointerStart=e.clientX;rotationStart=targetRotation;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-pointerStart;if(Math.abs(dx)>5)dragMoved=true;if(dragMoved){targetRotation=rotationStart+dx*.012;manualRotation=true;updateControls();requestFrame();}});
function release(){dragging=false;}canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
function resize(){const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=w/h<.9?18.5:16;camera.updateProjectionMatrix();requestFrame();}
new ResizeObserver(resize).observe(wrap);resize();onScroll();
new IntersectionObserver(entries=>{active=entries[0].isIntersecting;if(active){onScroll();requestFrame();}else if(renderFrame){cancelAnimationFrame(renderFrame);renderFrame=0;}},{threshold:0}).observe(root);
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(renderFrame);renderFrame=0;}else requestFrame();});
function frame(time){
 renderFrame=0;if(!active||document.hidden)return;
 const dt=Math.min((time-lastTime)/16.667,2)||1;lastTime=time;
 const ease=reducedMotion?1:1-Math.pow(.9,dt);
 currentRotation+=(targetRotation-currentRotation)*ease;
 let explosion=smooth(.10,.32,progress)*(1-smooth(.70,.93,progress));
 if(manualOpen!==null)explosion=manualOpen?1:0;
 currentExplosion+=(explosion-currentExplosion)*ease;
 model.rotation.y=currentRotation+.30;
 for(const g of allLayers){g.position.z=g.userData.z+g.userData.spread*currentExplosion;g.position.x=g.userData.spread*.6*currentExplosion;}
 cake.position.y=Y+.08*currentExplosion;fruit.position.y=Y-.08*currentExplosion;
 model.scale.setScalar(1-.13*currentExplosion);
 const chapter=Math.min(4,Math.floor(progress*5));
 if(chapter!==lastChapter){root.querySelector('#cake-chapter-num').textContent=`0${chapter+1} / 05`;root.querySelector('#cake-chapter-title').textContent=chapters[chapter][0];root.querySelector('#cake-chapter-text').textContent=chapters[chapter][1];root.querySelectorAll('.cake-chapter-dots i').forEach((d,i)=>d.classList.toggle('active',i===chapter));lastChapter=chapter;}
 const open=currentExplosion>.5;layerButton.setAttribute('aria-pressed',String(open));layerButton.querySelector('span').textContent=open?'Close layers':'Open layers';
 root.querySelector('#cake-layer-key').style.opacity=currentExplosion>.45?'1':'0';
 renderer.render(scene,camera);
 root.dataset.progress=progress.toFixed(3);root.dataset.rotation=(currentRotation*180/Math.PI).toFixed(1);root.dataset.explosion=currentExplosion.toFixed(3);
 if(Math.abs(targetRotation-currentRotation)>.001||Math.abs(explosion-currentExplosion)>.001)requestFrame();
}
document.addEventListener('sugar-motion-change',e=>{reducedMotion=e.detail.reduced;requestFrame();});
motionMedia.addEventListener('change',e=>{reducedMotion=e.matches;requestFrame();});
renderer.render(scene,camera);root.classList.add('cake-ready');root.dataset.viewer='ready';
root.querySelector('#cake-loading').style.display='none';
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(renderFrame);renderFrame=0;active=false;root.classList.remove('cake-ready');root.classList.add('cake-unavailable');root.querySelector('#cake-fallback').hidden=false;root.dataset.viewer='unavailable';});

}
