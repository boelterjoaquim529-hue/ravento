// battle royale da Sobrevivência: armas extras, zumbis, helicóptero e tela do mapa
(()=>{
const extra={smg:W('Submetralhadora','smg',35,175,.07,21,1.3,.008,.014,true,{snd:1600}),shot:W('Escopeta','shot',8,40,.7,17,1.8,.06,.05,false,{pellets:8,snd:500}),
 sniper:W('Sniper','sniper',5,30,1.1,150,2,.08,.001,false,{zoom:18,snd:600}),deagle:W('Desert Eagle','deagle',7,49,.3,65,1.2,.05,.006,false,{snd:700}),
 lmg:W('Metralhadora','lmg',75,225,.09,26,2.8,.014,.016,true,{snd:750}),rajada:W('Fuzil tático','rajada',30,150,.12,40,1.6,.014,.005,true,{zoom:35,snd:1100})};
Object.assign(ARSENAL,extra);
const look={smg:[.55,0x3b4a63],shot:[.95,0x6b4a2c],sniper:[1.25,0x3f5a3a],deagle:[.34,0xc9a227],lmg:[1.05,0x4a4f57],rajada:[.85,0x8a6a48]};
const make=gunModel;gunModel=id=>{if(MODELS[id])return make(id);const[len,c]=look[id],g=new THREE.Group(),body=new THREE.Group(),mt=new THREE.MeshLambertMaterial({color:c}),dk=new THREE.MeshLambertMaterial({color:0x17191d});
 const add=(w,h,d,y,z,m)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(0,y,z);body.add(b);};
 add(.07,.1,len*.55,.02,0,mt);add(.035,.035,len*.5,.04,-len*.45,dk);add(.05,.16,.07,-.09,len*.12,dk);add(.055,.09,len*.25,0,len*.36,mt);add(.045,.12,.08,-.09,-len*.08,dk);
 if(id==='sniper')add(.05,.05,.3,.11,0,dk);g.add(body);g.userData.top=.14;g.userData.len=len;makeHands(g,len>.5?'ak47':'silenced');return g;};
const icon=GunIcon;window.GunIcon=id=>MODELS[id]?icon(id):`<svg viewBox="0 0 66 26" width="66" height="26" fill="#fff"><path d="M2 9h${look[id][0]*40}v4h8l8-4v11h-6l-4-5h-6l-3 9h-5l2-9H24v-2H2z"/></svg>`;
// zumbi: mesmo boneco do jogador, pele verde, mirando um fuzil simples (geometria compartilhada)
const vc=new THREE.MeshLambertMaterial({vertexColors:true});
function merge(list){const pos=[],nor=[],col=[];for(const[geo,c,x,y,z,rx=0]of list){const g=geo.toNonIndexed().rotateX(rx).translate(x,y,z),k=new THREE.Color(c);
 pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)col.push(k.r,k.g,k.b);}
 const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));out.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));out.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return out;}
const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d),C=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,8),S=r=>new THREE.SphereGeometry(r,10,8),SKIN=0x7fae52;
const bodies=[0x1b1d23,0x5a1f1f].map(shirt=>merge([[C(.3,.23,.7),shirt,0,1.3,0],[B(.46,.36,.34),0x101115,0,1.38,0],
 [C(.09,.07,.4),shirt,-.34,1.43,.14,-1.1],[C(.09,.07,.4),shirt,.3,1.43,.1,-1],[C(.065,.055,.34),SKIN,-.22,1.34,.38,-1.5],[C(.065,.055,.34),SKIN,.14,1.34,.34,-1.4],
 [S(.07),0x15161a,-.06,1.34,.56],[S(.07),0x15161a,.08,1.32,.34],
 [B(.08,.11,.5),0x2a2d33,.02,1.42,.42],[B(.04,.04,.4),0x14161a,.02,1.44,.85],[B(.09,.09,.24),0x8a5a2c,.02,1.41,.72],[B(.07,.13,.2),0x8a5a2c,.02,1.38,.1],[B(.06,.22,.09),0x14161a,.02,1.28,.52,-.4]]));
