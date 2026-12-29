// visual do HUD: vida + escudo, botões 3D, ícones e minimapa
(()=>{
const S=d=>`<svg viewBox="0 0 32 32" style="fill:currentColor;stroke:none">${d}</svg>`,L='fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"';
const ICONS={
 fire:'<path d="M5 29V15q0-6 3-9 3 3 3 9v14zM13 29V11q0-6 3-9 3 3 3 9v18zM21 29V15q0-6 3-9 3 3 3 9v14z"/><path d="M5 23h22" stroke="#0b151c" stroke-width="2"/>',
 aim:`<circle cx="16" cy="16" r="10" ${L}/><path d="M16 1v9M16 22v9M1 16h9M22 16h9" ${L}/><circle cx="16" cy="16" r="2.5"/>`,
 jump:`<circle cx="19" cy="5" r="3.5"/><path d="M7 10l7 2 5-1 6-5M16 12l-2 8 7 2-2 6M14 20l-7 3" ${L}/><path d="M6 31h20" ${L}/>`,
 crouch:`<circle cx="18" cy="8" r="3.5"/><path d="M15 13l-5 8 10 1v7M15 14l5 4 7-1M10 21l-4 8" ${L}/>`,
 run:`<circle cx="21" cy="5" r="3.5"/><path d="M8 13l8-3 5 6 6 1M16 11l-3 9 7 4-1 7M13 20l-5 6H3" ${L}/><path d="M1 8h7M1 17h5" ${L}/>`,
 rel:`<path d="M27 16a11 11 0 1 1-4-8.5M25 2v7h-7" ${L}/><path d="M13 22v-9q0-3 3-4 3 1 3 4v9z"/>`,
 swap:'<path d="M3 6h20V2l8 7-8 7v-4H12v5H8v-5H3zM29 20H9v-4l-8 7 8 7v-4h11v-3h4v3h5z"/>',
 pause:'<path d="M8 6h6v20H8zM18 6h6v20h-6z"/>'};
for(const id in ICONS)$(id).innerHTML=S(ICONS[id]);
Player.shield=100;
$('hp').insertAdjacentHTML('beforeend',['sh','vd'].map(k=>`<div class="bar ${k}"><em>${k==='sh'?S('<path d="M16 2l12 4v9q-2 11-12 15Q6 26 4 15V6z"/>'):S('<path d="M12 3h8v9h9v8h-9v9h-8v-9H3v-8h9z"/>')}</em><u><s></s></u><b></b></div>`).join(''));
const bars=[...$('hp').querySelectorAll('.bar')],map=HUD.map;
HUD.map=function(){map.call(this);[Player.shield,Player.hp].forEach((v,i)=>{v=Math.max(0,Math.ceil(v));bars[i].querySelector('s').style.width=v+'%';bars[i].querySelector('b').textContent=v;});};
const full=(o,name)=>{const f=o[name];o[name]=function(...a){const r=f.apply(this,a);Player.shield=100;return r;};};
full(Modes,'start');full(Modes,'die');full(Weapons,'refill');
document.head.insertAdjacentHTML('beforeend',`<style>
#hud #hp{width:240px;margin-left:-120px;height:36px;bottom:52px;background:none}#hp>i{display:none}
.bar{display:flex;align-items:center;gap:5px;height:17px;margin-bottom:2px}.bar em{width:16px;height:16px;display:flex}.bar svg{width:100%;height:100%}
.bar u{flex:1;height:13px;background:#000a;transform:skewX(-18deg);overflow:hidden;border:1px solid #fff5}.bar s{display:block;height:100%;}
.sh{color:#35c8ff}.sh s{background:linear-gradient(#8ae6ff,#1592ff 55%,#0b63c4)}.vd{color:#4be35a}.vd s{background:linear-gradient(#a8ff9a,#2fd53c 55%,#14902a)}
.bar b{width:28px;font:italic 800 14px system-ui;color:#fff;text-shadow:0 1px 3px #000}
#hud .b,#hud #fire{background:#5a626a73;border:1px solid #ffffff80;box-shadow:none;filter:none;backdrop-filter:none;transition:none}
#hud .b svg{width:56%;height:56%;filter:none}#hud .b.on,#hud .b:active{background:#aeb6bfa6;scale:.93}
#hud #map{border:0;border-radius:0;clip-path:polygon(7% 0,100% 6%,93% 100%,0 92%);width:112px;height:108px}
/* no editor, tudo pode ser arrastado */
.edit #hud>#map,.edit #hud>#ob,.edit #hud>#hp,.edit #hud>#am,.edit #hud>#inv{pointer-events:auto;outline:2px dashed #12c8ff;touch-action:none}.edit #inv button{pointer-events:none}
</style>`);
})();
