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
window.Slots=()=>{const inv=$('inv'),l=Weapons.list,state=Weapons.i+l.map(w=>w.id+w.ammo+(w.r||0)).join();if(state===last&&inv.children.length===5)return;last=state;
 while(inv.children.length<5){const b=document.createElement('button'),n=inv.children.length;b.onpointerdown=e=>{e.preventDefault();if(G.playing&&!HUD.editing)Weapons.swap(n);};inv.append(b);}
 [...inv.children].forEach((b,n)=>{const w=l[n];b.innerHTML=w?`<span>${GunIcon(w.id)}<em>${w.ammo}</em></span>`:'';b.setAttribute('aria-label',w?w.name:'Vazio');b.className=n===Weapons.i?'on':'';
  b.style.background=w&&window.RAR?'linear-gradient(#0b151c55,#'+RAR[w.r||0][1].toString(16).padStart(6,'0')+'dd)':'';});};
})();
