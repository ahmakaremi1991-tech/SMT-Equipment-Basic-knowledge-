/* ===================================================================
   PANELS — every panel is an assembled PCB (all SMT components), drawn
   with instancing so 100+ panels cost a few draw calls:
   - FULL: board + all component meshes, for panels on the conveyors
   - LITE: board + one box per component (vertex colours), for panels in
     magazines, on racks or carried (the parts are barely visible there)
   The per-panel meshes from newBoard() stay hidden; their transforms
   drive the instances.  PANELS.reset() after each rebuild, PANELS.update()
   before each render.
   =================================================================== */
const PANELS=(function(){
  const KINDCOL={chip:0x8a7a62,led:0x42c86a,ic:0x3b4250,ecap:0xb8c0c8,tant:0xd9a12a,conn:0x15171a};
  let lite=null;
  function liteGeo(){if(lite)return lite;const parts=[];const c=new THREE.Color(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),M4=new THREE.Matrix4();
    KIT.places.forEach(p=>{const i=p.info||{},w=Math.max(.6,i.w||1),d=Math.max(.6,i.d||1),h=Math.max(.4,i.h||.8);
      const gb=new THREE.BoxGeometry(w,h,d).toNonIndexed();gb.deleteAttribute('uv');
      M4.compose(new THREE.Vector3(p.x,BT+h/2,p.z),q.setFromAxisAngle(Y,p.rot||0),new THREE.Vector3(1,1,1));gb.applyMatrix4(M4);
      c.setHex(KINDCOL[i.kind]||0x6b6f76);const n=gb.attributes.position.count,col=new Float32Array(n*3);for(let k=0;k<n;k++){col[k*3]=c.r;col[k*3+1]=c.g;col[k*3+2]=c.b;}
      gb.setAttribute('color',new THREE.BufferAttribute(col,3));parts.push(gb);});
    lite=BGU.mergeBufferGeometries(parts,false);parts.forEach(g=>g.dispose());return lite;}
  const liteMat=std(0xffffff,.6,.05,{vertexColors:true});
  // full component meshes relative to the board's inner group
  const full=KIT.compsAll.children.filter(m=>m.isMesh).map(m=>{m.updateMatrix();return{geo:m.geometry,mat:m.material,M:m.matrix.clone()};});
  let base=null,sets=null;const MAXF=48,MAXL=320,_b=new THREE.Matrix4(),_m=new THREE.Matrix4(),OFF=new THREE.Matrix4();
  const mk=(geo,mat,n)=>{const im=new THREE.InstancedMesh(geo,mat,n);im.count=0;im.castShadow=false;im.receiveShadow=true;im.frustumCulled=false;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);boardsG.add(im);return im;};
  function reset(){if(sets)[...sets.board,...sets.full,sets.lite].forEach(im=>{im.parent&&im.parent.remove(im);im.dispose();});sets=null;base=null;}
  function adopt(b){const ps=[];b.piv.traverse(o=>{if(o.isMesh&&o!==b.dec)ps.push(o);});ps.forEach(o=>o.visible=false);b.parts=ps;b.g.traverse(o=>{o.castShadow=false;});
    if(!sets){base=ps;OFF.makeTranslation(0,-BT/2,0);
      sets={board:ps.map(o=>mk(o.geometry,o.material,MAXF+MAXL)),full:full.map(f=>mk(f.geo,f.mat,MAXF)),lite:mk(liteGeo(),liteMat,MAXL)};}}
  const _c=new THREE.Vector3(),NEAR2=3500*3500;   // full components only for panels within 3.5 m of the camera
  function update(){if(!sets)return;let nb=0,nf=0,nl=0;camera.getWorldPosition(_c);
    for(const b of boards){if(!b.alive||!b.parts||!b.g.parent)continue;let vis=b.g.visible;if(!vis)continue;
      b.g.updateMatrixWorld(true);
      if(nb<MAXF+MAXL)b.parts.forEach((o,k)=>sets.board[k]&&sets.board[k].setMatrixAt(nb,o.matrixWorld));nb++;
      _b.multiplyMatrices(b.piv.matrixWorld,OFF);
      const inMag=b.inMag||b.off;b.dec.visible=!inMag&&b.marked;const near=b.forceFull||b.g.position.distanceToSquared(_c)<NEAR2;   // the panel in the AOI always: the inset cameras look at it
      if(!inMag&&near&&nf<MAXF){for(let k=0;k<full.length;k++){_m.multiplyMatrices(_b,full[k].M);sets.full[k].setMatrixAt(nf,_m);}nf++;}
      else if(nl<MAXL){sets.lite.setMatrixAt(nl,_b);nl++;}}
    sets.board.forEach(im=>{im.count=Math.min(nb,MAXF+MAXL);im.visible=im.count>0;im.instanceMatrix.needsUpdate=true;});
    sets.full.forEach(im=>{im.count=nf;im.visible=nf>0;im.instanceMatrix.needsUpdate=true;});sets.lite.count=nl;sets.lite.visible=nl>0;sets.lite.instanceMatrix.needsUpdate=true;}
  return{reset,adopt,update,get stats(){return sets?{board:sets.board.length,full:sets.full.length}:null;}};})();
const _newBoardBare=newBoard;newBoard=function(l){const b=_newBoardBare(l);PANELS.adopt(b);return b;};
