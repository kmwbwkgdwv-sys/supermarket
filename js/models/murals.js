import { canvasTex, FONT } from '../textures.js';

// Three screen-printed panels shared by all bays, including warehouse dividers.
const cache=[];
export function mural(i){
  return cache[i] ||= canvasTex(1024,384,(c,w,h)=>{
    const paper='#fff0ca',yellow='#ffcc55',milk='#fffbec',orange='#ef5328',ink='#114942';
    const [bg,title,accent,sub]=[
      ['#106c63','Fresh Picks','#ffb533','FRUIT & VEGETABLES'],
      ['#a33c23','Bakery',yellow,'BREAD & PASTRIES'],
      ['#22597b','Dairy', '#8be0cd','MILK & CHEESE']
    ][i];
    const oval=(x,y,a,b,color,angle=0)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);c.fill()};
    const rect=(x,y,a,b,r,color)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,a,b,r);c.fill()};
    const poly=(coords,color)=>{c.fillStyle=color;c.beginPath();coords.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill()};
    function text(t,x,y,color,size,weight=900,max=556){
      c.textAlign='center';c.fillStyle=color;c.font=weight+' '+size+'px '+FONT;c.fillText(t,x,y,max);
    }
    const spark=(x,y,s,color)=>poly([[x-s,y],[x-s*.24,y-s*.24],[x,y-s],[x+s*.24,y-s*.24],[x+s,y],[x+s*.24,y+s*.24],[x,y+s],[x-s*.24,y+s*.24]],color);
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=64)oval(x+(y%128?32:0),y+20,2,2,'#fff2');
    for(const x of [6,w-6])rect(x-2,7,4,370,1,accent);
    for(const y of [8,h-8])rect(6,y-2,w-12,4,1,accent);
    oval(809,191,157,157,'#fff1');
    oval(805,315,140,11,'#0002');
    if(i===0){
      oval(815,204,113,111,'#f9821e');oval(801,193,103,99,'#ffac19');
      oval(769,139,26,9,'#ffda62',-.55);
      oval(766,74,48,21,'#74ae58',.44);oval(847,76,47,18,'#b6d95b',-.49);
      oval(870,250,78,78,'#ffb100');oval(870,250,70,70,paper);
      for(let k=0;k<9;k++){
        c.beginPath();c.moveTo(870,250);c.arc(870,250,63,k*.698+.042,(k+1)*.698-.042);c.fillStyle='#fa7625';c.fill();
      }
      oval(870,250,8,8,paper);
      oval(712,263,64,58,orange);oval(692,237,16,6,'#ffab72',-.5);
      for(let k=0;k<5;k++)oval(710+21*Math.cos(k*1.257),211+7*Math.sin(k*1.257),26,7,'#499344',k*1.257);
    }else if(i===1){
      c.save();c.translate(814,174);c.rotate(-.62);
      rect(-169,-64,338,128,68,'#d37729');rect(-169,-69,338,114,60,'#f7a942');
      for(let x=-90;x<145;x+=62){oval(x,-16,13,46,'#cb6523',.41);oval(x+5,-20,10,43,paper,.41)}
      c.restore();
      c.save();c.translate(839,239);c.rotate(.17);
      rect(-69,-36,138,122,16,'#cc6026');oval(0,-36,83,53,'#cc6026');
      rect(-61,-36,122,112,12,paper);oval(0,-36,74,44,paper);
      for(let k=0;k<22;k++)oval((k*47)%99-48,(k*71)%117-62,3,5,'#edbb6f',k*.7);
      c.restore();
    }else{
      c.save();c.translate(803,191);c.rotate(.12);
      rect(-91,-93,139,225,5,milk);rect(-91,-119,139,37,8,milk);
      poly([[-91,-91],[-54,-135],[85,-135],[48,-91]],'#a9d9da');
      rect(-55,-152,141,20,2,milk);
      poly([[48,-91],[85,-135],[85,99],[48,132]],'#82c0c2');
      rect(-91,-65,139,130,0,'#54a8b3');
      oval(-20,-6,51,51,paper);text('M',-20,12,ink,51);
      c.restore();
      poly([[814,247],[903,181],[970,228],[970,301],[814,319]],'#f49f26');
      poly([[814,247],[903,181],[970,228]],yellow);
      for(const [x,y] of [[847,277],[905,253],[931,281],[916,213],[888,300]])oval(x,y,10,8,'#d77721');
    }
    for(const [x,y,s] of [[99,82,11],[544,79,11],[587,276,23],[622,117,18],[937,59,18],[91,257,16]])spark(x,y,s,accent);
    text('M A R T   M A T E S',322,89,accent,32);
    text(title,322,203,milk,105);
    text(sub,322,248,paper,26,700);
    rect(193,273,258,64,32,paper);
    text('拡 張 予 定 地',322,317,bg,33);
  });
}
