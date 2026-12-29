import * as T from 'three';
import {positions,polygons} from './head-anatomy.js?v=portrait10';
// Original procedural portrait. All features are geometry, not a photo or plane.
// Units are inherited from the existing articulated Hajjah character.
const G=(x,y,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2)-(((y-cy)/sy)**2));
const sq=x=>x*x, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const profiles=[[.015,.065,.072,-.015],[.065,.10,.10,0],[.11,.137,.128,.015],[.16,.17,.15,.015],[.22,.189,.171,.007],[.29,.202,.183,0],[.36,.208,.19,-.003],[.43,.204,.196,-.006],[.50,.195,.199,-.010],[.57,.176,.183,-.012],[.63,.137,.145,-.013],[.68,.065,.067,-.018],[.695,.001,.001,-.018]];
function profile(y){let i=0;while(i<profiles.length-2&&y>profiles[i+1][0])i++;let a=profiles[i],b=profiles[i+1],u=clamp((y-a[0])/(b[0]-a[0]),0,1);return a.slice(1).map((v,k)=>{let p=profiles[Math.max(0,i-1)][k+1],q=profiles[Math.min(profiles.length-1,i+2)][k+1],w=b[k+1];return .5*((2*v)+(-p+w)*u+(2*p-5*v+4*w-q)*u*u+(-p+3*v-3*w+q)*u*u*u)})}
function detail(x,y){let a=Math.abs(x),d=0,wr=0;
 d+=.048*G(x,y,0,.343,.041,.110)+.086*G(x,y,0,.282,.048,.043)+.030*G(a,y,.040,.267,.025,.024);
 d-=.035*G(a,y,.089,.389,.050,.046);d+=.024*G(a,y,.091,.445,.074,.033)+.030*G(a,y,.135,.318,.062,.044);
 d-=.018*G(a,y,.126,.23,.05,.065);d+=.018*G(a,y,.119,.13,.044,.044)+.024*G(x,y,0,.108,.096,.035);
 d+=.018*G(x,y,0,.185,.073,.047)-.013*G(x,y,0,.138,.076,.017);
 d-=.012*G(x,y,0,.223,.016,.032);
 // Curved forehead creases with raised shoulders, broken by expression.
 for(let i=0;i<5;i++){let yy=.478+i*.027-.26*x*x+.004*Math.sin(x*38+i*1.2),f=Math.exp(-sq(x/(.15-i*.007)));let w=Math.exp(-sq((y-yy)/.0026))*f;wr+=w;d-=.0041*w;d+=.0018*Math.exp(-sq((y-yy-.005)/.0035))*f}
 // Glabellar furrows, lower eyelid folds and fan lines at the temples.
 for(let i=0;i<2;i++){let w=Math.exp(-sq((a-.013-i*.014-.10*(y-.43))/.003))*G(0,y,0,.448,1,.036);wr+=w;d-=.005*w}
 for(let i=0;i<3;i++){let yy=.365-i*.014+.95*sq(a-.092)+.003*Math.sin(a*55+i);let w=Math.exp(-sq((y-yy)/.0029)-sq((a-.095)/.054));wr+=w;d-=.0045*w;d+=.002*Math.exp(-sq((y-yy+.006)/.004)-sq((a-.095)/.056))}
 for(let i=0;i<4;i++){let yy=.389+(a-.127)*(.33-i*.36)-i*.005;let w=Math.exp(-sq((y-yy)/.0028)-sq((a-.155)/.033));wr+=w;d-=.0035*w}
 // Nasolabial folds, jowls and vertical lip lines.
 let xx=.053+.35*(.265-y)+.019*Math.sin(clamp((.265-y)/.12,0,1)*Math.PI);
 for(let i=0;i<2;i++){let w=Math.exp(-sq((a-xx-i*.015)/.0039)-sq((y-.212)/.056));wr+=w;d-=.006*w;d+=.0028*Math.exp(-sq((a-xx+.009)/.005)-sq((y-.212)/.054))}
 for(let i=0;i<6;i++){let xx=(i-2.5)*.016;let w=Math.exp(-sq((x-xx-.003*Math.sin(y*55))/.0023)-sq((y-.196)/.019));wr+=w;d-=.0025*w}
 for(let i=0;i<3;i++){let yy=.088+i*.017+.35*x*x;let w=Math.exp(-sq((y-yy)/.0026)-sq(x/.085));wr+=w;d-=.003*w}
 let grain=Math.sin(x*840+Math.sin(y*710))*Math.sin(y*970+Math.sin(x*560));
 d+=.00065*grain;return [d,wr,grain];
}
function surface(x,y){const [rx,rz,cz]=profile(y);const c=Math.sqrt(Math.max(0,1-sq(x/rx)));return cz+rz*c+detail(x,y)[0]*Math.pow(c,.8)}
const mat=(c,r=.72)=>new T.MeshStandardMaterial({color:c,roughness:r});
const skin=mat('#c89d86'),lid=mat('#b58375'),crease=mat('#805a54'),lip=mat('#955e59'),dark=mat('#4b302b'),cloth=mat('#9a7853',.95),hair=mat('#59544f',.87);
function group(p,n,x=0,y=0,z=0){const g=new T.Group();g.name=n;g.position.set(x,y,z);p.add(g);return g}
function mesh(p,n,g,m){const a=new T.Mesh(g,m);a.name=n;p.add(a);return a}
const sphere=new T.SphereGeometry(1,32,20);
function ell(p,n,x,y,z,sx,sy,sz,m){let a=mesh(p,n,sphere,m);a.position.set(x,y,z);a.scale.set(sx,sy,sz);return a}
function curve(p,n,pts,r,m){return mesh(p,n,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),Math.max(16,pts.length*3),r,6,false),m)}
function grid(p,n,nu,nv,fn,m){const v=[],c=[],uv=[],idx=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){let a=fn(i/nu,j/nv);v.push(...a.slice(0,3));uv.push(i/nu,j/nv);if(a.length>3)c.push(...a.slice(3,6))}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){let a=j*(nu+1)+i,b=a+1,d=a+nu+1,e=d+1;idx.push(a,b,d,b,e,d)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(c.length)g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,n,g,m)}
function wrinkleFace(h){let base=new T.Color('#cba28b'),shade=new T.Color('#846053'),red=new T.Color('#ad736a'),light=new T.Color('#dfbca0'),color=new T.Color();let m=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.78,side:T.DoubleSide});
 grid(h,'head_skin_sculpt',256,288,(u,v)=>{let y=.015+.68*v,angle=u*Math.PI*2,[rx,rz,cz]=profile(y),x=rx*Math.sin(angle),c=Math.cos(angle),w=Math.pow(Math.max(0,c),.8),[d,wr,grain]=detail(x,y);let z=cz+rz*c+d*w;let blush=(G(Math.abs(x),y,.134,.31,.07,.043)*.36+G(x,y,0,.28,.052,.04)*.23)*w;let mottled=.07*(Math.sin(x*81+y*102)*Math.sin(y*92-x*48)+1);color.copy(base).lerp(red,blush).lerp(shade,clamp(wr*w*.15+mottled*.42+G(Math.abs(x),y,.09,.386,.05,.045)*.17*w,0,.52)).lerp(light,Math.max(0,grain)*.065);return [x,y,z,color.r,color.g,color.b]},m);
}
function eyes(h){for(let s of [-1,1]){let x=s*.088,y=.389,z=surface(x,y);let eye=group(h,s<0?'eye_L':'eye_R',x,y,z-.008);ell(eye,'white',0,0,0,.045,.025,.031,mat('#ded9cd',.35));ell(eye,'iris',0,-.001,.028,.016,.016,.006,mat('#606b63',.32));ell(eye,'pupil',0,-.001,.033,.007,.008,.003,mat('#202320',.25));ell(eye,'catchlight',-.005,.006,.036,.003,.003,.0018,mat('#fbf7e9',.16));
 for(let upper of [true,false]){let points=[];for(let i=0;i<=16;i++){let t=i/16,xx=x+(2*t-1)*.045,yy=y+(upper?1:-1)*Math.sin(Math.PI*t)*(upper?.019:.015)+.005*(2*t-1)*(-s),zz=Math.max(surface(xx,yy)+.002,z-.008+.027*Math.sin(t*Math.PI));points.push([xx,yy,zz])}curve(h,upper?'upper_lid':'lower_lid',points,upper?.0053:.0044,lid);if(upper)curve(h,'lash_line',points.map(([x,y,z])=>[x,y-.003,z+.002]),.0017,crease)}
 let brow=group(h,'eyebrow_'+(s<0?'L':'R'));for(let i=0;i<30;i++){let t=i/29,xx=s*(.038+.109*t),yy=.448+.009*Math.sin(t*Math.PI)-.013*t;let z=surface(xx,yy);curve(brow,'brow_hair',[[xx,yy-.008,z+.002],[xx+s*.003,yy+.002,z+.004],[xx+s*.006,yy+.008,z+.001]],.00095+(i%3)*.00018,hair)}
 }
}
function mouth(h){let y=.165,z=surface(0,y);let g=group(h,'mouth',0,y,z);let points=[];for(let i=0;i<=20;i++){let t=i/20,x=(t*2-1)*.059,dy=.002-.009*sq(2*t-1)+.002*Math.sin(t*Math.PI*2);points.push([x,dy,surface(x,y+dy)-z+.003])}
 curve(g,'lip_seam',points,.0026,dark);curve(g,'upper_lip',points.map(([x,y,z],i)=>[x,y+.004+.002*Math.sin(i/20*Math.PI),z+.001]),.0042,lip);curve(g,'lower_lip',points.map(([x,y,z])=>[x,y-.004,z+.001]),.005,lip);
 let opening=ell(g,'mouth_open',0,-.001,.005,.049,.005,.005,dark);opening.scale.y=.005;
 for(let s of [-1,1]){let x=s*.031,y=.253,z=surface(x,y);let n=ell(h,'nostril',x,y,z+.002,.012,.0045,.004,crease);n.rotation.z=s*.17}
}
function scarf(h){let m=new T.MeshStandardMaterial({color:0xffffff,roughness:.94,vertexColors:true,side:T.DoubleSide});let a=new T.Color('#95724e'),b=new T.Color('#c7a57c');
 // Outer hood, continuous folded cloth anchored behind and around the skull.
 grid(h,'hijab_hood',104,94,(u,v)=>{let y=-.18+.916*v;let headY=clamp(y,.015,.695);let [rx,rz,cz]=profile(headY);let open=y<.09?.56+(y+.18)*1.35:y>.57?.78-(y-.57)*3.9:.71+.10*Math.sin((y-.09)*6);open=Math.max(.10,open);let ang=open+(Math.PI*2-2*open)*u;let width=y<.08?.28-(y+.18)*.24:Math.max(.04,rx+.055);let depth=y<.08?.205:Math.max(.032,rz+.058);if(y>.68){width=.12*(1-(y-.68)/.06)+.005;depth=width*.92}let f=.012*Math.sin(ang*8+y*9)+.010*Math.sin(ang*15-y*16)+.005*Math.sin(ang*24+y*23),edge=Math.pow(Math.abs(u-.5)*2,12)*.022;let x=(width+f)*Math.sin(ang),z=(depth+f)*Math.cos(ang)-.023+edge;let col=a.clone().lerp(b,.38+.25*Math.sin(ang*8+y*9)+.12*Math.sin(ang*15-y*16));return [x,y,z,col.r,col.g,col.b]},m);
 // Front neck wrap with flowing layered folds. Face opening stays clear.
 grid(h,'hijab_wrap',110,62,(u,v)=>{let ang=(u-.5)*Math.PI*1.8,yy=-.23+.32*v+.034*Math.sin(ang*2+v*4),w=.31-.105*v;let x=w*Math.sin(ang),z=(.18+.025*v)*Math.cos(ang)+.015+.016*Math.sin(v*15+ang*2.8)+.006*Math.sin(v*29-ang*4);let col=a.clone().lerp(b,.44+.19*Math.sin(v*15+ang*2.8));return[x,yy,z,col.r,col.g,col.b]},m);
 // Thin, combed grey hair just inside opening, not a geometric cap.
 
}
// Catmull–Clark subdivision of the CC0 human topology; crease map applied afterward.
function decode(str,signed){let b=Uint8Array.from(atob(str),c=>c.charCodeAt(0));return signed?new Int16Array(b.buffer):new Uint16Array(b.buffer)}
function subdivide(v,f){let next=v.map(p=>p.clone()),fs=[],edges=new Map(),incident=v.map(()=>[]),ve=v.map(()=>[]);const edge=(a,b)=>a<b?a+':'+b:b+':'+a;
 for(let j=0;j<f.length;j++){let face=f[j],center=new T.Vector3();for(let a of face){center.add(v[a]);incident[a].push(j)}center.divideScalar(face.length);fs.push(center);for(let i=0;i<face.length;i++){let a=face[i],b=face[(i+1)%face.length],k=edge(a,b);if(!edges.has(k)){let e={a,b,faces:[]};edges.set(k,e);ve[a].push(e);ve[b].push(e)}edges.get(k).faces.push(j)}}
 for(let i=0;i<v.length;i++){let n=ve[i].length;if(!n)continue;let boundary=ve[i].filter(e=>e.faces.length===1);if(boundary.length){let a=v[i].clone().multiplyScalar(.75);for(let e of boundary)a.addScaledVector(v[e.a===i?e.b:e.a],.25/boundary.length);next[i]=a;continue}let F=new T.Vector3(),R=new T.Vector3();for(let j of incident[i])F.add(fs[j]);F.divideScalar(incident[i].length);for(let e of ve[i])R.add(v[e.a]).add(v[e.b]);R.divideScalar(2*n);next[i]=F.addScaledVector(R,2).addScaledVector(v[i],n-3).divideScalar(n)}
 const faceStart=next.length;next.push(...fs);for(let e of edges.values()){e.i=next.length;let p=v[e.a].clone().add(v[e.b]);if(e.faces.length===2)p.add(fs[e.faces[0]]).add(fs[e.faces[1]]).multiplyScalar(.25);else p.multiplyScalar(.5);next.push(p)}
 let out=[];for(let j=0;j<f.length;j++){let a=f[j];for(let i=0;i<a.length;i++)out.push([a[i],edges.get(edge(a[i],a[(i+1)%a.length])).i,faceStart+j,edges.get(edge(a[(i+a.length-1)%a.length],a[i])).i])}return[next,out]}
