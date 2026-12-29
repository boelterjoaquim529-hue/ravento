// seleção de modos: toca, fica azul e volta ao menu
const MODE_NAMES={surv:'Battle Royale',dm:'Mata-mata',boss:'Caça ao Boss',train:'Treinamento'};
const art=k=>`<img class="art" src="assets/textures/${k}.jpg" alt="">`;
function showCard(){$('card').innerHTML=`<i>${art(Modes.cur).replace('alt=""',`alt="" style="object-position:50% ${{surv:62,dm:65,boss:24,train:66}[Modes.cur]}%"`)}<b>${MODE_NAMES[Modes.cur]}</b></i><em>Alterar</em>`;}
(()=>{const box=$('modes');
box.innerHTML='<button id="mback" aria-label="Voltar"><svg viewBox="0 0 32 32" fill="#fff"><path d="M14 4L2 16l12 12v-8h16v-8H14z"/></svg></button>'+Object.entries(MODE_NAMES).map(([k,n])=>`<button class="mode" data-k="${k}">${art(k)}<b>${n}</b></button>`).join('');
// decodifica as imagens antes, para não engasgar ao abrir
box.querySelectorAll('img').forEach(i=>i.decode&&i.decode().catch(()=>{}));
const cards=[...box.querySelectorAll('.mode')],mark=()=>cards.forEach(c=>c.classList.toggle('sel',c.dataset.k===Modes.cur));
let busy=false;
// anima só transform e opacidade, que são leves
for(const c of cards){c.style.transition='transform .25s cubic-bezier(.25,.8,.25,1),background-color .2s';
 c.onclick=()=>{if(busy)return;busy=true;Modes.cur=c.dataset.k;save('fpsx-mode',Modes.cur);mark();showCard();
  // um pulo só; ao descer, volta suave para o menu
  const jump=c.animate([{transform:'scale(1)'},{transform:'translateY(-7%) scale(1.13)',offset:.45},{transform:'translateY(0) scale(1.13)'}],{duration:420,easing:'ease-in-out'});
  jump.onfinish=()=>busy=false;};}
$('mback').onclick=()=>$('menu').classList.remove('pick');mark();showCard();})();
