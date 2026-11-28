import * as THREE from './assets/three.module.js';
import {GLTFLoader} from './assets/GLTFLoader.js';
import {DRACOLoader} from './assets/DRACOLoader.js';
const root=document.querySelector('#intro'),canvas=document.querySelector('#intro-canvas');
let mobile=innerWidth<650;

const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});}catch{root.classList.add('intro-fallback');}
if(renderer){
const scene=new THREE.Scene();scene.background=new THREE.Color('#f97031');scene.fog=new THREE.Fog('#f97031',24,64);
const camera=new THREE.PerspectiveCamera(52,1,.05,100);
renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:2));renderer.outputColorSpace=THREE.SRGBColorSpace;
scene.add(new THREE.HemisphereLight(0xfff6ef,0x764024,2.7));const sun=new THREE.DirectionalLight(0xffffff,3.2);sun.position.set(-4,9,6);scene.add(sun);
const ink=new THREE.MeshStandardMaterial({color:0x151515,roughness:.62});
const cream=new THREE.MeshStandardMaterial({color:0xffe4d4,roughness:.6});
const suit=new THREE.MeshStandardMaterial({color:0x3e2419,roughness:.5,metalness:.12});
const silver=new THREE.MeshStandardMaterial({color:0xe7e6e2,roughness:.3,metalness:.7});
const wire=new THREE.LineBasicMaterial({color:0xffeedc,transparent:true,opacity:.68});
function mesh(geo,mat,parent,pos=[0,0,0],scale=[1,1,1],grid=false){const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.scale.set(...scale);parent.add(m);if(grid){const w=new THREE.LineSegments(new THREE.WireframeGeometry(geo),wire);w.scale.setScalar(1.002);m.add(w)}return m}
function box(parent,pos,size,mat=ink){return mesh(new THREE.BoxGeometry(...size),mat,parent,pos)}
function orb(parent,pos,size,mat=suit,grid=true){return mesh(new THREE.SphereGeometry(1,20,14),mat,parent,pos,size,grid)}
function limb(parent,a,b,r1,r2=r1){const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),d=to.clone().sub(from);const m=mesh(new THREE.CylinderGeometry(r2,r1,d.length(),16,8),suit,parent,from.clone().add(to).multiplyScalar(.5).toArray(),[1,1,1],true);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m}
const ground=mesh(new THREE.PlaneGeometry(180,180),new THREE.MeshStandardMaterial({color:0xf8d0b7,roughness:1}),scene,[0,-.06,-20]);ground.rotation.x=-Math.PI/2;
const grid=new THREE.GridHelper(120,120,0x9e603e,0xd6a68a);grid.position.y=-.05;scene.add(grid);
// A road that leads directly to the YC billboard.
mesh(new THREE.BoxGeometry(4,.018,50),new THREE.MeshStandardMaterial({color:0xfbe5d7}),scene,[0,-.03,-20]);
for(let z=3;z>-42;z-=2){box(scene,[-2.16,.01,z],[.06,.03,1.1],cream);box(scene,[2.16,.01,z],[.06,.03,1.1],cream)}
const builder=new THREE.Group();scene.add(builder);builder.position.set(-.4,0,0);builder.rotation.y=-.2;
// Oversized sneakers, segmented trousers and a technical jacket.
for(const [x,z,turn]of [[-.52,.14,.12],[.55,-.4,-.1]]){
 const boot=new THREE.Group();boot.position.set(x,.17,z+.18);boot.rotation.y=turn;builder.add(boot);
 orb(boot,[0,.16,.17],[.39,.27,.68],cream,true);box(boot,[0,-.03,.17],[.78,.14,1.3],ink);
 for(let j=0;j<5;j++)box(boot,[0,.37,.18+j*.08],[.38,.018,.035],ink);
 for(let j=0;j<6;j++)box(boot,[0,-.11,-.34+j*.2],[.73,.02,.07],cream);
 limb(builder,[x,.55,z],[x*.85,1.65,z-.08],.31,.37);orb(builder,[x*.85,1.65,z-.08],[.36,.32,.35]);
 limb(builder,[x*.85,1.65,z-.08],[x*.65,2.6,-.1],.36,.4);
}
orb(builder,[0,2.62,-.08],[.78,.48,.44]);
const torso=mesh(new THREE.CylinderGeometry(.72,.6,1.4,20,12),suit,builder,[0,3.27,-.08],[1,1,.68],true);
box(builder,[0,3.3,.43],[.035,1.22,.018],cream);
box(builder,[-.37,3.5,.44],[.34,.26,.045],ink);
// Neck, face and hair make this a builder rather than a faceless mannequin.
orb(builder,[0,4.05,-.08],[.25,.25,.24],cream);orb(builder,[0,4.5,-.08],[.4,.51,.37],cream,true);

