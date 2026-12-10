/* ===================================================================
   STARTER — a small robot cell in the house style (template).
   A conveyor brings boxes, a 4-axis arm picks each one and places it
   on a tray.  Shows the whole pattern: units mm / Y up / flow left→right,
   machine model with a glass hood and signal tower, coroutine motion,
   status HUD, cycle-time badge, speed layer (freeze static parts,
   render on demand, shadow scheduling, quality switch) and __sim hooks.
   Loaded after common.js and perf.js.  Copy it and replace the model.
   =================================================================== */

/* ---------- 1. coroutine engine (same as the SMT pages) ---------- */
const FRAME=-1;let cos=[];
class Co{constructor(g){this.g=g;this.wait=0;this.done=false;}
  step(dt){if(this.done)return;this.wait-=dt;let pass=dt,guard=0;
    while(this.wait<=0&&guard++<64){const r=this.g.next(pass);pass=0;if(r.done){this.done=true;return;}if(r.value===FRAME){this.wait=1e-9;return;}this.wait+=r.value;}}}
const run=g=>{const c=new Co(g);cos.push(c);return c;};
const lerp=(a,b,k)=>a+(b-a)*k,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function* tw(dur,fn){let t=0;fn(0);while(t<dur){t+=yield FRAME;fn(Math.min(1,t/dur));}}

/* ---------- 2. materials (shell materials go see-through in X-ray) ---------- */
const shellMats=[];const sm=(c,r=.55,m=.05)=>{const x=std(c,r,m);shellMats.push(x);return x;};
const M={body:sm(0xdfe3e7,.5,.08),body2:sm(0xc6ccd3,.5,.12),frame:std(0x3b4048,.55,.25),blue:std(0x1e6fd9,.45,.12),alu:std(0xb9c0c8,.35,.85),
  dark:std(0x24272b,.6,.2),orange:std(0xf07a1c,.5,.05),belt:std(0x1c1e21,.9),box:std(0xc99a5b,.85),tray:std(0x3a3f47,.7,.2),
  glass:new THREE.MeshStandardMaterial({color:0x9db4c8,roughness:.05,metalness:.2,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide})};
const NOSH={cast:false};

/* ---------- 3. the cell (all sizes in mm) ---------- */
const cell=new THREE.Group();scene.add(cell);const TOP=900;
box(cell,1800,TOP-120,1300,M.body,0,(TOP+120)/2,0,NOSH);box(cell,1760,90,1260,M.dark,0,55,0,NOSH);           // cabinet + plinth
label(cell,'ROBOT CELL',700,90,0,TOP-200,651,{bg:'#1e6fd9',fg:'#fff',pw:1400,size:.62,weight:'900'});
box(cell,1800,30,1300,M.body2,0,TOP-15,0,NOSH);                                                              // table top
// conveyor (front), boxes travel left → right
const CZ=330,CY=TOP+60;box(cell,1800,50,230,M.alu,0,CY-25,CZ);const belt=box(cell,1780,4,200,M.belt,0,CY+2,CZ,NOSH);
[-1,1].forEach(s=>box(cell,1800,40,12,M.alu,0,CY+18,CZ+s*121));
// tray (back right)
const TX=420,TZ=-300;box(cell,520,30,420,M.tray,TX,TOP+15,TZ);
// robot: base → J1 (yaw) → J2 (shoulder) → J3 (elbow) → J4 (wrist yaw) + gripper
const BX=-80,BZ=-180,L1=520,L2=460,SH=TOP+300;
cyl(cell,150,170,120,M.frame,BX,TOP+60,BZ);
const J1=new THREE.Group();J1.position.set(BX,TOP+120,BZ);cell.add(J1);cyl(J1,120,130,180,M.orange,0,90,0);
const J2=new THREE.Group();J2.position.y=SH-(TOP+120);J1.add(J2);box(J2,110,L1,120,M.orange,0,L1/2,0);cyl(J2,80,80,160,M.dark,0,0,0,{rx:PI/2});
const J3=new THREE.Group();J3.position.y=L1;J2.add(J3);box(J3,95,L2,100,M.orange,0,L2/2,0);cyl(J3,65,65,140,M.dark,0,0,0,{rx:PI/2});
const J4=new THREE.Group();J4.position.y=L2;J3.add(J4);cyl(J4,40,40,90,M.dark,0,-45,0);
const fingers=[-1,1].map(s=>box(J4,16,90,60,M.alu,s*70,-130,0));
// glass hood (hinged at the back top edge) and signal tower
const H=2000;[[-885,-635],[885,-635],[-885,635],[885,635]].forEach(p=>box(cell,30,H-TOP,30,M.frame,p[0],(H+TOP)/2,p[1]));
box(cell,1800,24,1300,M.frame,0,H,0,NOSH);
const hoodPivot=new THREE.Group();hoodPivot.position.set(0,H,635);cell.add(hoodPivot);
const hoodGl=new THREE.Mesh(new THREE.PlaneGeometry(1740,H-TOP-60),M.glass);hoodGl.position.y=-(H-TOP)/2;hoodGl.renderOrder=5;hoodPivot.add(hoodGl);
box(hoodPivot,300,16,16,M.alu,0,-(H-TOP)+80,12,NOSH);
const hood={open:0,target:0};
const tower={};{const g=new THREE.Group();g.position.set(840,H,-600);cell.add(g);cyl(g,8,8,160,M.alu,0,80,0);
  [['r',0xff2a2a,214],['y',0xffa800,186],['g',0x22e06a,158]].forEach(a=>{const mt=new THREE.MeshStandardMaterial({color:a[1],emissive:a[1],emissiveIntensity:.05,roughness:.3});tower[a[0]]=mt;cyl(g,16,16,26,mt,0,a[2]+13,0);});}

