const G={colliders:[],solids:[],targets:[],keys:{},playing:false};
const $=id=>document.getElementById(id);
G.renderer=new THREE.WebGLRenderer({antialias:devicePixelRatio<2,powerPreference:'high-performance'});
G.renderer.setPixelRatio(1);
G.renderer.shadowMap.enabled=true;G.renderer.shadowMap.type=THREE.PCFShadowMap;G.renderer.shadowMap.autoUpdate=false;G.renderer.shadowMap.needsUpdate=true;
G.renderer.toneMapping=THREE.ACESFilmicToneMapping;
$('app').prepend(G.renderer.domElement);
G.scene=new THREE.Scene();G.scene.background=new THREE.Color(0x5d7183);G.scene.fog=new THREE.Fog(0x5d7183,25,90);
G.camera=new THREE.PerspectiveCamera(75,1,.05,200);G.camera.rotation.order='YXZ';G.scene.add(G.camera);
(()=>{
G.scene.add(new THREE.HemisphereLight(0xbfd4ea,0x3a3328,1.5));
const sun=G.sun=new THREE.DirectionalLight(0xffd6a0,2.6);sun.position.set(20,35,12);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,far:100});
sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;G.scene.add(sun);
const geo=new THREE.BoxGeometry(1,1,1),mats={};
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
const grain=canvasTex(256,256,x=>{x.fillStyle='#ddd';x.fillRect(0,0,256,256);for(let i=0;i<5000;i++){const v=150+Math.random()*105|0;x.fillStyle=`rgba(${v},${v},${v},.6)`;x.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*4,1+Math.random()*4);}x.strokeStyle='#0005';x.lineWidth=3;x.strokeRect(0,0,256,256);});
grain.wrapS=grain.wrapT=THREE.RepeatWrapping;grain.anisotropy=4;
const sky=canvasTex(16,256,x=>{const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#1d3450');g.addColorStop(.42,'#7590a8');g.addColorStop(.5,'#e0ab7c');g.addColorStop(.55,'#5d6b73');x.fillStyle=g;x.fillRect(0,0,16,256);});
sky.mapping=THREE.EquirectangularReflectionMapping;G.scene.background=sky;G.scene.fog.color.set(0x8b8c8e);
const mat=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c,map:grain}));
// x,z = centro; y = base
function box(x,y,z,w,h,d,c,solid=true){const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,S=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
 for(let i=0;i<24;i++){const s=S[i/4|0];uv.setXY(i,uv.getX(i)*s[0]/2,uv.getY(i)*s[1]/2);}
 const m=new THREE.Mesh(g,mat(c));m.position.set(x,y+h/2,z);m.castShadow=m.receiveShadow=true;G.scene.add(m);
 if(solid){m.updateMatrixWorld();G.colliders.push(new THREE.Box3().setFromObject(m));G.solids.push(m);}return m;}
box(0,-1,0,64,1,64,0x565c58);box(0,.001,4,8,.01,56,0x30343a,false);
for(const s of[-1,1]){box(s*32,0,0,1,5,65,0x6f6a5e);box(0,0,s*32,65,5,1,0x6f6a5e);}
// prédio com duas salas
const W=0x9a8f7a;
box(-16,0,-14,14,3.4,.4,W);box(-21,0,0,4,3.4,.4,W);box(-12,0,0,6,3.4,.4,W);box(-17,2.4,0,4,1,.4,W);
box(-23,0,-7,.4,3.4,14,W);box(-9,0,-11.5,.4,3.4,5,W);box(-9,0,-2.5,.4,3.4,5,W);
box(-19,0,-7,8,3.4,.4,W);box(-10.5,0,-7,3,3.4,.4,W);box(-16,3.4,-7,14.4,.3,14.4,0x4d4a44);
for(const[z,c]of[[-3.5,0xffaa55],[-10.5,0x77aaff]]){const m=new THREE.Mesh(new THREE.BoxGeometry(2,.06,.5),new THREE.MeshBasicMaterial({color:c}));m.position.set(-16,3.35,z);G.scene.add(m);}
// escada e plataforma
for(let i=0;i<8;i++)box(16,0,3-i*.6,4,(i+1)*.3,.6,0x77736b);
box(16,0,-5.1,10,2.4,7.2,0x6b675f);box(21,2.4,-5.1,.2,1,7.2,0x3d4248);box(16,2.4,-8.6,10,1,.2,0x3d4248);
// coberturas, caixas e veículos
for(const[x,z]of[[-4,8],[4,0],[-3,-12],[7,14],[12,-18]]){box(x,0,z,3,1.1,.7,0xaaa69a);}
for(const[x,z]of[[9,9],[10.3,9],[9.6,10.4],[-12,12],[-13.3,12],[20,18],[-6,-22]]){box(x,0,z,1.2,1.2,1.2,0x8a6a3c);}
box(9.6,1.2,9.4,1.2,1.2,1.2,0x7a5c33);
for(const[x,z]of[[-9,19],[6,-8]]){box(x,.5,z,2.4,1,5,0x45523a);box(x,1.5,z-.6,2.2,.9,2.4,0x39452f);
 for(const a of[-1.2,1.2])for(const b of[-1.7,1.7])box(x+a,0,z+b,.4,.9,.9,0x15181b);}
// prédios distantes e postes
for(let i=0;i<28;i++){const a=i/28*6.283,h=8+(i*7%11);box(Math.cos(a)*52,0,Math.sin(a)*52,8,h,8,0x39434f,false);}
for(const[x,z]of[[-5,16],[5,-4],[-5,-20]]){box(x,0,z,.18,4.5,.18,0x22262a);box(x,4.5,z,.8,.15,.3,0x22262a,false);
 const p=new THREE.Mesh(new THREE.BoxGeometry(.6,.12,.25),new THREE.MeshBasicMaterial({color:0xffc37a}));p.position.set(x,4.42,z);G.scene.add(p);}
for(const m of Object.values(mats)){const list=G.scene.children.filter(o=>o.material===m);if(!list.length)continue;
 const parts=list.map(o=>{o.updateMatrixWorld();return o.geometry.toNonIndexed().applyMatrix4(o.matrixWorld);}),g=new THREE.BufferGeometry();
 for(const[k,n]of[['position',3],['normal',3],['uv',2]]){const arr=new Float32Array(parts.reduce((t,p)=>t+p.attributes[k].array.length,0));let i=0;
  for(const p of parts){arr.set(p.attributes[k].array,i);i+=p.attributes[k].array.length;}g.setAttribute(k,new THREE.BufferAttribute(arr,n));}
 const big=new THREE.Mesh(g,m);big.castShadow=big.receiveShadow=true;G.scene.add(big);G.scene.remove(...list);}
G.test={meshes:G.scene.children.filter(o=>o.isMesh),colliders:G.colliders.slice(),solids:G.solids.slice()};
})();
