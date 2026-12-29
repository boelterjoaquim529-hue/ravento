// personagem do lobby (estilo blocado); só desenha quando muda, sem pesar
(()=>{
const cv=document.createElement('canvas');cv.id='skin';$('home').prepend(cv);
const r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true});
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,.1,50),who=new THREE.Group();scene.add(who);
cam.position.set(0,1.25,7.2);cam.lookAt(0,1.12,0);
scene.add(new THREE.HemisphereLight(0xdfe8ff,0x3a2418,1.7));
const key=new THREE.DirectionalLight(0xffffff,1.6);key.position.set(2,3,4);const rim=new THREE.DirectionalLight(0xff8a2a,2.4);rim.position.set(-3,2,-2);scene.add(key,rim);
const mats={},M=c=>mats[c]||(mats[c]=new THREE.MeshStandardMaterial({color:c,roughness:c===SKIN?.6:.82,metalness:.05}));
const SKIN=0xc98e68,CLOTH=0x1b1d23,VEST=0x101115,DETAIL=0x343843,PANTS=0x15161a,HAIR=0x17100c,BOOT=0x09090b;
const add=(geo,c,x,y,z=0)=>{const m=new THREE.Mesh(geo,M(c));m.position.set(x,y,z);who.add(m);return m;};
const box=(w,h,d,c,x,y,z)=>add(new THREE.BoxGeometry(w,h,d),c,x,y,z);
const ball=(r,c,x,y,z,sx=1,sy=1,sz=1)=>{const m=add(new THREE.SphereGeometry(r,24,18),c,x,y,z);m.scale.set(sx,sy,sz);return m;};
// membro afunilado entre dois pontos, com junta arredondada
const limb=(a,b,r1,r2,c)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),m=add(new THREE.CylinderGeometry(r2,r1,d.length(),18),c,0,0);
 m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());ball(r1,c,...a);ball(r2,c,...b);};
// tronco, colete com bolsos e cinto
const torso=add(new THREE.CylinderGeometry(.37,.27,.74,28),CLOTH,0,1.36);torso.scale.z=.62;
ball(.37,CLOTH,0,1.7,0,1,.34,.62);ball(.27,PANTS,0,.98,0,1,.55,.66);
const vest=add(new THREE.CylinderGeometry(.355,.3,.52,28),VEST,0,1.39);vest.scale.z=.7;
for(const x of[-.19,0,.19]){box(.15,.17,.07,DETAIL,x,1.24,.23);box(.15,.035,.085,VEST,x,1.32,.232);}
for(const x of[-.2,.2])box(.09,.34,.05,DETAIL,x,1.66,.19).rotation.x=-.35;
box(.012,.5,.01,0x777d8a,0,1.55,.248);
const belt=add(new THREE.CylinderGeometry(.285,.285,.08,28),BOOT,0,1.01);belt.scale.z=.68;box(.11,.065,.02,0x9aa0ac,0,1.01,.2);
const gem=add(new THREE.OctahedronGeometry(.065),0x35c8ff,.17,1.55,.265);gem.scale.z=.4;gem.material.emissive.setHex(0x1672e0);
for(const s of[-1,1]){
 // braços, luva sem dedos e cinco dedos
 limb([s*.4,1.66,0],[s*.52,1.3,0],.13,.095,CLOTH);limb([s*.52,1.3,0],[s*.57,.98,.08],.095,.072,CLOTH);
 ball(.15,DETAIL,s*.4,1.66,0,1,.85,.95);limb([s*.57,.98,.08],[s*.58,.93,.09],.075,.075,VEST);
 ball(.085,VEST,s*.585,.84,.1,.75,1.15,.95);
 for(let i=0;i<4;i++){const z=.155-i*.038;limb([s*.59,.79,z],[s*.585,.725,z+.004],.022,.02,VEST);limb([s*.585,.725,z+.004],[s*.56,.675,z+.008],.02,.016,SKIN);}
 limb([s*.545,.86,.16],[s*.515,.78,.19],.028,.02,SKIN);
 // pernas, joelheiras e botas
 limb([s*.14,.97,0],[s*.19,.57,.02],.15,.105,PANTS);limb([s*.19,.57,.02],[s*.21,.19,0],.105,.085,PANTS);
 ball(.095,DETAIL,s*.19,.57,.09,1,1.2,.55);box(.13,.17,.05,DETAIL,s*.29,.78,.05);
 limb([s*.21,.25,0],[s*.21,.09,0],.105,.11,BOOT);ball(.12,BOOT,s*.215,.085,.09,.95,.65,1.5);box(.22,.035,.36,0x2b2e36,s*.215,.02,.07);}
// pescoço, gola e rosto
limb([0,1.74,0],[0,1.9,.01],.095,.09,SKIN);const collar=add(new THREE.TorusGeometry(.12,.04,10,28),CLOTH,0,1.77);collar.rotation.x=Math.PI/2;
ball(.215,SKIN,0,2.07,0,.93,1.14,.98);ball(.14,SKIN,0,1.95,.05,1.05,.72,1);
add(new THREE.SphereGeometry(.228,28,18,0,Math.PI*2,0,Math.PI*.42),HAIR,0,2.11,-.012).rotation.x=-.3;ball(.19,HAIR,0,2.08,-.07,1.02,1.05,.85);
for(const s of[-1,1]){ball(.042,SKIN,s*.205,2.05,0,.55,1.2,.9);ball(.03,0xe8e2dc,s*.072,2.09,.19,1.15,.65,.5);ball(.015,0x20140e,s*.072,2.09,.207);
 box(.085,.022,.025,HAIR,s*.074,2.135,.198).rotation.z=s*.1;}
limb([0,2.085,.2],[0,2.015,.232],.016,.028,SKIN);ball(.045,0x8d4f43,0,1.955,.178,1.25,.3,.45);
const floor=new THREE.Mesh(new THREE.CircleGeometry(.95,32),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.45}));floor.rotation.x=-Math.PI/2;scene.add(floor);
who.rotation.y=-.3;
let queued=false;
function draw(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
 r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();r.render(scene,cam);});}
let last=null;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);last=HUD.pt(e).x;};
cv.onpointermove=e=>{if(last===null)return;const x=HUD.pt(e).x;who.rotation.y+=(x-last)*.02;last=x;draw();};
cv.onpointerup=cv.onpointercancel=()=>last=null;
new ResizeObserver(draw).observe(cv);draw();
window.LobbySkin={who,draw};
})();
