import * as THREE from 'three';
import { Character,defaultAvatar } from './models/character.js';
import { productMesh } from './models/products.js';
import { T, M, mat, smat, rbox, box, plane, cyl, sph, add, bakeGroup } from './models/geo.js';
import { tex, surf,canvasTex, FONT } from './textures.js';

// Separate display counter for the title. This never spawns items in a saved store.
export function storefront(renderer) {
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(31,1,.02,20);
  const bg=new THREE.Color('#ffebc7');
  scene.background=bg;scene.fog=new THREE.Fog(bg,2.83,5.65);
  scene.environment=renderer.envTex||null;
  const key=new THREE.DirectionalLight(0xffead0,2.01),rim=new THREE.DirectionalLight(0xffedb9,2.7);
  key.position.set(-3,5,3.2);rim.position.set(2,3,-2);
  scene.add(key,rim,new THREE.HemisphereLight(0xfffafa,0xffd8b7,renderer.lite?1.79:.81));
  const props=new THREE.Group(),teal=mat('#11766b'),cream=mat('#fff0cd'),orange=mat('#ea5528'),wood=smat(surf('wood'),'#ffdeac',{r:.7});
  // Tilework and shelving in the background
  add(props,box(9,5,.1),teal,0,0,-3);
  add(props,box(9,.58,.1),mat('#007260'),0,1.78,-2.47);
  add(props,box(9,.035,.12),cream,0,1.85,-2.45);
  const rack=canvasTex(1024,384,(c,w,h)=>{
    c.fillStyle='#7d6450';c.fillRect(0,0,w,h);
    const inks=['#004f63','#ce3c17','#ffa714','#578951','#fffed5','#e1584c','#34a78b','#faaf58'];
    for(let i=0;i<3;i++){
      const y=i*126;
      for(let j=0;j<26;j++){
        const x=j*40, ink=inks[(Math.floor(j/4)+i*3)%8],bottle=(Math.floor(j/4)+i)%3===1;
        const a=76+Math.sin(Math.floor(j/4)*3+i)*13;
        c.fillStyle=ink;
        if(bottle){c.fillRect(x+12,y+8,14,34);c.beginPath();c.roundRect(x+3,y+27,34,80,14);c.fill()}
        else c.fillRect(x+2,y+106-a,36,a);
        c.fillStyle='#fcedc0';c.fillRect(x+3,y+56,34,27);
        c.fillStyle=ink;c.beginPath();c.arc(x+20,y+69,10,0,7);c.fill();
        c.fillStyle='#fff6';c.fillRect(x+8,y+40,5,60);
      }
      c.fillStyle='#fdf0c7';c.fillRect(0,y+107,w,17);
      c.fillStyle='#ff8242';c.fillRect(0,y+121,w,5);
    }
  });
  for(let j=-2;j<2;j++){
    add(props,plane(3,1.27),mat('#ffffff',{map:rack}),1.5+j*3,.98,-2.31);
    add(props,box(.11,2.14,.18),wood,j*3,0,-2.26);
  }
  for(let j=-7;j<8;j++){
    const col=j%2?cream:orange;
    add(props,T(box(.333,.095,.68),0,0,0,.47),col,j*.33,2.12,-1.42);
    add(props,rbox(.332,.169,.07,.034,1),col,j*.33,1.92,-1.118);
  }
  for(const x of [-1,.93]){
    add(props,cyl(.008,.008,.85,8),teal,x,1.89,-.89);
    add(props,cyl(.052,.136,.093,24),teal,x,1.798,-.89);
    add(props,T(sph(.086),0,0,0,0,0,0,1,.62,1),mat('#ffefc1',{e:0xffd778,ei:.95}),x,1.812,-.89);
  }
  const height=.898;
  add(props,rbox(6,.096,.785,.024,2),wood,0,height-.096,.531);
  add(props,box(6,.86,.11),teal,0,-.055,.823);
  for(let i=-15;i<15;i++)add(props,box(.012,.84,.028),mat('#439084'),i*.11,-.05,.878);
  const shadow=new THREE.MeshBasicMaterial({map:tex('blob'),transparent:true,depthWrite:false,color:0x562f1c,opacity:.75});
  function goods(pid,x,z,k,yaw=0,lean=0,dy=0){
    const model=productMesh(pid,k);
    model.position.set(x,height+dy,z);model.rotation.set(0,yaw,lean);
    scene.add(model);
    const bb=new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
    if(!dy)add(props,T(plane(bb.x*1.68,bb.z*1.82),0,0,0,-Math.PI/2),shadow,x,height+.002,z);
  }
  goods('cereal',-.64,.38,1.12,.28);
  goods('milk',-.45,.45,1.16,.18);
  goods('soup',-.574,.59,1.42,.11);
  goods('chips',-.293,.512,1.09,.14,-.092);
  goods('apple',-.423,.641,1.25,.43);
  goods('mikan',-.33,.66,1.34);
  goods('apple',-.228,.642,1.19,-.43);
  goods('croissant',-.047,.635,1.35,-.26);
  goods('donut',.079,.55,1.4,.28);
  goods('ojuice',.194,.404,1.04,-.16);
  const basket=basketMesh('#df381c',true);
  basket.position.set(.455,height+.296,.458);basket.rotation.y=-.19;basket.scale.setScalar(1.24);scene.add(basket);
  add(props,T(plane(.756,.47),0,0,0,-Math.PI/2),shadow,.45,height+.002,.478);
  goods('baguette',.557,.441,1.19,-.2,1.31,.27);goods('cabbage',.388,.45,1.25,0,0,.108);
  goods('pineapple',.514,.38,1.03,0,-.12,.09);goods('tomato',.465,.53,1.38,0,0,.136);
  goods('grapes',.291,.66,.91,-.4);
  const still=bakeGroup(props);scene.add(still);
  const partner=new Character({...defaultAvatar(),skin:'#ffe0c4',eyes:'happy',mouth:'grin',hair:'bob',hairColor:'#572921',hat:'sprout',topColor:'#e35226',height:.967},{lite:renderer.lite});
  partner.root.position.set(.333,0,-.069);partner.root.rotation.y=-.32;partner.anim='wave';scene.add(partner.root);
  for(let i=0;i<7;i++)partner.update(.05);
  let hero,sig,t=0;
  return (av,dt)=>{
    t+=dt;
    const code=JSON.stringify(av);
    if(!hero||sig!==code){
      hero?.dispose();sig=code;hero=new Character(av||defaultAvatar(),{lite:renderer.lite});
      hero.root.position.set(-.222,0,0);hero.root.rotation.y=.15;
      scene.add(hero.root);
    }
    const w=renderer.canvas.clientWidth,h=renderer.canvas.clientHeight;
    const ratio=w/Math.max(1,h);
    const height=hero.av.height;
    hero.root.position.y=(1-height)*1.25;
    hero.update(dt);partner.update(dt);
    partner.shoulderR.rotation.z=2.51+.053*Math.sin(t*4);
    partner.elbowR.rotation.z=.955+.32*Math.sin(t*5);
    partner.neck.rotation.z=.105+Math.cos(t*1.5)*.043;
    hero.neck.rotation.y=-.09+Math.sin(t*.75)*.135;
    hero.neck.rotation.z=.024+.047*Math.sin(t);
    hero.shoulderL.rotation.z=-.25;hero.shoulderR.rotation.z=.19;
    const z=Math.max(2.42,4.5/ratio);
    cam.position.set(.016*Math.sin(t*.5),1.436,z);
    cam.lookAt(.042,1.295,0);
    cam.setViewOffset(w,h,-w*.203,0,w,h);
    renderer.r.render(scene,cam);
  };
}

