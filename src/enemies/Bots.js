// bots do Battle Royale: seu personagem, loot, combate entre eles e movimentos de jogador
(()=>{
const vc=new THREE.MeshLambertMaterial({vertexColors:true});
function merge(list){const P=[],N=[],C=[];for(const[geo,col,m]of list){const g=geo.toNonIndexed().applyMatrix4(m);
 P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)C.push(col.r,col.g,col.b);}
 const o=new THREE.BufferGeometry();[['position',P],['normal',N],['color',C]].forEach(([k,a])=>o.setAttribute(k,new THREE.Float32BufferAttribute(a,3)));return o;}
// mesma peça do lobby, com menos polígonos
function lite(g){const p=g.parameters,T=g.type;return T==='SphereGeometry'?new THREE.SphereGeometry(p.radius,8,6,p.phiStart,p.phiLength,p.thetaStart,p.thetaLength):
 T==='CylinderGeometry'?new THREE.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,7):T==='TorusGeometry'?new THREE.TorusGeometry(p.radius,p.tube,5,10):g.clone();}
const parts={body:[],head:[],l:[],r:[]},T=(x,y,z,rx=0)=>new THREE.Matrix4().makeRotationX(rx).setPosition(x,y,z);
for(const o of LobbySkin.who.children){o.updateMatrix();const{x,y}=o.position;
 if(Math.abs(x)>.33&&y<1.75&&y>.6)continue;
 const k=y>1.8?'head':y<.95?(x<0?'l':'r'):'body',m=o.matrix.clone();if(k==='l'||k==='r')m.premultiply(T(k==='l'?.19:-.19,-.95,0));parts[k].push([lite(o.geometry),o.material.color,m]);}
// braços mirando com a arma nas mãos
const col=h=>new THREE.Color(h),limb=(a,b,r,c)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());
 parts.body.push([new THREE.CylinderGeometry(r*.85,r,d.length(),6),col(c),new THREE.Matrix4().compose(A.addScaledVector(d,.5),q,new THREE.Vector3(1,1,1))]);};
limb([-.4,1.64,0],[-.38,1.36,.18],.11,0x1b1d23);limb([-.38,1.36,.18],[-.03,1.38,.55],.08,0x1b1d23);limb([.4,1.64,0],[.34,1.33,.06],.11,0x1b1d23);limb([.34,1.33,.06],[.07,1.38,.32],.08,0x1b1d23);
for(const[x,z]of[[-.04,.58],[.07,.34]])parts.body.push([new THREE.SphereGeometry(.07,7,5),col(0xc98e68),T(x,1.38,z)]);
const geo={};for(const k in parts)geo[k]=merge(parts[k]);
const GUN={silenced:[.3,0x2a2d33],ak47:[.75,0x8a5a2c],smg:[.5,0x3b4a63],shot:[.8,0x6b4a2c],sniper:[1.05,0x3f5a3a],deagle:[.32,0xc9a227],lmg:[.9,0x4a4f57],rajada:[.75,0x8a6a48]},gunGeo={};
for(const k in GUN){const[len,c]=GUN[k];gunGeo[k]=merge([[new THREE.BoxGeometry(.08,.11,len*.6),col(c),T(.02,1.45,.3+len*.3)],[new THREE.BoxGeometry(.04,.04,len*.5),col(0x14161a),T(.02,1.47,.3+len*.8)],[new THREE.BoxGeometry(.06,.18,.08),col(0x14161a),T(.02,1.33,.34+len*.15,-.3)]]);}
const W2={silenced:'pistol',ak47:'ak'},stat=id=>ARSENAL[W2[id]||id];
const spawn=Enemies.spawn;Enemies.spawn=function(t){spawn.call(this,t);if(t!=='bot')return;const e=G.targets.at(-1),g=e.group;
 for(const o of[...g.children])if(o.isMesh&&o.material.visible&&!o.material.transparent)g.remove(o);
 const add=(ge,x,y,head)=>{const m=new THREE.Mesh(ge,vc);m.position.set(x,y,0);m.userData={t:e,head};g.add(m);return m;};
 add(geo.body,0,0);add(geo.head,0,0,true);e.legs=[add(geo.l,-.19,.95),add(geo.r,.19,.95)];e.gun=add(gunGeo.silenced,0,0);
 Object.assign(e,{w:'silenced',think:Math.random()*.4,jumpAt:.5+Math.random()*9,state:'heli',age:0,dir:Math.random()*6.28,slide:0,crouch:0,dest:new THREE.Vector3((Math.random()-.5)*112,0,(Math.random()-.5)*112)});g.visible=false;};
const ray=new THREE.Ray(),hitP=new THREE.Vector3();
function sees(a,b){const from=a.clone().setY(a.y+1.6),to=b.clone().setY(b.y+1.2),d=to.sub(from),len=d.length();ray.set(from,d.normalize());
 for(const c of G.colliders)if(ray.intersectBox(c,hitP)&&hitP.distanceTo(from)<len-.4)return false;return true;}
