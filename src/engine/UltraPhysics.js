// adaptado de VEILFALL Ultra Engine (script comum, sem import/export)
const UltraPhysics=(()=>{
// VEILFALL Physics — compact fixed-step rigid-body helpers.
// Units are meters, seconds and kilograms. This is intentionally lightweight;
// use a mature physics engine for complex ragdolls, vehicles or stacked bodies.

const V = {
  add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],
  sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
  mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
  dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  len:a=>Math.hypot(a[0],a[1],a[2]),
  norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];}
};

class Body {
  constructor({position=[0,1,0],velocity=[0,0,0],radius=.5,mass=1,
    restitution=.25,friction=.6,linearDamping=.015, staticBody=false}={}) {
    this.position=[...position]; this.velocity=[...velocity];
    this.radius=Math.max(.001,radius); this.mass=Math.max(.001,mass);
    this.invMass=staticBody?0:1/this.mass;
    this.restitution=Math.max(0,Math.min(1,restitution));
    this.friction=Math.max(0,friction);
    this.linearDamping=Math.max(0,linearDamping);
    this.force=[0,0,0]; this.staticBody=staticBody;
  }
  applyForce(f){this.force=V.add(this.force,f);}
  applyImpulse(j){if(this.invMass) this.velocity=V.add(this.velocity,V.mul(j,this.invMass));}
}

class PhysicsWorld {
  constructor({gravity=[0,-9.81,0],fixedDelta=1/120,maxSubSteps=8,floorY=0}={}) {
    this.gravity=gravity; this.fixedDelta=fixedDelta; this.maxSubSteps=maxSubSteps;
    this.floorY=floorY; this.accumulator=0; this.bodies=[];
  }
  addBody(body){this.bodies.push(body);return body;}
  removeBody(body){const i=this.bodies.indexOf(body);if(i>=0)this.bodies.splice(i,1);}
  step(frameDelta) {
    this.accumulator+=Math.min(frameDelta,.1);
    let steps=0;
    while(this.accumulator>=this.fixedDelta && steps<this.maxSubSteps){
      this._simulate(this.fixedDelta); this.accumulator-=this.fixedDelta; steps++;
    }
    if(steps===this.maxSubSteps)this.accumulator=0;
  }
  _simulate(dt) {
    for(const b of this.bodies){
      if(!b.invMass)continue;
      const acceleration=V.add(this.gravity,V.mul(b.force,b.invMass));
      b.velocity=V.add(b.velocity,V.mul(acceleration,dt));
      b.velocity=V.mul(b.velocity,Math.exp(-b.linearDamping*dt));
      b.position=V.add(b.position,V.mul(b.velocity,dt));
      b.force=[0,0,0];
      const floor=this.floorY+b.radius;
      if(b.position[1]<floor){
        b.position[1]=floor;
        if(b.velocity[1]<0)b.velocity[1]=-b.velocity[1]*b.restitution;
        const horizontal=Math.hypot(b.velocity[0],b.velocity[2]);
        if(horizontal>1e-5){
          const drop=Math.min(horizontal,b.friction*9.81*dt);
          const k=(horizontal-drop)/horizontal;
          b.velocity[0]*=k;b.velocity[2]*=k;
        }
        if(Math.abs(b.velocity[1])<.12)b.velocity[1]=0;
      }
    }
    // Pairwise sphere contacts. Suitable for a small number of simple bodies.
    for(let i=0;i<this.bodies.length;i++)for(let j=i+1;j<this.bodies.length;j++){
      const a=this.bodies[i],b=this.bodies[j];
      const q=a.radius+b.radius;if(Math.abs(a.position[0]-b.position[0])>q||Math.abs(a.position[2]-b.position[2])>q)continue;
      const delta=V.sub(b.position,a.position), dist=V.len(delta), min=a.radius+b.radius;
      if(dist>=min)continue;
      const n=dist>1e-7?V.mul(delta,1/dist):[0,1,0];
      const inv=a.invMass+b.invMass;if(inv===0)continue;
      const penetration=min-dist;
      const correction=Math.max(penetration-.001,0)*.82/inv;
      a.position=V.sub(a.position,V.mul(n,correction*a.invMass));
      b.position=V.add(b.position,V.mul(n,correction*b.invMass));
      const relative=V.sub(b.velocity,a.velocity), along=V.dot(relative,n);
      if(along<0){
        const e=Math.min(a.restitution,b.restitution);
        const impulse=-(1+e)*along/inv, jn=V.mul(n,impulse);
        a.velocity=V.sub(a.velocity,V.mul(jn,a.invMass));
        b.velocity=V.add(b.velocity,V.mul(jn,b.invMass));
        const tangent=V.sub(relative,V.mul(n,along)), tl=V.len(tangent);
        if(tl>1e-6){
          const t=V.mul(tangent,1/tl);
          const jt=Math.max(-impulse*Math.min(a.friction,b.friction),
            Math.min(impulse*Math.min(a.friction,b.friction),-V.dot(relative,t)/inv));
          const frictionImpulse=V.mul(t,jt);
          a.velocity=V.sub(a.velocity,V.mul(frictionImpulse,a.invMass));
          b.velocity=V.add(b.velocity,V.mul(frictionImpulse,b.invMass));
        }
      }
    }
  }
}

// FPS-style acceleration helper. Call once per simulation step.
// `wishDirection` should be a normalized horizontal vector.
function accelerateCharacter(state, wishDirection, {
  maxSpeed=5.5, acceleration=24, airAcceleration=5, grounded=true, dt=1/60
}={}) {
  const current=state.velocity[0]*wishDirection[0]+state.velocity[2]*wishDirection[2];
  const add=maxSpeed-current;if(add<=0)return;
  const accel=Math.min(add,(grounded?acceleration:airAcceleration)*dt*maxSpeed);
  state.velocity[0]+=wishDirection[0]*accel;
  state.velocity[2]+=wishDirection[2]*accel;
}

function resolveCapsuleGround(position, velocity, {
  radius=.35, halfHeight=.55, groundY=0, restitution=0
}={}) {
  const minY=groundY+radius+halfHeight;
  if(position[1]<minY){position[1]=minY;if(velocity[1]<0)velocity[1]*=-restitution;return true;}
  return false;
}

return{V,Body,PhysicsWorld};})();
