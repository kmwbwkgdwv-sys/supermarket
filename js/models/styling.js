// A curved patch follows the face even when the eyelids close.
import * as THREE from 'three';
import { canvasTex, shade } from '../textures.js';
import { mat, T, M, sph, torus, cyl, merge } from './geo.js';
const V = (x,y,z) => new THREE.Vector3(x,y,z);
const line = (pts,r,n=8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>V(...a))),n,r,5);
const paint = (g,geo,c) => { const m=M(geo, typeof c==='string'?mat(c,{r:.7}):c); g.add(m);return m; };
const eyes = new Map();
function expression({eyeColor:ink,eyes:kind}) {
  const key=kind+ink;
  if(eyes.has(key))return eyes.get(key);
  const tex=canvasTex(384,192,c=>{
    const oval=(x,y,w,h,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()};
    for(const s of [-1,1]){
      c.save();c.translate(192+s*96,96);c.rotate(kind==='angry'?-s*.32:kind==='sleepy'?s*.10:0);
      if(kind==='happy'||(kind==='wink'&&s===1)){
        c.lineCap='round';c.lineWidth=16;c.strokeStyle='#39212a';
        c.beginPath();c.moveTo(-48,16);c.quadraticCurveTo(0,-42,48,16);c.stroke();
      }else{
        const dot=kind==='dot', big=kind==='round'||kind==='sparkle';
        c.scale(big?1.06:1,kind==='sleepy'?.35:kind==='cool'?.64:big?1.09:.95);
        const w=dot?40:61;
        oval(0,-4,w+4,61,'#341e29');
        if(!dot)oval(0,2,w,56,'#fffaf0');
        const x=-s*(dot?0:7);
        const g=c.createLinearGradient(0,-52,0,58);
        g.addColorStop(0,'#241520');g.addColorStop(.48,ink);g.addColorStop(1,shade(ink,.25));
        oval(x,1,39,54,'#28191e');oval(x,2,34,49,g);
        oval(x,-6,23,35,'#211723');oval(x-12,-24,13,14,'#fff');oval(x+17,19,6,6,'#fff3cc');
        if(kind==='sparkle'){c.translate(x+12,-14);c.fillStyle='#fff';c.beginPath();for(let i=0;i<8;i++){let a=i*Math.PI/4,r=i%2?6:23;c.lineTo(r*Math.cos(a),r*Math.sin(a))}c.fill()}
      }c.restore();
    }
  });
  const m=new THREE.MeshBasicMaterial({map:tex,alphaTest:.48,toneMapped:false});eyes.set(key,m);return m;
}
const shapeX=y=>1-Math.pow(Math.max(0,-y/.25),2)*.135;
export function headGeo(small){
  const g=sph(.25,small?28:48,small?20:36),p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*shapeX(p.getY(i)));
  g.computeVertexNormals();return g;
}
export function makeEyes(av){
  const halves=[];
  for(const s of [-1,1]){
    const g=new THREE.PlaneGeometry(.139,.136,10,9),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*.5+(s>0?.5:0));
    g.translate(s*.091,0,0);halves.push(g);
  }
  const g=merge(halves),p=g.attributes.position,b=p.clone();
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),v=p.getY(i);
    for(const a of [p,b]){
      const y=(a===b?v*.095:v)-.006;
      a.setXYZ(i,x,y,Math.sqrt(.255**2-y*y-(x/shapeX(y))**2));
    }
  }
  g.morphAttributes.position=[b];
  return M(g,expression(av),false);
}
export function brows(g,av) {
  if(av.brow==='none')return;
  const c=shade(av.hairColor,-.11);
  for(const s of [-1,1]){
    const tilt=av.eyes==='angry'?.018:av.eyes==='sleepy'?-.013:.002;
    paint(g,line([[s*.049,.072-tilt,.237],[s*.087,.085,.222],[s*.125,.071+tilt,.209]],av.brow==='thick'?.014:.008),c);
  }
}
// Swept, tapered locks. The front hairline stays above the eyes.
function lock(points,r,d) {
  const path=new THREE.CatmullRomCurve3(points.map(a=>V(...a))),v=[],uv=[],idx=[];
  for(let i=0;i<=9;i++){
    const t=i/9,center=path.getPoint(t),dir=path.getTangent(t);
    const x=V(0,0,1).cross(dir).normalize(),z=dir.clone().cross(x);
    const k=Math.sqrt(Math.max(.002,Math.sin(Math.PI*(.15+.85*t))))*(1.1-.3*t);
    for(let j=0;j<=8;j++){
      const a=j*Math.PI/4;
      v.push(...center.clone().addScaledVector(x,r*k*Math.cos(a)).addScaledVector(z,d*k*Math.sin(a)).toArray());
      uv.push(j/8,1-t);let q=i*9+j;
      if(i&&j)idx.push(q-10,q-9,q,q-10,q,q-1);
    }
  }
  const g=new THREE.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
}
export function sculptHair(g,av,map,small) {
  const style=av.hair;
  if(style==='none')return;
  const hair=mat(av.hairColor,{map,r:.63}), tie=mat(av.hatColor,{r:.7});
  const add=(geo,c=hair)=>paint(g,geo,c);
  const under=['cap','beanie','chef','cowboy','tophat','witch','santa','kabuto','viking','mushroom','sombrero','pirate','propeller','onigiri'].includes(av.hat);
  const volume=style==='afro'&&!under;
  const bob=style==='bob',long=style==='long';
  const rows=small?8:13,N=small?28:44,verts=[],uv=[],index=[];
  for(let i=0;i<=rows;i++)for(let j=0;j<=N;j++){
    const a=j/N*2*Math.PI,face=Math.cos(a),t=i/rows;
    const edge=THREE.MathUtils.smoothstep(face,.24,.83);
    const border=THREE.MathUtils.lerp(bob||long?2.41:1.93-.37*face,under?1.19:1.035,edge);
    const theta=t*(border+.027*Math.sin(9*a));
    const r=.267+(volume?.062:0)+(bob?.011:0)+.004*Math.cos(a*11+t);
    const rho=r*Math.sin(theta),q=i*(N+1)+j;
    verts.push(rho*Math.sin(a),r*Math.cos(theta),rho*face-.01);
    uv.push(j/N*1,1-t);
    if(i&&j)index.push(q-N-2,q-1,q,q-N-2,q,q-N-1);
  }
  const cap=new THREE.BufferGeometry();cap.setIndex(index);cap.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));cap.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));cap.computeVertexNormals();add(cap);
  const bead=(x,y,z,w,h,d,rot=0,m)=>add(T(sph(1,small?9:14,small?7:10),x,y,z,0,0,rot,w,h,d),m);
  if(!under&&!volume&&style!=='mohawk'){
    const slant=style==='sidepart'||long;
    for(let i=-2;i<=2;i++){
      const x=i*.068;
      const y=.098+(i===0?.018:0)+(slant?.031*i:0);
      add(lock([[x*.55+(slant?-.09:.03),.245,.085],[x*.84+(slant?-.051:.02),.177,.201-Math.abs(i)*.013],[x,.135,.231-Math.abs(i)*.018],[x+(slant?.052:-.025),Math.max(y,.061),.246-Math.abs(i)*.021]],slant?.063:.054,.03));
    }
  }
  for(const s of [-1,1]){
    add(lock([[s*.135,.185,.071],[s*.19,.116,.13],[s*.203,.018,.123],[s*.214,bob||long?-.165:-.068,.103]],bob||long?.057:.039,.045));
  }
  if(long||bob){
    for(let i=-4;i<=4;i++){
      const a=i*.36,x=Math.sin(a),z=-Math.cos(a);
      add(lock([[x*.21,.106,z*.21],[x*.236,-.035,z*.237-.022],[x*.227,bob?-.157:-.307,z*.195-.056],[x*(bob?.19:.25),bob?-.22+.033*Math.cos(i):-.544+.035*Math.cos(2*i),z*.182-.041]],.084,.089));
    }
  }
  if(style==='ponytail'||style==='twintail')for(const s of style==='ponytail'?[0]:[-1,1]){
    const x=s*.24,z=s?-.07:-.242;
    bead(x,.064,z,.071,.073,.062,0,tie);
    add(lock([[x,.066,z],[x+s*.068,.057,z-.067],[x+s*.09,-.126,z-.102],[x+s*.118,-.324,z-.048],[x+s*.089,-.401,z-.101]],.086,.084));
  }
  if(style==='bun'&&!under) {bead(0,.208,-.158,.104,.062,.078,0,tie);bead(0,.267,-.19,.133,.119,.124)}
  if(!under&&['curly','afro','spiky','mohawk'].includes(style)){
    for(let i=0;i<(volume?30:17);i++){
      let a=i*2.39996,t=Math.acos(1-(i+.5)/(volume?31:20)),r=(volume?.319:.261);
      if(style==='mohawk'){if(i>8)break;a=0;t=.76-i*.32}
      let x=Math.sin(a)*Math.sin(t),y=Math.cos(t),z=Math.cos(a)*Math.sin(t);
      if(z>.54&&y<.53)continue;
      if(style==='spiky'||style==='mohawk')add(lock([[x*.21,y*.21,z*.21],[x*.279,y*.274,z*.274],[x*.346+.039,y*.35+.012,z*.344-.06]],.069,.069));
      else {const k=volume?.081:.062;bead(x*r,y*r,z*r-.026,k,k,k)}
    }
  }
}
export function badge(g,x,y,z,size,ink='#ff5c31'){
  const pts=[[-.7,-.5],[-.57,.49],[0,-.06],[.57,.49],[.7,-.5]];
  for(let i=1;i<pts.length;i++)paint(g,line(pts.slice(i-1,i+1).map(([u,v])=>[x+u*size,y+v*size,z]),.15*size,2),ink);
}
export function staffCap(g,c){
  const seam=shade(c,-.11);
  paint(g,T(new THREE.SphereGeometry(.279,28,12,0,6.284,0,Math.PI/2),0,.097,-.012,0,0,0,1,.805,1),c);
  paint(g,T(cyl(.282,.28,.024,28,true),0,.076,-.012),seam);
  paint(g,T(sph(1,24,10),0,.089,.219,-.06,0,0,.238,.018,.182),c);
  paint(g,T(sph(1,24,8),0,.082,.219,-.06,0,0,.238,.015,.181),seam);
  for(const s of [-1,1])paint(g,line([[0,.322,-.012],[s*.102,.301,.063],[s*.172,.234,.14],[s*.191,.104,.192]],.004),seam);
  paint(g,T(sph(.027,12,8),0,.322,-.012,0,0,0,1,.65,1),seam);
  paint(g,T(sph(.071,20,9),0,.187,.244,-.42,0,0,1,.92,.19),'#fff6d9');
  badge(g,0,.183,.272,.051,'#153d43');
}
