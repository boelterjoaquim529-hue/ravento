const MODES={surv:['Battle Royale','Salte, pegue loot e seja o último de pé.','🧟','#7a1f12,#e8701a'],
 dm:['Mata-mata','3 minutos. Elimine o máximo que puder.','🎯','#0d2f5c,#1d8fbf'],
 boss:['Caçada ao Boss','Enfrente o monstro em três fases.','👹','#2b0b45,#c01540'],
 train:['Treinamento','Alvos fixos e móveis, sem pressão.','🏹','#12401f,#8aa51c']};
const Modes={cur:saved('fpsx-mode','surv'),props:[],frags:[],freeze:0,day:0,cycle:300,
 note(t){const n=$('note');n.textContent=t;n.style.animation='none';n.offsetWidth;n.style.animation='';},
 start(){const m=this.cur;Object.assign(this,{score:0,deaths:0,shots:0,hits:0,combo:0,comboT:0,wait:3,time:180,ev:null,evT:35,legT:25,legend:false,slamT:6,summon:false,freeze:0,intro:m==='boss',dummies:false});
  Enemies.wave=0;this.build();if(m==='boss')this.day=.75;},
 label(){const n=G.targets.filter(e=>!e.dead).length;
  return{surv:`Onda ${Enemies.wave} | Restam ${n}`,dm:`${Math.ceil(this.time)}s | Abates ${G.kills} | Mortes ${this.deaths}`,boss:'Caçada ao Boss',train:`Precisão ${this.shots?Math.min(100,Math.round(this.hits/this.shots*100)):0}%`}[this.cur]+` | ${this.score} pts`;},
 results(){return `<br><small>${this.score} pontos, ${G.kills} abates, ${this.deaths} mortes</small>`;},
 // chamado quando a vida zera; true encerra a partida
 die(){this.deaths++;if(this.cur!=='dm')return true;Player.hp=100;Player.pos.set((Math.random()-.5)*20,0,24);this.note('Você renasceu');return false;},
 spawn(type,n=1){for(let i=0;i<n;i++)Enemies.spawn(type);},
 tick(dt){const m=this.cur,alive=G.targets.length;this.freeze-=dt;
  if((this.comboT-=dt)<=0)this.combo=0;
  if(m==='surv'){if(!alive){if((this.wait-=dt)<=0){const w=++Enemies.wave;this.wait=8;this.paid=false;Weapons.refill();
      this.spawn('soldier',2+w);this.spawn('runner',w>1?w:0);if(w%5===0)this.spawn('boss');this.note('Onda '+w);}
     else if(Enemies.wave&&!this.paid){this.paid=true;this.score+=Enemies.wave*100;this.note('Onda vencida! Prepare-se');}}}
  else if(m==='dm'){if((this.time-=dt)<=0){end('Fim de partida');return true;}
    if(G.targets.length<6&&(this.wait-=dt)<=0){this.wait=1.2;this.spawn(Math.random()<.35?'runner':'soldier');}}
  else if(m==='boss'){if(this.intro){this.intro=false;this.spawn('boss');const b=G.targets.at(-1).group.position;Player.yaw=Math.atan2(Player.pos.x-b.x,Player.pos.z-b.z);this.freeze=3;this.note('O MONSTRO DESPERTOU');}
    const b=G.targets.find(e=>e.type==='boss');if(!b){end('Vitória!');return true;}
    if(b.hp<b.max*.25&&!this.summon){this.summon=true;this.spawn('runner',3);this.note('Fase 3: reforços!');}
    if(this.freeze<=0&&!b.dead&&(this.slamT-=dt)<=0){this.slamT=b.hp<b.max/2?4:7;const p=b.group.position;
     this.boom(p.clone(),9,0,false);this.note('Pancada no chão: pule!');if(p.distanceTo(Player.pos)<9&&Player.grounded&&!(window.Skills&&Skills.t.invis>0))Enemies.hurt(25);}}
  else{if(!this.dummies){this.dummies=true;for(const[x,z,mv]of[[-2,18,0],[3,12,1],[-4,4,1],[1,-6,0],[6,19,0]])this.dummy(x,z,mv);}}
  if(m==='surv'||m==='dm')this.events(dt);
  return false;},
 dummy(x,z,move){Enemies.spawn('dummy');const e=G.targets.at(-1);e.group.position.set(x,0,z);Object.assign(e,{x0:x,z0:z,move});},
 events(dt){if(this.ev){if((this.ev.t-=dt)<=0){this.note('Fim do evento: '+this.ev.name);if(this.ev.over)for(const e of G.targets)e.sp/=1.35;this.ev=null;}}
  else if((this.evT-=dt)<=0){this.evT=30+Math.random()*30;const k=Math.random()*5|0;this.ev={name:['Invasão','Caçador','Emboscada','Sobrecarga','Explosivos'][k],t:15};this.note('EVENTO: '+this.ev.name);
   if(k===0)this.spawn('soldier',4);
   if(k===1){this.spawn('runner');const e=G.targets.at(-1);e.hp=e.max=250;e.sp=7;e.group.scale.setScalar(1.3);}
   if(k===2)for(let i=0;i<4;i++){this.spawn('runner');const p=G.targets.at(-1).group.position,c=[];for(let j=0;j<4096;j++)if(Enemies.dist[j]>8&&Enemies.dist[j]<15)c.push(j);const s=c[Math.random()*c.length|0];if(s!==undefined)p.set(s%64-31.5,0,(s/64|0)-31.5);}
   if(k===3){this.ev.over=true;for(const e of G.targets){e.sp*=1.35;e.hp*=1.4;}}
   if(k===4)for(const[x,z]of[[-4,14],[5,6],[0,-10]])this.prop('red',x,0,z);}
  if(!this.legend&&(this.legT-=dt)<=0){this.legT=20;if(Math.random()<.1){this.legend=true;this.spawn('legend');this.note('UM INIMIGO LENDÁRIO ESTÁ NA ÁREA!');}}},
 kill(e,head,boom){const now=++this.combo;this.comboT=3;
  this.score+=({boss:2000,legend:1000,dummy:25}[e.type]||100)+(head?50:0)+(boom?50:0);
  if(e.type!=='dummy')this.note(now>3?'MULTI KILL':now===3?'TRIPLE KILL':now===2?'DOUBLE KILL':boom?'ELIMINAÇÃO EXPLOSIVA':head?'HEADSHOT':'+100');},
 // objetos destrutíveis: [largura,altura,profundidade,cor,vida,raio,dano]
 kinds:{crate:[1,1,1,0x8a6433,60],table:[1.6,.8,.9,0x6b4a2c,70],chair:[.5,.9,.5,0x5a3d24,30],glass:[2,1.6,.08,0x9fd8ff,15],bottle:[.14,.4,.14,0x2f8f4a,1],lamp:[.3,.35,.3,0xffe0a0,8],red:[.7,1,.7,0xc41e14,50,5,160],big:[1.1,1.5,1.1,0x8c0d08,90,8,300]},
 prop(kind,x,y,z){const[w,h,d,c,hp,r,dmg]=this.kinds[kind],round=r||kind==='bottle'||kind==='lamp';
  const mat=new THREE.MeshLambertMaterial({color:c,transparent:kind==='glass',opacity:kind==='glass'?.35:1,emissive:kind==='lamp'?c:0});
  const mesh=new THREE.Mesh(round?new THREE.CylinderGeometry(w/2,w/2,h,12):new THREE.BoxGeometry(w,h,d),mat);mesh.position.set(x,y+h/2,z);
  if(r)for(const s of[-.28,.28]){const ring=new THREE.Mesh(new THREE.TorusGeometry(w/2,.03,6,16),mat);ring.rotation.x=Math.PI/2;ring.position.y=s*h;mesh.add(ring);}
  const o={prop:true,kind,hp,r,dmg,c,group:mesh,h};mesh.userData.t=o;mesh.children.forEach(k=>k.userData.t=o);G.scene.add(mesh);mesh.updateMatrixWorld();
  if(w>.6){o.box=new THREE.Box3().setFromObject(mesh);G.colliders.push(o.box);}
  this.props.push(o);Enemies.grid();return o;},
 remove(o){G.scene.remove(o.group);o.group.geometry.dispose();o.group.material.dispose();if(o.box)G.colliders.splice(G.colliders.indexOf(o.box),1);this.props.splice(this.props.indexOf(o),1);Enemies.grid();},
 build(){while(this.props.length)this.remove(this.props[0]);
  for(const[k,x,z]of[['red',-3,9],['red',8,2],['red',-8,-16],['big',10,-12],['red',14,14]])this.prop(k,x,0,z);},
 damage(o,n){if(o.hp<=0)return;o.hp-=n;if(o.hp<=0){if(o.r)o.fuse=.15;else this.shatter(o);}},
 shatter(o){const p=o.group.position.clone();this.burst(p,o.c,o.kind==='bottle'?6:12,4);G.sound(o.kind==='glass'||o.kind==='bottle'?3000:250,.3,.5);this.remove(o);},
 burst(p,c,n,v,up=1){for(let i=0;i<n;i++){const f=this.frags[this.fi=(this.fi+1)%this.frags.length];f.position.copy(p);f.material.color.setHex(c);f.v.set(Math.random()-.5,Math.random()*up,Math.random()-.5).multiplyScalar(v*(.5+Math.random()));f.g=c===0x444444?-1:12;f.life=1+Math.random();f.visible=true;}},
 boom(p,r,dmg,fx=true){this.flash.position.copy(p);this.ball.position.copy(p);this.boomR=r;this.boomT=.4;G.sound(90,.8,1);
  this.burst(p,0xff8a1a,14,7);this.burst(p,0x444444,10,1.5,2);if(fx)this.burst(p,0x222222,10,8);
  if(!dmg)return;
  for(const e of[...G.targets]){const d=e.group.position.distanceTo(p);if(d<r&&!e.dead){const push=e.group.position.clone().sub(p).setY(0).normalize();e.push=push.multiplyScalar(14*(1-d/r));Enemies.damage(e,dmg*(1-d/r*.6),false,true);}}
  const d=Player.pos.distanceTo(p);if(d<r)Enemies.hurt(Math.round(dmg*.3*(1-d/r)));
  for(const o of[...this.props])if(o.group.position.distanceTo(p)<r)this.damage(o,dmg*.6);},
 mark(hit){const d=this.decals[this.di=(this.di+1)%this.decals.length];const n=hit.face.normal;d.position.copy(hit.point).addScaledVector(n,.01);d.lookAt(d.position.clone().add(n));d.visible=true;},
 update(dt){for(const o of[...this.props])if(o.fuse>0&&(o.fuse-=dt)<=0){const p=o.group.position.clone();this.remove(o);this.boom(p,o.r,o.dmg);}
  this.boomT=Math.max(0,(this.boomT||0)-dt);this.ball.visible=this.boomT>0;this.ball.scale.setScalar((1-this.boomT/.4)*(this.boomR||1)*.5+.1);this.ball.material.opacity=this.boomT*2;this.flash.intensity=this.boomT*200;},
 // ciclo: manhã, tarde, pôr do sol, noite  [céu alto, horizonte, sol, força, ambiente]
 sky:[[0x6f9fd0,0xf2c9a0,0xffe0b0,2.2,1.4],[0x3f7fd0,0xbcd8ee,0xffffff,2.8,1.7],[0x2a2450,0xf0823c,0xff8a40,2,1.1],[0x03060f,0x16223a,0x7f9cff,.5,.45]],
 light(dt){this.day=(this.day+dt/this.cycle)%1;if((this.lt=(this.lt||0)-dt)>0)return;this.lt=2;
  const i=this.day*4|0,t=this.day*4-i,A=this.sky[i],B=this.sky[(i+1)%4],mix=k=>new THREE.Color(A[k]).lerp(new THREE.Color(B[k]),t),num=k=>A[k]+(B[k]-A[k])*t;
  const tex=G.scene.background,x=tex.image.getContext('2d'),g=x.createLinearGradient(0,0,0,256),hor=mix(1);
  g.addColorStop(0,'#'+mix(0).getHexString());g.addColorStop(.5,'#'+hor.getHexString());g.addColorStop(.56,'#'+hor.clone().multiplyScalar(.4).getHexString());x.fillStyle=g;x.fillRect(0,0,16,256);tex.needsUpdate=true;
  G.scene.fog.color.copy(hor);G.sun.color.copy(mix(2));G.sun.intensity=num(3);this.hemi.intensity=num(4);
  const a=this.day*6.283;G.sun.position.set(Math.cos(a)*30,18+Math.abs(Math.sin(a))*20,12);G.renderer.shadowMap.needsUpdate=true;
  this.glow.opacity=Math.max(0,1-num(3)/1.6)*.45;},
 init(){const V=()=>new THREE.Vector3();
  if(!saved('fpsx-v2',0)){G.cfg.god=0;save('fpsx-v2',1);save('fpsx-cfg',G.cfg);}
  const fg=new THREE.BoxGeometry(.1,.1,.1);for(let i=0;i<90;i++){const f=new THREE.Mesh(fg,new THREE.MeshBasicMaterial());f.visible=false;f.v=V();G.scene.add(f);this.frags.push(f);}this.fi=this.di=0;
  const dg=new THREE.CircleGeometry(.045,8),dm=new THREE.MeshBasicMaterial({color:0x0a0a0a,polygonOffset:true,polygonOffsetFactor:-2});this.decals=Array.from({length:30},()=>{const d=new THREE.Mesh(dg,dm);d.visible=false;G.scene.add(d);return d;});
  this.ball=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),new THREE.MeshBasicMaterial({color:0xffa030,transparent:true,depthWrite:false}));this.flash=new THREE.PointLight(0xff8a30,0,25);G.scene.add(this.ball);
  this.glow=new THREE.MeshBasicMaterial({color:0xffc070,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
  for(const[x,z]of[[-5,16],[5,-4],[-5,-20]]){const s=new THREE.Mesh(new THREE.SphereGeometry(1.3,12,8),this.glow);s.position.set(x,4.3,z);G.scene.add(s);}
  this.hemi=G.scene.children.find(o=>o.isHemisphereLight);
  this.cycle=saved('fpsx-cycle',300);const b=document.createElement('button'),show=()=>b.textContent='Dia/noite: '+this.cycle/60+' min';
  b.onclick=()=>{this.cycle=this.cycle>=600?120:this.cycle===120?300:600;save('fpsx-cycle',this.cycle);show();};show();$('more').append(b);
  $('card').onclick=()=>$('menu').classList.add('pick');}
};
