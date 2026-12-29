import * as T from 'three';
import {unitBox,sharedGeometry} from './instancing.js?v=20261229-interactive8';

// Original, reproducible Mediterranean alley built from real geometry.
function rng(seed=12702){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const rand=rng();
const mat=(color,roughness=.74,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
function mesh(p,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function box(p,x,y,z,w,h,d,m){let o=mesh(p,unitBox(),m,x,y,z);o.scale.set(w,h,d);return o}
function group(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function texture(canvas,color=true,rx=1,ry=1){let t=new T.CanvasTexture(canvas);if(color)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t}
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function grain(w,h,seed,base,spread){let c=canvas(w,h),ctx=c.getContext('2d'),img=ctx.createImageData(w,h),r=rng(seed);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=(r()-.5)*spread+3*Math.sin(x*.08)*Math.cos(y*.07)+2*Math.sin(x*.017+y*.023),i=(y*w+x)*4;for(let j=0;j<3;j++)img.data[i+j]=Math.max(0,Math.min(255,base[j]+v));img.data[i+3]=255}ctx.putImageData(img,0,0);return c}
function plaster(){let t=texture(grain(512,512,42,[231,226,212],24),true,2,2),b=texture(grain(512,512,42,[128,128,128],65),false,2,2);return new T.MeshStandardMaterial({color:0xffffff,map:t,bumpMap:b,bumpScale:.036,roughness:.89})}
function stones(){let c=canvas(1024,1024),b=canvas(1024,1024),ctx=c.getContext('2d'),bx=b.getContext('2d'),r=rng(98);ctx.fillStyle='#686f70';ctx.fillRect(0,0,1024,1024);bx.fillStyle='#343434';bx.fillRect(0,0,1024,1024);
 // Voronoi-like paving: irregular stone joints, fine roughness, varied warm grey.
 let points=[];for(let y=-1;y<=9;y++)for(let x=-1;x<=9;x++)points.push([(x+(r()-.5)*.67)*128,(y+(r()-.5)*.67)*128]);
 function cell(i){let p=points[i],poly=[[-150,-150],[1174,-150],[1174,1174],[-150,1174]];for(let j=0;j<points.length;j++){if(i===j)continue;let q=points[j],dx=q[0]-p[0],dy=q[1]-p[1];if(Math.hypot(dx,dy)>370)continue;let k=(q[0]*q[0]+q[1]*q[1]-p[0]*p[0]-p[1]*p[1])/2,out=[];for(let n=0;n<poly.length;n++){let a=poly[n],b=poly[(n+1)%poly.length],da=a[0]*dx+a[1]*dy-k,db=b[0]*dx+b[1]*dy-k;if(da<=0)out.push(a);if((da<=0)!=(db<=0)){let t=da/(da-db);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}poly=out;if(!poly.length)break}return poly.map(a=>[p[0]+(a[0]-p[0])*.96,p[1]+(a[1]-p[1])*.96]);}
 function draw(ctx,poly){ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
 for(let i=0;i<points.length;i++){let p=cell(i);if(p.length<3)continue;let g=Math.round(147+r()*44);ctx.fillStyle='rgb('+g+','+(g+2)+','+(g+1)+')';draw(ctx,p);ctx.fill();ctx.strokeStyle='#aeb0a6';ctx.lineWidth=1.4;ctx.stroke();bx.fillStyle='rgb(175,175,175)';draw(bx,p);bx.fill()}
 let d=ctx.getImageData(0,0,1024,1024),bd=bx.getImageData(0,0,1024,1024);for(let i=0;i<d.data.length;i+=4){let n=(r()-.5)*25;for(let k=0;k<3;k++){d.data[i+k]+=n;bd.data[i+k]+=(r()-.5)*24}}ctx.putImageData(d,0,0);bx.putImageData(bd,0,0);
 return new T.MeshStandardMaterial({color:0xffffff,map:texture(c,true,2,4),bumpMap:texture(b,false,2,4),bumpScale:.035,roughness:.89,metalness:0});
}
function woodmat(){let c=grain(512,512,53,[32,124,163],19),ctx=c.getContext('2d');for(let x=0;x<512;x+=64){ctx.fillStyle='rgba(4,37,60,.27)';ctx.fillRect(x,0,3,512);ctx.fillStyle='rgba(172,220,227,.16)';ctx.fillRect(x+3,0,2,512)}return new T.MeshStandardMaterial({map:texture(c),color:0xffffff,roughness:.56,bumpMap:texture(c,false),bumpScale:.019})}
function arcShape(w,h){let s=new T.Shape(),r=w/2;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);for(let i=1;i<=32;i++){let a=i*Math.PI/32;s.lineTo(r*Math.cos(a),h-r+r*Math.sin(a))}s.lineTo(-r,0);return s}
function archPanel(p,w,h,d,m,x,y,z){let g=sharedGeometry('premium-arch',[w,h,d],()=>new T.ExtrudeGeometry(arcShape(w,h),{depth:d,bevelEnabled:true,bevelSegments:2,bevelSize:.018,bevelThickness:.018,curveSegments:24}));return mesh(p,g,m,x,y,z)}
function tube(p,points,r,m){let origin=points[0],local=points.map(a=>a.map((v,i)=>Number((v-origin[i]).toFixed(5))));let geo=sharedGeometry('premium-curve',[r,...local.flat()],()=>{let c=new T.CatmullRomCurve3(local.map(a=>new T.Vector3(...a)));return new T.TubeGeometry(c,Math.max(12,points.length*5),r,7,false)});return mesh(p,geo,m,...origin)}
function line(p,a,b,r,m){let u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u),o=mesh(p,sharedGeometry('premium-tube',[],()=>new T.CylinderGeometry(1,1,1,9)),m);o.position.copy(u.add(v).multiplyScalar(.5));o.scale.set(r,d.length(),r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
const blue=mat('#176990',.48),azure=mat('#268db2',.51),iron=mat('#15506b',.39,.36),sand=mat('#d9c6a6',.78),dark=mat('#463c2e',.59,.39),brass=mat('#b69b5f',.36,.58),green=mat('#47613c'),terracotta=mat('#9c6a48');
function ring(p,x,y,z,r,m,rz=0){let o=mesh(p,sharedGeometry('premium-ring',[r],()=>new T.TorusGeometry(r,.012,7,22)),m,x,y,z);o.rotation.z=rz;return o}
function grille(p,x,y,z,w,h){let g=group(p,x,y,z);box(g,0,0,0,w+.16,h+.16,.1,azure);box(g,0,0,.066,w-.02,h-.02,.034,mat('#bcd2d0',.26,.12));for(let i=-2;i<=2;i++)line(g,[i*w/5,-h/2,.13],[i*w/5,h/2,.13],.014,iron);for(let j=-2;j<=2;j++){let yy=j*h/5;for(let i=-1;i<=1;i++){let xx=i*w/3;let pts=[];for(let k=0;k<=16;k++){let a=k/16*Math.PI*2;pts.push([xx+Math.sin(a)*w*.13,yy+Math.cos(a)*h*.09,.15])}tube(g,pts,.014,iron)}}return g}
function door(p,x,y,z,w,h,wood){let g=group(p,x,y,z);archPanel(g,w+.28,h+.22,.13,sand,0,0,0);archPanel(g,w+.13,h+.11,.12,blue,0,.012,.15);archPanel(g,w,h,.07,wood,0,.02,.29);box(g,0,(h-w/2)/2,.39,.026,h-w/2,.035,iron);for(let sign of [-1,1])for(let k=0;k<3;k++){let cx=sign*w*.23,cy=.45+k*.48;let pts=[];for(let i=0;i<=20;i++){let a=i/20*Math.PI*2,rr=.13*(1+.24*Math.cos(a*4));pts.push([cx+rr*Math.cos(a),cy+rr*Math.sin(a),.40])}tube(g,pts,.013,iron);ring(g,cx,cy,.417,.038,brass)}for(let q of [-1,1]){ring(g,q*.11,1.03,.425,.059,brass);box(g,q*.11,1.12,.415,.055,.07,.035,brass)}return g}
function lantern(p,x,y,z){let g=group(p,x,y,z);line(g,[0,0,0],[0,0,.32],.025,dark);let shade=mat('#ffe7ad',.3);shade.emissive.set('#ffc477');shade.emissiveIntensity=.95;box(g,0,-.24,.34,.20,.32,.19,shade);for(let dx of [-.115,.115])for(let dz of [.23,.45])line(g,[dx,-.44,dz],[dx,-.05,dz],.015,dark);box(g,0,-.07,.34,.28,.055,.27,dark);box(g,0,-.43,.34,.25,.06,.25,dark);return g}
function archway(p,z,wall){let g=group(p,0,0,z),r=2.13,cy=2.14;let s=new T.Shape();s.moveTo(-3.05,0);s.lineTo(-r,0);s.lineTo(-r,cy);for(let i=1;i<=40;i++){let a=Math.PI-i*Math.PI/40;s.lineTo(r*Math.cos(a),cy+r*Math.sin(a))}s.lineTo(r,0);s.lineTo(3.05,0);s.lineTo(3.05,4.94);s.lineTo(-3.05,4.94);s.closePath();mesh(g,sharedGeometry('premium-archway',[],()=>new T.ExtrudeGeometry(s,{depth:.48,bevelEnabled:false})),wall,0,0,-.24);
 for(let i=0;i<19;i++){let a=i*Math.PI/19+.012,b=(i+1)*Math.PI/19-.012;let sh=new T.Shape();sh.moveTo(r*Math.cos(a),cy+r*Math.sin(a));sh.lineTo((r+.25)*Math.cos(a),cy+(r+.25)*Math.sin(a));sh.lineTo((r+.25)*Math.cos(b),cy+(r+.25)*Math.sin(b));sh.lineTo(r*Math.cos(b),cy+r*Math.sin(b));sh.closePath();mesh(g,sharedGeometry('premium-stone-arch',[i],()=>new T.ExtrudeGeometry(sh,{depth:.55,bevelEnabled:true,bevelThickness:.009,bevelSize:.009,bevelSegments:1})),sand,0,0,-.27)}
 for(let x of [-2.26,2.26])for(let i=0;i<5;i++)box(g,x,.21+i*.43,0,.25,.41,.58,sand);
}
function pot(p,x,z,scale=1){let g=group(p,x,0,z);g.scale.setScalar(scale);let profile=[[0,0],[.19,0],[.27,.08],[.35,.32],[.30,.53],[.24,.63],[.31,.65],[.31,.70],[.24,.70]].map(a=>new T.Vector2(...a));mesh(g,sharedGeometry('premium-pot',[],()=>new T.LatheGeometry(profile,32)),terracotta);let soil=mesh(g,sharedGeometry('premium-soil',[],()=>new T.CylinderGeometry(.25,.25,.028,22)),mat('#493a2a'),0,.65,0);return g}
function foliage(p,descriptors,petals=false){let shape=new T.Shape();shape.moveTo(0,-.5);shape.quadraticCurveTo(.46,-.18,.30,.16);shape.quadraticCurveTo(.17,.39,0,.5);shape.quadraticCurveTo(-.28,.25,-.35,.02);shape.quadraticCurveTo(-.38,-.26,0,-.5);let geometry=new T.ShapeGeometry(shape,6);let v=geometry.attributes.position;for(let i=0;i<v.count;i++)v.setZ(i,Math.sin(v.getY(i)*Math.PI)*.085+Math.abs(v.getX(i))*.15);geometry.computeVertexNormals();
 let material=new T.MeshStandardMaterial({color:0xffffff,roughness:petals?.68:.83,side:T.DoubleSide});let batch=new T.InstancedMesh(geometry,material,descriptors.length),o=new T.Object3D(),col=new T.Color();descriptors.forEach((d,i)=>{o.position.set(...d.p);o.rotation.set(d.rx,d.ry,d.rz);o.scale.set(d.s*(petals?1.0:.72),d.s,d.s);o.updateMatrix();batch.setMatrixAt(i,o.matrix);col.set(d.color);batch.setColorAt(i,col)});batch.castShadow=true;batch.receiveShadow=true;batch.computeBoundingBox();batch.computeBoundingSphere();p.add(batch);return batch}
function vine(p,x,z,side){let trunk=mat('#655242'),leaves=[],flowers=[],r=rng(Math.floor((x+6)*100+z*11+300));let path=[[x,.55,z],[x+side*.12,1.45,z-.25],[x+side*.24,2.45,z+.08],[x+side*.5,3.25,z-.6],[x+side*1.25,3.62,z-.1],[x+side*2.05,3.75,z+.55]];tube(p,path,.045,trunk);
 for(let a=0;a<19;a++){let t=a/18,ix=Math.min(path.length-2,Math.floor(t*(path.length-1))),q=t*(path.length-1)-ix,b=path[ix].map((v,i)=>T.MathUtils.lerp(v,path[ix+1][i],q));let end=[b[0]+(r()-.2)*side*.8,b[1]+(r()-.45)*.85,b[2]+(r()-.5)*1.45];tube(p,[b,b.map((v,i)=>(v+end[i])/2),end],.012+r()*.009,trunk);
 for(let j=0;j<19;j++){let u=r(),c=b.map((v,i)=>T.MathUtils.lerp(v,end[i],u));let point=[c[0]+(r()-.5)*.43,c[1]+(r()-.5)*.4,c[2]+(r()-.5)*.45];leaves.push({p:point,s:.18+r()*.18,rx:r()*6.28,ry:r()*6.28,rz:r()*6.28,color:['#355c38','#527449','#6f8d45','#3a623e'][Math.floor(r()*4)]});if(j%2===0&&a>5){let center=[point[0]+(r()-.5)*.08,point[1]+.05,point[2]];for(let k=0;k<3;k++)flowers.push({p:[center[0]+.045*Math.cos(k*2.1),center[1]+.045*Math.sin(k*2.1),center[2]],s:.12+r()*.074,rx:r()*2.5,ry:r()*4,rz:k*2.1+r()*.45,color:['#c33877','#e65b96','#f494b5','#b9296b'][Math.floor(r()*4)]})}}
 }foliage(p,leaves);foliage(p,flowers,true)}
function shrub(p,x,z,s=1){pot(p,x,z,s);let leaves=[],r=rng(Math.round((x+5)*323+z*55));for(let i=0;i<155;i++){let a=r()*Math.PI*2,u=r(),h=.62+u*.8,rad=(.12+.29*Math.sin(u*Math.PI))*s;leaves.push({p:[x+Math.cos(a)*rad*r(),h*s,z+Math.sin(a)*rad*r()],s:(.10+r()*.11)*s,rx:r()*6.28,ry:r()*6.28,rz:r()*6.28,color:['#3f683e','#6d8b4d','#496c44'][Math.floor(r()*3)]})}foliage(p,leaves)}
export function buildPremium(p){
 const wall=plaster(),wood=woodmat(),floor=stones();p.userData.wetMaterials=[floor];p.userData.weatherBounds={x:5.1,z:12.0,centerZ:-4.7};p.userData.outdoor=true;
 box(p,0,-.18,0,7,.34,15.7,mat('#626965'));let ground=mesh(p,new T.PlaneGeometry(6.1,15.4),floor,0,.005,0);ground.rotation.x=-Math.PI/2;ground.castShadow=false;
 for(let side of [-1,1])for(let i=0;i<3;i++){let z=4.9-i*4.95,h=4.8+(i%2)*.65;let g=group(p,side*3.12,0,z);g.rotation.y=side===-1?Math.PI/2:-Math.PI/2;box(g,0,h/2,0,4.98,h,.70,wall);box(g,0,h+.04,.04,5.04,.14,.90,mat('#e5ded0'));box(g,0,.13,.39,4.98,.24,.08,sand);
 let dx=i%2?.9:-.8;door(g,dx,0,.36,1.08,2.34,wood);grille(g,-dx,3.61,.42,1.08,1.34);grille(g,dx,3.65,.42,.96,1.19);lantern(g,dx+1.0,2.65,.44);
 }
 archway(p,2.78,wall);archway(p,-3.95,wall);
 // Real opening through the rear wall. The hinge remains independent of static GPU batches.
 let back=group(p,0,0,-7.5),openW=1.68,openH=2.75,r=openW/2,cy=openH-r;
 let archWall=new T.Shape();archWall.moveTo(-3.05,0);archWall.lineTo(-r,0);archWall.lineTo(-r,cy);for(let i=1;i<=36;i++){let a=Math.PI-i*Math.PI/36;archWall.lineTo(r*Math.cos(a),cy+r*Math.sin(a))}archWall.lineTo(r,0);archWall.lineTo(3.05,0);archWall.lineTo(3.05,5);archWall.lineTo(-3.05,5);archWall.closePath();mesh(back,new T.ExtrudeGeometry(archWall,{depth:.58,bevelEnabled:false}),wall,0,0,-.29);
 const hinge=group(back,-r,0,.31);
 archPanel(hinge,openW-.035,openH-.025,.12,wood,r,0,0);for(let i=-1;i<=1;i++){let x=r+i*.42;for(let j=0;j<3;j++){let yy=.53+j*.53;ring(hinge,x,yy,.15,.13,iron);ring(hinge,x,yy,.165,.047,brass)}}
 ring(hinge,1.38,1.03,.18,.075,brass);box(hinge,1.38,1.15,.15,.09,.10,.06,brass);grille(back,-1.64,3.65,.38,1.1,1.2);grille(back,1.64,3.65,.38,1.1,1.2);
 p.userData.animated=[hinge];p.userData.door={hinge,open:false,amount:0,front:[.30,-6.64],back:[.30,-8.16],wallZ:-7.5};
 // A larger connected courtyard beyond the working door, with furniture and a fountain.
 box(p,0,-.16,-12.1,10.4,.32,9.45,mat('#676d66'));let patioGround=mesh(p,new T.PlaneGeometry(10.1,9.35),floor,0,.007,-12.1);patioGround.rotation.x=-Math.PI/2;patioGround.castShadow=false;
 for(let x of [-5.13,5.13]){let fac=group(p,x,0,-12.15);fac.rotation.y=x<0?Math.PI/2:-Math.PI/2;box(fac,0,1.95,0,9.35,3.9,.46,wall);for(let z of [-2.7,2.7]){door(fac,z,0,.26,1.13,2.43,wood);grille(fac,z,3.11,.31,.97,1.12)}box(fac,0,3.94,0,9.4,.15,.68,sand)}
 let far=group(p,0,0,-16.92);box(far,0,2.05,0,10.3,4.1,.48,wall);door(far,0,0,.28,1.5,2.6,wood);grille(far,-2.8,2.32,.29,1.27,1.64);grille(far,2.8,2.32,.29,1.27,1.64);
 for(let x of [-4.88,4.88])box(p,x,1.6,-7.5,3.25,3.2,.54,wall);
 // Seats face the open courtyard, with independent places for a group.
 function bench(x,z,yaw){let g=group(p,x,0,z);g.rotation.y=yaw;let seat=mat('#a58a67',.65);for(let j=0;j<4;j++)box(g,0,.47,-.22+j*.15,2.3,.085,.13,seat);for(let k of [-.93,.93]){box(g,k,.23,0,.11,.43,.48,iron);line(g,[k,.46,-.25],[k,1.04,-.31],.045,iron)}for(let j=0;j<3;j++)box(g,0,.64+j*.15,-.29,2.30,.12,.08,seat);for(let k of [-1.06,1.06]){line(g,[k,.49,0],[k,.74,0],.034,iron);line(g,[k,.74,0],[k,.74,-.30],.034,iron)}}
 bench(-3.15,-12.6,Math.PI/2);bench(3.18,-12.6,-Math.PI/2);
 let fountain=group(p,0,0,-14.35);let bowl=mesh(fountain,new T.CylinderGeometry(.87,.75,.37,32),sand,0,.19,0);mesh(fountain,new T.CylinderGeometry(.77,.77,.035,32),mat('#6a9eac',.19,.25),0,.39,0);mesh(fountain,new T.CylinderGeometry(.18,.39,.64,24),sand,0,.57,0);mesh(fountain,new T.CylinderGeometry(.43,.23,.12,24),sand,0,.94,0);mesh(fountain,new T.CylinderGeometry(.37,.37,.03,24),mat('#92c2cb',.22,.17),0,1.02,0);
 for(let [x,z,ss] of [[-4.5,-9.0,1.15],[4.48,-9.0,1.15],[-4.52,-15.8,.95],[4.52,-15.8,.95],[-2.7,-16.15,1.0],[2.7,-16.15,1.0]])shrub(p,x,z,ss);
 vine(p,-4.6,-10.1,1);vine(p,4.6,-15.1,-1);
 // Stone staircase on the right, outside the main pedestrian lane.
 for(let i=0;i<13;i++){let h=(i+1)*.14;box(p,2.45,h/2,1.65-i*.255,1.03,h,.265,sand);let z=1.65-i*.255;line(p,[1.89,h,z],[1.89,h+.68,z],.027,iron);if(i>0)line(p,[1.89,h-.14+.68,z+.255],[1.89,h+.68,z],.034,iron)}
 box(p,2.45,.92,-1.95,1.03,1.84,.82,sand);let upper=group(p,2.96,1.84,-1.94);upper.rotation.y=-Math.PI/2;door(upper,0,0,0,.80,1.76,wood);line(p,[1.89,1.82,-1.42],[1.89,2.42,-2.15],.033,iron);
 for(let [x,z,s] of [[-2.48,5.2,1.12],[2.57,4.6,.88],[-2.53,.35,.95],[-2.58,-2.0,.78],[2.48,-3.0,1.05],[-2.55,-5.3,.98],[2.37,-6.2,.86]])shrub(p,x,z,s);
 vine(p,-2.51,4.55,1);vine(p,2.6,-3.1,-1);vine(p,-2.56,-.8,1);
 // Terra-cotta jars and tiny ornamental paving at the foot of the walls.
 for(let [x,z,s] of [[-2.51,6.3,1.18],[-2.15,6.54,.63],[2.60,5.4,.95],[-2.51,-6.65,.64]])pot(p,x,z,s);
}