// Slotted molded shopping basket. Its origin is the grip, so the goods and
// hinged handles stay together during reach and walk animations.
export function basketMesh(color='#e64228',display=false){
  const g=new THREE.Group(),red=mat(color,{r:.39}),dark=mat('#20303a',{r:.45}),trim=mat('#fff1d4');
  const bar=(w,h,d,x,y,z,m=red)=>add(g,box(w,h,d),m,x,y,z);
  bar(.32,.017,.21,0,-.239,0);
  for(const s of [-1,1]){
    for(let j=-6;j<=6;j++)bar(.011,.121,.011,j*.025,-.226,s*.102);
    for(let j=-3;j<=3;j++)bar(.012,.119,.013,s*.155,-.226,j*.026);
    for(const y of [-.222,-.177,-.14,-.116]){
      bar(.322,.01,.012,0,y,s*.103);bar(.012,.01,.206,s*.155,y,0);
    }
    bar(.346,.024,.017,0,-.121,s*.107);bar(.016,.024,.221,s*.164,-.121,0);
    const arc=M(T(new THREE.TorusGeometry(.134,.008,6,20,Math.PI),0,-.099,s*.069,display?-s*1.54:-s*.54,0,0,1,.86,1),dark);
    if(display){arc.position.z=s*.015;arc.scale.z=.39;arc.position.y=.008}
    g.add(arc);
    bar(.081,.04,.007,0,-.183,s*.111,trim);
    bar(.054,.011,.008,0,-.169,s*.112,red);
  }
  const basket=bakeGroup(g);basket.rotation.y=Math.PI/2;return basket;
}