function anatomy(h){let raw=decode(positions,true),poly=decode(polygons,false),v=[],f=[];for(let i=0;i<raw.length;i+=3)v.push(new T.Vector3(raw[i]/20000,raw[i+1]/20000,raw[i+2]/20000));for(let i=0;i<poly.length;){let n=poly[i++];f.push(Array.from(poly.slice(i,i+n)));i+=n}
 [v,f]=subdivide(v,f);[v,f]=subdivide(v,f);let g=new T.BufferGeometry(),idx=[];for(let a of f)for(let k=1;k<a.length-1;k++)idx.push(a[0],a[k],a[k+1]);g.setAttribute('position',new T.Float32BufferAttribute(v.flatMap(p=>p.toArray()),3));g.setIndex(idx);g.computeVertexNormals();
 const norm=g.attributes.normal,pos=g.attributes.position,colors=[],base=new T.Color('#b28771'),red=new T.Color('#995f56'),shade=new T.Color('#624a42'),light=new T.Color('#d5ae91'),col=new T.Color();for(let i=0;i<v.length;i++){let {x,y,z}=v[i],nx=norm.getX(i),ny=norm.getY(i),nz=norm.getZ(i);let front=clamp((z-.035)/.1,0,1)*clamp(nz+.5,0,1);
 // Use wrinkle signal only, not the former procedural anatomy displacement.
 let [d,w,grain]=detail(x,y+.018);let w2=detail(x*1.15,y+.013)[1];let fw=0;for(let l=0;l<5;l++){let yy=.467+l*.027-.3*x*x+.004*Math.sin(x*31+l*.8);fw+=Math.exp(-sq((y-yy)/.005)-sq(x/(.15-l*.009)))}let wrinkle=(w*.65+w2*.35+fw*1.25)*front;let depth=-.0046*wrinkle+.0009*grain;pos.setXYZ(i,x+nx*depth,y+ny*depth,z+nz*depth);
 let eye=G(Math.abs(x),y,.087,.359,.048,.041)*.43;let cheeks=G(Math.abs(x),y,.145,.27,.058,.047)*.17;let lips=(G(x,y,0,.190,.063,.011)+G(x,y,0,.155,.058,.012))*.7*clamp((z-.19)/.045,0,1);let age=.5+.5*Math.sin(x*127+y*157)*Math.sin(y*108-x*83);let freckle=Math.pow(Math.max(0,Math.sin(x*523+y*337)*Math.cos(y*431-x*211)),7);
 col.copy(base).lerp(red,clamp((eye*.5+cheeks+lips*.93)*front,0,.7)).lerp(shade,clamp(wrinkle*.19+eye*.48*front+age*.09+freckle*.12,0,.55)).lerp(light,Math.max(0,grain)*.050);colors.push(col.r,col.g,col.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();let m=new T.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.82,side:T.DoubleSide});return mesh(h,'head_skin_anatomical',g,m)}