const headGeo=merge([[S(.2),SKIN,0,1.84,0],[B(.09,.05,.03),0x222a12,-.075,1.88,.18],[B(.09,.05,.03),0x222a12,.075,1.88,.18],[B(.035,.03,.02),0xff2a1a,-.075,1.88,.2],[B(.035,.03,.02),0xff2a1a,.075,1.88,.2],
 [B(.13,.045,.03),0x2a0d0d,0,1.75,.18],[B(.025,.025,.02),0xd8d2b0,-.03,1.77,.2],[B(.025,.025,.02),0xd8d2b0,.04,1.735,.2],[B(.08,.09,.02),0x4f7033,.11,1.82,.17],[B(.3,.09,.3),0x17100c,0,2.01,-.03]]);
const legGeo=merge([[C(.11,.08,.82),0x15161a,0,-.02,0],[B(.17,.12,.28),0x09090b,0,-.4,.05]]);
const spawn=Enemies.spawn;Enemies.spawn=function(t){spawn.call(this,t);const e=G.targets.at(-1),g=e.group;if(t!=='soldier'&&t!=='runner')return;
 for(const o of[...g.children])if(o.isMesh&&o.material.visible&&!o.material.transparent)g.remove(o);
 const add=(geo,x,y,head)=>{const m=new THREE.Mesh(geo,vc);m.position.set(x,y,0);m.userData={t:e,head};g.add(m);return m;};
 add(bodies[t==='runner'?1:0],0,0);add(headGeo,0,0,true);e.legs=[add(legGeo,-.14,.46),add(legGeo,.14,.46)];};
