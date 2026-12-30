// 5 slots de arma no estilo battle royale, cada arma com seu símbolo
(()=>{
const P={band:'M24 4h16v10h10v12H40v8H24v-8H14V14h10z',shield:'M27 2h10v6h-2v6q9 4 9 12t-12 8q-12 0-12-8t9-12V8h-2z',smg:'M10 11h30v4h12v4H40v3h-6l-3 10h-6l3-10h-9l-4 5h-5l3-7-6-2v-7z',
shot:'M2 14h38l3-3h10l9-1v12l-12-3h-8l-4 6h-5l2-6H24v3H14v-3H2zM2 19h24v3H2z',
sniper:'M0 16h24v-3h6V8h-3V4h22v4h-5v5h10l10-1v11l-11-3h-9l-3 8h-5l1-8h-9l-4 4v-6H0z',
deagle:'M14 8h38v9H40l5 14h-11l-4-13h-6l-2 5h-4l1-6h-5z',
lmg:'M2 13h20v-3h24v3l16-1v10l-14-2h-4l4 11h-7l-5-10h-3v10H20V21h-8l-5 8H5l4-10H2z',
rajada:'M4 13h16v-4h6V5h14v4h-4v3h14l12-2v12l-13-3h-9l-2 13h-7l1-13h-7l-6 6H9l5-9H4z'};
let last='';const base=window.GunIcon;
window.GunIcon=id=>P[id]?`<svg viewBox="0 0 64 36" fill="#fff"><path d="${P[id]}"/></svg>`:base(id);
let drag=null,ghost=null;
function ghostEl(){if(!ghost){ghost=document.createElement('div');ghost.id='dragghost';$('app').appendChild(ghost);}return ghost;}
function endDrag(){drag=null;if(ghost)ghost.style.display='none';const b=inv.querySelector('.dragging');if(b)b.classList.remove('dragging');}
const inv=$('inv');
function rects(){return [...inv.children].map(b=>b.getBoundingClientRect());}
function slotAt(x,y){const rs=rects();for(let i=0;i<rs.length;i++){const r=rs[i];if(x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom)return i;}return -1;}
function swapSlots(a,b){const list=Weapons.list;if(!list[a])return;if(b>=list.length){b=list.length-1;if(a===b)return;}const tmp=list[a];list[a]=list[b];list[b]=tmp;if(Weapons.i===a)Weapons.i=b;else if(Weapons.i===b)Weapons.i=a;Weapons.swap(Weapons.i);Slots();G.sound(600,.1,.3);}
function dropItem(from){const list=Weapons.list,w=list[from],SM=window.SurvivalMap;if(!w||list.length<2||!SM.active||Royale.state)return;
 // cai à frente, para não ser pego de volta na hora
 SM.item(w.id,Player.pos.x-Math.sin(Player.yaw)*2.2,Player.pos.z-Math.cos(Player.yaw)*2.2,w.r||0);SM.loot.at(-1).n=w.ammo;list.splice(from,1);if(Weapons.i>from)Weapons.i--;if(Weapons.i>=list.length)Weapons.i=Math.max(0,list.length-1);for(const m of Object.values(Weapons.models))m.visible=false;list[Weapons.i].model.visible=true;Weapons.draw=.35;Weapons.reload=0;Slots();G.sound(1100,.2,.4);}
window.Slots=()=>{const l=Weapons.list,state=Weapons.i+l.map(w=>w.id+w.ammo+(w.r||0)).join();if(state===last&&inv.children.length===5)return;last=state;
while(inv.children.length<5){const b=document.createElement('button'),n=inv.children.length;b.onpointerdown=e=>{e.preventDefault();if(!G.playing||HUD.editing)return;const w=Weapons.list[n];if(!w)return;drag={id:e.pointerId,from:n,w,el:b,sx:e.clientX,sy:e.clientY,moved:false};b.classList.add('dragging');};inv.append(b);}
[...inv.children].forEach((b,n)=>{const w=l[n];b.innerHTML=w?`<span>${GunIcon(w.id)}<em>${w.ammo}</em></span>`:'';b.setAttribute('aria-label',w?w.name:'Vazio');b.className=n===Weapons.i?'on':'';b.classList.toggle('dragging',drag&&drag.from===n);
b.style.background=w&&window.RAR?'linear-gradient(#0b151c55,#'+RAR[w.r||0][1].toString(16).padStart(6,'0')+'dd)':'';});};
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const g=ghostEl();g.style.display='grid';const q=HUD.pt(e);g.style.left=q.x+'px';g.style.top=q.y+'px';const w=drag.w;g.innerHTML=w?`<span>${GunIcon(w.id)}<em>${w.ammo}</em></span><div style="position:absolute;bottom:2px;right:2px;font:700 10px system-ui;color:#fff;text-shadow:0 0 4px #000">${RAR?RAR[w.r||0][0]:''}</div>`:'';
if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>10)drag.moved=true;});
addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;const to=slotAt(e.clientX,e.clientY);if(drag.moved){if(to>=0&&to!==drag.from)swapSlots(drag.from,to);else if(to<0)dropItem(drag.from);}else if(G.playing&&!HUD.editing)Weapons.swap(drag.from);endDrag();});
addEventListener('pointercancel',endDrag);
})();
