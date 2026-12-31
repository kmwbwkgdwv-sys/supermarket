// Label artwork in print coordinates. The center panel faces the aisle.
const designs={
  soup:['#d42822','#fff3bd','TOMATO','スープ','tomato'],tuna:['#0867a6','#fff2bf','TUNA','まぐろ油漬','fish'],
  pasta:['#173c39','#efb840','PASTA','Spaghetti','pasta'],chips:['#ffc62e','#a91820','Chips!','うすしお味','chips'],
  cookies:['#66301b','#ffda98','Cookies','チョコチップ','cookie'],cereal:['#ff7028','#592644','SUNNY','フルーツグラノーラ','flakes'],
  ketchup:['#a6101c','#ffefcc','Tomato','ケチャップ','tomato'],jam:['#bd1244','#fff0d2','Berry','いちごジャム','berry'],
  noodle:['#faeace','#c5171b','熱々麺','しょうゆ味','bowl'],ramen:['#b3221f','#ffd477','生風麺','しょうゆラーメン','bowl'],
  rice:['#fbf4dd','#154d47','白 雪','国産こしひかり','rice'],flour:['#f8ecce','#174798','小麦粉','薄力粉','wheat'],
  sugar:['#ffe3ec','#a51a57','しろゆき','上白糖','sugar'],soy:['#341719','#ffdc89','醤 油','本醸造','wheat'],
  water:['#c5f4ff','#064f8a','天然水','SNOW PEAK','alps'],sparkling:['#0959ac','#ebffff','SPARK','強炭酸水','bubble'],
  sports:['#194ec5','#f7ffca','AQUA','ION DRINK','bubble'],energy:['#121a28','#caff39','VOLT','ENERGY','bolt'],
  tea:['#255142','#fbecba','緑 茶','一番摘み','tea'],greentea:['#dcf59d','#124935','茶の里','深蒸し緑茶','tea'],
  coffee:['#181821','#efc36b','BLACK','ROAST COFFEE','bean'],beer:['#ffc655','#222b41','GOLD','PREMIUM BEER','wheat'],
  soda:['#0088ad','#fffbd1','POP!','メロンソーダ','bubble'],cola:['#c00623','#fff8e6','Cola','ORIGINAL','bubble'],
  highball:['#fff1b9','#402625','HIGHBALL','ハイボール','citrus'],ojuice:['#ff9e16','#a62116','ORANGE','みかん果汁','citrus'],
  milktea:['#693931','#ffeac2','Royal Tea','ミルクティー','tea'],milk:['#edfcfa','#134993','牛 乳','MORNING MILK','farm'],
  cream:['#ceeef6','#2e4373','Cream','生クリーム','farm'],yogurt:['#12588c','#fffbed','ふわり','ヨーグルト','farm'],
  choco:['#321829','#f0c072','CACAO','ショコラ','bean'],icecream:['#ffd6dc','#982242','Gelato','いちごミルク','berry'],
  pizza:['#116855','#fff4d2','NAPOLI','マルゲリータ','pizza'],fries:['#d52520','#ffe082','FRIES','フライドポテト','fries'],
  gyoza:['#ffe2a5','#ba261b','餃子王','焼き餃子','gyoza'],udon:['#f4ebdb','#1c3a67','讃岐','うどん','bowl'],
  curry:['#883119','#ffd578','CURRY','こく旨 中辛','curry'],retort:['#391819','#f8bb3f','極カレー','濃厚仕立て','curry'],
  gummy:['#892aa0','#ffefd9','ぷにっ','ぶどうグミ','grapes'],peanut:['#652b16','#ffce7a','NUTS','香ばしピーナッツ','nuts'],
  popcorn:['#c7192d','#fffbcb','POP!','ポップコーン','corn'],senbei:['#ffdbaa','#77221b','手 焼','おせんべい','cracker'],
  honey:['#ffb009','#57241b','HONEY','はちみつ','honey'],sake:['#fff9e1','#101934','純 米','吟醸酒','rice'],
  shampoo:['#73379c','#ffeecc','Kirara','SHAMPOO','flower'],softener:['#eb90b6','#73214e','Fleur','柔軟剤','flower'],
  detergent:['#1236a2','#ffffff','Wash','洗たく洗剤','bubble'],dishsoap:['#c6f6c5','#0b5944','CLEAN','食器用洗剤','citrus'],
  toothpaste:['#087cb2','#fcfff7','White','薬用ハミガキ','bubble'],battery:['#212631','#ffe242','POWER','アルカリ乾電池','bolt'],
  wine:['#fbeccd','#561928','Château','ROUGE','grapes'],champagne:['#182c24','#f8d285','BRUT','SPARKLING','grapes'],
  tissue:['#cbe7f6','#29407d','ふんわり','ティッシュ','flower'],furikake:['#005c43','#feefa5','のりたま','ふりかけ','rice'],
  frozenveg:['#1c8157','#fff6b7','VEGGIE','ミックス野菜','veg'],takoyaki:['#d43014','#fff2d5','たこ焼','大阪名物','octo'],
  karaage:['#fdc122','#a71112','唐揚げ','しょうゆ仕立て','chicken'],shrimp:['#146699','#fff2d2','えび','ぷりぷり海老','shrimp'],
  icebar:['#00a2c2','#102a5a','ICE POP','ソーダ味','ice'],kakigori:['#dcf9ff','#074e93','氷','いちご味','ice'],
  oil:['#ffe7a2','#205438','GOLDEN','サラダ油','flower'],candy:['#eb2460','#fff5ca','Candy','フルーツアソート','candy'],
};
const tau=Math.PI*2;
export function printLabel(c,w,h,p,variant,brand,net){
  const wrap=variant==='wrap',front=variant==='front',id=p.id;
  const [bg,fg,title,desc,motif]=designs[id]||[p.cat==='premium'?'#1b2130':'#fff6dc',p.cat==='premium'?'#fadd88':'#222c39',brand,p.name,'seal'];
  const W=wrap?832:256,H=320,white='#fff8e8',gold='#f9bf4c',red='#d72822',green='#137454';
  c.save();c.scale(w/W,h/H);c.translate(W/2,0);c.lineCap='round';c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';
  const box=(x,y,w,h,k,r=0)=>{c.fillStyle=k;c.beginPath();if(r&&c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fill()};
  const dot=(x,y,r,k,ry=r,a=0)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,r,ry,a,0,tau);c.fill()};
  const poly=(k,...v)=>{c.fillStyle=k;c.beginPath();for(let j=0;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);c.closePath();c.fill()};
  const stroke=(k,r,...v)=>{c.strokeStyle=k;c.lineWidth=r;c.beginPath();for(let j=0;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);c.stroke()};
  const word=(v,y,size,col=fg,max=219,font='sans-serif',x=0)=>{c.fillStyle=col;c.font='900 '+size+'px '+font;c.fillText(v,x,y,max)};
  const turn=(x,y,a,fn)=>{c.save();c.translate(x,y);c.rotate(a);fn();c.restore()};
  const leaf=(x,y,s,a)=>turn(x,y,a,()=>{dot(0,0,s, s>26?green:'#6caa38',s*.42);stroke('#a4d15c',2,-s,0,s*.55,0)});
  const star=(x,y,r,k)=>poly(k,x-r,y,x-3,y-3,x,y-r,x+3,y-3,x+r,y,x+3,y+3,x,y+r,x-3,y+3);
  const medallion=(x,y,r,k,t)=>{dot(x,y,r,k);word(t,y,r*.94,white,r*1.58,'sans-serif',x)};
  const chips=['chips','corn','cracker','cookie','candy','flakes','fries','chicken','veg','octo','nuts','ice'].includes(motif);
  box(-W/2,0,W,H,bg);
  if(chips){
    turn(0,190,0,()=>{for(let i=0;i<18;i++)turn(0,0,i*tau/18,()=>poly('#ffffff29',0,0,-22,-260,25,-260))});
    for(let i=0;i<12;i++)star(i*53%202-101,51+i*37%200,5+i%4,white);
  }else{
    for(let j=-W/2;j<W/2;j+=13)box(j,0,2,H,'#ffffff0b');
    for(const y of [10,304])box(-W/2,y,W,3,fg);
  }
  if(wrap){
    for(const s of [-1,1]){
      word(brand,82,27,fg,155,'serif',s*233);word(p.name,120,18,fg,152,'sans-serif',s*233);
      word(net,159,24,fg,149,'sans-serif',s*233);
      for(let i=0;i<6;i++)box(s*233-69,194+i*9,135-i%3*18,3,fg);
      box(s*340-30,52,60,193,white,6);
      for(let i=0;i<33;i++)box(s*340-23,65+i*5,46,1+i*13%4,'#201c21');
    }
  }
  if(motif==='seal'){
    box(-124,5,248,309,p.color);box(-116,16,232,287,bg);box(-109,24,218,4,fg);box(-109,292,218,4,fg);
    word('M A R T    M A T E S',60,17);word(title,128,67,fg,210,'serif');word(desc,206,39);word(net,263,24);
  }else{
    const burger=['bubble','bolt','alps','tea','bean','farm','rice','wheat','fish'].includes(motif);
    const fancy=['bean','grapes','wheat','rice','tea','flower'].includes(motif);
    if(motif==='alps'||motif==='rice'||motif==='farm'){
      dot(48,151,41,motif==='rice'?red:'#ffbc45');
      poly('#619fc0',-200,227,-70,142,-35,170,14,121,123,211,170,179,170,265,-200,265);
      poly('#fffeec',-33,167,14,120,57,160,24,144,10,155,2,147);
      dot(-86,247,170,motif==='alps'?'#277cb8':'#8ebd37',60,.15);
      dot(105,243,184,motif==='alps'?'#174d7d':green,47,-.11);
      if(motif==='farm'){
        box(-48,182,68,45,red);poly('#3f3030',-59,184,-12,148,33,184);box(-23,196,22,31,white);
        for(let j=0;j<4;j++){box(30+j*19,202,5,22,white);box(30,208,59,4,white)}
      }
      if(motif==='alps')for(let j=0;j<3;j++)stroke('#e4f2ff',3,-75+j*12,218+j*9,49-j*12,218+j*9);
    }else if(motif==='bubble'||motif==='bolt'){
      for(let i=0;i<30;i++){let x=i*61%293-138,y=i*71%290+20,r=i%11+4;dot(x,y,r,'#fff5');dot(x-2,y-3,2,'white')}
      if(motif==='bolt')poly(fg,15,44,-45,151,-6,151,-38,241,56,121,14,121,47,44);
      else {c.beginPath();c.moveTo(-162,181);c.bezierCurveTo(-33,83,30,182,164,85);c.lineTo(164,159);c.bezierCurveTo(34,179,-68,150,-162,240);c.fillStyle='#fff4';c.fill()}
    }else{
      turn(0,195,0,()=>{
        dot(4,47,80,'#2c040e2b',11);
        switch(motif){
          case 'fish': poly(white,27,0,90,-35,81,0,90,30);dot(-9,-2,70,white,35);dot(-53,-6,7,bg);poly(gold,-21,-34,15,-56,25,-30);stroke(bg,4,-26,-21,-20,0,-26,21);break;
          case 'tomato':case 'berry':
            for(let i=0;i<2;i++)turn(i?28:-29,i?7:0,i?.24:-.25,()=>{
              dot(0,0,43,white,45);dot(0,0,39,'#a50e16',41);dot(-3,-5,35,'#ff5031',34);
              if(motif==='berry')for(let j=0;j<13;j++)dot(j*17%48-24,j*19%51-21,2,'#ffe763',3);
              dot(-15,-18,9,'#ffe9a580',6,-.6);leaf(-9,-36,21,.35);leaf(10,-36,22,-.59);
            });break;
          case 'tea':case 'wheat':
            for(const s of [-1,1])turn(s*24,4,s*.49,()=>{stroke(gold,3,0,-45,0,48);for(let j=0;j<7;j++)dot((j%2?1:-1)*11,j*12-39,motif==='tea'?21:13,motif==='tea'?(j%2?'#87ae37':'#b4d567'):gold,7,j%2?-.87:.87)});break;
          case 'chips':case 'cookie':case 'cracker':case 'nuts':
            for(let i=0;i<(motif==='nuts'?9:3);i++)turn((i*39)%128-42, i%2?16:-11,i%2?.62:-.59,()=>{
              const cookie=motif==='cookie'||motif==='cracker',r=motif==='nuts'?19:cookie?36:42;
              dot(0,5,r,'#a7481c',r*.86);dot(0,0,r,white,r*.86);dot(0,-1,r*.91,cookie?'#ce762d':'#ffba18',r*.74);
              if(motif==='chips')dot(0,-6,r*.87,'#ffdf5e',r*.59);
              for(let j=0;j<10;j++)dot(Math.sin(j*5)*r*.61,Math.cos(j*8)*r*.48,motif==='cookie'?5:2,motif==='cookie'?'#51210e':'#ffe988');
            });break;
          case 'pasta': box(-89,-64,178,119,'#f2ae16',18);for(let i=0;i<20;i++)stroke(i%2?'#fff280':'#d6790c',4,-78+i*8,-58,-78+i*8,48);medallion(57,31,31,red,'No.5');break;
          case 'citrus':case 'pizza':
            dot(0,-2,69,motif==='pizza'?'#d57c20':white,65);dot(0,-2,60,motif==='pizza'?'#fff093':'#ffc42c',57);
            for(let j=0;j<9;j++)turn(0,-2,j*tau/9,()=>{if(motif==='pizza'){dot(33,2,11,red);leaf(41,15,8,.8)}else stroke(white,3,0,0,60,0)});
            if(motif==='citrus')leaf(49,-47,36,-.56);else dot(0,0,12,red);break;
          case 'grapes':for(let j=0;j<10;j++)dot((j%4-1.5+Math.floor(j/4)*.22)*32,Math.floor(j/4)*33-29,19,j%2?'#704482':'#a858bd');leaf(16,-49,36,-.34);break;
          case 'bean':for(let i=0;i<2;i++)turn(i?33:-34,0,i?.51:-.5,()=>{dot(0,0,29,gold,45);dot(0,0,26,'#743819',42);stroke('#e89d48',4,0,-36,-3,-7,4,13,0,36)});break;
          case 'fries':for(let i=0;i<12;i++)turn(0,20,(i-5.5)*.115,()=>box(-6,-90+i%3*9,11,79,i%2?gold:'#ffeb82'));poly(white,-66,-14,66,-14,46,53,-46,53);word('M',21,41,red);break;
          case 'ice':for(let i=-1;i<2;i++)turn(44*i,0,i*.24,()=>{box(-5,18,10,40,gold);box(-22,-55,44,84,i===0?'#ff6662':white,14);box(-16,-43,6,48,'#9bdeec',3)});break;
          case 'shrimp':for(let j=0;j<3;j++)turn((j-1)*51,0,.23,()=>{for(let i=0;i<9;i++)dot(15*Math.cos(i*.4),-40+10*i,17-i*.7,i%2?'#ff9040':white);poly(red,-20,42,-8,58,-37,49)});break;
          case 'gyoza':for(let i=0;i<3;i++)turn((i-1)*47,i%2?12:-13,-.36,()=>{dot(0,0,32,'#ab531c',39);dot(0,-1,28,white,33);for(let j=-2;j<3;j++)stroke(gold,4,j*9,-17,j*9,9)});break;
          case 'candy':case 'corn':case 'octo':case 'chicken':case 'veg':
            for(let i=0;i<12;i++){
              const x=(i%4)*39-58,y=Math.floor(i/4)*32-36+(i%2)*12;
              const col=motif==='corn'?white:motif==='chicken'?'#ce6820':motif==='octo'?'#9f3a14':[red,gold,'#8ecc4c'][i%3];
              dot(x,y,23,col);dot(x-6,y-7,8,'#fff7');
              if(motif==='octo')stroke(white,3,x-13,y-7,x+10,y,x-14,y+6)
            }break;
          case 'flower': for(let i=0;i<7;i++)turn(0,0,tau*i/7,()=>dot(34,0,31,white,17));dot(0,0,22,gold);break;
          case 'sugar':for(let i=0;i<3;i++)turn(i*49-49,i%2?14:-14,i*1.16,()=>{box(-25,-20,53,51,'#b65f90',9);box(-26,-26,52,49,white,9)});break;
          case 'honey':for(let i=-1;i<=1;i++)turn(i*46,i%2?-12:26,0,()=>poly(white,-26,0,-13,-24,13,-24,26,0,13,24,-13,24));break;
          default:
            dot(0,4,92,white,50);dot(0,-8,83,motif==='curry'?'#8a3c10':gold,33);
            for(let j=0;j<24;j++){let x=Math.sin(j*2.1)*64,y=Math.cos(j*5)*20-7;dot(x,y,6,motif==='flakes'?['#ffe1a4',red,'#cf6e22','#683147'][j%4]:[white,green,'#ed5f12'][j%3],4,j)}
            if(motif==='bowl'){dot(-23,-8,23,white,17);dot(-23,-8,12,'#ff9311');stroke('#693611',5,14,4,88,-62);stroke('#693611',5,23,6,101,-59)}
        }
      });
    }
    const pop=motif==='bubble'||id==='chips',thunder=motif==='bolt';
    if(!thunder)word(brand===title?'M A R T    M A T E S':brand,33,19,fg,162);
    turn(0,thunder?59:motif==='bubble'?138:84,pop?-.135:0,()=>{
      if(pop||chips){word(title,5,76,'#492122',219,'sans-serif');word(title,0,76,white,219,'sans-serif')}
      else word(title,0,burger?58:60,fg,221,fancy?'serif':'sans-serif');
    });
    box(-W/2,252,W,46,fg);
    word(desc,275,29,bg,216);
    if(!wrap)word(net||'MART MATES',309,13,fg,170);
  }
  const sh=c.createLinearGradient(-123,0,123,0);
  sh.addColorStop(0,'#38140221');sh.addColorStop(.16,'#ffffff09');sh.addColorStop(.32,'#ffffff26');sh.addColorStop(.55,'#ffffff00');sh.addColorStop(1,'#3610120d');
  box(-126,0,252,320,sh);
  c.restore();
}