/* ---------- 4. inverse kinematics: tool tip to (x,y,z) in cell coordinates ---------- */
const pose={j1:0,j2:0,j3:0,j4:0,grip:0};
function ik(x,y,z){const dx=x-BX,dz=z-BZ,r=Math.hypot(dx,dz),h=y+175-SH;                     // 175 = wrist → finger tips
  const d=Math.min(L1+L2-1,Math.hypot(r,h)),a=Math.acos((L1*L1+d*d-L2*L2)/(2*L1*d)),b=Math.acos((L1*L1+L2*L2-d*d)/(2*L1*L2));
  const elev=Math.atan2(h,r);return{j1:Math.atan2(dx,dz),j2:PI/2-(elev+a),j3:PI-b,j4:0};}   // elbow up; J4 keeps the gripper vertical
function* moveTo(x,y,z,dur){const s={...pose},e=ik(x,y,z);yield* tw(dur,k=>{const q=ease(k);for(const j of ['j1','j2','j3'])pose[j]=lerp(s[j],e[j],q);});}

function applyPose(){J1.rotation.y=pose.j1;J2.rotation.x=pose.j2;J3.rotation.x=pose.j3;J4.rotation.set(-(pose.j2+pose.j3),pose.j4,0);fingers.forEach((f,i)=>f.position.x=(i?1:-1)*(70-pose.grip*30));}
/* ---------- 5. process: box in → pick → place → repeat ---------- */
const boxes=[];let placed=0,state='IDLE',running=false,simTime=0,speed=1,moving=0;const outT=[];
function newBox(){const b=box(scene,140,100,140,M.box,-900,CY+52,CZ);b.castShadow=true;boxes.push(b);return b;}
function* conveyTo(b,x){moving++;while(b.position.x<x){const dt=yield FRAME;b.position.x=Math.min(x,b.position.x+233*dt);}moving--;}
function* cellRun(){const PX=BX+60,PY=CY+52;
  while(true){state='BOX IN';const b=newBox();yield* conveyTo(b,PX);
    state='PICK';yield* moveTo(PX,PY+260,CZ,.7);yield* moveTo(PX,PY+55,CZ,.45);yield* tw(.25,k=>pose.grip=k);
    state='CARRY';const slot=placed%6,sx=TX-160+(slot%3)*160,sz=TZ-90+Math.floor(slot/3)*180;
    const carry=()=>{applyPose();J1.updateMatrixWorld(true);const v=new THREE.Vector3(0,-175,0);J4.localToWorld(v);b.position.set(v.x,v.y-50,v.z);};
    yield* tw(.45,k=>{const s=ik(PX,PY+55,CZ),e=ik(PX,PY+300,CZ);for(const j of ['j1','j2','j3'])pose[j]=lerp(s[j],e[j],ease(k));carry();});
    const s0={...pose},e0=ik(sx,TOP+30+55,sz);yield* tw(1.0,k=>{for(const j of ['j1','j2','j3'])pose[j]=lerp(s0[j],e0[j],ease(k));pose.j4=ease(k)*PI/2;carry();});
    state='PLACE';yield* tw(.25,k=>pose.grip=1-k);b.position.set(sx,TOP+30+50,sz);placed++;outT.push(simTime);log('Box '+placed+' placed on the tray');
    yield* moveTo(sx,TOP+400,sz,.4);
    if(placed%6===0){state='TRAY CHANGE';yield .8;boxes.splice(0).forEach(x=>scene.remove(x));log('Tray full → changed','cl');}
    state='HOME';yield* moveTo(PX,PY+260,CZ,.8);pose.j4=0;}}

