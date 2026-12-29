// símbolo das armas, números de dano e vida dos inimigos
(()=>{
const icons={};
// silhueta desenhada a partir do próprio modelo 3D (vista de lado)
window.GunIcon=id=>{if(icons[id])return icons[id];const d=MODELS[id],bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
 const p=new Int16Array(bin(d.p)),ix=new Uint16Array(bin(d.i));let a=[1e9,1e9],b=[-1e9,-1e9];
 for(let i=0;i<p.length;i+=3){const x=p[i+2],y=-p[i+1];a=[Math.min(a[0],x),Math.min(a[1],y)];b=[Math.max(b[0],x),Math.max(b[1],y)];}
 const c=document.createElement('canvas');c.width=160;c.height=64;const g=c.getContext('2d'),k=Math.min(156/(b[0]-a[0]),60/(b[1]-a[1]));
 g.translate(80-(a[0]+b[0])/2*k,32-(a[1]+b[1])/2*k);g.fillStyle=g.strokeStyle='#fff';g.lineWidth=.8;
 for(let i=0;i<ix.length;i+=3){g.beginPath();for(let j=0;j<3;j++){const v=ix[i+j]*3;g[j?'lineTo':'moveTo'](p[v+2]*k,-p[v+1]*k);}g.fill();g.stroke();}
 return icons[id]=`<img src="${c.toDataURL()}" alt="">`;};
// dano caindo ao lado da mira (10 textos reaproveitados)
const pool=Array.from({length:10},()=>{const s=document.createElement('s');s.className='dn';$('hud').append(s);return s;});let n=0;
function number(v,type){const s=pool[n++%10];s.textContent=v;s.className='dn '+type;
 s.style.left=`calc(50% + ${22+Math.random()*26}px)`;s.style.top=`calc(50% - ${18+Math.random()*22}px)`;
 s.getAnimations().forEach(a=>a.cancel());
 s.animate([{opacity:0,transform:'translateY(6px) scale(1.7)'},{opacity:1,transform:'translateY(-10px) scale(1.1)',offset:.2},{opacity:1,transform:'translate(5px,8px) scale(1)',offset:.55},{opacity:0,transform:'translate(12px,52px) scale(.8)'}],{duration:620,easing:'ease-in',fill:'forwards'});}
const damage=Enemies.damage;Enemies.damage=function(e,v,head,boom){const alive=!e.prop&&!e.dead;damage.call(this,e,v,head,boom);
 if(!alive)return;number(Math.round(v),e.hp<=0?'kill':head?'head':'');
 if(e.bar){const r=Math.max(.001,e.hp/e.max);e.bar.forEach(s=>s.visible=e.hp>0);e.bar[1].scale.x=.8*r;e.bar[1].center.x=.5/r;}};
const back=new THREE.SpriteMaterial({color:0x10070a}),red=new THREE.SpriteMaterial({color:0xff2d2d}),ghost=new THREE.MeshBasicMaterial({visible:false});
const spawn=Enemies.spawn;Enemies.spawn=function(t){spawn.call(this,t);const e=G.targets.at(-1),g=e.group;
 for(const m of g.children)if(m.geometry?.type==='CircleGeometry')m.raycast=()=>{};
 // volume de acerto do tronco e pernas: tiro entre as partes também conta
 const hit=new THREE.Mesh(this.box,ghost);hit.scale.set(.95,1.42,.34);hit.position.y=.71;hit.userData={t:e,head:false};g.add(hit);
 e.bar=[back,red].map((m,i)=>{const s=new THREE.Sprite(m);s.scale.set(i?.8:.84,i?.08:.12,1);s.position.y=2.25;s.visible=false;s.renderOrder=i;s.raycast=()=>{};g.add(s);return s;});
 red.depthTest=back.depthTest=true;red.polygonOffset=true;};
})();
