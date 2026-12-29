// Optional browser-local landmark inference. No camera prompt until Start.
const BASE='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODELS='https://storage.googleapis.com/mediapipe-models';
export function createMocap(video,onStatus){
 let pose=null,face=null,stream=null,generation=0,active=false,starting=false,lastFrame=-1,lastTick=0,data=null;
 function stop(){generation++;active=false;starting=false;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;video.hidden=true;data=null;onStatus('Caméra arrêtée.')}
 async function start(mode='body'){const token=++generation;starting=true;try{
   if(active||stream){stream?.getTracks().forEach(t=>t.stop());stream=null}
   if(!navigator.mediaDevices?.getUserMedia)throw new Error('Caméra indisponible : ouvrez le site en HTTPS.');
   onStatus('Autorisez la caméra ; chargement du modèle…');
   const media=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},facingMode:'user'},audio:false});
   if(token!==generation){media.getTracks().forEach(t=>t.stop());return}stream=media;video.srcObject=stream;video.hidden=false;await video.play();
   const vision=await import(BASE+'/vision_bundle.mjs');const files=await vision.FilesetResolver.forVisionTasks(BASE+'/wasm');
   if((mode==='body'||mode==='both')&&!pose)pose=await vision.PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:MODELS+'/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',delegate:'CPU'},runningMode:'VIDEO',numPoses:1});
   if((mode==='face'||mode==='both')&&!face)face=await vision.FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:MODELS+'/face_landmarker/face_landmarker/float16/1/face_landmarker.task',delegate:'CPU'},runningMode:'VIDEO',numFaces:1,outputFaceBlendshapes:true});
   if(token!==generation)return;starting=false;active=true;lastFrame=-1;lastTick=0;data={mode,landmarks:null,face:null};onStatus('Capture locale active · placez-vous face caméra.');
 }catch(e){if(token!==generation)return;stop();onStatus('Caméra / modèle : '+(e.message||'indisponible'))}}
 function tick(now){if(!active||!data||video.readyState<2||video.currentTime===lastFrame||now-lastTick<100)return data;
  lastTick=now;lastFrame=video.currentTime;
  try{if((data.mode==='body'||data.mode==='both')&&pose){const result=pose.detectForVideo(video,now),p=result.worldLandmarks?.[0];if(p){const old=data.landmarks;data.landmarks=p.map((v,i)=>old?{...v,x:old[i].x*.45+v.x*.55,y:old[i].y*.45+v.y*.55,z:old[i].z*.45+v.z*.55}:v)}else data.landmarks=null}
  if((data.mode==='face'||data.mode==='both')&&face){const rs=face.detectForVideo(video,now).faceBlendshapes?.[0]?.categories;if(rs){const scores=Object.fromEntries(rs.map(c=>[c.categoryName,c.score]));data.face={mouth:scores.jawOpen||0,smile:((scores.mouthSmileLeft||0)+(scores.mouthSmileRight||0))/2,blinkL:scores.eyeBlinkLeft||0,blinkR:scores.eyeBlinkRight||0,brow:(scores.browInnerUp||0)*.8}}else data.face=null}
  return data}catch(e){stop();onStatus('Capture interrompue : '+e.message);return null}
 }
 return {start,stop,tick,get active(){return active},get loading(){return starting}};
}