// partida: 30 zumbis, helicóptero e salto
const heli=new THREE.Group(),part=(w,h,d,x,y,z,c)=>{const m=new THREE.Mesh(B(w,h,d),new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);heli.add(m);return m;};
part(2.4,1.8,4.6,0,0,0,0x2c6fd6);part(.5,.5,4,0,.4,4,0x2c6fd6);part(.15,1.5,.8,0,1,5.8,0xf6c21a);const rotor=part(10,.08,.4,0,1.2,0,0x17191d);part(2,.5,.1,0,.2,-2.33,0x9fe8ff);
heli.visible=false;G.scene.add(heli);
// zona de tempestade (estilo Fortnite): fecha em alvos do minimapa, causa dano fora dela e pausa entre fechamentos
const stormMesh=new THREE.Mesh(new THREE.CylinderGeometry(1,1,22,64),new THREE.MeshBasicMaterial({color:0x8a00ff,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));
stormMesh.position.y=11;stormMesh.visible=false;G.scene.add(stormMesh);
const Storm={cx:0,cz:0,r:170,tr:170,tcx:0,tcz:0,phase:'wait',t:30,dmg:1,stage:0,
 stages:[{r:150,wait:20,shrink:20,dmg:1},{r:100,wait:16,shrink:18,dmg:2},{r:60,wait:12,shrink:14,dmg:4},{r:30,wait:10,shrink:10,dmg:8}],
 init(){Storm.cx=0;Storm.cz=0;Storm.r=170;Storm.tr=170;Storm.tcx=0;Storm.tcz=0;Storm.stage=0;Storm.dmg=1;Storm.tick=0;Storm.phase='wait';Storm.t=30;stormMesh.visible=SurvivalMap.active;},
 update(dt){
   if(!SurvivalMap.active)return;
   if(state!==null){stormMesh.visible=false;return;}
   stormMesh.visible=true;stormMesh.position.set(Storm.cx,9,Storm.cz);stormMesh.scale.setScalar(Storm.r);
   Storm.t-=dt;
   if(Storm.phase==='wait'){if(Storm.t<=0)beginShrink();}
   else{const s=Storm.stages[Storm.stage];const k=1-Math.max(0,Storm.t/s.shrink),f=Storm.from;
    Storm.cx=(1-k)*f[0]+k*Storm.tcx;Storm.cz=(1-k)*f[1]+k*Storm.tcz;Storm.r=(1-k)*f[2]+k*Storm.tr;
    if(Storm.t<=0){Storm.cx=Storm.tcx;Storm.cz=Storm.tcz;Storm.r=Storm.tr;Storm.stage=Math.min(Storm.stage+1,Storm.stages.length-1);Storm.phase='wait';Storm.t=Storm.stages[Storm.stage].wait;}}
   const d=Math.hypot(Player.pos.x-Storm.cx,Player.pos.z-Storm.cz),inside=d<Storm.r;
    if(inside){G.scene.fog.color.set(0x6a00ff);G.scene.fog.near=18;G.scene.fog.far=48;const fx=$('stormfx');if(fx)fx.style.opacity=.35;}
    else{G.scene.fog.color.set(0x8b8c8e);G.scene.fog.near=25;G.scene.fog.far=90;const fx=$('stormfx');if(fx)fx.style.opacity=0;}
   if(d>Storm.r&&(Storm.tick+=dt)>=1){Storm.tick=0;Enemies.hurt(Storm.dmg);}}
};
function beginShrink(){const s=Storm.stages[Storm.stage];Storm.tr=s.r;Storm.dmg=s.dmg;const a=Math.random()*6.283,dist=(Storm.r-s.r)*.5+Math.random()*(Storm.r-s.r)*.5;Storm.tcx=Storm.cx+Math.cos(a)*dist;Storm.tcz=Storm.cz+Math.sin(a)*dist;Storm.from=[Storm.cx,Storm.cz,Storm.r];Storm.phase='shrink';Storm.t=s.shrink;}
let state=null,t=0,spawned=false;
$('hud').insertAdjacentHTML('beforeend','<button id="jump2" hidden>SALTAR</button>');
const jump=()=>{if(state!=='heli'||!G.playing)return;state='fall';$('jump2').hidden=true;Player.vel.set(0,0,0);Modes.note('Guie a queda com o joystick');};
$('jump2').onpointerdown=e=>{e.preventDefault();jump();};addEventListener('keydown',e=>{if(e.code==='Space')jump();});
const start=Modes.start;Modes.start=function(){start.call(this);Storm.init();stormMesh.visible=false;const on=SurvivalMap.active;state=on?'heli':null;t=0;spawned=false;heli.visible=on;$('jump2').hidden=!on;if(on){Player.yaw=-Math.PI/2;Player.pitch=-.35;}};
const move=Player.update;Player.update=function(dt){
 if(!SurvivalMap.active)state=null;
 if(state==='heli'){t+=dt;const x=-55+t*11;heli.position.set(x,44,-5);this.pos.set(x-7,41,-5);this.vel.set(0,0,0);this.speed=0;if(x>50)jump();return;}
 if(state==='fall'){const k=G.keys,f=(k.KeyW?1:0)-(k.KeyS?1:0)-G.joy.y,s=(k.KeyD?1:0)-(k.KeyA?1:0)+G.joy.x,sn=Math.sin(this.yaw),cs=Math.cos(this.yaw);
  this.vel.x=(-sn*f+cs*s)*13;this.vel.z=(-cs*f-sn*s)*13;this.vel.y=Math.max(this.vel.y,-8);Physics.move(this,dt);if(this.grounded){state=null;Modes.note('Seja o último de pé!');}return;}
 move.call(this,dt);};
const fire=Weapons.fire;Weapons.fire=function(){if(!state)fire.call(this);};
const tick=Modes.tick;Modes.tick=function(dt){if(!SurvivalMap.active)return tick.call(this,dt);
 Storm.update(dt);this.freeze=state?1:0;rotor.rotation.y+=dt*25;if(heli.visible){if(state!=='heli'){heli.position.x+=dt*11;if(heli.position.x>90)heli.visible=false;}}
 if(!spawned){spawned=true;for(let i=0;i<50;i++)Enemies.spawn('bot');}
 else if(!G.targets.length){end('Vitória Royale!');return true;}
 Enemies.wave=1+(G.kills/2|0);return false;};
const label=Modes.label;Modes.label=function(){return SurvivalMap.active?`Restam ${G.targets.filter(e=>!e.dead).length+1} | Abates ${G.kills}`:label.call(this);};
// tela do mapa
$('app').insertAdjacentHTML('beforeend',`<div id="mapa" hidden><header><button data-tab="m" class="on">Mapa</button><button data-tab="t">Tarefas</button><div class="lv"><b></b><u><s></s></u><small></small></div><button id="mx" aria-label="Fechar">✕</button></header><aside></aside><canvas width="900" height="900"></canvas><ul hidden></ul></div>`);
const box=$('mapa'),cv=box.querySelector('canvas'),ul=box.querySelector('ul'),view={x:0,z:0,k:1};
function draw(){const c=cv.getContext('2d'),half=SurvivalMap.active?66:34,k=900/(half*2)*view.k;c.clearRect(0,0,900,900);c.save();c.translate(450,450);c.scale(k,k);c.translate(-view.x,-view.z);
 const rect=(x,z,w,d,f)=>{c.fillStyle=f;c.fillRect(x-w/2,z-d/2,w,d);};
 if(SurvivalMap.active){rect(0,0,160,160,'#e9d59a');rect(0,0,150,150,'#6cbf4f');rect(30,0,9,150,'#2aa7f0');rect(0,8,140,4,'#c9a36b');rect(-8,0,4,140,'#c9a36b');for(const z of[-40,10,50])rect(30,z,12,6,'#8a5a32');c.strokeStyle='#8a00ff';c.lineWidth=1.4;c.beginPath();c.arc(Storm.cx,Storm.cz,Storm.r,0,Math.PI*2);c.stroke();c.beginPath();c.rect(-80,-80,160,160);c.arc(Storm.cx,Storm.cz,Storm.r,0,Math.PI*2);c.fillStyle='rgba(138,0,255,.3)';c.fill('evenodd');}else rect(0,0,80,80,'#66717a');
 for(const b of G.colliders){const w=b.max.x-b.min.x,d=b.max.z-b.min.z;if(b.max.y<.7||w>100||d>100)continue;rect(b.min.x+w/2,b.min.z+d/2,w,d,w<.8&&d<.8?'#2f7d38':'#f4ead2');
  if(w<.8&&d<.8){c.beginPath();c.arc(b.min.x+w/2,b.min.z+d/2,1.6,0,7);c.fill();}}
 c.translate(Player.pos.x,Player.pos.z);c.rotate(-Player.yaw);c.fillStyle='#fff';c.strokeStyle='#06204a';c.lineWidth=.6;c.beginPath();c.moveTo(0,-3);c.lineTo(2,2);c.lineTo(0,1);c.lineTo(-2,2);c.closePath();c.fill();c.stroke();c.restore();}
function open(){if(!G.playing)return;G.playing=false;HUD.reset();if(document.pointerLockElement)document.exitPointerLock();box.hidden=false;tab('m');
 view.x=view.z=0;view.k=1;const n=G.targets.filter(e=>!e.dead&&e.type!=='dummy').length+1;
 box.querySelector('aside').innerHTML=`<h3>${MODE_NAMES[Modes.cur]} (solo)</h3><p>Jogadores restantes<b>${n}</b></p><p>Eliminações<b>${G.kills}</b></p>`;
 box.querySelector('.lv b').textContent=$('lvl').textContent;box.querySelector('.lv s').style.width=$('xpfill').style.width;box.querySelector('.lv small').textContent=$('xptxt').textContent;draw();}
function tab(k){cv.hidden=k!=='m';ul.hidden=k==='m';for(const b of box.querySelectorAll('[data-tab]'))b.classList.toggle('on',b.dataset.tab===k);
 if(k==='t'){$('tabmiss').click();ul.innerHTML=$('miss').innerHTML;$('tabhome').click();}}
for(const b of box.querySelectorAll('[data-tab]'))b.onclick=()=>tab(b.dataset.tab);
$('mx').onclick=()=>{box.hidden=true;G.playing=true;};
$('map').style.pointerEvents='auto';$('map').addEventListener('pointerdown',e=>{if(!HUD.editing){e.preventDefault();open();}});
addEventListener('keydown',e=>{if(e.code==='KeyM')box.hidden?open():$('mx').click();});
// arrastar e zoom (um ou dois dedos)
const pts=new Map(),zoom=f=>{view.k=Math.max(1,Math.min(5,view.k*f));draw();};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,HUD.pt(e));};
cv.onpointermove=e=>{const old=pts.get(e.pointerId);if(!old)return;const p=HUD.pt(e),other=[...pts].find(([id])=>id!==e.pointerId)?.[1];pts.set(e.pointerId,p);
 if(other){zoom(Math.hypot(p.x-other.x,p.y-other.y)/(Math.hypot(old.x-other.x,old.y-other.y)||1));return;}
 const half=SurvivalMap.active?95:34,m=half*2/(cv.offsetWidth*view.k);view.x-=(p.x-old.x)*m;view.z-=(p.y-old.y)*m;draw();};
cv.onpointerup=cv.onpointercancel=e=>pts.delete(e.pointerId);cv.onwheel=e=>zoom(e.deltaY<0?1.2:.83);
const sfx=document.createElement('div');sfx.id='stormfx';sfx.style.cssText='position:fixed;inset:0;background:rgba(106,0,255,.25);pointer-events:none;z-index:999;opacity:0;transition:opacity .4s';$('app').appendChild(sfx);
window.Royale={storm:Storm,jump,open,get state(){return state}};
})();