orb(builder,[0,4.48,.3],[.08,.11,.1],cream,false);
for(const x of [-.14,.14])orb(builder,[x,4.58,.265],[.055,.035,.025],ink,false);
// Left hand relaxed, right hand holding an open laptop.
limb(builder,[-.66,3.8,-.08],[-.98,3.05,.1],.24,.3);orb(builder,[-.98,3.05,.1],[.24,.24,.24]);limb(builder,[-.98,3.05,.1],[-.9,2.4,.25],.18,.23);orb(builder,[-.9,2.35,.26],[.19,.25,.18],cream);
limb(builder,[.66,3.8,-.08],[1.02,3.05,.1],.24,.3);orb(builder,[1.02,3.05,.1],[.24,.23,.24]);limb(builder,[1.02,3.05,.1],[1.35,2.8,.45],.17,.23);orb(builder,[1.35,2.79,.45],[.22,.14,.2],cream);
const laptop=new THREE.Group();laptop.position.set(1.48,2.72,.5);laptop.rotation.set(.1,-.3,.1);builder.add(laptop);
const laptopMaterial=new THREE.MeshBasicMaterial({color:0x3e2419});
mesh(new THREE.BoxGeometry(.95,.07,.68,18,2,12),laptopMaterial,laptop,[0,0,0],[1,1,1],true);
mesh(new THREE.BoxGeometry(.95,.025,.68,18,1,12),laptopMaterial,laptop,[0,.055,0],[1,1,1],true);
box(laptop,[0,.035,.342],[.84,.012,.006],ink);
const boardFaces=[];
const eventDetails={date:'2 December 2026',team:'Solo or teams of up to 3',duration:'4 hours'};
function panelTexture(label,value,hero=false){
 const c=document.createElement('canvas');c.width=2048;c.height=hero?1536:1280;const x=c.getContext('2d');x.scale(2,2);
 const height=hero?768:640;x.fillStyle=hero?'#f97031':'#fffaf5';x.fillRect(0,0,1024,height);x.strokeStyle=hero?'#ffcaab':'#000000';x.lineWidth=2;x.strokeRect(18,18,988,height-36);x.textAlign='center';
 if(hero){
  x.fillStyle='#29170f';x.font='30px "CS Foster"' ;
  x.fillStyle='#fff8f1';x.font='bold 76px Montserrat';x.fillText('₹50,000 prize pool',512,157);
  if(mobile){x.fillStyle='#29170f';x.font='bold 36px Montserrat';x.fillText('Wednesday, 2 December 2026',512,216);x.font='34px Montserrat';x.fillText('3–7 pm IST · 4 hours',512,258);x.fillText('Solo or teams of up to 3',512,300);x.font='600 30px Montserrat';x.font='600 28px Montserrat';x.fillText("CEO’s Speakeasy",512,336);x.font='24px Montserrat';x.fillText('CDS Town Hall Arena',512,369);}
  for(let [px,py,pw,ph,rank,amount] of [[58,429,282,265,'2ND','₹15,000'],[356,365,312,329,'1ST','₹25,000'],[684,469,282,225,'3RD','₹10,000']]){
   if(!mobile){py-=135;ph+=135;}
   const gradient=x.createLinearGradient(px,py,px+pw,py+ph);gradient.addColorStop(0,rank==='1ST'?'#69391f':'#40271c');gradient.addColorStop(1,'#15100d');x.fillStyle=gradient;x.beginPath();x.roundRect(px,py,pw,ph,20);x.fill();x.strokeStyle='#ffb488';x.stroke();
   x.fillStyle='#ffb488';x.font='bold 27px Montserrat';x.fillText(rank+' PLACE',px+pw/2,py+ph-98);x.fillStyle='#fff0e9';x.font='bold 48px Montserrat';x.fillText(amount,px+pw/2,py+ph-40);
   x.font='bold 52px Montserrat';x.fillStyle='#ffffff18';x.fillText(rank==='1ST'?'01':rank==='2ND'?'02':'03',px+pw/2,py+74);
   if(rank==='1ST'){x.fillStyle='#f97031';x.font='bold 20px Montserrat';x.fillText('GRAND PRIZE',px+pw/2,py+112)}
  }
 }else{
  x.strokeStyle='#111';x.lineWidth=7;x.lineJoin='round';x.lineCap='round';x.fillStyle='#111';x.font='38px "CS Foster"';x.fillText(label.toUpperCase(),512,86);
  if(label==='Date'){
   // Layered desk-calendar illustration, with bound rings and turned page.
   x.fillStyle='#111';x.fillRect(350,157,348,330);
   x.fillStyle='#ffddc8';x.fillRect(332,143,348,330);x.strokeRect(332,143,348,330);
   x.fillStyle='#fffaf5';x.fillRect(322,129,348,330);x.strokeRect(322,129,348,330);
   x.fillStyle='#f97031';x.fillRect(326,133,340,80);x.beginPath();x.moveTo(322,217);x.lineTo(670,217);x.stroke();
   for(const cx of [386,606]){x.fillStyle='#fffaf5';x.beginPath();x.roundRect(cx-9,108,18,49,9);x.fill();x.stroke()}
   x.fillStyle='#111';x.font='700 29px Montserrat';x.fillText('DECEMBER 2026',496,194);
   x.font='800 150px Montserrat';x.fillText('2',496,371);x.font='700 24px Montserrat';x.fillText('WEDNESDAY',496,418);
   x.fillStyle='#ffddc8';x.beginPath();x.moveTo(626,459);x.lineTo(670,415);x.lineTo(670,459);x.closePath();x.fill();x.stroke();
   x.font='600 30px Montserrat';x.fillStyle='#111';x.fillText('Wednesday, 2 December',512,553);x.font='600 27px Montserrat';x.font='600 24px Montserrat';x.fillText("CEO’s Speakeasy (CDS Town Hall Arena)",512,598);
  }else if(label==='Team size'){
   function person(cx,cy,scale){x.save();x.translate(cx,cy);x.scale(scale,scale);x.lineWidth=6;
    x.beginPath();x.moveTo(-32,-42);x.bezierCurveTo(-46,-100,46,-100,32,-42);x.bezierCurveTo(23,-5,-23,-5,-32,-42);x.closePath();x.stroke();
    x.beginPath();x.moveTo(-29,4);x.bezierCurveTo(-70,9,-77,26,-80,60);x.lineTo(-85,117);x.quadraticCurveTo(0,153,85,117);x.lineTo(80,60);x.bezierCurveTo(77,26,70,9,29,4);x.quadraticCurveTo(0,30,-29,4);x.closePath();x.stroke();
    x.beginPath();x.moveTo(-55,60);x.lineTo(-58,112);x.moveTo(55,60);x.lineTo(58,112);x.stroke();x.restore()}
   x.font='700 36px Montserrat';x.fillText('SOLO',274,175);x.fillText('UP TO 3 MEMBERS',740,175);
   x.strokeStyle='#e5cabb';x.lineWidth=2;x.beginPath();x.moveTo(512,205);x.lineTo(512,482);x.stroke();
   x.strokeStyle='#111';person(274,327,1.12);person(636,310,.68);person(844,310,.68);person(740,354,.93);
   x.fillStyle='#f97031';x.fillRect(237,506,74,7);x.fillRect(703,506,74,7);
   x.fillStyle='#111';x.font='500 28px Montserrat';x.fillText('Build on your own or together.',512,567);
  }else{
   const cx=512,cy=306,r=163;
   x.fillStyle='#111';x.beginPath();x.arc(cx+9,cy+11,r+8,0,Math.PI*2);x.fill();
   x.fillStyle='#fffaf5';x.beginPath();x.arc(cx,cy,r+8,0,Math.PI*2);x.fill();x.stroke();
   // The two endpoints are 3 PM and 7 PM; the orange sector spans four hours.
   x.fillStyle='#f97031';x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,r-15,0,Math.PI*2/3);x.closePath();x.fill();
   for(let i=0;i<60;i++){const a=i*Math.PI/30;const major=i%5===0;x.lineWidth=major?4:1.5;x.strokeStyle='#111';x.beginPath();x.moveTo(cx+Math.sin(a)*(r-(major?24:19)),cy-Math.cos(a)*(r-(major?24:19)));x.lineTo(cx+Math.sin(a)*(r-10),cy-Math.cos(a)*(r-10));x.stroke()}
   x.font='700 26px Montserrat';x.fillStyle='#111';x.fillText('12',cx,cy-106);x.fillText('3',cx+112,cy+9);x.fillText('6',cx,cy+124);x.fillText('9',cx-112,cy+9);
   x.lineWidth=9;x.beginPath();x.moveTo(cx+92,cy);x.lineTo(cx,cy);x.lineTo(cx-48,cy+83);x.stroke();
   x.fillStyle='#fffaf5';x.lineWidth=4;x.beginPath();x.arc(cx,cy,10,0,Math.PI*2);x.fill();x.stroke();
   x.fillStyle='#111';x.font='700 44px Montserrat';x.fillText('4 Hours',512,546);x.font='500 25px Montserrat';x.fillText('3 PM – 7 PM · IST',512,589);
  }

 }
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=renderer.capabilities.getMaxAnisotropy();return texture;
}
function billboard(x,z,label,value,hero=false){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);g.rotation.y=x>0?-.24:x<0?.24:0;const w=hero?7:4.6,h=hero?5.25:2.88,y=hero?4:3.2;
 box(g,[0,y,-.08],[w+.16,h+.16,.18]);const face=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:panelTexture(label,value,hero),toneMapped:false}),g,[0,y,.022]);boardFaces.push({face,label,value,hero});for(const sx of [-w*.35,w*.35]){box(g,[sx,(y-h/2)/2,-.15],[.11,y-h/2,.12],silver);box(g,[sx,.1,0],[.6,.16,.7],ink)}box(g,[0,y-h/2-.2,0],[w+.5,.14,.7],ink);return g}
