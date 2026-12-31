import * as THREE from 'three';
import { productMesh } from './models/products.js';
import { PRODUCTS } from './data.js';

// Same meshes and label artwork as in the store. Draw only on selection or drag.
export function productStudio(renderer,canvas,size=428) {
  const R=renderer.r, scene=new THREE.Scene(), pivot=new THREE.Group();
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,.03,30);
  const rt=new THREE.WebGLRenderTarget(size,size,{samples:R.capabilities.isWebGL2?4:0});
  rt.texture.colorSpace=THREE.SRGBColorSpace;
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d'), img=ctx.createImageData(size,size),raw=new Uint8Array(img.data.length);
  cam.position.set(0,0,6);cam.lookAt(0,0,0);
  scene.environment=renderer.envTex||null;
  const sun=new THREE.DirectionalLight(0xfff2e0,1.16),rim=new THREE.DirectionalLight(0xffefd3,.75);
  sun.position.set(-3,5,4);rim.position.set(3,4,-3);
  scene.add(pivot,sun,rim,new THREE.HemisphereLight(0xfffaff,0xffe5de,renderer.envTex ? .26 : 1.55));
  let base=1, id, tilt=0, yaw=0;
  function draw(pid, dx=0,dy=0,zoom=1){
    const p=PRODUCTS[pid];
    if(pid!==id){
      id=pid; pivot.clear();
      const mesh=productMesh(pid);
      const bounds=new THREE.Box3().setFromObject(mesh), dim=bounds.getSize(new THREE.Vector3());
      mesh.position.copy(bounds.getCenter(new THREE.Vector3())).multiplyScalar(-1);pivot.add(mesh);
      tilt=dim.y<dim.z*.61 ? .88 : dim.y<dim.z*1.2 ? .39 : .165;
      if(['bread','tuna','yogurt','icecream','noodle','baguette'].includes(id))tilt=.29;
      yaw=-.34;
      base=1.84/Math.max(dim.x+.26*dim.z,dim.y+.17*dim.z,dim.z+.15*dim.x);
    }
    yaw+=dx;tilt=THREE.MathUtils.clamp(tilt+dy,-1.45,1.55);
    pivot.rotation.set(tilt,yaw,0,'XYZ');pivot.scale.setScalar(base*zoom);
    const old=R.getRenderTarget(),color=R.getClearColor(new THREE.Color()),alpha=R.getClearAlpha();
    try{
      R.setRenderTarget(rt);R.setClearColor(0,0);R.render(scene,cam);
      R.readRenderTargetPixels(rt,0,0,size,size,raw);
    }finally{R.setRenderTarget(old);R.setClearColor(color,alpha)}
    for(let j=0;j<size;j++)img.data.set(raw.subarray(j*size*4,(j+1)*size*4),(size-1-j)*size*4);
    ctx.putImageData(img,0,0);
  }
  return {draw,dispose:()=>{pivot.clear();rt.dispose()}};
}