// caminho em grade de 1 m: contorna paredes e acha as portas
const N=124,free=new Uint8Array(N*N),prev=new Int32Array(N*N),queue=new Int32Array(N*N),cell=v=>Math.max(0,Math.min(N-1,Math.floor(v+62))),at=p=>cell(p.z)*N+cell(p.x);
function build(){free.fill(1);for(const c of G.colliders){if(c.max.y<.5||c.min.y>1.7)continue;for(let z=cell(c.min.z-.4);z<=cell(c.max.z+.4);z++)for(let x=cell(c.min.x-.4);x<=cell(c.max.x+.4);x++){const px=x-61.5,pz=z-61.5;if(px>c.min.x-.4&&px<c.max.x+.4&&pz>c.min.z-.4&&pz<c.max.z+.4)free[z*N+x]=0;}}}
function path(from,to){prev.fill(-1);const s=at(from),g=at(to);let h=0,t=0,best=s,bd=1e9;queue[t++]=s;prev[s]=s;
 while(h<t){const c=queue[h++],x=c%N,z=c/N|0,d=Math.abs(x-g%N)+Math.abs(z-(g/N|0));if(d<bd){bd=d;best=c;}if(!d)break;
  for(const n of[x>0?c-1:-1,x<N-1?c+1:-1,c-N,c+N])if(n>=0&&n<N*N&&prev[n]<0&&free[n]){prev[n]=c;queue[t++]=n;}}
 const out=[];for(let c=best;c!==s;c=prev[c])out.push([c%N-61.5,(c/N|0)-61.5]);return out.reverse();}
const alive=()=>G.targets.filter(e=>e.type==='bot'&&!e.dead);
const roam=e=>e.dest.set((Math.random()-.5)*108,0,(Math.random()-.5)*108);
function think(e){const p=e.group.position,final=alive().length<=8,armed=e.w!=='silenced';let best=null,bd=1e9;
 const test=(o,pos,max)=>{const d=p.distanceTo(pos);if(d<max&&d<bd&&sees(p,pos)){bd=d;best=o;}};
 if(!Royale.state&&!(window.Skills&&Skills.t.invis>0))test('player',Player.pos,final?45:armed?28:14);
 // entre bots só brigam de perto, quando são atingidos ou no fim
 for(const o of G.targets)if(o!==e&&!o.dead&&o.state===null)test(o,o.group.position,final?30:e.angry===o?30:armed?13:6);
 if(best!==e.enemy){e.enemy=best;e.react=.4+Math.random()*.5;}
 e.item=null;let near=60;for(const l of SurvivalMap.loot){if(l.type==='band'||l.type==='shield'?e.hp>70:armed&&l.r<=e.r||l.type==='silenced')continue;const d=p.distanceTo(l.g.position);if(d<near){near=d;e.item=l;}}
 // no fim todos caçam o jogador, sem ficar escondidos
 const goal=e.item?e.item.g.position:best?(best==='player'?Player.pos:best.group.position):final?Player.pos:e.dest;
 if(!e.item&&!final&&p.distanceTo(e.dest)<4)roam(e);
 if((e.plan-=.35)<=0||goal.distanceTo(e.goal)>4){e.plan=2.5;e.goal.copy(goal);e.path=path(p,goal);}}
function shoot(e,dt){const p=e.group.position,t=e.enemy,player=t==='player',to=player?Player.pos:t.group.position,w=stat(e.w);
 if((e.react-=dt)>0||(e.cd-=dt)>0)return;e.cd=Math.max(.3,w.rate*3)+Math.random()*.3;const d=p.distanceTo(to),near=p.distanceTo(Player.pos);
 if(near<40){const a=p.clone().setY(p.y+1.45),b=to.clone().setY(to.y+1.2);Weapons.line(a,player?b.add(new THREE.Vector3(.2,-.3,0)):b);Weapons.tr.material.opacity=.9;G.sound(w.snd,.12,.4*(1-near/40));}
 if(Math.random()>Math.max(.12,.68-d*.015-(player?Player.speed*.035:0)))return;const dmg=Math.min(55,w.dmg*w.pellets*.25)*RAR[e.r][2];
 if(player)Enemies.hurt(Math.round(dmg*.6));else{t.hp-=dmg*.5;t.angry=e;if(t.hp<=0&&!t.dead){Enemies.dropLoot(t);t.dead=1.2;t.group.visible=near<75;}}}