const sideBoards=[billboard(5.2,-7,'Date',eventDetails.date),billboard(-5.2,-15,'Team size',eventDetails.team),billboard(5.2,-23,'Time','3 PM to 7 PM')];
const mainBoard=billboard(0,-32,'Prize pool','₹50,000',true);
// Thin roadside structures give the travelling camera a clear sense of depth.
for(let z=-3;z>-36;z-=5){for(const x of [-3,3]){box(scene,[x,.36,z],[.07,.72,.07],cream);box(scene,[x,.73,z-1.1],[.08,.08,2.4],cream)}}
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;const sx=shadowCanvas.getContext('2d'),grad=sx.createRadialGradient(64,64,4,64,64,64);grad.addColorStop(0,'rgba(35,15,0,.35)');grad.addColorStop(1,'rgba(35,15,0,0)');sx.fillStyle=grad;sx.fillRect(0,0,128,128);const shadow=mesh(new THREE.PlaneGeometry(4,4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}),scene,[0,.006,.2]);shadow.rotation.x=-Math.PI/2;
// Frame each side board from the same distance along its face normal.
// This gives date, team and time identical scale and centered, front-on framing.
function boardView(board){return new THREE.Vector3(0,0,3.8).applyAxisAngle(new THREE.Vector3(0,1,0),board.rotation.y).add(new THREE.Vector3(board.position.x,3.2,board.position.z))}
// Stay outside the character and laptop throughout the fly-through.
const cameraPath=new THREE.CatmullRomCurve3([
 new THREE.Vector3(2.8,1.4,4.8),new THREE.Vector3(5.8,3.5,7.4),
 new THREE.Vector3(6.2,4.2,1),boardView(sideBoards[0]),
 boardView(sideBoards[1]),boardView(sideBoards[2]),new THREE.Vector3(0,4,-25)
],false,'centripetal');
const lookPath=new THREE.CatmullRomCurve3([
 new THREE.Vector3(-.4,1.5,0),new THREE.Vector3(-.4,3.1,0),
 new THREE.Vector3(5.2,3.2,-7),new THREE.Vector3(5.2,3.2,-7),
 new THREE.Vector3(-5.2,3.2,-15),new THREE.Vector3(5.2,3.2,-23),new THREE.Vector3(0,4,-32)
],false,'centripetal');
const mobileCameraPath=new THREE.CatmullRomCurve3([new THREE.Vector3(3,2,8),new THREE.Vector3(5.5,3.6,6),new THREE.Vector3(4.5,4,-5),new THREE.Vector3(0,4,-16),new THREE.Vector3(0,4,-18)],false,'centripetal');
const mobileLookPath=new THREE.CatmullRomCurve3([new THREE.Vector3(-.4,2.8,0),new THREE.Vector3(-.4,3,0),new THREE.Vector3(0,4,-25),new THREE.Vector3(0,4,-32),new THREE.Vector3(0,4,-32)],false,'centripetal');
const cameraPoint=new THREE.Vector3(),lookPoint=new THREE.Vector3();
let progress=0,target=0,raf=0,previous=0,visible=true;
function redrawBoards(){for(const b of boardFaces){b.face.material.map.dispose();b.face.material.map=panelTexture(b.label,b.value,b.hero)}requestTick()}
function resize(){const wasMobile=mobile;mobile=innerWidth<650;if(wasMobile!==mobile)redrawBoards();for(const board of sideBoards)board.visible=!mobile;renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:2));const w=root.clientWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();requestTick()}
function requestTick(){if(!raf&&visible)raf=requestAnimationFrame(render)}
function update(){const rect=root.getBoundingClientRect();target=Math.max(0,Math.min(1,-rect.top/Math.max(1,root.offsetHeight-innerHeight)));visible=rect.bottom>0&&rect.top<innerHeight;if(visible)requestTick()}
function render(now){raf=0;const dt=Math.min(60,now-(previous||now-16));previous=now;progress+= (target-progress)*(1-Math.exp(-dt/95));if(Math.abs(target-progress)<.0001)progress=target;const p=reduce.matches?1:progress;(mobile?mobileCameraPath:cameraPath).getPoint(p,cameraPoint);camera.position.copy(cameraPoint);camera.fov=mobile?62:52;camera.updateProjectionMatrix();(mobile?mobileLookPath:lookPath).getPoint(p,lookPoint);camera.lookAt(lookPoint);camera.rotateZ(-.06*Math.pow(Math.max(0,1-p*2),2));
renderer.render(scene,camera);root.style.setProperty('--intro-progress',progress);document.querySelector('.intro-title').style.opacity=String(Math.max(0,1-progress*4));document.querySelector('.intro-end').style.opacity=String(Math.max(0,(progress-.7)/.22));document.querySelector('.intro-meter span').style.transform=`scaleX(${progress})`;if(Math.abs(target-progress)>.0001)requestTick()}

