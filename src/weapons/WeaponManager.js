const W=(name,id,mag,res,rate,dmg,rel,kick,spread,auto,extra)=>({name,id,mag,res0:res,rate,dmg,rel,kick,spread,auto,pellets:1,zoom:50,snd:1000,...extra});
const ARSENAL={ak:W('AK-47','ak47',30,240,.11,40,1.5,.018,.009,true),
 pistol:W('Silenciada','silenced',17,170,.16,28,.95,.016,.007,false,{snd:2600})};
const KITS=[['Padrão',['ak','pistol']]];
function gunModel(id){const d=MODELS[id],dec=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
 const geo=new THREE.BufferGeometry(),p=Float32Array.from(new Int16Array(dec(d.p)),v=>v*d.s);
 geo.setAttribute('position',new THREE.BufferAttribute(p,3));geo.setIndex(new THREE.BufferAttribute(new Uint16Array(dec(d.i)),1));
 const mats=d.g.map(([a,n,c],i)=>{geo.addGroup(a,n,i);const col=new THREE.Color().setRGB(...c.map(v=>Math.min(1,(v*1.5+18)/255)),THREE.SRGBColorSpace);
  return new THREE.MeshLambertMaterial({color:col,flatShading:true,side:THREE.DoubleSide});});
 const g=new THREE.Group(),m=new THREE.Mesh(geo,mats);geo.computeBoundingBox();g.add(m);g.userData.top=geo.boundingBox.max.y;g.userData.len=geo.boundingBox.max.z*2;
 if(d.aim){g.userData.aim=d.aim;const dot=g.userData.dot=new THREE.Mesh(new THREE.SphereGeometry(.0035,8,6),new THREE.MeshBasicMaterial({color:0xff7a1a}));dot.position.set(...d.aim);g.add(dot);}
 makeHands(g,id);
 return g;}
