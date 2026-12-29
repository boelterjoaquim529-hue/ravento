// menu principal, configurações e editor de HUD
const icon=(d,fill)=>`<svg viewBox="0 0 32 32" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="3">${d}</svg>`;
const ICON={play:icon('<path d="M7 4l21 12L7 28z"/>',1),
 gear:icon('<circle cx="16" cy="16" r="7" stroke-width="6"/><path d="M16 2v6M16 24v6M2 16h6M24 16h6M6 6l4 4M22 22l4 4M26 6l-4 4M10 22l-4 4" stroke-width="4"/>'),
 sun:icon('<circle cx="16" cy="16" r="6" fill="currentColor"/><path d="M16 2v5M16 25v5M2 16h5M25 16h5M6 6l4 4M22 22l4 4M26 6l-4 4M10 22l-4 4"/>'),
 vol:icon('<path d="M4 12h5l8-7v22l-8-7H4z" fill="currentColor"/><path d="M21 11q4 5 0 10M25 7q7 9 0 18"/>'),
 hud:icon('<path d="M3 5h26v17H3zM16 22v6M9 28h14"/>'),
 aim:icon('<circle cx="16" cy="16" r="10"/><circle cx="16" cy="16" r="2"/><path d="M16 1v8M16 23v8M1 16h8M23 16h8"/>'),
 touch:icon('<path d="M13 29l-7-9 3-2 4 3V8a2 2 0 014 0v9l8 2v4l-3 6zM9 11a6 6 0 1112 0"/>')};
function saved(k,d){try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
const Menu={
 $view(set){$('menu').classList.toggle('set',set);},
 init(){Object.assign(G.cfg,saved('fpsx-cfg',{}));
  $('play').innerHTML=ICON.play+'<span id="pl">Jogar</span>';$('open').innerHTML=ICON.gear+'<span>Configurações</span>';
  $('lobby').innerHTML=icon('<path d="M4 15L16 4l12 11M8 13v15h16V13"/>')+'<span>Voltar pro lobby</span>';
  // barulhinhos dos botões
  for(const[ev,f,v]of[['pointerdown',620,.25],['pointerover',1100,.07]])$('app').addEventListener(ev,e=>{
   const b=e.target.closest('#menu button,#bar button,.row.short');
   if(b&&!(ev==='pointerover'&&(e.pointerType!=='mouse'||b.contains(e.relatedTarget))))G.ui(f,v);});
  $('open').onclick=()=>this.$view(true);$('back').onclick=()=>this.$view(false);
  const changed=()=>{apply();save('fpsx-cfg',G.cfg);};
  const row=(ic,name)=>{const r=document.createElement('div');r.className='row';r.innerHTML=`<i>${ICON[ic]}</i><b>${name}</b>`;$('rows').append(r);return r;};
  const slider=(ic,name,key,min,max)=>{const r=row(ic,name);r.insertAdjacentHTML('beforeend','<div class="sl"><u><s></s><em></em></u></div><span></span>');
   const sl=r.querySelector('.sl'),out=r.querySelector('span');
   const show=()=>{const v=Math.round((G.cfg[key]-min)/(max-min)*100);sl.style.setProperty('--v',v+'%');out.textContent=v+'%';};
   // usa o retângulo na tela, pois o app pode estar girado
   const set=e=>{const b=sl.getBoundingClientRect(),f=HUD.rot?(e.clientY-b.top)/b.height:(e.clientX-b.left)/b.width;G.cfg[key]=min+Math.max(0,Math.min(1,f))*(max-min);show();changed();};
   sl.onpointerdown=e=>{sl.setPointerCapture(e.pointerId);set(e);};sl.onpointermove=e=>{if(sl.hasPointerCapture(e.pointerId))set(e);};show();};
  slider('sun','Brilho','bright',.6,2.4);slider('vol','Volume','vol',0,1);
  const h=row('hud','Mudar HUD');h.classList.add('short');h.onclick=()=>this.edit(true);
  slider('aim','Sensibilidade','sens',.4,2.6);
  const c=row('touch','Modo de controle'),mode=document.createElement('button');mode.className='drop';c.append(mode);
  const showMode=()=>{mode.textContent=(G.cfg.mode==='toque'?'Toque':'Teclado')+'  ▼';$('app').classList.toggle('kb',G.cfg.mode!=='toque');};
  G.cfg.mode??=matchMedia('(pointer:fine)').matches?'teclado':'toque';
  mode.onclick=()=>{G.cfg.mode=G.cfg.mode==='toque'?'teclado':'toque';showMode();changed();};showMode();
  for(const[key,name]of[['god','Vida infinita'],['shadow','Sombras'],['fov','Visão']]){const b=document.createElement('button');
   const show=()=>b.textContent=name+': '+(key==='fov'?G.cfg.fov:G.cfg[key]?'Sim':'Não');
   b.onclick=()=>{G.cfg[key]=key==='fov'?(G.cfg.fov>=95?60:G.cfg.fov+5):+!G.cfg[key];show();changed();};show();$('more').append(b);}
  this.initHud();},
 ids:['joy','run','fire','aim','jump','crouch','rel','swap','pause','map','ob','hp','am','inv'],
 place(){for(const id of this.ids){const s=$(id).style,p=this.pos[id];
   if(p){s.left=p[0]*100+'%';s.top=p[1]*100+'%';s.right=s.bottom='auto';s.translate='-50% -50%';s.margin='0';s.transform='none';}else s.left=s.top=s.right=s.bottom=s.translate=s.margin=s.transform='';}},
 edit(on){HUD.editing=on;$('app').classList.toggle('edit',on);$('menu').style.display=on?'none':'';},
 initHud(){this.pos=saved('fpsx-hud',{});this.place();
  for(const id of this.ids){const el=$(id);
   const move=e=>{if(!HUD.editing||!el.hasPointerCapture(e.pointerId))return;const p=HUD.pt(e),a=$('app');
    this.pos[id]=[Math.max(.04,Math.min(.96,p.x/a.offsetWidth)),Math.max(.07,Math.min(.93,p.y/a.offsetHeight))];this.place();};
   el.addEventListener('pointerdown',e=>{if(HUD.editing){e.preventDefault();el.setPointerCapture(e.pointerId);}});
   el.addEventListener('pointermove',move);}
  $('hsave').onclick=()=>{save('fpsx-hud',this.pos);this.edit(false);};
  $('hreset').onclick=()=>{this.pos={};this.place();};}
};
