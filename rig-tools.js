import * as T from 'three';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), Q=()=>new T.Quaternion();
export const editableJoints=['head','torso','pelvis','shoulder_L','shoulder_R','elbow_L','elbow_R','wrist_L','wrist_R','hip_L','hip_R','knee_L','knee_R','ankle_L','ankle_R'];
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function worldPos(o){return o.getWorldPosition(V())}
// Aim the joint's rest child axis at a world-space direction, then convert
// through the actual parent's rotation. Works with the existing hinged GLBs.
export function aimJoint(joint,child,dir){if(!joint||!child||dir.lengthSq()<1e-8)return;let parentQ=joint.parent.getWorldQuaternion(Q()).invert(),local=dir.clone().normalize().applyQuaternion(parentQ),axis=child.position.clone().normalize();joint.quaternion.setFromUnitVectors(axis,local);joint.updateWorldMatrix(true,true)}
export function solveArm(actor,side,target,pole=null){
 const j=actor.rig,upper=j['shoulder_'+side],lower=j['elbow_'+side],wrist=j['wrist_'+side];if(!upper||!lower||!wrist)return null;
 actor.model.updateWorldMatrix(true,true);const origin=worldPos(upper),elbow=worldPos(lower),hand=worldPos(wrist),l1=origin.distanceTo(elbow),l2=elbow.distanceTo(hand);
 let dir=target.clone().sub(origin),raw=dir.length();if(raw<.0001)dir.set(0,0,1);else dir.divideScalar(raw);let d=clamp(raw,Math.abs(l1-l2)+.001,l1+l2-.001);
 let preferred=pole?pole.clone().sub(origin):V(side==='R'?1:-1,-.8,.2).applyQuaternion(actor.model.getWorldQuaternion(Q()));preferred.addScaledVector(dir,-preferred.dot(dir));if(preferred.lengthSq()<1e-5)preferred=V(0,1,0).addScaledVector(dir,-dir.y);if(preferred.lengthSq()<1e-5)preferred=V(1,0,0);preferred.normalize();
 const along=(l1*l1-l2*l2+d*d)/(2*d),bend=Math.sqrt(Math.max(0,l1*l1-along*along)),mid=origin.clone().addScaledVector(dir,along).addScaledVector(preferred,bend),end=origin.clone().addScaledVector(dir,d);
 aimJoint(upper,lower,mid.clone().sub(origin));aimJoint(lower,wrist,end.clone().sub(worldPos(lower)));return {reachable:raw<=l1+l2,requested:raw,reach:l1+l2,error:worldPos(wrist).distanceTo(end)};
}
export function applyFace(actor,face){const j=actor.rig,r=actor.rest,blinkL=face.blinkL??face.blink??0,blinkR=face.blinkR??face.blink??0;
 if(face.mouth!==undefined){j.mouth_open.scale.y=.005+clamp(face.mouth,0,1)*.079;j.mouth_open.scale.x=r.mouth_open.scale.x*(.8+face.mouth*.35)}
 if(face.smile!==undefined){let s=clamp(face.smile,-1,1);j.mouth.scale.x=r.mouth.scale.x*(1+s*.18);j.mouth.scale.y=r.mouth.scale.y*(1+s*.22);j.mouth.rotation.z=s*.035}
 if(face.blink!==undefined||face.blinkL!==undefined){j.eye_L.scale.y=r.eye_L.scale.y*(1-clamp(blinkL,0,1)*.94)}
 if(face.blink!==undefined||face.blinkR!==undefined){j.eye_R.scale.y=r.eye_R.scale.y*(1-clamp(blinkR,0,1)*.94)}
 if(face.brow!==undefined){for(const brow of actor.studioBrows||[]){brow.o.position.y=brow.y+face.brow*.045;brow.o.rotation.z=brow.z+face.brow*.10}}
}
let skinBump=null;
function microSkin(){if(skinBump)return skinBump;if(typeof document==='undefined')return null;const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext?.('2d');if(!ctx?.createImageData)return null;const pix=ctx.createImageData(128,128);let seed=32;for(let i=0;i<pix.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let v=110+(seed>>>25);pix.data[i]=pix.data[i+1]=pix.data[i+2]=v;pix.data[i+3]=255}ctx.putImageData(pix,0,0);skinBump=new T.CanvasTexture(c);skinBump.wrapS=skinBump.wrapT=T.RepeatWrapping;skinBump.repeat.set(2,2);return skinBump}
export function enhanceActor(actor){
 actor.studioBrows=[];for(const side of ['L','R']){const eye=actor.rig['eye_'+side];eye.scale.x*=.94;eye.scale.y*=.94;actor.rest['eye_'+side].scale.copy(eye.scale)}actor.model.traverse(o=>{
  if(/^eyebrow/i.test(o.name))actor.studioBrows.push({o,y:o.position.y,z:o.rotation.z});
  if(!o.isMesh||Array.isArray(o.material))return;const n=o.name.toLowerCase();
  if(/^(iris|pupil|catchlight|white)/.test(n)){o.material=o.material.clone();o.material.roughness=n.startsWith('white')?.26:.20}
  else if(/^(head_skin|chin|cheek|nose_|ear|neck|palm|finger|thumb)/.test(n)){o.material=o.material.clone();o.material.roughness=.62;const bump=microSkin();if(bump){o.material.bumpMap=bump;o.material.bumpScale=.0022}}
 });
}
// Body landmarks from MediaPipe's world coordinates, remapped to the character
// orientation. This is a limb-direction retarget, not a full calibrated solver.
export function retargetPose(actor,landmarks,mirror=false,includeLegs=true){if(!landmarks||landmarks.length<29)return false;const q=actor.model.getWorldQuaternion(Q()),j=actor.rig;
 const vec=(a,b)=>{const p=landmarks[a],r=landmarks[b];if(!p||!r||Math.min(p.visibility??1,r.visibility??1)<.45)return null;return V((mirror?1:-1)*(r.x-p.x),-(r.y-p.y),-(r.z-p.z)).applyQuaternion(q)};
 const arms=[['L',11,13,15],['R',12,14,16]];const legs=[['L',23,25,27],['R',24,26,28]];
 for(const [side,a,b,c] of arms){let u=vec(a,b),v=vec(b,c);if(u)aimJoint(j['shoulder_'+side],j['elbow_'+side],u);if(v)aimJoint(j['elbow_'+side],j['wrist_'+side],v)}
 if(includeLegs)for(const [side,a,b,c] of legs){let u=vec(a,b),v=vec(b,c);if(u)aimJoint(j['hip_'+side],j['knee_'+side],u);if(v)aimJoint(j['knee_'+side],j['ankle_'+side],v)}
 return true;
}
