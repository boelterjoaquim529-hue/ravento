const Enemies={wave:0,wait:3,path:0,N:64,
 grid(){const N=this.N;this.free??=[];
  for(let i=0;i<N*N;i++){const cs=G.cs||1,x=(i%N-31.5)*cs,z=((i/N|0)-31.5)*cs;this.free[i]=!G.colliders.some(b=>b.max.y>.45&&b.min.y<1.7&&x+.3>b.min.x&&x-.3<b.max.x&&z+.3>b.min.z&&z-.3<b.max.z);}},
 init(){this.dist=new Int16Array(4096);this.grid();
  this.box=new THREE.BoxGeometry(1,1,1);const M=(c,e=0)=>new THREE.MeshLambertMaterial({color:c,emissive:e});
  this.mats={soldier:M(0x5a6b3a),runner:M(0x8a2f2f),boss:M(0x4b2064),legend:M(0xc99a1c,0x553300),dummy:M(0xd8d8d0),skin:M(0xb08968),dark:M(0x17191b),eye:M(0xff3300,0xff3300)};},
 cell(p){const c=v=>Math.max(0,Math.min(63,Math.floor(v/(G.cs||1)+32)));return c(p.z)*64+c(p.x);},
 flow(){const d=this.dist.fill(-1),s=this.cell(Player.pos),q=[s];d[s]=0;
  for(let h=0;h<q.length;h++){const c=q[h];for(const n of[c-1,c+1,c-64,c+64])if(n>=0&&n<4096&&d[n]<0&&this.free[n]){d[n]=d[c]+1;q.push(n);}}},
 spawn(type){const s={soldier:{hp:100,sp:3,k:1},runner:{hp:140,sp:5.6,k:.95},boss:{hp:3200,sp:3.3,k:2.3},legend:{hp:900,sp:4.4,k:1.6},dummy:{hp:150,sp:0,k:1},bot:{hp:100,sp:5,k:1}}[type];
  const ok=[];for(let i=0;i<4096;i++)if(this.dist[i]>22)ok.push(i);
  const c=ok[Math.random()*ok.length|0]??65,g=new THREE.Group(),m=this.mats;
  const e={type,...s,max:s.hp,group:g,dead:0,cd:1.5,flash:0,anim:0,legs:[],o:{pos:g.position,vel:new THREE.Vector3(),h:1.8,grounded:true,smooth:0}};
  g.position.set((c%64-31.5)*(G.cs||1),0,((c/64|0)-31.5)*(G.cs||1));g.scale.setScalar(s.k);
  const part=(mat,w,h,d,x,y,z,head)=>{const p=new THREE.Mesh(this.box,mat);p.scale.set(w,h,d);p.position.set(x,y,z);p.userData={t:e,head};g.add(p);return p;};
  const blob=new THREE.Mesh(this.blob??=new THREE.CircleGeometry(.5,12),this.blobMat??=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false}));blob.rotation.x=-Math.PI/2;blob.position.y=.02;g.add(blob);
  const body=m[type];part(body,.6,.65,.35,0,1.08,0);part(type==='soldier'?m.skin:body,.34,.34,.32,0,1.6,0,true);
  for(const a of[-1,1]){e.legs.push(part(m.dark,.22,.75,.24,a*.17,.38,0));part(body,.17,.6,.2,a*.41,1.05,type==='soldier'?.1:.2);
   if(type!=='soldier'&&type!=='dummy'){part(m.eye,.07,.05,.03,a*.08,1.64,.17,true);part(m.dark,.08,.3,.08,a*.17,1.88,0,true);}}
  if(type==='soldier')part(m.dark,.1,.12,.8,.3,1.1,.4);
  G.scene.add(g);G.targets.push(e);},
 damage(e,n,head,boom){if(e.prop)return Modes.damage(e,n);if(e.dead)return;Modes.hits++;if(e.type==='dummy')Modes.note((head?'Cabeça: ':'Dano: ')+Math.round(n));
  const mk=$('hit');mk.style.color=e.hp<=n?'#ff2a2a':head?'#ffd21a':'#fff';mk.textContent=head?'✦':'✕';if(head)G.sound(2800,.1,.5);e.hp-=n;e.flash=.15;$('hit').style.opacity=1;G.sound(1800,.05,.3);
  if(e.hp<=0){e.dead=1.2;if(e.type!=='dummy'){G.kills++;Modes.kill(e,head,boom);Enemies.dropLoot(e);}}},
  // solta o equipamento do inimigo no chão ao morrer
  dropLoot(e){const SM=window.SurvivalMap;if(!SM||!SM.active||!SM.item)return;const p=e.group.position;const guns=['ak47','silenced','smg','shot','sniper','deagle','lmg','rajada'];let type=e.w||guns[Math.random()*guns.length|0],r=e.r||0;if(Math.random()<.3){type='band';r=0;}SM.item(type,p.x,p.z,r);},
 hurt(n){if(!G.playing)return;if(!G.cfg.god){const a=Math.min(Player.shield||0,n);Player.shield-=a;Player.hp-=n-a;}this.since=0;this.red=1;G.sound(150,.2,.6);
  if(Player.hp<=0){Player.hp=0;if(Modes.die())end('Você caiu');}},
 // caixa de acerto do jogador: encolhe ao agachar
 hitbox(){const p=Player.pos,r=.35;this.hb??=new THREE.Box3();this.hb.min.set(p.x-r,p.y,p.z-r);this.hb.max.set(p.x+r,p.y+Player.h,p.z+r);return this.hb;},
 reset(){for(const e of G.targets)G.scene.remove(e.group);G.targets.length=0;this.wave=0;this.wait=3;this.since=9;this.red=0;$('dmg').style.opacity=0;this.path=0;G.kills=0;},
 sees(e){const a=e.group.position.clone();a.y+=1.6*e.k;const b=G.camera.position.clone().sub(a),l=b.length();
  this.ray??=new THREE.Raycaster();this.ray.set(a,b.normalize());this.ray.far=l;return!this.ray.intersectObjects(G.solids)[0];},
 update(dt){
  if((this.path-=dt)<=0){this.path=.4;this.flow();}
  if((this.since+=dt)>5&&Modes.cur!=='surv')Player.hp=Math.min(100,Player.hp+8*dt);
  if(Modes.tick(dt))return;
  for(let i=G.targets.length-1;i>=0;i--){const e=G.targets[i],g=e.group,p=g.position;
   if(e.dead){g.rotation.x+=(-1.55-g.rotation.x)*(1-Math.exp(-10*dt));if((e.dead-=dt)<=0){G.scene.remove(g);G.targets.splice(i,1);if(e.type==='dummy')Modes.dummy(e.x0,e.z0,e.move);}continue;}
   if(e.type==='bot')continue;
   e.flash-=dt;g.rotation.x=e.flash>0?-e.flash*1.6:0;
   if(e.type==='dummy'){if(e.move)p.x=e.x0+Math.sin(performance.now()/900)*3;continue;}
   if(Modes.freeze>0)continue;
   // longe do jogador fica parado (e some na névoa) para poupar o celular
   if(window.SurvivalMap&&SurvivalMap.active){const far=Math.hypot(p.x-Player.pos.x,p.z-Player.pos.z);g.visible=far<75;if(far>42)continue;}
   // jogador invisível: o inimigo perde o alvo e anda sem rumo
   if(window.Skills&&Skills.t.invis>0){if((e.wt=(e.wt||0)-dt)<=0){e.wt=1+Math.random()*2;e.wa=Math.random()*6.28;}
    e.see=false;e.look=0;e.cd=Math.max(e.cd,.8);e.o.vel.x=Math.sin(e.wa)*e.sp*.35;e.o.vel.z=Math.cos(e.wa)*e.sp*.35;
    if(e.push){e.o.vel.add(e.push);e.push.multiplyScalar(.85);if(e.push.length()<.5)e.push=null;}
    Physics.move(e.o,dt);g.rotation.y=e.wa;e.anim+=e.sp*dt*.7;e.legs.forEach((l,n)=>l.rotation.x=Math.sin(e.anim+n*Math.PI)*.4);continue;}
   const dx=Player.pos.x-p.x,dz=Player.pos.z-p.z,d=Math.hypot(dx,dz);
   if((e.look=(e.look||0)-dt)<=0){e.look=.25;e.see=this.sees(e);}
   let mx=0,mz=0;const gun=e.type==='soldier',boss=e.type==='boss';
   if(gun&&e.see&&d<18){const s=Math.sin(performance.now()/900+i*2);mx=-dz/d*s;mz=dx/d*s;if(d<6){mx-=dx/d;mz-=dz/d;}}
   else if(e.see&&d<5){mx=dx/d;mz=dz/d;}
   else{const c=this.cell(p),D=this.dist;let best=c;for(const n of[c-1,c+1,c-64,c+64])if(D[n]>=0&&(D[best]<0||D[n]<D[best]))best=n;
    mx=(best%64-31.5)*(G.cs||1)-p.x;mz=((best/64|0)-31.5)*(G.cs||1)-p.z;const l=Math.hypot(mx,mz)||1;mx/=l;mz/=l;}
   if(d<.4+.35*e.k){mx=0;mz=0;}
   const rage=boss&&e.hp<e.max/2?1.4:1,sp=e.sp*rage*(e.flash>0?.5:1);
   e.o.vel.x=mx*sp;e.o.vel.z=mz*sp;if(e.push){e.o.vel.add(e.push);e.push.multiplyScalar(.85);if(e.push.length()<.5)e.push=null;}
   if(e.type==='legend'&&(e.dash=(e.dash??4)-dt)<0){e.o.vel.x*=2.4;e.o.vel.z*=2.4;if(e.dash<-.8)e.dash=4;}Physics.move(e.o,dt);
   g.rotation.y=Math.atan2(dx,dz);e.anim+=Math.hypot(mx,mz)*sp*dt*2;
   e.legs.forEach((l,n)=>l.rotation.x=Math.sin(e.anim+n*Math.PI)*.6);
   e.cd-=dt;if(e.cd>0)continue;
   if(!gun&&d<1.3*e.k&&e.see){e.cd=.9;
    // golpe: esfera à frente do monstro contra a caixa do jogador
    const c=new THREE.Vector3(p.x+dx/(d||1)*.7*e.k,p.y+e.k,p.z+dz/(d||1)*.7*e.k);
    if(this.hitbox().intersectsSphere(new THREE.Sphere(c,.7*e.k)))this.hurt(boss?30:e.type==='legend'?24:14);}
   else if((gun||boss)&&e.see){e.cd=(gun?1.1+Math.random():2.6)/rage;
    const from=p.clone();from.y+=1.2*e.k;
    const sp2=(boss?.15:.25+d*.025+Player.speed*.09),j=()=>(Math.random()-.5)*2*sp2;
    const aim=new THREE.Vector3(Player.pos.x+j(),Player.pos.y+Player.h*.6+j(),Player.pos.z+j()).sub(from).normalize();
    this.ray.set(from,aim);this.ray.far=60;
    const hit=this.ray.ray.intersectBox(this.hitbox(),new THREE.Vector3()),wall=this.ray.intersectObjects(G.solids)[0];
    const landed=hit&&(!wall||wall.distance>from.distanceTo(hit));
    Weapons.line(from,landed?hit.setY(hit.y-.25):wall?wall.point:aim.multiplyScalar(40).add(from));Weapons.tr.material.opacity=1;G.sound(boss?200:800,.2,.35);
    if(landed)this.hurt(boss?18:8);}}
  if(this.red>0){this.red=Math.max(0,this.red-dt*2);$('dmg').style.opacity=this.red;}}
};
