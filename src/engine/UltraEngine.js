// integra a física e a iluminação do Ultra Engine ao motor atual (Three.js)
(()=>{
const world=new UltraPhysics.PhysicsWorld({fixedDelta:1/60,maxSubSteps:4}),live=[],MAX=40;
// o pacote só tinha chão: aqui os corpos também batem em paredes e caixas
function collide(b){const p=b.position,r=b.radius;
 for(const c of G.colliders){const lo=[c.min.x-r,c.min.y-r,c.min.z-r],hi=[c.max.x+r,c.max.y+r,c.max.z+r];
  if(p[0]<=lo[0]||p[0]>=hi[0]||p[1]<=lo[1]||p[1]>=hi[1]||p[2]<=lo[2]||p[2]>=hi[2])continue;
  let axis=0,to=0,best=1e9;for(let i=0;i<3;i++)for(const v of[lo[i],hi[i]])if(Math.abs(p[i]-v)<best){best=Math.abs(p[i]-v);axis=i;to=v;}
  p[axis]=to;b.velocity[axis]*=-b.restitution;const k=1-Math.min(.5,b.friction*.15);for(let i=0;i<3;i++)if(i!==axis)b.velocity[i]*=k;}}
function drop(f){f.visible=false;world.removeBody(f.body);f.body=null;live.splice(live.indexOf(f),1);}
function emit(pos,vel,color,life,smoke){const f=Modes.frags[Modes.fi=(Modes.fi+1)%Modes.frags.length];
 if(f.body)drop(f);if(live.length>=MAX)drop(live[0]);
 f.body=world.addBody(new UltraPhysics.Body({position:pos,velocity:vel,radius:.05,mass:.1,restitution:.4,friction:.7}));
 f.smoke=smoke;f.life=life;f.material.color.setHex(color);f.position.fromArray(pos);f.visible=true;live.push(f);}
Modes.burst=(p,c,n,v,up=1)=>{for(let i=0;i<Math.min(n,10);i++){const s=v*(.5+Math.random());emit([p.x,p.y+.1,p.z],[(Math.random()-.5)*s,Math.random()*up*s,(Math.random()-.5)*s],c,1+Math.random(),c===0x444444);}};
// cápsulas ejetadas pelas armas
const fire=Weapons.fire;Weapons.fire=function(){const w=this.list[this.i],before=w.ammo;fire.call(this);if(w.ammo===before)return;
 const q=G.camera.quaternion,at=new THREE.Vector3(.18,-.12,-.5).applyQuaternion(q).add(G.camera.position),v=new THREE.Vector3(2+Math.random(),1.5,.3).applyQuaternion(q);
 emit(at.toArray(),v.toArray(),0xd9a62e,1.2,false);};
const update=Modes.update;Modes.update=function(dt){update.call(this,dt);if(!live.length)return;
 for(const f of live)if(f.smoke)f.body.applyForce([0,1.1,0]);
 world.step(dt);
 for(let i=live.length-1;i>=0;i--){const f=live[i];collide(f.body);f.position.fromArray(f.body.position);f.rotation.x+=dt*5;if((f.life-=dt)<=0)drop(f);}};
// luz do pacote: sol quente, sombra fria e névoa exponencial
G.scene.fog=new THREE.FogExp2(G.scene.fog.color.getHex(),.012);
const hemi=G.scene.children.find(o=>o.isHemisphereLight);hemi.color.setRGB(.62,.74,.95);hemi.groundColor.setRGB(.3,.25,.2);
// modo Ultra: material PBR (GGX), sombra PCF suave e sombra dos inimigos
const cache=new Map();
const swap=m=>{const on=G.cfg.ultra;if(on&&m.isMeshLambertMaterial){if(!cache.has(m)){const s=new THREE.MeshStandardMaterial({color:m.color,map:m.map,emissive:m.emissive,transparent:m.transparent,opacity:m.opacity,flatShading:m.flatShading,side:m.side,roughness:.62,metalness:.18});s.userData.lite=m;cache.set(m,s);}return cache.get(m);}
 return !on&&m.userData.lite||m;};
const paint=root=>root.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(swap):swap(o.material);});
function quality(){const on=!!G.cfg.ultra,r=G.renderer;paint(G.scene);for(const k in Enemies.mats)Enemies.mats[k]=swap(Enemies.mats[k]);
 r.shadowMap.type=on?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;r.shadowMap.autoUpdate=on;r.shadowMap.needsUpdate=true;
 for(const e of G.targets)cast(e);G.scene.traverse(o=>{if(o.material)for(const m of[].concat(o.material))m.needsUpdate=true;});G.dirty=true;}
const cast=e=>e.group.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=!!G.cfg.ultra;});
const spawn=Enemies.spawn;Enemies.spawn=function(t){spawn.call(this,t);cast(G.targets.at(-1));};
const prop=Modes.prop;Modes.prop=function(...a){const o=prop.apply(this,a);paint(o.group);return o;};
const btn=document.createElement('button'),label=()=>btn.textContent='Gráficos: '+(G.cfg.ultra?'Ultra':'Leve');
btn.onclick=()=>{G.cfg.ultra=+!G.cfg.ultra;G.cfg.shadow=G.cfg.ultra;apply();save('fpsx-cfg',G.cfg);quality();label();};
label();$('more').append(btn);quality();
window.UltraDebug={world,live,emit};
})();