const Weapons={list:[],i:0,cool:0,reload:0,heat:0,back:0,draw:0,rec:0,held:false,fx:[],models:{},
 init(){this.flash=new THREE.Mesh(new THREE.SphereGeometry(.035,6,4),new THREE.MeshBasicMaterial({color:0xffc060}));this.flash.position.set(.1,-.08,-.9);this.flash.visible=false;G.camera.add(this.flash);
  const geo=new THREE.SphereGeometry(.04,6,4),mm=new THREE.MeshBasicMaterial({color:0xffd27a});
  for(let i=0;i<60;i++){const p=new THREE.Mesh(geo,mm);p.visible=false;p.v=new THREE.Vector3();p.life=0;G.scene.add(p);this.fx.push(p);}
  this.tr=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xffe2a0,transparent:true,opacity:0}));this.tr.frustumCulled=false;G.scene.add(this.tr);
  this.tr.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3).setUsage(THREE.DynamicDrawUsage));this.ray=new THREE.Raycaster();this.n=0;this.equip(0);},
 equip(kit){for(const id in this.models)this.models[id].visible=false;
  this.list=KITS[kit][1].map(k=>{const w={...ARSENAL[k]};w.ammo=w.mag;w.res=w.res0;
   if(!this.models[w.id]){G.camera.add(this.models[w.id]=gunModel(w.id));this.models[w.id].visible=false;}
   w.model=this.models[w.id];return w;});
  this.i=0;this.list[0].model.visible=true;this.reload=this.cool=this.rec=0;this.draw=.35;},
 line(a,b){const p=this.tr.geometry.attributes.position;p.setXYZ(0,a.x,a.y,a.z);p.setXYZ(1,b.x,b.y,b.z);p.needsUpdate=true;},
 refill(){for(const w of this.list){w.ammo=w.mag;w.res=w.res0;}this.reload=0;},
 swap(i){if(i===this.i||!this.list[i])return;this.list[this.i].model.visible=false;this.i=i;this.list[i].model.visible=true;this.reload=0;this.draw=.35;},
 startReload(){const w=this.list[this.i];if(!this.reload&&w.ammo<w.mag&&w.res>0){this.reload=w.rel;G.sound(400,.12,.3);}},
 sparks(at,n){for(let i=0;i<n;i++){const p=this.fx[this.n++%60];p.position.copy(at);p.v.set(Math.random()-.5,Math.random(),Math.random()-.5).multiplyScalar(3);p.life=.35;p.visible=true;}},
 fire(){const w=this.list[this.i];
  if(!w.ammo){this.startReload();return;}
  w.ammo--;Modes.shots++;this.cool=w.rate;G.camera.updateMatrixWorld();
  const sp=w.pellets>1?w.spread:(w.spread+this.heat*.018+Player.speed*.003+(Player.grounded?0:.05))*(G.ads?.2:1)*(Player.h<1.8?.6:1);
  const things=[...G.solids,...G.targets.filter(t=>!t.dead).map(t=>t.group),...Modes.props.map(t=>t.group)];
  let end;
  for(let n=0;n<w.pellets;n++){
   const d=new THREE.Vector3((Math.random()-.5)*2*sp,(Math.random()-.5)*2*sp,-1).normalize().applyQuaternion(G.camera.quaternion);
   this.ray.set(G.camera.position,d);const hit=this.ray.intersectObjects(things,true)[0];
   end=hit?hit.point:d.multiplyScalar(60).add(G.camera.position);
   if(hit){const t=hit.object.userData.t;if(t){const head=hit.object.userData.head;Enemies.damage(t,w.dmg*(head?2:1),head);}else Modes.mark(hit);this.sparks(hit.point,3);}}
  this.line(new THREE.Vector3(.15,-.12,-1).applyMatrix4(G.camera.matrixWorld),end);this.tr.material.opacity=.8;
  const k=w.kick*(G.ads?.7:1);Player.pitch+=k;this.rec+=k;Player.yaw+=(Math.random()-.5)*k*.7;
  this.back=.08;this.heat=Math.min(1,this.heat+.15);this.flashT=.04;this.fired=.45;G.sound(w.snd,.15,.7);},
 update(dt){const w=this.list[this.i];this.cool-=dt;this.draw=Math.max(0,this.draw-dt);
  if(this.reload&&(this.reload-=dt)<=0){const n=Math.min(w.mag-w.ammo,w.res);w.ammo+=n;w.res-=n;this.reload=0;}
  if(this.held&&this.cool<=0&&!this.reload&&!this.draw){this.fire();if(!w.auto)this.held=false;}
  const r=this.rec*(1-Math.exp(-7*dt));this.rec-=r;Player.pitch-=r*.8;
  this.heat=Math.max(0,this.heat-dt*1.5);this.back*=Math.exp(-12*dt);this.flash.visible=(this.flashT-=dt)>0&&!G.ads;this.tr.material.opacity*=Math.exp(-25*dt);
  this.fired=Math.max(0,(this.fired||0)-dt);
  const m=w.model,u=m.userData,far=-.28-u.len*.3,long=u.len>.8;
  // recarga: inclina suave, dá um tranco no encaixe e volta
  const rp=this.reload>0?Math.max(0,1-this.reload/w.rel):0,soft=(a,b)=>{const t=Math.min(1,Math.max(0,(rp-a)/(b-a)));return t*t*t*(t*(t*6-15)+10);};
  const env=soft(0,.28)-soft(.7,1),kick=rp>.62&&rp<.76?Math.sin((rp-.62)/.14*Math.PI):0;
  if(kick&&!this.clicked){G.sound(900,.08,.4);}this.clicked=kick>0;
  const dip=env*.07+this.draw,q=1-Math.exp(-14*dt);
  // posição [x,y,z] e rotação [x,y,z] de cada postura
  let P;
  if(G.ads)P=u.aim?[-u.aim[0],-u.aim[1],-.62,0,0,0]:[0,-u.top-.035,-.36,0,0,0];
  else if(this.held||this.fired>0)P=[.1,long?-.205:-.15,far-.05,0,0,0];
  else if(Player.slide>0)P=[.13,long?-.2:-.17,far-.02,.08,.25,.4];
  else if(Player.running&&!this.reload)P=long?[.07,-.22,-.56,.18,.8,.35]:[.13,-.2,-.42,.45,.6,.3];
  else P=[.17,long?-.19:-.16,far-.04,.02,.13,-.09];
  u.c??=[...P];for(let i=0;i<6;i++)u.c[i]+=(P[i]-u.c[i])*q;
  const run=Player.running&&!G.ads&&!this.fired,move=Math.min(1,Player.speed/5),sway=Math.sin(Player.bob),step=Math.abs(Math.cos(Player.bob));
  const ax=G.ads?0:run?.05:.012*move,ay=G.ads?0:run?.035:.012*move;
  m.position.set(u.c[0]+sway*ax-env*.04,u.c[1]+step*ay-dip+kick*.025,u.c[2]+this.back);
  m.rotation.set(u.c[3]+(G.ads?0:this.back*1.5)-dip*1.5+env*.18+kick*.08,u.c[4]+(run?sway*.14:0),u.c[5]+(run?sway*.12:0)+this.draw+env*.45);
  if(u.dot)u.dot.visible=G.ads;$('x').style.display=G.ads&&u.aim?'none':'';
  for(const p of this.fx)if(p.visible){p.v.y-=9*dt;p.position.addScaledVector(p.v,dt);if((p.life-=dt)<=0)p.visible=false;}
  animateHands(u,this.reload?1-this.reload/w.rel:0,performance.now()/1000);
 }
};
