const Player={pos:new THREE.Vector3(0,0,24),vel:new THREE.Vector3(),h:1.8,eye:1.65,smooth:0,grounded:true,yaw:0,pitch:0,hp:100,bob:0,
 update(dt){const k=G.keys;
  // deslize: ao apertar agachar em movimento (correndo vai mais longe)
  const crouch=k.KeyC,v=this.vel;
  if(crouch&&!this.wasC&&this.grounded&&this.h===1.8){const sp=Math.hypot(v.x,v.z);
   if(sp>2){const fast=this.running;this.slide=this.dur=fast?.95:.5;this.v0=fast?11:6.5;this.v1=fast?4:2.5;v.x*=this.v0/sp;v.z*=this.v0/sp;G.sound(350,this.dur,.4);}}
  this.wasC=crouch;if(!crouch)this.slide=0;
  if(crouch)this.h=this.slide>0?1:1.2;else if(this.h<1.8&&!Physics.hit(this.pos,1.8))this.h=1.8;
  const low=this.h<1.8;
  let f=(k.KeyW?1:0)-(k.KeyS?1:0),s=(k.KeyD?1:0)-(k.KeyA?1:0);f-=G.joy.y;s+=G.joy.x;const len=Math.max(1,Math.hypot(f,s));f/=len;s/=len;
  const run=(k.ShiftLeft||k.ShiftRight||G.joy.y<-.92||G.sprint)&&f>.3&&!Weapons.held&&!low&&!G.ads;
  const speed=low?2.2:run?7:(k.KeyX||G.ads)?2.5:4.5;
  const sin=Math.sin(this.yaw),cos=Math.cos(this.yaw);
  const a=1-Math.exp(-(this.grounded?11:1.8)*dt);
  if(this.slide>0){this.slide-=dt;const sp=Math.hypot(v.x,v.z),t=Math.max(0,this.slide/this.dur),to=this.v1+(this.v0-this.v1)*t;
   if(sp<1)this.slide=0;else{v.x*=to/sp;v.z*=to/sp;}
   // fim do deslize: levanta sozinho
   if(this.slide<=0){k.KeyC=false;$('crouch').classList.remove('on');}}
  else if(this.grounded||f||s){this.vel.x+=((-sin*f+cos*s)*speed-this.vel.x)*a;this.vel.z+=((-cos*f-sin*s)*speed-this.vel.z)*a;}
  if(k.Space&&this.grounded&&this.slide>0&&!Physics.hit(this.pos,1.8)){k.KeyC=false;this.slide=0;this.h=1.8;$('crouch').classList.remove('on');}
  if(k.Space&&this.grounded&&this.h===1.8){this.vel.y=6.4;this.grounded=false;}
  Physics.move(this,dt);
  this.running=run&&Math.hypot(this.vel.x,this.vel.z)>3.5;
  this.speed=Math.hypot(this.vel.x,this.vel.z);
  const prev=Math.floor(this.bob/Math.PI);
  if(this.grounded&&!(this.slide>0))this.bob+=this.speed*dt*1.7;
  if(Math.floor(this.bob/Math.PI)!==prev)G.sound(90,.08,run?.35:.18);
  this.eye+=((this.slide>0?.8:low?1.05:1.65)-this.eye)*(1-Math.exp(-12*dt));
  this.tilt=(this.tilt||0)+((this.slide>0?.07:0)-(this.tilt||0))*(1-Math.exp(-10*dt));
  this.smooth*=Math.exp(-14*dt);
 }};