function anatomicalEyes(h,head){const ray=new T.Raycaster();head.updateWorldMatrix(true,false);const localRay=(x,y)=>{ray.set(head.localToWorld(new T.Vector3(x,y,1)),new T.Vector3(0,0,-1).applyQuaternion(head.getWorldQuaternion(new T.Quaternion())));let hit=ray.intersectObject(head)[0];return hit?head.worldToLocal(hit.point.clone()).z:.17};
 for(let s of [-1,1]){let x=s*.0865,y=.3602,z=.1561;let eye=group(h,s<0?'eye_L':'eye_R',x,y,z);ell(eye,'white',0,0,0,.044,.044,.047,mat('#d9cfc1',.32));ell(eye,'iris',0,-.001,.045,.0165,.0165,.006,mat('#524b38',.31));ell(eye,'pupil',0,-.001,.050,.007,.0075,.003,mat('#171a16',.25));ell(eye,'catchlight',-.005,.005,.053,.0024,.0024,.0014,mat('#fffbe8',.17));
 let brow=group(h,'eyebrow_'+(s<0?'L':'R'));for(let i=0;i<23;i++){let t=i/22,xx=s*(.037+.105*t),yy=.417+.015*Math.sin(t*Math.PI)-.013*t+.003*Math.sin(i*9);let zz=localRay(xx,yy);curve(brow,'brow_hair',[[xx,yy-.004,zz+.001],[xx+s*.003,yy+.002,localRay(xx+s*.003,yy+.002)+.001],[xx+s*.007,yy+.006,localRay(xx+s*.007,yy+.006)+.001]],.00075+(i%3)*.00016,hair)}
 }
 const mouth=group(h,'mouth',0,.176,localRay(0,.176));let open=ell(mouth,'mouth_open',0,0,-.009,.042,.005,.006,dark);open.scale.y=.005;open.visible=false;
 // Surface morph targets are driven by the same animator's mouth/eye controls.
 const g=head.geometry,p=g.attributes.position,delta=new Float32Array(p.count*3),smile=new Float32Array(p.count*3),blinkL=new Float32Array(p.count*3),blinkR=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);let a=G(x,y,0,.176,.070,.047)*clamp((z-.15)/.06,0,1);delta[i*3+1]=y<.176?-.028*a:.007*a;smile[i*3+1]=.023*a*clamp(Math.abs(x)/.055,0,1);for(let side of [-1,1]){let b=G(x,y,side*.0865,.3602,.05,.031)*clamp((z-.13)/.05,0,1);(side<0?blinkL:blinkR)[i*3+1]=-(y-.3602)*b*1.05}}
 g.morphAttributes.position=[delta,smile,blinkL,blinkR].map(a=>new T.Float32BufferAttribute(a,3));g.morphTargetsRelative=true;head.updateMorphTargets();head.onBeforeRender=()=>{const m=head.morphTargetInfluences;m[0]=clamp((open.scale.y-.005)/.079,0,1);m[1]=clamp((mouth.scale.x-1)/.18,-1,1);m[2]=clamp(1-h.getObjectByName('eye_L').scale.y/.94,0,1);m[3]=clamp(1-h.getObjectByName('eye_R').scale.y/.94,0,1)};
 // Swept grey hairline, conforming to the actual forehead geometry.
 const grey=new T.Color('#5a5652'),silver=new T.Color('#a19c94');
 let hairMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide});
 grid(h,'grey_hairline',36,7,(u,v)=>{let x=(u*2-1)*.169,a=Math.abs(x)/.169;let y=(.583-.087*a*a)*(1-v)+(.655-.086*a*a)*v;let z=localRay(x,y)+.004;let streak=.25+.25*Math.sin(160*x+v*6*Math.sign(x))+.12*Math.sin(387*x+2*v);let col=grey.clone().lerp(silver,clamp(streak,0,.7));return[x,y,z,col.r,col.g,col.b]},hairMat);
 return localRay}
export function upgradeHajjah(model){const h=model.getObjectByName('head');if(!h)return false;h.clear();let head=anatomy(h);anatomicalEyes(h,head);scarf(h);h.userData.portrait='CC0 anatomical sculpt v10';return true}
