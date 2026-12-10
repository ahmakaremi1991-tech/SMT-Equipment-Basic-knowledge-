/* ===================================================================
   PEOPLE — low-poly workers that walk, carry magazines and work.
   makePerson(o): o.kind 'handler' (strong build, blue work shirt) or
   'tech' (quality technician, lab coat, glasses).  Units mm, y up.
   p.x, p.z, p.yaw (0 = facing +z), p.mode 'walk' | 'idle' | 'work' | 'type',
   p.carry: an Object3D held in front at chest height (or null).
   updatePerson(p, dt) poses the limbs; walkPath(p, pts, speed) is a coroutine.
   =================================================================== */
const PM_={skin:std(0xd9a07a,.7),hair:std(0x2b2018,.8),shoe:std(0x1b1d20,.6),
  shirt:std(0x2f63b8,.75),trouser:std(0x2c3440,.8),vest:std(0xf2c400,.6),
  coat:std(0xf1f3f5,.75),techTrouser:std(0x3a3f47,.8),glass:std(0x101418,.2,.6),badge:std(0xffffff,.5)};
function _cyl(par,r1,r2,h,mat,y,o={}){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,o.seg||12),mat);m.position.y=y;m.castShadow=true;if(o.sx)m.scale.x=o.sx;if(o.sz)m.scale.z=o.sz;par.add(m);return m;}
function _box(par,w,h,d,mat,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;par.add(m);return m;}
function _sph(par,r,mat,x,y,z,s=[1,1,1]){const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),mat);m.position.set(x,y,z);m.scale.set(...s);m.castShadow=true;par.add(m);return m;}
function makePerson(o){
  const strong=o.kind==='handler',S=strong?1.12:0.96;                  // handler: broad shoulders, thick arms
  const g=new THREE.Group(),body=new THREE.Group();g.add(body);
  const top=strong?PM_.shirt:PM_.coat,legM=strong?PM_.trouser:PM_.techTrouser;
  const hipY=930,shW=(strong?250:190)*S,legR=(strong?78:62);
  // legs: hip pivot -> thigh, knee pivot -> shin, foot
  const leg=s=>{const hip=new THREE.Group();hip.position.set(s*(strong?105:85),hipY,0);body.add(hip);
    _cyl(hip,legR,legR*.85,440,legM,-220);const knee=new THREE.Group();knee.position.y=-440;hip.add(knee);
    _cyl(knee,legR*.85,legR*.7,430,legM,-215);_box(knee,legR*1.6,70,260,PM_.shoe,0,-450,45);return{hip,knee};};
  const L=leg(-1),R=leg(1);
  // torso (chest wider than waist for the strong build), coat tail for the technician
  const torso=new THREE.Group();torso.position.y=hipY;body.add(torso);
  _cyl(torso,shW*.95,shW*.78,560,top,300,{sz:strong?.62:.58});
  _sph(torso,shW*.98,top,0,560,0,[1,.42,strong?.64:.6]);                // shoulders
  if(!strong)_cyl(torso,shW*.82,shW*.9,330,top,-120,{sz:.6});           // lab coat below the waist
  else{_box(torso,shW*1.65,60,30,PM_.vest,0,430,shW*.6);_box(torso,70,45,8,PM_.badge,-shW*.45,470,shW*.62);}  // high-vis band + badge
  _box(torso,shW*1.5,70,shW*1.05,legM,0,10,0);                           // belt / hips
  // neck + head
  const head=new THREE.Group();head.position.y=640;torso.add(head);
  _cyl(head,52,58,90,PM_.skin,0);_sph(head,105,PM_.skin,0,140,8,[.92,1.08,1]);_sph(head,108,PM_.hair,0,175,-12,[.95,.75,1]);
  if(!strong){_box(head,150,26,10,PM_.glass,0,150,98);}
  // arms: shoulder pivot -> upper arm, elbow pivot -> forearm, hand
  const arm=s=>{const sh=new THREE.Group();sh.position.set(s*(shW+ (strong?40:30)),590,0);torso.add(sh);
    const ar=strong?62:46;_cyl(sh,ar,ar*.85,320,top,-160);const el=new THREE.Group();el.position.y=-320;sh.add(el);
    _cyl(el,ar*.85,ar*.7,290,strong?PM_.skin:top,-145);_sph(el,ar*.95,PM_.skin,0,-320,0);return{sh,el};};
  const AL=arm(-1),AR=arm(1);
  const hold=new THREE.Group();hold.position.set(0,640,330);g.add(hold);   // carried items sit here
  mergeLimbs(g);
  const p={kind:o.kind,g,body,torso,head,L,R,AL,AR,hold,x:o.x||0,z:o.z||0,yaw:o.yaw||0,yawT:o.yaw||0,mode:'idle',phase:0,carry:null,name:o.name,status:'',work:o.work||'bench'};
  return p;}
