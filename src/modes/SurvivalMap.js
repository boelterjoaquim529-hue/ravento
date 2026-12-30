// mapa da Sobrevivência: ilha 3D (.glb) com água, casinhas, árvores e loot
(()=>{
const M={meshes:[],colliders:[],solids:[]},mats={},tex=G.test.meshes.find(m=>m.material.map)?.material.map;
const mat=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c,map:tex}));
const parts={};
function put(geo,c,x,y,z,solid,ry=0){const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);m.rotation.y=ry;m.updateMatrixWorld();(parts[c]??=[]).push(m);if(solid)M.solids.push(m);return m;}
function box(x,y,z,w,h,d,c,solid=true){const m=put(new THREE.BoxGeometry(w,h,d),c,x,y+h/2,z,solid);if(solid)M.colliders.push(new THREE.Box3().setFromObject(m));}

// ---------- água ao redor da ilha ----------
const water=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshBasicMaterial({color:0x1f6fb2,transparent:true,opacity:.85}));
water.rotation.x=-Math.PI/2;water.position.y=-1.02;G.scene.add(water);

// ---------- configuração da ilha (fora do carregador async para uso síncrono) ----------
const W=[0xf2d06b,0x6fc3df,0xf29a76,0xeae3d2],R=[0xc0392b,0x2c4f8c,0x6b3f8f,0x2f7d5a];
const TOWNS=[[-55,-55],[-35,20],[20,-45],[50,15],[-20,50],[45,-35],[-50,10],[15,45]];
function house(x,z,wall,roof){const s=x<0?1:-1,H=3.2;
 box(x,0,z-3.4,8,H,.3,wall,true);box(x,0,z+3.4,8,H,.3,wall,true);box(x-s*3.85,0,z,.3,H,6.5,wall,true);
 for(const k of[-1,1])box(x+s*3.85,0,z+k*2.55,.3,H,1.4,wall,true);box(x+s*3.85,2.5,z,.3,.7,3.7,wall,true,false);
 for(const k of[-2,2])box(x+k,1.2,z+3.57,1.3,1,.06,0x8fdcff,false);
 put(new THREE.ConeGeometry(1,1,4).rotateY(Math.PI/4).scale(6.4,2.4,5.6),roof,x,H+1.2,z,true);}
function freeSpace(x,z){
 return Math.hypot(x,z)<110&&Math.abs(x)>10&&Math.abs(z)>10&&!TOWNS.some(([a,b])=>Math.hypot(x-a,z-b)<9);}

// ---------- árvores procedurais ----------
function tree(x,z){
 const h=2.2+Math.random()*1.4;
 box(x,0,z,.5,h,.5,0x5d4037,true);
 for(const[r,y,c]of[[1.7,h+.5,0x2e7d32],[1.3,h+1.4,0x4caf50],[.9,h+2.3,0x66bb6a]])put(new THREE.ConeGeometry(r,2,8),c,x,y+1,z,false);}