const dracoLoader=new DRACOLoader().setDecoderPath('/assets/').setDecoderConfig({type:'js'});
new GLTFLoader().setDRACOLoader(dracoLoader).load('/assets/builder-lite-v1.glb',gltf=>{
 const model=gltf.scene;if(gltf.animations.length){const poseMixer=new THREE.AnimationMixer(model);poseMixer.clipAction(gltf.animations[0]).play();poseMixer.setTime(.45)}const figure=new THREE.Group();figure.add(model);scene.add(figure);
 model.updateMatrixWorld(true);
 const wireMeshes=[];model.traverse(obj=>{if(obj.isMesh){wireMeshes.push(obj);obj.frustumCulled=false;obj.material=new THREE.MeshBasicMaterial({map:obj.material.emissiveMap||obj.material.map,color:0xffffff,side:THREE.DoubleSide});const mats=Array.isArray(obj.material)?obj.material:[obj.material];for(const m of mats){m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
float blueAmount = clamp((diffuseColor.b-max(diffuseColor.r,diffuseColor.g))*3.0,0.0,1.0);
diffuseColor.rgb = mix(diffuseColor.rgb,vec3(0.09,0.038,0.018),blueAmount);`);};m.needsUpdate=true}}});
 // The model texture already contains the wire grid; avoid doubling skinned draw calls.
 let bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3());
 const factor=5/size.y;figure.scale.setScalar(factor);bounds=new THREE.Box3().setFromObject(figure);
 const center=bounds.getCenter(new THREE.Vector3());figure.position.set(-center.x-.4,-bounds.min.y,-center.z);
 figure.updateMatrixWorld(true);builder.visible=false;
 // Add an actual head above the empty hood, in world coordinates.
 const headBone=model.getObjectByName('mixamorigHead')||model.getObjectByName('mixamorig:Head');
 const headPoint=headBone?headBone.getWorldPosition(new THREE.Vector3()):new THREE.Vector3(-.4,4.7,0);
 const head=new THREE.Group();scene.add(head);head.position.copy(headPoint);head.position.y=Math.max(headPoint.y,4.65);head.position.z-=.08;head.rotation.y=Math.PI;
 const headMaterial=new THREE.MeshBasicMaterial({color:0x3e2419});
 orb(head,[0,.13,0],[.34,.45,.33],headMaterial,true);
 orb(head,[0,.12,.30],[.07,.10,.08],headMaterial,true);
 if(headBone)headBone.attach(head);

 // The original handheld prop is excluded; the laptop sits at the hand instead.
 scene.attach(laptop);laptop.rotation.set(Math.PI/2,.1,-.15);
 const hand=model.getObjectByName('mixamorigRightHand')||model.getObjectByName('mixamorig:RightHand');
 if(hand){const point=hand.getWorldPosition(new THREE.Vector3());laptop.position.copy(point).add(new THREE.Vector3(.03,-.32,.02));}else laptop.position.set(1.1,2.3,.4);if(hand)hand.attach(laptop);
 // Place the print directly on the back of the posed sweatshirt.
 const printCanvas=document.createElement('canvas');printCanvas.width=512;printCanvas.height=256;
 const printContext=printCanvas.getContext('2d');printContext.fillStyle='#fff0e9';printContext.textAlign='center';printContext.font='bold 180px Montserrat';printContext.fillText('MU',256,192);
 const printTexture=new THREE.CanvasTexture(printCanvas);printTexture.colorSpace=THREE.SRGBColorSpace;
 const spine=model.getObjectByName('mixamorigSpine2')||model.getObjectByName('mixamorig:Spine2');
 const backPoint=spine?spine.getWorldPosition(new THREE.Vector3()):new THREE.Vector3(-.4,3.7,0);
 const backPrint=mesh(new THREE.PlaneGeometry(.75,.375),new THREE.MeshBasicMaterial({map:printTexture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),scene,backPoint.toArray());
 backPrint.position.z+=.43;if(spine)spine.attach(backPrint);
  root.classList.add('model-ready');requestTick();dracoLoader.dispose();
},undefined,()=>{root.classList.add('model-ready');requestTick()});

Promise.all([document.fonts.load('700 48px Montserrat'),document.fonts.load('42px "CS Foster"')]).then(redrawBoards);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();root.classList.add('intro-fallback')});
addEventListener('scroll',update,{passive:true});addEventListener('resize',resize);reduce.addEventListener('change',()=>{root.classList.toggle('intro-reduced',reduce.matches);resize();update()});root.classList.toggle('intro-reduced',reduce.matches);resize();update();root.classList.add('intro-ready');
}
