// loja de habilidades (moeda RAV) e efeitos em primeira pessoa
(()=>{
const RAVS={kill:150,head:150,boom:100,wave:200,boss:300},GOAL={kill:25,head:10,boom:5,wave:5,boss:1};
const I=d=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const A={
dash:['Dash','Impulso rápido para frente.',100,4,.22,I('<path d="M12 6l10 10-10 10M22 6l8 10-8 10M2 10h8M2 16h11M2 22h8"/>')],
regen:['Regeneração','Recupera 40 de vida em 5 s.',150,16,5,I('<path d="M16 28C-6 14 8-1 16 9c8-10 22 5 0 19zM16 12v10M11 17h10"/>')],
invis:['Invisibilidade','Inimigos perdem você por 6 s. Atirar revela.',200,18,6,I('<path d="M2 16q14-18 28 0-14 18-28 0zM16 12a4 4 0 100 8 4 4 0 000-8zM4 28L28 4" stroke-dasharray="4 3"/>')],
field:['Campo de Força','Bloqueia o dano por 6 s.',200,20,6,I('<path d="M16 2l12 5v9q-2 10-12 14Q6 26 4 16V7zM16 9l6 4v6l-6 4-6-4v-6z"/>')],
pulse:['Pulso Elétrico','Onda que fere e afasta inimigos.',250,12,.6,I('<path d="M18 3L8 18h7l-2 11 11-16h-7zM3 9q-3 7 0 14M29 9q3 7 0 14"/>')]};
const own=saved('rv-skills',{});let eq=saved('rv-equip',null)||Object.keys(own)[0];const t={},cd={};let cast=null,castT=0;
const bal=()=>{const m=saved('fpsx-miss',{});return Object.keys(RAVS).reduce((s,k)=>s+((m[k]||0)>=GOAL[k]?RAVS[k]:0),0)-Object.keys(own).reduce((s,k)=>s+A[k][2],0);};
const gem='<img class="gem" src="assets/textures/rav.png" alt="RAV">';
// cena: cúpula do escudo e anel do pulso
const mk=(g,c)=>{const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,wireframe:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.visible=false;return m;};
const dome=mk(new THREE.IcosahedronGeometry(1.3,2),0x35c8ff),ring=mk(new THREE.RingGeometry(.85,1,40,2),0x8fdcff);ring.rotation.x=-Math.PI/2;G.scene.add(dome,ring);
function stop(k){t[k]=0;$('fx-'+k).classList.remove('on');if(k==='field')dome.visible=false;}
function use(k){if(!G.playing||!own[k]||k!==eq||cd[k]>0)return;cd[k]=A[k][3];t[k]=A[k][4];cast=k;castT=.5;$('fx-'+k).classList.add('on');
 G.sound({dash:600,regen:1400,invis:2200,field:900,pulse:180}[k],.4,.6);
 if(k==='invis'){for(const e of G.targets)e.see=false;}
 if(k==='field')dome.visible=true;
 if(k==='pulse'){ring.position.set(Player.pos.x,Player.pos.y+.3,Player.pos.z);ring.visible=true;
  for(const e of[...G.targets]){const d=e.group.position.clone().sub(Player.pos).setY(0),l=d.length();if(l<10&&!e.dead){e.push=d.normalize().multiplyScalar(e.type==='boss'?14:32);e.cd=1.5;Enemies.damage(e,35,false,true);}}}}
const after=(o,n,f)=>{const g=o[n];o[n]=function(...a){const r=g.apply(this,a);f.apply(this,a);return r;};};
const move=Physics.move;Physics.move=function(o,dt){if(o===Player&&t.dash>0){o.vel.x=-Math.sin(o.yaw)*24;o.vel.z=-Math.cos(o.yaw)*24;}move.call(this,o,dt);};
const sees=Enemies.sees;Enemies.sees=function(e){return t.invis>0?false:sees.call(this,e);};
const flow=Enemies.flow;Enemies.flow=function(){if(!(t.invis>0))flow.call(this);};
const hurt=Enemies.hurt;Enemies.hurt=function(n){if(t.field>0){G.sound(2000,.1,.3);dome.material.opacity=1;return;}hurt.call(this,n);};
after(Weapons,'fire',()=>{if(t.invis>0)stop('invis');});
after(Weapons,'update',function(dt){
 for(const k in A){if(cd[k]>0)cd[k]-=dt;if(t[k]>0&&(t[k]-=dt)<=0)stop(k);}
 if(t.regen>0)Player.hp=Math.min(100,Player.hp+8*dt);
 this.list[this.i].model.visible=!(t.invis>0&&t.invis<A.invis[4]-.25);
 G.fovKick=t.dash>0?18:0;
 if(dome.visible){dome.position.copy(G.camera.position);dome.rotation.y+=dt*.6;dome.material.opacity+=(.22-dome.material.opacity)*Math.min(1,dt*6);}
 if(ring.visible){const s=(ring.userData.s||.5)+dt*22;ring.userData.s=s;ring.scale.setScalar(s);ring.material.opacity=1-s/11;if(s>11){ring.visible=false;ring.userData.s=0;}}
 // gesto próprio de cada habilidade: arma e mão esquerda
 if(castT>0){castT-=dt;const p=Math.sin(Math.PI*Math.max(0,1-castT/.5)),m=this.list[this.i].model,l=m.userData.left;
  const [y,z,rx,rz,ly,lz]={dash:[-.05,.14,.25,0,0,0],regen:[-.05,0,.1,.55,.07,.1],invis:[-.16,0,-.5,-.3,0,0],field:[-.08,.04,0,.7,.2,-.12],pulse:[-.12,.08,-.3,.35,.15,-.3]}[cast];
  m.position.y+=y*p;m.position.z+=z*p;m.rotation.x+=rx*p;m.rotation.z+=rz*p;l.position.y+=ly*p;l.position.z+=lz*p;}
 for(const b of $('abil').children){const k=b.dataset.k;b.hidden=k!==eq;b.style.setProperty('--cd',Math.max(0,cd[k]||0)/A[k][3]*360+'deg');}});
after(Modes,'start',()=>{for(const k in A){cd[k]=0;stop(k);}castT=0;ring.visible=false;});
// HUD
$('hud').insertAdjacentHTML('afterbegin',Object.keys(A).map(k=>`<div class="fx" id="fx-${k}"></div>`).join('')+'<div id="abil">'+Object.keys(A).map((k,n)=>`<button data-k="${k}" aria-label="${A[k][0]}" ${k===eq?'':'hidden'}>${A[k][5]}<small>Q</small></button>`).join('')+'</div>');
for(const b of $('abil').children)b.onpointerdown=e=>{e.preventDefault();if(!HUD.editing)use(b.dataset.k);};
addEventListener('keydown',e=>{if(e.code==='KeyQ'&&!e.repeat)use(eq);});
Menu.ids.push('abil');Menu.place();
// loja
$('tabs').insertAdjacentHTML('beforeend','<button id="tabshop">Loja</button>');
$('home').insertAdjacentHTML('beforeend',`<div id="wallet"></div><div id="shop"></div>`);
function draw(){const money=bal();$('wallet').innerHTML=gem+money+' RAV';
 $('shop').innerHTML=Object.entries(A).map(([k,a])=>`<div class="card ${own[k]?'own':''}"><i>${a[5]}</i><b>${a[0]}</b><p>${a[1]}</p><small>Recarga ${a[3]} s</small><span>${gem}${a[2]}</span><button data-k="${k}" ${k===eq||(!own[k]&&money<a[2])?'disabled':''}>${k===eq?'✔ Equipada':own[k]?'Equipar':money<a[2]?'Faltam '+(a[2]-money):'Comprar'}</button></div>`).join('')+'<em>Ganhe RAV concluindo as tarefas.</em>';}
$('shop').onclick=e=>{const k=e.target.dataset.k;if(!k||(!own[k]&&bal()<A[k][2]))return;own[k]=1;save('rv-skills',own);eq=k;save('rv-equip',k);for(const b of $('abil').children)b.hidden=b.dataset.k!==eq;G.ui(900,.4);draw();};
const page=on=>{$('menu').classList.toggle('shop',on);$('tabshop').classList.toggle('on',on);if(on){$('menu').classList.remove('miss');$('tabmiss').classList.remove('on');$('tabhome').classList.remove('on');}draw();};
$('tabshop').onclick=()=>page(true);for(const id of['tabhome','tabmiss'])$(id).addEventListener('click',()=>{page(false);if(id==='tabhome')$('tabhome').classList.add('on');});
for(const id of['play','lobby'])$(id).addEventListener('click',()=>draw());draw();
window.Skills={A,own,use,bal,t};
})();
