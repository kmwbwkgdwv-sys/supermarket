import { h, modal } from './ui.js';
import { PRODUCTS_LIST,PRODUCTS,CATEGORIES,marketCost,marketPrice,productUnlocked,SKILLS } from './data.js';
import { productStudio } from './product-studio.js';
import { yen } from './util.js';

// One local module per department keeps all 115 WebPs in eight files. The
// images load on demand. No 3D rendering is needed for the order grid.
const albums=new Map();
export function productPic(id) {
  const p=PRODUCTS[id];
  if(!p)return h('span',{},'📦');
  const img=h('img',{class:'merch',alt:p.name,draggable:'false',onerror:()=>img.replaceWith(p.icon)});
  if(!albums.has(p.cat))albums.set(p.cat,import('../goods/'+p.cat+'.js').then(m=>m.default));
  albums.get(p.cat).then(album=>{img.src=album[id]}).catch(()=>img.replaceWith(p.icon));
  return img;
}

export function openCatalogue(app,id='soup',store=app.profile?.store) {
  const panel=h('div',{class:'inventory-grid'}),categories=h('div',{class:'tabs scroll inventory-tabs'});
  const image=h('canvas',{'aria-label':'商品をドラッグして回転'}),info=h('div',{class:'inventory-info'});
  const spin=h('div',{class:'inventory-stage'},image,h('span',{},'ドラッグで回転'));
  const view=productStudio(app.renderer,image,app.renderer.lite?300:452);
  const pane=h('div',{class:'inventory-detail'},spin,info);
  let running=0,ox=0,oy=0,sx=0,sy=0,ptr=null;
  function stop(){cancelAnimationFrame(running);running=0;sx=sy=0}
  const m=modal('商品図鑑　'+PRODUCTS_LIST.length+'品',[categories,h('div',{class:'inventory-body'},panel,pane)],{wide:true,cls:'inventory',onClose(){
    stop();view.dispose();window.removeEventListener('keydown',esc,true);app.catalogue=null;
  }});
  app.catalogue=m;
  function esc(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();m.close()}}
  window.addEventListener('keydown',esc,true);
  image.onpointerdown=e=>{ptr=e.pointerId;ox=e.clientX;oy=e.clientY;image.setPointerCapture(ptr)};
  image.onpointermove=e=>{
    if(e.pointerId!==ptr)return;
    sx+=(e.clientX-ox)*.014;sy+=(e.clientY-oy)*.014;ox=e.clientX;oy=e.clientY;
    if(!running)running=requestAnimationFrame(()=>{view.draw(id,sx,sy);running=0;sx=sy=0});
  };
  image.onlostpointercapture=()=>ptr=null;
  const places={dry:'常温棚',frozen:'冷凍ケース',chilled:'冷蔵ケース',bakery:'パン棚',produce:'青果台'};
  function select(p){
    stop();id=p.id;view.draw(id);
    for(const el of panel.children)el.classList.toggle('picked',el.dataset.pid===id);
    const status=store&&!productUnlocked(id,store.skills)?'解放条件　'+(SKILLS[p.lic]?.name||'商品スキル'):'1箱　'+p.qty+'個';
    info.replaceChildren(h('strong',{},p.name),h('div',{},p.place.map(s=>places[s]).join('・')),
      h('div',{class:'inventory-prices'},store?'仕入 '+yen(marketCost(store,id))+'　相場 '+yen(marketPrice(store,id)):'標準価格 '+yen(p.price)),h('div',{},status));
  }
  function group(p){
    for(const el of categories.children)el.classList.toggle('on',el.dataset.key===p.cat);
    panel.replaceChildren(...PRODUCTS_LIST.filter(o=>o.cat===p.cat).map(o=>
      h('button',{'data-pid':o.id,onclick:()=>select(o)},productPic(o.id),h('span',{},o.name))));
    panel.scrollTop=0;
    select(p);panel.querySelector('.picked').scrollIntoView({block:'nearest'});
    categories.querySelector('.on').scrollIntoView({block:'nearest',inline:'nearest'});
  }
  for(const [k,cat] of Object.entries(CATEGORIES))categories.append(h('button',{class:'tab','data-key':k,onclick:()=>group(PRODUCTS_LIST.find(o=>o.cat===k))},cat.name));
  group(PRODUCTS[id]);
}