// ---------- carregar mapa 3D da ilha (.glb) ----------
let islandRoot=null;
import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js').then(({GLTFLoader})=>{
 new GLTFLoader().load('modelos-3d/ravento_island.glb',gltf=>{
  islandRoot=gltf.scene;
  islandRoot.position.set(0,0,0);
  islandRoot.scale.setScalar(1);
  islandRoot.updateMatrixWorld();
  G.scene.add(islandRoot);

  // colher malhas do modelo para colisão
  const collMeshes=[];
  islandRoot.traverse(o=>{
   if(o.isMesh){collMeshes.push(o);o.castShadow=true;o.receiveShadow=true;}
  });
  for(const m of collMeshes){
   m.updateMatrixWorld();
   M.solids.push(m);
   M.colliders.push(new THREE.Box3().setFromObject(m));
  }

  // ---------- água nos rios/lagos (planos sobre o terreno) ----------
  const waterMat=new THREE.MeshBasicMaterial({color:0x2aa7f0,transparent:true,opacity:.75});
  const rioH=new THREE.Mesh(new THREE.PlaneGeometry(220,22),waterMat);rioH.rotation.x=-Math.PI/2;rioH.position.set(0,-1.005,0);G.scene.add(rioH);
  const rioV=new THREE.Mesh(new THREE.PlaneGeometry(22,220),waterMat);rioV.rotation.x=-Math.PI/2;rioV.position.set(-14,-1.005,0);G.scene.add(rioV);
  for(const[x,z]of[[-45,-45],[45,45],[-45,45],[45,-45],[0,50],[50,0],[-50,0],[0,-50]]){
   const lk=new THREE.Mesh(new THREE.CircleGeometry(8,16),waterMat);lk.rotation.x=-Math.PI/2;lk.position.set(x,-1.004,z);G.scene.add(lk);
  }

  // ---------- casinhas (cidadezinhas espalhadas) ----------
  TOWNS.forEach(([x,z],i)=>house(x,z,W[i%4],R[(i*3)%4]));

  // ---------- árvores procedurais em locais livres ----------
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let i=0,n=0;i<900&&n<60;i++){const x=rnd()*220-110,z=rnd()*220-110;if(!freeSpace(x,z))continue;n++;tree(x,z);}

  // ---------- árvore jabuticaba (.glb) — alguns locais, não substitui todas ----------
  let jabModel=null;
  import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js').then(({GLTFLoader:GLTFLoader2})=>{
   new GLTFLoader2().load('modelos-3d/small-grafted-jabuticaba-tree/source/proprio__jaboticabeira-pequena.glb',gltf=>{
    jabModel=gltf.scene;
    const pos=[[-30,-35],[40,30],[-45,20],[15,-50],[-10,10]];
    for(const[x,z]of pos){if(!freeSpace(x,z))continue;
     const clone=jabModel.clone();clone.position.set(x,0,z);clone.scale.setScalar(.7);
     clone.updateMatrixWorld();G.scene.add(clone);M.solids.push(clone);
     M.colliders.push(new THREE.Box3().setFromObject(clone));}
   });
  });

  // ---------- junta malhas por cor para otimização ----------
  for(const c in parts){const g=parts[c].map(m=>m.geometry.toNonIndexed().applyMatrix4(m.matrixWorld)),out=new THREE.BufferGeometry();
   for(const[k,n]of[['position',3],['normal',3],['uv',2]]){const a=new Float32Array(g.reduce((t,p)=>t+p.attributes[k].array.length,0));let i=0;
    for(const p of g){a.set(p.attributes[k].array,i);i+=p.attributes[k].array.length;}out.setAttribute(k,new THREE.BufferAttribute(a,n));}
   const big=new THREE.Mesh(out,mat(+c));big.castShadow=big.receiveShadow=true;big.visible=false;G.scene.add(big);M.meshes.push(big);}
 });
});

// ---------- ativa/desativa mapa ----------
let active=false,bands=0,healing=0;const loot=[];
function useMap(on){active=on;const src=on?M:G.test;
 G.colliders.length=0;G.colliders.push(...src.colliders);G.solids.length=0;G.solids.push(...src.solids);G.cs=on?2:1;if(G.scene.fog.density!==undefined)G.scene.fog.density=on?.007:.012;
 for(const m of G.test.meshes)m.visible=!on;for(const m of M.meshes)m.visible=on;
 G.scene.traverse(o=>{if(o.material&&o.material===Modes.glow)o.visible=!on;});G.renderer.shadowMap.needsUpdate=true;}
// ---------- loot ----------
const flat=c=>new THREE.MeshBasicMaterial({color:c}),ringGeo=new THREE.TorusGeometry(.55,.04,6,24);
function item(type,x,z,r){const g=new THREE.Group();g.position.set(x,.55,z);const spin=new THREE.Group();g.add(spin);const rar=r===undefined?(type==='band'?0:[0,0,0,0,1,1,1,2,2,3,3,4][Math.random()*12|0]):r;
 if(type==='band'){spin.add(new THREE.Mesh(new THREE.BoxGeometry(.55,.38,.22),flat(0xf4f4f4)));for(const[w,h]of[[.26,.08],[.08,.26]])spin.add(new THREE.Mesh(new THREE.BoxGeometry(w,h,.25),flat(0xe0222a)));}
 else if(type==='shield'){spin.add(new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,.4,10),flat(0x35c8ff)),new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.14,8).translate(0,.26,0),flat(0xffffff)));}
 else{const gun=gunModel(type).children[0];if(type==='silenced')gun.scale.setScalar(2);gun.rotation.y=Math.PI/2;spin.add(gun);}
 const ring=new THREE.Mesh(ringGeo,flat(type==='band'?0xff4d55:type==='shield'?0x35c8ff:RAR[rar][1]));ring.rotation.x=Math.PI/2;ring.position.y=-.5;g.add(ring);
 G.scene.add(g);loot.push({type,g,spin,r:rar});}
