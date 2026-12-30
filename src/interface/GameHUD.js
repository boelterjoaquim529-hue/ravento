// tela sempre deitada + controles de toque + minimapa
G.joy={x:0,y:0};
const HUD={rot:false,
 layout(){const w=innerWidth,h=innerHeight,a=$('app').style;this.rot=h>w;const W=Math.max(w,h),H=Math.min(w,h);
  $('menu').style.fontSize=H/100+'px';a.width=W+'px';a.height=H+'px';a.transform=this.rot?'rotate(90deg) translateY(-100%)':'none';
  G.renderer.setSize(W,H);G.dirty=true;G.camera.aspect=W/H;G.camera.updateProjectionMatrix();},
 pt(e){return this.rot?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY};},
 look(dx,dy,k){const s=k*G.cfg.sens*(G.ads?.6:1);Player.yaw-=dx*s;Player.pitch=Math.max(-1.5,Math.min(1.5,Player.pitch-dy*s));},
 touch(el,down,move,up){let id=null,last;
  el.addEventListener('pointerdown',e=>{if(!G.playing||id!==null||(el.tagName==='CANVAS'&&e.pointerType==='mouse'))return;e.preventDefault();id=e.pointerId;el.setPointerCapture(id);last=this.pt(e);down&&down(last);});
  el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const p=this.pt(e);move&&move(p,p.x-last.x,p.y-last.y);last=p;});
  const end=e=>{if(e.pointerId!==id)return;id=null;up&&up();};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);el.addEventListener('lostpointercapture',end);},
 reset(){G.joy.x=G.joy.y=0;G.keys={};G.sprint=false;G.ads=Weapons.held=false;$('knob').style.transform='';for(const b of document.querySelectorAll('.b'))b.classList.remove('on');},
 init(){const drag=(p,dx,dy)=>this.look(dx,dy,.006);
  this.touch(G.renderer.domElement,null,drag);
  let o;const stick=p=>{let x=(p.x-o.x)/45,y=(p.y-o.y)/45;const l=Math.max(1,Math.hypot(x,y));x/=l;y/=l;G.joy.x=x;G.joy.y=y;$('knob').style.transform=`translate(${x*40}px,${y*40}px)`;};
  this.touch($('joy'),p=>o=p,stick,()=>{G.joy.x=G.joy.y=0;$('knob').style.transform='';});
  const btn=(i,down,up,mv)=>this.touch($(i),()=>{$(i).classList.add('on');down();},mv,()=>{if(!['aim','crouch','run'].includes(i))$(i).classList.remove('on');up&&up();});
  btn('fire',()=>Weapons.held=true,()=>Weapons.held=false,drag);
  btn('aim',()=>{G.ads=!G.ads;$('aim').classList.toggle('on',G.ads);});
  btn('crouch',()=>{G.keys.KeyC=!G.keys.KeyC;$('crouch').classList.toggle('on',G.keys.KeyC);});
  btn('jump',()=>G.keys.Space=true,()=>G.keys.Space=false);
  btn('run',()=>{G.sprint=!G.sprint;$('run').classList.toggle('on',G.sprint);});
  btn('rel',()=>Weapons.startReload());
  btn('swap',()=>Weapons.swap((Weapons.i+1)%Weapons.list.length));
  btn('pause',()=>{},()=>pause());},
 map(){const c=$('map').getContext('2d'),P=Player.pos,S=3.2;
  c.fillStyle='#08202ed9';c.fillRect(0,0,208,208);c.save();c.translate(104,104);c.rotate(Player.yaw);c.scale(S,S);c.translate(-P.x,-P.z);
  c.strokeStyle='#35c8ff26';c.lineWidth=.15;c.beginPath();for(let i=-48;i<=48;i+=12){c.moveTo(i,-48);c.lineTo(i,48);c.moveTo(-48,i);c.lineTo(48,i);}c.stroke();
  c.fillStyle='#9fd4ea';c.strokeStyle='#e8faff';for(const b of G.colliders)if(b.max.y>.2){const w=b.max.x-b.min.x,d=b.max.z-b.min.z;c.fillRect(b.min.x,b.min.z,w,d);c.strokeRect(b.min.x,b.min.z,w,d);}
  const dot=(x,z,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,z,r,0,6.3);c.fill();};
  for(const o of Modes.props)if(o.r)dot(o.group.position.x,o.group.position.z,.8,'#ffa21f');
  for(const t of G.targets)if(!t.dead&&t.group.visible){const q=t.group.position,big=t.type==='boss'||t.type==='legend';dot(q.x,q.z,big?3:1.7,'#ff2d2d55');dot(q.x,q.z,big?1.8:.9,'#ff4a3a');}
  c.restore();
  // cone de visão, jogador e norte
  c.fillStyle='#7fe0ff33';c.beginPath();c.moveTo(104,104);c.arc(104,104,70,-2.2,-.94);c.fill();
  c.fillStyle='#ffd21a';c.strokeStyle='#000';c.lineWidth=3;c.beginPath();c.moveTo(104,88);c.lineTo(117,117);c.lineTo(104,110);c.lineTo(91,117);c.closePath();c.stroke();c.fill();
  c.fillStyle='#fff';c.font='italic 900 22px system-ui';c.textAlign='center';c.fillText('N',104+Math.sin(Player.yaw)*78,112-Math.cos(Player.yaw)*78);}
};
