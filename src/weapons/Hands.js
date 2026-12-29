// mãos com luvas pretas: cápsulas unidas em uma malha por cor
function makeHands(gun,id){
 const ak=id==='ak47',w=ak?.027:.019,cy=ak?-.055:-.042,cz=ak?.36:.17,dz=ak?.038:.048;
 const mats=[0x15161a,0x343843,0x1b1d23,0xc98e68].map(c=>new THREE.MeshLambertMaterial({color:c}));
 function hand(build){const bins=[[],[],[],[]];
  const add=(geo,m,i)=>{const g=geo.toNonIndexed().applyMatrix4(m);bins[i].push(g);};
  const seg=(a,b,r,i=0)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),len=d.length();
   r*=r<.03?1.34:1.06;const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());
   add(new THREE.CapsuleGeometry(r,len,2,6),new THREE.Matrix4().compose(A.addScaledVector(d,.5),q,new THREE.Vector3(1,1,1)),i);};
  // dedo: falanges ligando os pontos, com proteção nas juntas
  const finger=(pts,r)=>{for(let n=1;n<pts.length;n++)seg(pts[n-1],pts[n],r*(1-n*.06),n===pts.length-1?3:0);seg(pts[1],pts[1],r*1.12,1);};
  build(seg,finger);
  const group=new THREE.Group();
  bins.forEach((list,i)=>{if(!list.length)return;const g=new THREE.BufferGeometry();
   for(const k of['position','normal']){const arr=[];for(const p of list)for(const v of p.attributes[k].array)arr.push(v);g.setAttribute(k,new THREE.Float32BufferAttribute(arr,3));}
   group.add(new THREE.Mesh(g,mats[i]));});
  gun.add(group);return group;}
 const arm=(seg,a,b,c)=>{seg(a,b,.036,3);seg(b,b,.048,1);seg(b,c,.056,2);seg(c,[c[0]*1.3,c[1]-.12,c[2]+.16],.066,2);};
 // mão direita no cabo
 hand((seg,finger)=>{
  seg([w+.01,cy+.012,cz],[w+.012,cy-.032,cz+.018],.02);seg([w*.3,cy+.012,cz+dz+.006],[w*.3,cy-.032,cz+dz+.018],.019);
  for(let n=0;n<3;n++){const y=cy-n*.018;finger([[w+.012,y,cz],[w*.7,y,cz-dz-.008],[-w-.004,y,cz-dz],[-w-.006,y,cz]],.0095);}
  finger([[w+.012,cy+.024,cz],[w+.007,cy+.022,cz-dz-.015],[0,cy+.015,cz-dz-.028]],.0095);
  finger([[w*.6,cy+.022,cz+dz],[-w-.008,cy+.024,cz+.005],[-w-.006,cy+.03,cz-dz]],.0115);
  arm(seg,[w+.006,cy-.028,cz+.038],[.075,cy-.11,cz+.17],[.18,cy-.26,cz+.42]);});
 // mão esquerda
 const left=hand((seg,finger)=>{
  if(ak){seg([-.022,.047,-.225],[-.016,.042,-.285],.021);
   for(let n=0;n<4;n++){const z=-.222-n*.021;finger([[-.022,.04,z],[.008,.036,z],[.027,.055,z],[.027,.09,z]],.0095);}
   finger([[-.026,.047,-.215],[-.031,.08,-.245],[-.026,.095,-.285]],.0115);
   arm(seg,[-.04,.026,-.21],[-.11,-.055,-.08],[-.24,-.2,.14]);}
  else{const x=-w-.022,f=cz-dz-.022;seg([x,cy+.004,cz+.008],[x,cy-.036,cz+.02],.02);
   for(let n=0;n<4;n++){const y=cy+.006-n*.018;finger([[x,y,cz],[-w,y,f],[w,y,f],[w+.018,y,f+.022]],.0095);}
   finger([[x,cy+.022,cz+.02],[-w-.012,cy+.026,cz-.015],[-w-.01,cy+.028,cz-dz-.02]],.0115);
   arm(seg,[x,cy-.035,cz+.038],[-.09,cy-.12,cz+.16],[-.2,cy-.27,cz+.38]);}});
 gun.userData.left=left;gun.userData.mag=ak?[0,-.17,.34]:[-.015,-.09,.02];}
// recarga: vai ao carregador, puxa, encaixa e volta
function animateHands(u,p,t){const k=(a,b)=>Math.min(1,Math.max(0,(p-a)/(b-a))),ease=v=>v*v*v*(v*(v*6-15)+10);
 const go=p?ease(k(0,.32))-ease(k(.62,1)):0,pull=p?ease(k(.18,.46))-ease(k(.42,.68)):0;
 u.left.position.set(u.mag[0]*go,u.mag[1]*go-.13*pull+(G.ads?0:Math.sin(t*2)*.0015),u.mag[2]*go);}