const RAR=[['Comum',0x9aa3ad,1],['Incomum',0x3fbf4f,1.1],['Raro',0x2f8fe0,1.2],['Épico',0xa24fd6,1.32],['Lendário',0xe89a2a,1.45]];window.RAR=RAR;
const clear=()=>{for(const l of loot.splice(0))G.scene.remove(l.g);};
const GUNS=['ak47','silenced','smg','shot','sniper','deagle','lmg','rajada'];
function drop(){clear();TOWNS.forEach(([x,z],i)=>{item(GUNS[i%8],x-1.5,z);item(GUNS[(i+3)%8],x+1,z+1.6);item('band',x+1.5,z-1.6);item('shield',x-1.6,z-1.6);});
 for(let i=0;i<40;i++){const x=(i%8)*26-104+(i%3)*3,z=Math.floor(i/8)*26-104;item(i%8===7?'band':i%8===3?'shield':GUNS[(i*3)%8],x,z);}}
const make=k=>{const w={...ARSENAL[k]};w.ammo=w.mag;w.res=w.res0;if(!Weapons.models[w.id]){G.camera.add(Weapons.models[w.id]=gunModel(w.id));Weapons.models[w.id].visible=false;}w.model=Weapons.models[w.id];return w;};
function take(type,r=0){if(type==='band'){if(bands>=5)return false;bands++;Modes.note('+1 Curativo');return true;}
 const has=Weapons.list.find(w=>w.id===type),key=type==='ak47'?'ak':type==='silenced'?'pistol':type,rarity=w=>{w.r=r;w.dmg=ARSENAL[key].dmg*RAR[r][2];};
 if(has){if(r>(has.r||0)){rarity(has);Modes.note(has.name+' '+RAR[r][0]);}else{has.res=Math.min(has.res0,has.res+has.mag*2);Modes.note('+ Munição '+has.name);}return true;}
 const w=make(key);rarity(w);
 if(Weapons.list.length<5){Weapons.list.push(w);Weapons.swap(Weapons.list.length-1);}
 else{const i=Weapons.i;if(r<=(Weapons.list[i].r||0))return false;Weapons.list[i].model.visible=false;Weapons.list[i]=w;w.model.visible=true;}
 Modes.note(w.name+' '+RAR[r][0]);return true;}
// ---------- curativo ----------
$('hud').insertAdjacentHTML('beforeend','<button class="b" id="heal" aria-label="Curativo"><svg viewBox="0 0 32 32" fill="currentColor"><path d="M12 4h8v8h8v8h-8v8h-8v-8H4v-8h8z"/></svg><em></em></button>');
function heal(){if(!G.playing||healing>0||bands<1||Player.hp>=100)return;healing=2;G.sound(900,.3,.3);}
$('heal').onpointerdown=e=>{e.preventDefault();if(!HUD.editing)heal();};
addEventListener('keydown',e=>{if(e.code==='KeyH'&&!e.repeat)heal();});
Menu.ids.push('heal');Menu.place();
const fire=Weapons.fire;Weapons.fire=function(){healing=0;fire.call(this);};
const update=Modes.update;Modes.update=function(dt){update.call(this,dt);if(!active)return;const t=performance.now()/1000;
 for(let i=loot.length-1;i>=0;i--){const l=loot[i];l.spin.rotation.y+=dt*1.6;l.spin.position.y=Math.sin(t*2+i)*.08;
  if(Math.hypot(l.g.position.x-Player.pos.x,l.g.position.z-Player.pos.z)<1.1&&Player.pos.y<1&&false){G.scene.remove(l.g);loot.splice(i,1);G.sound(1600,.15,.4);}}
 if(healing>0&&(healing-=dt)<=0){bands--;Player.hp=Math.min(100,Player.hp+35);Modes.note('+35 de vida');}
 const h=$('heal');h.lastElementChild.textContent=bands;h.style.setProperty('--p',(healing>0?(1-healing/2)*360:0)+'deg');};
const start=Modes.start;Modes.start=function(){const on=this.cur==='surv';
 while(this.props.length)this.remove(this.props[0]);useMap(on);start.call(this);clear();bands=on?1:0;healing=0;
 $('heal').hidden=true;$('inv').innerHTML='';
 if(on){Weapons.equip(0);Weapons.swap(1);Weapons.list=[Weapons.list[1]];Weapons.i=0;drop();}};
$('heal').hidden=true;
window.SurvivalMap={item,get active(){return active},loot,take,useMap,get bands(){return bands},heal};
})();
