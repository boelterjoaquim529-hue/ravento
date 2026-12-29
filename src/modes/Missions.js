// abas do topo e missões com progresso salvo
(()=>{
const LIST=[['kill','Elimine 25 inimigos',25],['head','Acerte 10 headshots que eliminem',10],['boom','Exploda 5 galões',5],['wave','Elimine 8 no Battle Royale',5],['boss','Derrote o Boss',1]];
const REWARD={kill:600,head:500,obj:400,boom:300,wave:800,boss:1500};
const data=saved('fpsx-miss',{});
// XP: cada nível pede 250 a mais que o anterior
let total=saved('fpsx-xp',0);
const level=()=>{let n=1,x=total,need=500;while(x>=need){x-=need;n++;need+=250;}return{n,x,need};};
function show(){const l=level();$('lvl').textContent='Nível '+l.n;$('xpfill').style.width=l.x/l.need*100+'%';$('xptxt').textContent=l.x+' / '+l.need+' XP';}
function xp(v){const before=level().n;total+=v;save('fpsx-xp',total);show();if(level().n>before)Modes.note('NÍVEL '+level().n+'!');}
function add(id,n=1,max=false){const m=LIST.find(x=>x[0]===id),old=data[id]||0,v=Math.min(m[2],max?Math.max(old,n):old+n);
 if(v===old)return;data[id]=v;save('fpsx-miss',data);if(v===m[2]){xp(REWARD[id]);Modes.note('Tarefa concluída: +'+REWARD[id]+' XP');}}
const wrap=(name,after)=>{const f=Modes[name];Modes[name]=function(...a){const r=f.apply(this,a);after(...a);return r;};};
wrap('kill',(e,head)=>{if(e.type==='dummy')return;xp(({boss:1000,legend:500}[e.type]||60)+(head?20:0));add('kill');if(head)add('head');if(e.type==='boss')add('boss');});
wrap('boom',(p,r,dmg)=>{if(dmg)add('boom');});
let paid=0;
wrap('start',()=>paid=0);
wrap('tick',()=>{if(Modes.cur==='surv'&&Enemies.wave>1&&Enemies.wave-1>paid){paid=Enemies.wave-1;xp(150);}if(Modes.cur==='surv')add('wave',Enemies.wave,true);});
$('home').insertAdjacentHTML('beforeend',`<div id="tabs"><button id="tabhome" class="on" aria-label="Início"><svg viewBox="0 0 32 32" fill="currentColor"><path d="M16 3L2 15h4v14h8v-9h4v9h8V15h4z"/></svg></button><button id="tabmiss">Tarefas</button></div><div id="miss"></div><div id="xp"><b id="lvl"></b><div><u><s id="xpfill"></s></u><small id="xptxt"></small></div></div>`);
show();
const page=miss=>{$('menu').classList.toggle('miss',miss);$('tabmiss').classList.toggle('on',miss);$('tabhome').classList.toggle('on',!miss);
 if(miss)$('miss').innerHTML=LIST.map(([id,t,max])=>{const v=data[id]||0;return `<p><b>${t} (+${REWARD[id]} XP · +${{kill:150,head:150,boom:100,wave:200,boss:300}[id]} RAV)</b><span>${v>=max?'Concluída':v+' / '+max}</span><u><s style="width:${v/max*100}%"></s></u></p>`;}).join('');};
$('tabhome').onclick=()=>page(false);$('tabmiss').onclick=()=>page(true);
document.head.insertAdjacentHTML('beforeend',`<style>
#tabs{position:absolute;left:0;right:0;top:3%;display:flex;justify-content:center;gap:1.2em;pointer-events:none}
#menu #tabs button{pointer-events:auto;position:static;height:13em;width:14em;display:grid;place-items:center;background:#0787e866;clip-path:polygon(4% 6%,100% 0,95% 100%,0 93%);}
#menu #tabs #tabmiss{font-size:5.5em;width:6.4em;height:2.36em;clip-path:polygon(2% 0,100% 8%,97% 94%,0 100%)}#tabmiss{font-style:italic;text-transform:uppercase}
#menu #tabs svg{width:8em;height:8em}
#menu #tabs button.on{background:#12a8ffcc}
#miss{display:none;position:absolute;left:14%;right:14%;top:21%;bottom:3%;overflow:auto;touch-action:none}
#miss p{display:grid;grid-template-columns:1fr auto;gap:.5em;margin:0 0 1.6em;padding:1.6em 3em;background:#101014dd;clip-path:polygon(1% 0,100% 4%,99% 100%,0 96%)}
#miss b,#miss span{font-size:3.6em}#miss u{grid-column:1/3;height:1em;background:#444}#miss s{display:block;height:100%;background:#12a8ff}
.miss #miss{display:block;animation:fade .25s}.miss #play,.miss #open,#menu.miss #card,.miss #msg,.miss #logo{display:none!important}.pause #tabs,.pause #miss{display:none!important}
#xp{position:absolute;left:2%;bottom:3%;width:28%;height:9%;display:flex;align-items:stretch;background:#101014b3;clip-path:polygon(0 8%,100% 0,97% 92%,1% 100%)}
#lvl{display:grid;place-items:center;background:#0787e8;font-size:3.4em;font-style:italic;padding:0 .7em 0 .5em;clip-path:polygon(0 0,100% 0,86% 100%,0 100%)}
#xp div{flex:1;display:flex;flex-direction:column;justify-content:center;gap:.5em;padding:0 4% 0 2%}
#xp u{display:block;height:1.6em;background:#fff3;transform:skewX(-20deg)}#xp s{display:block;height:100%;background:#12c8ff;transition:width .4s}#xp small{font-size:2.2em;line-height:1;text-align:right}
.miss #xp,.pause #xp{display:none}
</style>`);
})();
