import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const stage = document.querySelector('#ball-stage');
let scene, camera, renderer, ball, frameId;
let pointerX = 0, pointerY = 0, targetX = 0, targetY = 0;

function createBallTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e8eee8'; ctx.fillRect(0,0,1024,512);
  // A bold, modern geometric football panel pattern.
  const cols = 8, rows = 4, w = 1024/cols, h = 512/rows;
  for (let y=0;y<rows;y++) for(let x=0;x<cols;x++) {
    const cx=x*w+w/2, cy=y*h+h/2;
    ctx.save(); ctx.translate(cx,cy); ctx.rotate(((x+y)%2 ? .12 : -.12));
    ctx.beginPath();
    for(let k=0;k<6;k++){const a=Math.PI/3*k-Math.PI/6;const px=Math.cos(a)*w*.34,py=Math.sin(a)*h*.42;k?ctx.lineTo(px,py):ctx.moveTo(px,py)}
    ctx.closePath();
    if((x+y)%3===0){ctx.fillStyle='#c8ff38';ctx.fill();ctx.strokeStyle='#172326';ctx.lineWidth=8;ctx.stroke()}
    else if((x*3+y)%4===0){ctx.fillStyle='#172326';ctx.fill()}
    ctx.restore();
  }
  // Fine technical seams and tiny graphic marks.
  ctx.strokeStyle='rgba(18,32,34,.28)';ctx.lineWidth=3;
  for(let i=0;i<9;i++){ctx.beginPath();ctx.moveTo(i*128,0);ctx.lineTo(i*128,512);ctx.stroke()}
  ctx.fillStyle='#172326';ctx.font='bold 24px Arial';ctx.fillText('VELOCITY  /  MATCH SERIES',35,480);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace=THREE.SRGBColorSpace; return tex;
}
function init(){
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(35, stage.clientWidth/stage.clientHeight, .1, 100);
  camera.position.set(0,0,6.2);
  renderer = new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.setSize(stage.clientWidth,stage.clientHeight);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.25;
  stage.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff,1.6));
  const key = new THREE.DirectionalLight(0xffffff,3.2);key.position.set(-3,4,5);scene.add(key);
  const lime = new THREE.PointLight(0xc8ff38,28,10);lime.position.set(3,-1,2);scene.add(lime);
  const teal = new THREE.PointLight(0x62d8d0,20,10);teal.position.set(-3,-2,-2);scene.add(teal);

  const group = new THREE.Group(); scene.add(group);
  const geo = new THREE.SphereGeometry(1.55,96,64);
  const mat = new THREE.MeshStandardMaterial({map:createBallTexture(),roughness:.43,metalness:.02});
  ball = new THREE.Mesh(geo,mat); group.add(ball);
  // A subtle dark seam-detail overlay gives the ball a more tactile finish.
  const seam = new THREE.Mesh(new THREE.SphereGeometry(1.558,64,48),new THREE.MeshBasicMaterial({color:0x172326,wireframe:true,transparent:true,opacity:.035}));
  group.add(seam);
  const ringGeo = new THREE.TorusGeometry(2.12,.008,8,180);
  const ring = new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:0xc8ff38,transparent:true,opacity:.5}));
  ring.rotation.x=1.15;ring.rotation.y=-.35;group.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.27,.005,8,180),new THREE.MeshBasicMaterial({color:0x62d8d0,transparent:true,opacity:.3}));
  ring2.rotation.x=.65;ring2.rotation.y=.4;group.add(ring2);
  group.userData.ring=ring;group.userData.ring2=ring2;
  stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();pointerX=((e.clientX-r.left)/r.width-.5)*2;pointerY=((e.clientY-r.top)/r.height-.5)*2});
  stage.addEventListener('pointerleave',()=>{pointerX=0;pointerY=0});
  window.addEventListener('resize',resize);
  animate(group);
}
function resize(){if(!renderer)return;const w=stage.clientWidth,h=stage.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}
function animate(group){
  frameId=requestAnimationFrame(()=>animate(group));
  targetX+=(pointerX-targetX)*.035;targetY+=(pointerY-targetY)*.035;
  ball.rotation.y+=.0035;ball.rotation.x+=(targetY*.22-ball.rotation.x)*.025;
  ball.rotation.y+=targetX*.002;
  group.userData.ring.rotation.z+=.0015;group.userData.ring2.rotation.z-=.001;
  renderer.render(scene,camera);
}
try { init(); } catch(e) { stage.innerHTML='<div class="fallback-ball">⚽</div>'; console.warn('3D scene unavailable:',e); }

let cart=0;
const count=document.querySelector('#cartCount'),toast=document.querySelector('#toast');
document.querySelectorAll('.add-btn').forEach(btn=>btn.addEventListener('click',()=>{
  cart++;count.textContent=cart;toast.textContent=`${btn.dataset.name} ADDED TO YOUR BAG`;toast.classList.add('show');
  setTimeout(()=>toast.classList.remove('show'),1700);
}));
document.querySelector('#cartBtn').addEventListener('click',()=>{
  toast.textContent=cart?`YOUR BAG HAS ${cart} ITEM${cart===1?'':'S'}`:'YOUR BAG IS EMPTY';toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),1700);
});
document.querySelectorAll('.filter').forEach(f=>f.addEventListener('click',()=>{
  document.querySelectorAll('.filter').forEach(x=>x.classList.remove('active'));f.classList.add('active');
  document.querySelectorAll('.product-card').forEach(card=>card.hidden=!(f.dataset.filter==='all'||card.dataset.category===f.dataset.filter));
}));
document.querySelector('#menuBtn').addEventListener('click',()=>document.querySelector('#nav').classList.toggle('open'));
