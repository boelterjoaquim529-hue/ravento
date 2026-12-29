// inventário de 5 espaços (armas, curativo, escudo), pegar/trocar e tela de vitória
(()=>{
const C={band:{name:'Curativo',max:5,color:0xf4f4f4},shield:{name:'Escudinho',max:3,color:0x35c8ff}};
const gm=gunModel;gunModel=id=>{if(!C[id])return gm(id);const g=new THREE.Group(),m=c=>new THREE.MeshLambertMaterial({color:c});
 const add=(geo,c,y)=>{const o=new THREE.Mesh(geo,m(c));o.position.set(0,y,-.05);g.add(o);};
 if(id==='band'){add(new THREE.BoxGeometry(.16,.11,.08),0xf4f4f4,0);add(new THREE.BoxGeometry(.07,.022,.085),0xe0222a,0);add(new THREE.BoxGeometry(.022,.07,.085),0xe0222a,0);}
 else{add(new THREE.CylinderGeometry(.055,.065,.14,12),0x35c8ff,0);add(new THREE.CylinderGeometry(.022,.022,.05,8),0xffffff,.095);}
 g.userData.top=.08;g.userData.len=.3;makeHands(g,'silenced');return g;};
const create=(type,r=0,n=1)=>{const c=C[type],key=type==='ak47'?'ak':type==='silenced'?'pistol':type;
 const w=c?{id:type,name:c.name,use:true,ammo:n,mag:c.max,res:0,rate:.4,rel:1,auto:false,zoom:65,dmg:0,r:type==='band'?0:2}:{...ARSENAL[key],r,dmg:ARSENAL[key].dmg*RAR[r][2]};
 if(!c){w.ammo=w.mag;w.res=w.res0;}
 if(!Weapons.models[w.id]){G.camera.add(Weapons.models[w.id]=gunModel(w.id));Weapons.models[w.id].visible=false;}w.model=Weapons.models[w.id];return w;};
// modelos repetidos (duas armas iguais) dividem o mesmo objeto
const show=()=>{for(const m of Object.values(Weapons.models))m.visible=false;Weapons.list[Weapons.i].model.visible=true;Weapons.draw=.35;Weapons.reload=0;using=0;};
function take(l){const list=Weapons.list,same=list.find(w=>w.id===l.type),r=l.r||0;
 if(C[l.type]){if(same){if(same.ammo>=C[l.type].max)return false;same.ammo=Math.min(C[l.type].max,same.ammo+(l.n||1));}else if(list.length<5)list.push(create(l.type,0,l.n||1));else return false;}
 else if(same&&r<=same.r){same.res=Math.min(same.res0,same.res+same.mag*2);}
 else if(list.length<5){list.push(create(l.type,r));if(list[Weapons.i].id==='silenced'){Weapons.i=list.length-1;show();}}
 else return false;
 Modes.note('+ '+(C[l.type]?.name||ARSENAL[l.type==='ak47'?'ak':l.type==='silenced'?'pistol':l.type].name));return true;}
const remove=l=>{const i=SurvivalMap.loot.indexOf(l);if(i>=0){SurvivalMap.loot.splice(i,1);G.scene.remove(l.g);}};
let near=null,using=0;
function pick(){if(!G.playing||!near)return;const l=near;if(take(l)){remove(l);G.sound(1600,.15,.4);return;}
 // inventário cheio: troca pelo item que está na mão, que vai para o chão
 const old=Weapons.list[Weapons.i];if(C[old.id]&&old.id===l.type)return;
 const{x,z}=l.g.position;remove(l);SurvivalMap.item(old.id,x,z);Object.assign(SurvivalMap.loot.at(-1),{r:old.r,n:old.ammo});
 Weapons.list[Weapons.i]=create(l.type,l.r,l.n||1);show();G.sound(900,.2,.4);}
$('hud').insertAdjacentHTML('beforeend','<button id="pick" hidden></button><div id="use" hidden><i></i></div>');
$('pick').onpointerdown=e=>{e.preventDefault();if(!HUD.editing)pick();};addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat)pick();});
// atirar com um item na mão usa o item
const fire=Weapons.fire;Weapons.fire=function(){const w=this.list[this.i];if(!w.use)return fire.call(this);
 if(using||Royale.state)return;if(w.id==='band'?Player.hp>=100:Player.shield>=100){Modes.note(w.id==='band'?'Vida cheia':'Escudo cheio');return;}using=.001;this.slot=w;G.sound(700,.3,.3);};
const update=Modes.update;Modes.update=function(dt){update.call(this,dt);const w=Weapons.list[Weapons.i];
 if(using){if(w!==Weapons.slot)using=0;else if((using+=dt)>=2){using=0;if(w.id==='band')Player.hp=Math.min(100,Player.hp+35);else Player.shield=Math.min(100,Player.shield+25);
   if(!--w.ammo){Weapons.list.splice(Weapons.i,1);Weapons.i=0;show();}}}
 $('use').hidden=!using;$('use').firstChild.style.width=using*50+'%';
 near=null;if(SurvivalMap.active&&!Royale.state){let d=1.9;for(const l of[...SurvivalMap.loot]){const q=Math.hypot(l.g.position.x-Player.pos.x,l.g.position.z-Player.pos.z);
   if(Player.pos.y>1.2)break;if(q<1.1&&take(l)){remove(l);G.sound(1600,.15,.4);}else if(q<d){d=q;near=l;}}}
 const b=$('pick');b.hidden=!near;if(near){const full=Weapons.list.length>=5&&!Weapons.list.some(x=>x.id===near.type);
   b.textContent=(full?'Trocar por ':'Pegar ')+(C[near.type]?.name||ARSENAL[near.type==='ak47'?'ak':near.type==='silenced'?'pistol':near.type].name+' · '+RAR[near.r||0][0]);}};
// telas de vitória e resultado
$('app').insertAdjacentHTML('beforeend','<div id="win" hidden><h1></h1><div class="res" hidden></div><button id="again" hidden>Jogar próxima</button><button id="back2" hidden>Voltar pro lobby</button></div>');
let xp0=0,t0=0,timer=0;const box=$('win'),h1=box.querySelector('h1'),res=box.querySelector('.res'),btns=[res,$('again'),$('back2')];
const start=Modes.start;Modes.start=function(){start.call(this);using=0;xp0=saved('fpsx-xp',0);t0=performance.now();if(SurvivalMap.active)Player.shield=0;};
function results(){clearTimeout(timer);box.onclick=null;const s=(performance.now()-t0)/1000|0;h1.innerHTML='<b>Fim da partida</b>#1';
 res.innerHTML=[['Eliminações',G.kills],['XP ganho','+'+(saved('fpsx-xp',0)-xp0)],['Tempo',(s/60|0)+':'+String(s%60).padStart(2,'0')]].map(([a,v])=>`<p>${a}<b>${v}</b></p>`).join('');for(const b of btns)b.hidden=false;}
const finish=window.end;window.end=function(text){if(text!=='Vitória Royale!')return finish(text);finish(text);$('menu').style.display='none';
 for(const b of btns)b.hidden=true;h1.innerHTML='<b>#1</b>Vitória Royale!';box.hidden=false;G.sound(1200,1,.6);timer=setTimeout(results,3500);box.onclick=results;};
const close=()=>{box.hidden=true;$('menu').style.display='';};
$('again').onclick=()=>{close();newMatch();};$('back2').onclick=()=>{close();$('lobby').click();};
window.Inventory={take,pick,get near(){return near}};
})();