function step(e,dt){const g=e.group,p=g.position,o=e.o;e.age+=dt;
 if(e.state==='heli'){p.set(-55+e.age*11,42,-5);g.visible=false;if(e.age>e.jumpAt){e.state='fall';o.vel.set(0,0,0);}return;}
 g.visible=p.distanceTo(Player.pos)<75;e.chute.visible=e.state==='fall';
 if(e.state==='fall'){const a=Math.atan2(e.dest.x-p.x,e.dest.z-p.z),v=Math.min(13,Math.hypot(e.dest.x-p.x,e.dest.z-p.z));o.vel.set(Math.sin(a)*v,Math.max(o.vel.y,-8),Math.cos(a)*v);Physics.move(o,dt);g.rotation.set(0,a,0);if(o.grounded){e.state=null;e.chute.visible=false;}return;}
 if((e.think-=dt)<=0){e.think=.35;think(e);}
 if(e.enemy&&e.enemy!=='player'&&e.enemy.dead)e.enemy=null;
 const foe=e.enemy&&(e.enemy==='player'?Player.pos:e.enemy.group.position);let speed=5.2,face;
 while(e.path.length&&Math.hypot(e.path[0][0]-p.x,e.path[0][1]-p.z)<.6)e.path.shift();
 const w=e.path[Math.min(1,e.path.length-1)];if(w)e.dir=Math.atan2(w[0]-p.x,w[1]-p.z);else speed=0;
 if(foe){face=Math.atan2(foe.x-p.x,foe.z-p.z);const d=p.distanceTo(foe);
  if(d<20){e.dir=face+(d<6?Math.PI:Math.sin(e.age*1.6+e.jumpAt)>0?1.57:-1.57);speed=3.6;}shoot(e,dt);if(e.hp<45)e.crouch=.3;}
 if(e.item){const l=e.item,i=SurvivalMap.loot.indexOf(l);if(i<0)e.item=null;else if(p.distanceTo(l.g.position)<1.6){SurvivalMap.loot.splice(i,1);G.scene.remove(l.g);if(l.type==='band'||l.type==='shield')e.hp=Math.min(100,e.hp+35);else{e.w=l.type;e.r=l.r;e.gun.geometry=gunGeo[l.type];}e.item=null;e.plan=0;}}
 if(o.grounded){if(!foe&&!e.slide&&e.path.length>12&&Math.random()<dt*.1)e.slide=.8;else if(foe&&Math.random()<dt*.3||e.still>.35){o.vel.y=6.4;o.grounded=false;}}
 if(e.slide>0){e.slide=Math.max(0,e.slide-dt);speed=9;}e.crouch=Math.max(0,e.crouch-dt);
 o.vel.x=Math.sin(e.dir)*speed;o.vel.z=Math.cos(e.dir)*speed;if(e.push){o.vel.add(e.push);e.push.multiplyScalar(.85);if(e.push.length()<.5)e.push=null;}
 const bx=p.x,bz=p.z;Physics.move(o,dt);p.x=Math.max(-60,Math.min(60,p.x));p.z=Math.max(-60,Math.min(60,p.z));
 e.still=speed&&Math.hypot(p.x-bx,p.z-bz)<speed*dt*.3?(e.still||0)+dt:0;if(e.still>1.2){e.still=0;roam(e);e.item=null;e.plan=0;e.path=path(p,e.dest);e.goal.copy(e.dest);}
 g.rotation.set(e.slide>0?-.6:0,face??e.dir,0,'YXZ');g.scale.y=e.crouch>0?.75:e.slide>0?.8:1;
 e.anim+=speed*dt*2;e.legs.forEach((l,i)=>l.rotation.x=e.slide>0?-1.1:o.grounded?Math.sin(e.anim+i*Math.PI)*(speed?.7:0):-.5);}
// paraquedas: dos bots e o seu, visto em primeira pessoa
const cloth=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),gores=[];
for(let i=0;i<8;i++)gores.push([new THREE.SphereGeometry(1.5,2,4,i*Math.PI/4,Math.PI/4,0,Math.PI*.38),col(i%2?0xffffff:0x1592ff),T(0,0,0)]);
for(const s of[-1,1])gores.push([new THREE.BoxGeometry(.02,1.9,.02),col(0x222222),new THREE.Matrix4().makeRotationZ(s*.55).setPosition(s*.45,.35,0)]);
const chuteGeo=merge(gores),mine=new THREE.Mesh(chuteGeo,cloth);mine.scale.setScalar(.55);mine.position.set(0,-.12,-1.5);mine.visible=false;G.camera.add(mine);
const sp=Enemies.spawn;Enemies.spawn=function(t){sp.call(this,t);if(t!=='bot')return;const e=G.targets.at(-1),n=alive().length-1;if(!n)build();
 const c=(n*11)%30;e.dest=new THREE.Vector3((c%6)*19-48+Math.random()*8,0,(c/6|0)*22-44+Math.random()*8);
 Object.assign(e,{path:[],plan:0,goal:new THREE.Vector3(),r:0,jumpAt:.5+(n%15)*.65});e.chute=new THREE.Mesh(chuteGeo,cloth);e.chute.position.y=3.2;e.chute.visible=false;e.chute.raycast=()=>{};e.group.add(e.chute);};
const mu=Modes.update;Modes.update=function(dt){mu.call(this,dt);mine.visible=Royale.state==='fall';mine.rotation.z=Math.sin(performance.now()/600)*.05;};
const update=Enemies.update;Enemies.update=function(dt){update.call(this,dt);if(!SurvivalMap.active||!G.playing)return;
 for(const e of G.targets)if(e.type==='bot'&&!e.dead)step(e,dt);};
window.Bots={step,sees,path,build,alive};
})();
