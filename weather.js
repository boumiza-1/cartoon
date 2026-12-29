import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';

// World-space rain, surface splashes, damp materials and planar puddle reflection.
export function installWeather(scene,sets){
 const world=new T.Group();world.name='weather';scene.add(world);world.visible=false;
 const count=1450,positions=new Float32Array(count*6),colors=new Float32Array(count*6),drops=[];
 const geo=new T.BufferGeometry(),attr=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',attr);geo.setAttribute('color',new T.BufferAttribute(colors,3));
 for(let i=0;i<count;i++){colors.set([.29,.39,.48,.83,.91,1],i*6);drops.push({x:0,y:0,z:0,v:7+Math.random()*5,len:.17+Math.random()*.24})}
 const lines=new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.49,depthWrite:false,blending:T.NormalBlending}));lines.frustumCulled=false;world.add(lines);
 const splashCount=96,splashData=Array.from({length:splashCount},()=>({x:0,z:0,age:0,life:.25+Math.random()*.5})),ringGeometry=new T.RingGeometry(.78,1,22);ringGeometry.rotateX(-Math.PI/2);
 const splashes=new T.InstancedMesh(ringGeometry,new T.MeshBasicMaterial({color:0xc6e3ea,side:T.DoubleSide,transparent:true,opacity:.27,depthWrite:false}),splashCount);
 splashes.frustumCulled=false;world.add(splashes);const transform=new T.Object3D();
 const states=new Map();Object.entries(sets).forEach(([id,g])=>{const materials=(g.userData.wetMaterials||[]).map(m=>({m,color:m.color.clone(),roughness:m.roughness,metalness:m.metalness}));states.set(id,{g,materials,wet:0,enabled:false})});
 // One actual, low-resolution planar reflection; the rest of the damp pavement is PBR.
 let puddle=null;if(sets.premium){let shape=new T.Shape();for(let i=0;i<44;i++){let a=i/44*Math.PI*2,r=1+.075*Math.sin(5*a)+.045*Math.cos(9*a);let x=Math.cos(a)*.67*r,z=Math.sin(a)*1.04*r;i?shape.lineTo(x,z):shape.moveTo(x,z)}shape.closePath();puddle=new Reflector(new T.ShapeGeometry(shape),{textureWidth:384,textureHeight:384,color:0x89989f,clipBias:.003,multisample:0});puddle.rotation.x=-Math.PI/2;puddle.position.set(-.58,.012,.75);puddle.visible=false;puddle.name='puddle_reflection';sets.premium.add(puddle)}
 let active='agency',enabled=false,last=null,bounds={x:6.8,z:5.0};
 const random=(extent)=>(Math.random()*2-1)*extent;
 function resetDrop(d,first=false){d.x=random(bounds.x);d.z=random(bounds.z)+(bounds.centerZ||0);d.y=first?Math.random()*7:6.3+Math.random()*1.1;}
 function resetSplash(s,first=false){s.x=random(bounds.x*.93);s.z=random(bounds.z*.93)+(bounds.centerZ||0);s.age=first?Math.random()*s.life:0;}
 function applyWet(s){for(let {m,color,roughness,metalness} of s.materials){m.color.copy(color).multiplyScalar(1-s.wet*.31);m.roughness=T.MathUtils.lerp(roughness,.23,s.wet);m.metalness=T.MathUtils.lerp(metalness,.11,s.wet)}}
 function select(id,on){let old=states.get(active);if(old&&active!==id){old.wet=0;applyWet(old)}active=id;let s=states.get(id);enabled=!!(on&&s?.g.userData.outdoor);if(s)s.enabled=enabled;bounds=s?.g.userData.weatherBounds||{x:6.8,z:5};world.visible=enabled;if(puddle)puddle.visible=enabled&&id==='premium';if(enabled){drops.forEach(d=>resetDrop(d,true));splashData.forEach(d=>resetSplash(d,true))}last=null}
 function tick(now){const dt=last===null?1/60:Math.min(.06,Math.max(0,(now-last)/1000));last=now;const s=states.get(active);if(s){let target=enabled?1:0;s.wet+= (target-s.wet)*Math.min(1,dt*2.3);if(Math.abs(s.wet-target)<.002)s.wet=target;applyWet(s)}
 if(!enabled)return;
 for(let i=0;i<drops.length;i++){let d=drops[i];d.y-=d.v*dt;d.x+=.48*dt;if(d.y<0||d.x>bounds.x)resetDrop(d);let j=i*6;positions[j]=d.x;positions[j+1]=d.y;positions[j+2]=d.z;positions[j+3]=d.x-.018;positions[j+4]=d.y+d.len;positions[j+5]=d.z;}attr.needsUpdate=true;
 splashData.forEach((d,i)=>{d.age+=dt;if(d.age>d.life)resetSplash(d);let u=d.age/d.life,r=.018+u*.10;transform.position.set(d.x,.019,d.z);transform.rotation.set(0,0,0);transform.scale.set(r,1,r);transform.updateMatrix();splashes.setMatrixAt(i,transform.matrix)});splashes.instanceMatrix.needsUpdate=true;
 }
 return {select,tick,states,world,get enabled(){return enabled},puddle};
}