/* ---------- 6. UI ---------- */
const logEl=$('log');function log(t,c){const d=document.createElement('div');d.textContent=new Date(simTime*1000).toISOString().substr(14,5)+'  '+t;if(c)d.className=c;logEl.prepend(d);while(logEl.children.length>40)logEl.lastChild.remove();}
function start(){if(running)return;running=true;if(!cos.length)run(cellRun());log('Cell started','ok');ui();}
$('bStart').onclick=()=>{running?(running=false,log('Paused','cl')):start();ui();};
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-s]').forEach(x=>x.classList.remove('on'));b.classList.add('on');speed=+b.dataset.s;});
$('bHood').onclick=()=>{hood.target=hood.target?0:1;ui();};
let xray=false;$('bXray').onclick=()=>{xray=!xray;shellMats.forEach(m=>{m.transparent=xray;m.opacity=xray?.15:1;m.depthWrite=!xray;m.needsUpdate=true;});RenderGate.dirty=true;ui();};
let tween=null;function flyTo(p,t,dur=1.1){tween={p0:camera.position.clone(),t0:controls.target.clone(),p1:new THREE.Vector3(...p),t1:new THREE.Vector3(...t),t:0,dur};}
const views={over:()=>flyTo([2300,2300,3000],[0,950,0]),robot:()=>{hood.target=1;flyTo([900,1700,1500],[0,1050,0]);}};
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>views[b.dataset.v]());
function ui(){$('bStart').textContent=running?'PAUSE':'START';$('bStart').classList.toggle('on',running);$('bHood').classList.toggle('on',!!hood.target);$('bXray').classList.toggle('on',xray);
  $('hudBody').innerHTML='<div class="row"><span>State</span><span class="pill '+(running?'ok':'idle')+'">'+(running?state:'STOPPED')+'</span></div><div class="row"><span>Boxes placed</span><b>'+placed+'</b></div>';
  const iv=[];for(let i=Math.max(1,outT.length-5);i<outT.length;i++)iv.push(outT[i]-outT[i-1]);const avg=iv.length?iv.reduce((a,b)=>a+b,0)/iv.length:0;
  SMT.cycle(avg?avg.toFixed(1)+' s':'—',avg?Math.round(3600/avg)+' boxes/h':'press START','CYCLE TIME · PICK & PLACE');}

/* ---------- 7. speed layer: merge static parts, render only when needed ---------- */
freezeStatic(cell,new Set([J1,J2,J3,J4,hoodPivot,...fingers]));
renderer.shadowMap.autoUpdate=false;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
PerfHUD.init($('perf'));RenderGate.init();Quality.onChange=()=>resize();Quality.apply(Quality.mode==='low'?'low':'high');
document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{Quality.set(b.dataset.q);document.querySelectorAll('[data-q]').forEach(x=>x.classList.toggle('on',x.dataset.q===Quality.mode));});
document.querySelectorAll('[data-q]').forEach(x=>x.classList.toggle('on',x.dataset.q===Quality.mode));

/* ---------- 8. main loop ---------- */
function resize(){const [w,h]=SMT.size();if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();RenderGate.dirty=true;}
new ResizeObserver(resize).observe(SMT.stage());resize();
camera.position.set(2300,2300,3000);controls.target.set(0,950,0);
const clock=new THREE.Clock();let uiT=0,last=performance.now(),prev=false;
function frame(){requestAnimationFrame(frame);
  const rdt=Math.min(clock.getDelta(),.05),dt=running?(window.__step!==undefined?window.__step:rdt*speed):0;
  if(dt>0){const n=Math.max(1,Math.ceil(dt/.03));for(let i=0;i<n;i++){simTime+=dt/n;cos.forEach(c=>c.step(dt/n));}}
  applyPose();
  if(moving&&dt>0)belt.position.x=(belt.position.x+dt*233)%40;
  hood.open+=(hood.target-hood.open)*Math.min(1,rdt*3);hoodPivot.rotation.x=-1.1*hood.open;
  tower.g.emissiveIntensity=running?1.8:.05;tower.y.emissiveIntensity=running?.05:1.8;
  if(tween){tween.t+=rdt;const k=ease(Math.min(1,tween.t/tween.dur));camera.position.lerpVectors(tween.p0,tween.p1,k);controls.target.lerpVectors(tween.t0,tween.t1,k);if(k>=1)tween=null;}
  const camMoved=controls.update(),hoodMoving=Math.abs(hood.target-hood.open)>.002;
  const need=RenderGate.dirty||dt>0||camMoved||!!tween||hoodMoving||ShadowSched.pending||ShadowSched.force;
  const now=performance.now(),realDt=Math.min(1,(now-last)/1000);last=now;
  if(need){ShadowSched.update([pose.j1,pose.j2,pose.j3,hood.open].map(v=>v.toFixed(2)).join(),now/1000);
    const [W,H]=SMT.size();renderer.setViewport(0,0,W,H);renderer.clear();renderer.render(scene,camera);RenderGate.dirty=false;if(prev)Quality.sample(realDt);}
  PerfHUD.frame(realDt,need&&prev);prev=need;
  uiT+=rdt;if(uiT>.2){uiT=0;ui();}}
window.__sim={start,get state(){return state;},get placed(){return placed;},views,ff:s=>{for(let i=0;i<s/.02;i++){simTime+=.02;cos.forEach(c=>c.step(.02));}}};
ui();frame();
