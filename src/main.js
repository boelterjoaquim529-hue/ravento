let ac,master,noise;
G.kills=0;G.cfg={bright:1.2,sens:1,vol:.5,fov:75,shadow:1,god:1};
let voices=0;
G.sound=(freq,dur,vol)=>{if(!ac||voices>5)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
 s.buffer=noise;f.type='lowpass';f.frequency.value=freq*2;g.gain.setValueAtTime(vol,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+dur);
 voices++;s.onended=()=>{voices--;g.disconnect();f.disconnect();};s.connect(f).connect(g).connect(master);s.start();s.stop(ac.currentTime+dur);};
function apply(){G.renderer.toneMappingExposure=G.cfg.bright;G.sun.castShadow=!!G.cfg.shadow;G.renderer.shadowMap.needsUpdate=true;if(master)master.gain.value=G.cfg.vol;}
Weapons.init();Enemies.init();HUD.init();Menu.init();Modes.init();if(!saved('vf-lite',0)){G.cfg.shadow=0;save('vf-lite',1);save('fpsx-cfg',G.cfg);}apply();
let started=false,invState='';
function newMatch(){Enemies.reset();Weapons.equip(0);Player.pos.set(0,0,24);Player.vel.set(0,0,0);Player.hp=100;Player.slide=0;Player.h=1.8;Player.yaw=Player.pitch=0;started=true;Modes.start();$('msg').textContent='';start();}
function end(text){started=false;pause();$('menu').classList.remove('pause');$('msg').innerHTML=text+Modes.results();$('pl').textContent='Jogar';}
const el=G.renderer.domElement,mouse=()=>G.cfg.mode==='teclado';
addEventListener('resize',()=>{HUD.reset();HUD.layout();});HUD.layout();
function pause(){G.playing=false;HUD.reset();$('menu').style.display='';$('pl').textContent='Continuar';$('menu').classList.add('pause');$('msg').textContent='Pausado';Menu.$view(false);if(document.pointerLockElement)document.exitPointerLock();}
$('play').onclick=()=>{if(started)start();else newMatch();};
function initAudio(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.connect(ac.destination);
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;master.gain.value=G.cfg.vol;}
 ac.resume();}
G.ui=(freq,vol)=>{initAudio();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type='triangle';
 o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*1.6,t+.07);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.1);
 o.connect(g).connect(master);o.onended=()=>g.disconnect();o.start();o.stop(t+.1);};
$('lobby').onclick=()=>{started=false;Enemies.reset();$('menu').classList.remove('pause');$('msg').textContent='';$('pl').textContent='Jogar';};
function start(){initAudio();$('menu').classList.remove('pause');
 apply();G.playing=true;$('menu').style.display='none';$('play').blur();
 if(mouse())try{el.requestPointerLock()?.catch(()=>{});}catch(e){}}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&G.playing)pause();});
addEventListener('keydown',e=>{if(!G.playing)return;e.preventDefault();if(e.repeat)return;G.keys[e.code]=true;
 if(e.code==='Escape')pause();if(e.code==='KeyR')Weapons.startReload();
 const i=['Digit1','Digit2','Digit3','Digit4','Digit5'].indexOf(e.code);if(i>=0)Weapons.swap(i);});
addEventListener('keyup',e=>G.keys[e.code]=false);
addEventListener('blur',()=>HUD.reset());
el.addEventListener('pointerdown',e=>{if(!G.playing||e.pointerType!=='mouse')return;if(e.button===0)Weapons.held=true;if(e.button===2)G.ads=true;});
addEventListener('mouseup',e=>{if(!mouse())return;if(e.button===0)Weapons.held=false;if(e.button===2)G.ads=false;});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(G.playing&&document.pointerLockElement)HUD.look(e.movementX,e.movementY,.0022);});
let last=performance.now(),hudT=0,frames=0,since=last,ratio=1;
// resolução automática para manter a fluidez
function adapt(now){if(now-since>3000){since=now;frames=0;}frames++;if(now-since<1500)return;const fps=frames*1000/(now-since);frames=0;since=now;
 const next=fps<50?Math.max(.75,ratio-.15):fps>57?Math.min(devicePixelRatio,1.25,ratio+.05):ratio;
 if(next!==ratio)G.renderer.setPixelRatio(ratio=next);}
G.renderer.setAnimationLoop(now=>{const dt=Math.min(.05,(now-last)/1000);last=now;
 if(G.playing){adapt(now);Player.update(dt);
  Weapons.update(dt);
  Enemies.update(dt);Modes.update(dt);
  const h=$('hit');h.style.opacity=Math.max(0,h.style.opacity-dt*5);}
 Modes.light(dt);
 const w0=()=>Weapons.list[Weapons.i];
 const c=G.camera,fov=G.ads?w0().zoom:G.cfg.fov+(G.fovKick||0);
 c.fov+=(fov-c.fov)*(1-Math.exp(-12*dt));c.updateProjectionMatrix();
 c.position.set(Player.pos.x,Player.pos.y+Player.eye-Player.smooth,Player.pos.z);c.rotation.set(Player.pitch,Player.yaw,Player.tilt||0);
 if(now-hudT>150){hudT=now;const w=Weapons.list[Weapons.i];
 $('hp').firstChild.style.width=Player.hp+'%';
 $('am').innerHTML=w.name+'<b>'+(Weapons.reload?'···':w.ammo+' / '+w.res)+'</b>';
 $('ob').textContent=Modes.label();
 const boss=G.targets.find(e=>e.type==='boss'||e.type==='legend');$('boss').style.display=boss?'block':'none';if(boss)$('boss').firstChild.style.width=Math.max(0,boss.hp/boss.max*100)+'%';
 window.Slots&&Slots();
 HUD.map();}
 if(G.playing||HUD.editing||G.dirty){G.renderer.render(G.scene,c);G.dirty=false;}});
