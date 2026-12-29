// AABB por eixo com subpassos (evita atravessar paredes)
const Physics={R:.35,STEP:.42,
 hit(p,h){const r=this.R,e=1e-4;let top;for(const b of G.colliders)if(p.x+r>b.min.x+e&&p.x-r<b.max.x-e&&p.y+h>b.min.y+e&&p.y<b.max.y-e&&p.z+r>b.min.z+e&&p.z-r<b.max.z-e&&(!top||b.max.y>top.max.y))top=b;return top;},
 axis(a,d,o){const p=o.pos;p[a]+=d;let b;
  while((b=this.hit(p,o.h))){
   const rise=b.max.y-p.y;
   if(o.grounded&&rise<=this.STEP){const up=p.clone();up.y=b.max.y;if(!this.hit(up,o.h)){o.smooth+=rise;p.y=up.y;continue;}}
   p[a]=d>0?b.min[a]-this.R:b.max[a]+this.R;o.vel[a]=0;break;}},
 move(o,dt){const v=o.vel,p=o.pos,was=o.grounded;
  v.y-=20*dt;
  const n=Math.ceil(Math.max(Math.abs(v.x),Math.abs(v.z),Math.abs(v.y))*dt/.15)||1;
  for(let i=0;i<n;i++){
   this.axis('x',v.x*dt/n,o);this.axis('z',v.z*dt/n,o);
   const dy=v.y*dt/n;p.y+=dy;o.grounded=false;const b=this.hit(p,o.h);
   if(b){if(dy<0){p.y=b.max.y;o.grounded=true;}else p.y=b.min.y-o.h;v.y=0;}
  }
  // acompanha degraus na descida
  if(was&&!o.grounded&&v.y<=0){const q=p.clone();q.y-=this.STEP;const b=this.hit(q,o.h);
   if(b&&b.max.y<=p.y+1e-3){o.smooth-=p.y-b.max.y;p.y=b.max.y;v.y=0;o.grounded=true;}}
 }};