/* one mesh per rigid body part: the part's meshes are merged and keep their colours as vertex colours */
const PERSON_MAT=std(0xffffff,.7,.05,{vertexColors:true});
function mergeLimbs(root){const groups=[];root.traverse(o=>{if(!o.isMesh&&o.children.some(c=>c.isMesh))groups.push(o);});
  for(const G of groups){const ms=G.children.filter(c=>c.isMesh);if(!ms.length)continue;
    const geos=ms.map(m=>{m.updateMatrix();const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrix);
      for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);
      const c=m.material.color,n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;});
    const mg=BGU.mergeBufferGeometries(geos,false);geos.forEach(g=>g.dispose());if(!mg)continue;
    ms.forEach(m=>G.remove(m));const mm=new THREE.Mesh(mg,PERSON_MAT);mm.castShadow=true;mm.receiveShadow=true;G.add(mm);}}
function setCarry(p,obj){if(p.carry&&p.carry.parent===p.hold)p.hold.remove(p.carry);p.carry=obj||null;
  if(obj){p.hold.add(obj);obj.position.set(0,0,0);obj.rotation.set(0,0,0);}}
function updatePerson(p,dt){
  // turn smoothly towards the walking direction
  let d=p.yawT-p.yaw;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;p.yaw+=d*Math.min(1,dt*8);
  p.g.position.set(p.x,0,p.z);p.g.rotation.y=p.yaw;
  const carry=!!p.carry,m=p.mode;let lh=0,rh=0,lk=0,rk=0,la=0,ra=0,le=0,re=0,bob=0,lean=0,headX=0;
  if(m==='walk'){p.phase+=dt*(carry?6.2:7.2);const s=Math.sin(p.phase),c=Math.cos(p.phase);
    lh=.42*s;rh=-.42*s;lk=Math.max(0,-c)*.65;rk=Math.max(0,c)*.65;bob=Math.abs(c)*18;la=-.35*s;ra=.35*s;le=-.25;re=-.25;lean=.06;}
  else if(m==='work'){p.phase+=dt*2.2;const s=Math.sin(p.phase);la=-.95+.18*s;ra=-1.05-.18*s;le=-.9;re=-.85;lean=.22;headX=.32;}   // hands busy on a bench
  else if(m==='type'){p.phase+=dt*9;const s=Math.sin(p.phase);la=-.7+.05*s;ra=-.7-.05*s;le=-.95;re=-.95;lean=.12;headX=.12;}
  else{p.phase+=dt*1.2;bob=Math.sin(p.phase)*3;la=.05;ra=-.05;}
  if(carry){la=-.95;ra=-.95;le=-.75;re=-.75;}                               // both hands hold the magazine
  p.L.hip.rotation.x=lh;p.R.hip.rotation.x=rh;p.L.knee.rotation.x=lk;p.R.knee.rotation.x=rk;
  p.AL.sh.rotation.x=la;p.AR.sh.rotation.x=ra;p.AL.el.rotation.x=le;p.AR.el.rotation.x=re;
  p.AL.sh.rotation.z=-.08;p.AR.sh.rotation.z=.08;
  p.body.position.y=bob;p.torso.rotation.x=lean;p.head.rotation.x=headX;}
/* walk along waypoints [[x,z],…]; speed mm/s (sim time); abort(): stop early */
function* walkPath(p,pts,speed=1250,abort){
  for(const [tx,tz] of pts){p.mode='walk';
    while(true){const dx=tx-p.x,dz=tz-p.z,dd=Math.hypot(dx,dz);if(dd<1)break;if(abort&&abort())return false;
      p.yawT=Math.atan2(dx,dz);const dt=yield FRAME,st=Math.min(dd,speed*dt);p.x+=dx/dd*st;p.z+=dz/dd*st;}}
  p.mode='idle';return true;}
function* faceTo(p,yaw,t=.35){p.yawT=yaw;yield t;}
