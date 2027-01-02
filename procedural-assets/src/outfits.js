import * as CT from '../vendor/bang/codetex.js';

const white = '#fffaf2', ink = '#243348';
export const womenStyles = Object.freeze({
  sdRok:     { top:'sd', color:white, pants:'#af2436', school:true, skirt:'pleat' },
  smpRok:    { top:'smp', color:white, pants:'#253d78', school:true, skirt:'pleat' },
  smaRok:    { top:'sma', color:white, pants:'#778497', school:true, skirt:'pleat' },
  pramukaRok:{ top:'pramuka', color:'#d8ad74', pants:'#563324', skirt:'pleat' },
  kebaya:    { color:'#ac315d', pants:'#562b32', skirt:'batik' },
  gamis:     { color:'#417b77', pants:'#417b77', skirt:'trim',
               length:.43, flare:1.25, longSleeve:true },
  // Khusus berhijab: panjang, longgar, lengan panjang.
  smpHijab:  { top:'smp', color:white, pants:'#253d78', school:true,
               skirt:'pleat', length:.43, flare:1.2, longSleeve:true },
  smaHijab:  { top:'sma', color:white, pants:'#778497', school:true,
               skirt:'pleat', length:.43, flare:1.2, longSleeve:true },
  daster:    { color:'#2b6491', pants:'#2b6491', skirt:'flora' },
  dasterHijab:{ top:'daster', color:'#2b6491', pants:'#2b6491',
               skirt:'flora', length:.43, flare:1.3, longSleeve:true },
  dress:     { color:'#e66a78', pants:'#e66a78', skirt:'dots' },
  cardigan:  { color:'#ab8ac5', pants:'#f4dbb2', skirt:'pleat' },
  blus:      { color:'#ffddac', pants:'#346282' },
  blazer:    { color:'#313a59', pants:'#313a59', skirt:'plain' },
  overall:   { color:'#ffdc73', pants:'#43668c' }
});
export const outfitStyles = Object.freeze({
  sarung:   { top:'koko', color:'#fffbec', pants:'#225456', skirt:'check' },
  sd:       { color:white, pants:'#af2436', school:true },
  smp:      { color:white, pants:'#253d78', school:true },
  sma:      { color:white, pants:'#778497', school:true },
  pramuka:  { color:'#d8ad74', pants:'#563324' },
  batik:    { color:'#592e27', pants:'#30242a' },
  batikGuru:{ top:'batik',color:'#153f5a',pants:'#202d3c',motif:'#79bdbb',shoe:'#27242a' },
  jasKepsek:{ top:'blazer',color:'#27304a',pants:'#242c40',shoe:'#19191f',tie:true },
  koko:     { color:'#fff6dc', pants:'#304640' },
  flanel:   { color:'#bd3e3c', pants:'#263650' },
  hoodie:   { color:'#6054ba', pants:'#414053' },
  varsity:  { color:'#126359', pants:'#405875' },
  jersey:   { color:'#c82038', pants:'#212e46' },
  montir:   { color:'#275988', pants:'#244068' },
  apron:    { color:'#f5dfa9', pants:'#59443c' },
  ojol:     { color:'#1faa4d', pants:'#26302a' },
  satpam:   { color:'#fffbe5', pants:'#49322b', shoe:'#17171d' },
  dokter:   { color:'#f4f8f8', pants:'#3a6b7a' },
  polisi:   { color:'#5a4632', pants:'#4a3826' },
  tentara:  { color:'#4f6136', pants:'#42522c' },
  koki:     { color:'#ffffff', pants:'#2b2b33' },
  pemadam:  { color:'#c23b22', pants:'#33302c' },
  nelayan:  { color:'#2f7d9e', pants:'#274b5e' },
  olahraga: { color:'#22a06b', pants:'#1d3a2e' },
  jasHujan: { color:'#f2c230', pants:'#8a6d1a' },
  tukang:   { color:'#e07b2a', pants:'#4a4038' },
  kasual:   { color:'#4a90d9', pants:'#3a4a6b' },
  jasMarun: { top:'blazer', color:'#81143c', pants:'#5a0d2a', satin:true },
  ...womenStyles
});

// Draw in normalized coordinates so the same details fit different canvas sizes.
function decorate(canvas, id, style, panel) {
  const ctx = canvas.getContext('2d');
  const {color,pants,school} = style;
  const front = panel==='front', sleeve = panel==='sleeve';
  const gold = '#efb85b', dark = CT.shade(color,-.32);
  ctx.save();
  ctx.scale(canvas.width/100,canvas.height/100);
  const rect = (c,...args) => { ctx.fillStyle=c; ctx.fillRect(...args); };
  function path(c,...points) {
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    ctx.closePath(); ctx.fillStyle=c; ctx.fill();
  }
  function dot(c,x,y,r) {
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();
  }
  function pocket(x,c) {
    path(c,[x,32],[x+21,32],[x+21,50],[x+10,55],[x,50]);
    rect('#ffffff52',x,33,21,3);
    dot(ink,x+10,39,1.3);
  }
  function text(value,c,size,y) {
    ctx.font=`900 ${size}px Arial`;
    ctx.fillStyle=c; ctx.textAlign='center';ctx.fillText(value,50,y,74);
  }
  if (id==='daster' || id==='dress') {
    for(let y=6;y<100;y+=16) for(let x=4+(y%32>16?8:0);x<100;x+=16) {
      if(id==='dress') dot(white,x,y,1.9);
      else {
        if(style.motif) path(style.motif,[x,y-6],[x+4,y],[x,y+6],[x-4,y]);
        else for(let i=0;i<5;i++) dot('#fff0d3',x+3*Math.sin(i*1.257),y+3*Math.cos(i*1.257),2);
        dot(gold,x,y,1.9);
      }
    }
    if(!sleeve && panel!=='skirt') {
      rect(id==='dress'?'#a72f4e':gold,0,88,100,12);
      if(front && id==='dress') {
        path(white,[36,85],[64,99],[64,85],[36,99]);dot(gold,50,92,4);
      }
    }
  }
  if (id==='gamis' || id==='kebaya') {
    const trim = id==='gamis'?'#f1d69d':'#ffd5bc';
    rect(dark,0,89,100,11);
    rect(trim,0,92,100,2);
    for(let x=4;x<100;x+=8) dot(trim,x,97,1.4);
    if(front) {
      for(const s of [-1,1]) {
        const at = n=>50+s*n;
        path(trim,[at(22),0],[at(27),0],[at(4),36],[at(4),90],[at(1),90],[at(1),34]);
        for(let i=0;i<8;i++) dot(trim,at(8),42+6*i,1.6);
        if(id==='kebaya') for(let i=0;i<6;i++) {
          const x=at(28+6*Math.cos(i)),y=32+9*i;
          path(trim,[x-5,y],[x,y-4],[x+5,y],[x,y+4]);dot(color,x,y,2);
        }
      }
      dot(gold,50,35,5);dot(white,50,35,2);
    }
  }
  if(['blazer','blus','cardigan'].includes(id) && front) {
    const formal=id==='blazer';
    path(style.satin?'#630c2a':white,[22,0],[78,0],[50,formal?61:34]);
    if(style.tie) path('#a52437',[42,0],[58,0],[54,12],[57,46],[50,57],[43,46],[46,12]);
    for(const s of [-1,1]) {
      const p=n=>50+s*n;
      if(formal) {
        path(CT.shade(color,style.satin?.12:.24),[p(25),0],[p(36),18],[p(26),21],[p(33),26],[50,64]);
        rect(dark,p(29)-10,73,20,4);
      } else if(id==='blus') {
        path('#972f48',[50,13],[p(18),6],[p(18),24]);
        path('#972f48',[50,12],[p(2),33],[p(9),30]);
      } else rect(white,p(30)-9,61,18,4);
    }
    rect(dark,49,formal?60:33,2,65);
    for(let y=formal?65:40;y<98;y+=14)dot(style.satin?'#b85572':formal?gold:white,50,y,2.5);
  }
  if(id==='overall' && !sleeve) {
    for(const x of [20,70])rect(pants,x,0,10,43);
    rect(pants,15,31,70,45);rect(pants,0,66,100,34);
    if(front) {
      for(const x of [25,75])dot(gold,x,36,3);
      path('#294965',[32,45],[68,45],[68,66],[50,73],[32,66]);
      rect('#f0c988',32,45,36,1.5);
    }
  }
  if (id==='batik') {
    // Four-petal motif inspired by kawung.
    const step = sleeve ? 40 : 20;
    for(let x=0;x<=100;x+=step) for(let y=0;y<=100;y+=20) {
      ctx.save();ctx.translate(x,y);ctx.scale(step/20,1);
      for(let i=0;i<4;i++) {
        ctx.rotate(Math.PI/2);
        ctx.beginPath();ctx.ellipse(5,5,6.5,3.5,Math.PI/4,0,2*Math.PI);
        ctx.fillStyle=style.motif??gold;ctx.fill();dot(style.motif?'#153354':'#8a4030',5,5,1.8);
      }
      dot(white,0,0,1.1);ctx.restore();
    }
  }
  if (id==='flanel') {
    for(let i=0;i<100;i+=20) {
      rect('#14182985',0,i,100,8);rect('#ffddbd88',0,i+11,100,.9);
      if (!sleeve || i%40===0) {
        rect('#14182985',i,0,sleeve?16:8,100);rect('#ffddbd88',i+11,0,1,100);
      }
    }
  }
  if (school || ['pramuka','batik','flanel','montir','koko'].includes(id)) {
    if (front) {
      rect(dark,48,0,4,100);
      for(let y=16;y<95;y+=15) dot(school?ink:white,50,y,1.4);
      if(id==='koko') {
        for(const x of [38,62]) {
          rect('#1e7065',x-3,0,6,100);
          for(let y=5;y<100;y+=9) path(gold,[x,y-4],[x+3,y],[x,y+4],[x-3,y]);
        }
        rect('#1e7065',32,0,36,9);rect(gold,32,8,36,1);
      } else {
        for(const s of [-1,1]) {
          path(dark,[50,8],[50+s*21,0],[50+s*27,25]);
          path(color,[50,5],[50+s*19,0],[50+s*24,20]);
        }
      }
      if(school || id==='pramuka') {
        pocket(68,school?'#d6e0e8':'#a47a4c');
        rect('#c62937',15,30,16,5);rect(white,15,35,16,5);
        if(school) {
          path(pants,[41,5],[59,5],[54,17],[57,61],[50,70],[43,61],[46,17]);
          rect('#0003',46,16,8,2);
        } else {
          path(white,[25,0],[34,0],[50,25],[66,0],[75,0],[50,45]);
          path('#c72c32',[25,0],[30,0],[50,34],[70,0],[75,0],[50,46]);
          path('#c72c32',[47,36],[54,36],[62,69],[51,63],[41,70]);rect(gold,44,36,12,8);
        }
      }
    }
    if (school || id==='pramuka') {
      rect(ink,0,89,100,11);
      if(front) {rect(gold,42,89,16,11);rect(ink,45,91,10,7);}
    }
    if(id==='montir') {
      rect('#f47730',0,23,100,11);rect('#e4edee',0,28,100,3);
      if(front) {pocket(12,dark);pocket(67,dark);rect(ink,48,4,4,96);}
    }
  } else if(id==='varsity') {
    for(const y of [88,95]) rect(sleeve?color:white,0,y,100,3);
    if(front) {
      rect(dark,47,0,6,100);
      for(let y=12;y<87;y+=14)dot(white,50,y,1.8);
      ctx.font='900 30px Arial';ctx.fillStyle=white;ctx.fillText('N',67,40);
      for(const s of [-1,1])path(white,[50+s*35,58],[50+s*25,76],[50+s*21,76],[50+s*31,58]);
    }
  } else if(id==='jersey') {
    if(sleeve) {rect(white,0,83,100,6);rect(gold,0,93,100,4);}
    else {
      path('#fff2',[0,66],[100,8],[100,31],[0,89]);
      text('NUSANTARA',white,10,32);text('17',white,49,78);
    }
  } else if(id==='satpam') {
    if(sleeve) {
      rect('#d8cfae',0,44,100,2);
      path(ink,[32,10],[68,10],[66,23],[50,28],[34,23]);dot(gold,50,17,5);
    } else {
      rect('#211e1d',0,89,100,11);
      if(front) {
        rect('#e0d8be',49,0,2,89);
        for(let y=24;y<88;y+=14)dot('#d3c9a7',50,y,1.6);
        for(const s of [-1,1]){
          path('#ded8bc',[50,15],[50+s*19,0],[50+s*25,21]);
          path(white,[50,12],[50+s*18,0],[50+s*22,18]);
          rect('#ded7b8',s<0?0:74,3,26,4);dot(ink,50+s*29,5,1.5);
        }
        pocket(12,'#e9e5d0');pocket(67,'#e9e5d0');
        rect(ink,60,19,35,11);rect(white,61,20,33,9);
        ctx.font='900 8px Arial';ctx.fillStyle=ink;ctx.textAlign='center';ctx.fillText('SATPAM',77.5,27.5,31);
        path('#cd911b',[71,44],[84,44],[85,54],[77.5,60],[70,54]);dot(gold,77.5,50,5);dot(ink,77.5,50,2);
        rect(gold,42,89,16,11);rect(ink,45,91,10,7);
      }
    }
  } else if(id==='ojol') {
    rect(dark,46,0,8,100);
    rect('#d8f3dc',0,30,100,7); rect('#d8f3dc',0,72,100,7);
    if(front) text('OJEK','#ffffff',17,58);
  } else if(['dokter','polisi','tentara','koki','pemadam','nelayan',
             'olahraga','jasHujan','tukang','kasual'].includes(id)) {
    // Profesi dibaca dari warna/aksen, tanpa label tulisan di baju.
    rect(dark,46,0,8,100);
    if(id==='dokter') { rect('#d92b20',44,30,12,4); rect('#d92b20',48,26,4,12); }
    if(id==='polisi') { dot(gold,24,32,4.5); pocket(66,'#334f82'); }
    if(id==='tentara') for(const [x,y] of [[18,24],[62,18],[30,52],[74,46],[16,74],[58,80]])
      { rect('#3c4a2a',x,y,16,9); rect('#6b7a45',x+6,y+4,12,7); }
    if(id==='koki') { path('#d92b20',[38,8],[62,8],[50,26]); }
    if(id==='pemadam'||id==='tukang') { rect('#f2e14c',0,34,100,7); rect('#c9ccd1',0,68,100,5); }
    if(id==='nelayan') { rect('#ffffff',0,30,100,5); rect('#ffffff',0,44,100,5); }
    if(id==='olahraga') { rect('#ffffff',0,26,100,6); rect('#ffffff',0,70,100,6); }
    if(id==='jasHujan') { rect('#ffffff',0,40,100,4); }
  } else if(id==='apron') {
    const green='#145654';
    if(!sleeve) for(const x of [23,70])rect(green,x,0,7,58);
    if(front) {
      rect(green,20,23,60,45);rect(green,0,56,100,44);
      rect('#103e38',23,66,54,25);rect('#e2ac68',23,65,54,3);
      for(const x of [26,74])dot(gold,x,28,2.2);
    } else if(!sleeve) rect(green,0,56,100,9);
  }
  ctx.restore();
  return canvas;
}

export function createOutfit(id, overrides={}) {
  if(!Object.hasOwn(outfitStyles,id)) throw new RangeError(`Baju tidak dikenal: ${id}`);
  const style = {...outfitStyles[id],...overrides};
  const {color,pants,shoe,school,skirt} = style;
  if (['gamis','daster','dress'].includes(id) && !overrides.pants) style.pants=color;
  const top = style.top ?? id;
  const short = school || ['satpam','jersey','apron','pramuka','daster','dress','overall'].includes(top);
  const leg = CT.jeansSneakers({denim:skirt?white:pants,shoe:shoe??(school||skirt?ink:white),stripe:school?white:color,w:256,h:512});
  if(style.shoe) {
    const ctx=leg.getContext('2d');
    ctx.fillStyle=shoe;ctx.fillRect(0,id==='satpam'?386:420,256,1000);
    ctx.fillStyle='#343438';ctx.fillRect(0,489,256,8);
    if(id==='satpam') for(let y=397;y<455;y+=13)ctx.fillRect(75,y,106,4);
  }
  const hoodie = id==='hoodie';
  const panel = side => decorate(CT.tshirt({color,w:512,h:512}),top,style,side);
  let skirtSpec;
  if(skirt) {
    const fabric = CT.sleeve({color:style.pants,w:512,h:512});
    const pattern = {batik:'batik',flora:'daster',dots:'dress',trim:'gamis'}[skirt];
    if(pattern) decorate(fabric,pattern,{...style,color:style.pants},'skirt');
    if(skirt==='check') {
      const ctx=fabric.getContext('2d');
      for(let i=0;i<512;i+=128) {
        for(const [offset,width,c] of [[0,48,'#091b37aa'],[53,6,'#efbf66'],[102,3,'#fff9']]) {
          ctx.fillStyle=c;
          ctx.fillRect(i+offset,0,width,512);ctx.fillRect(0,i+offset,512,width);
        }
      }
    }
    skirtSpec = {fabric, pleats:skirt==='pleat', flare:style.flare ?? 1, length:style.length ??
      (school || top==='pramuka' ? .29 : id==='dress' ? .31 : .395)};
  }
  return {
    front:hoodie ? CT.hoodieFront({color,badge:'star',size:512}) : panel('front'),
    back:hoodie ? CT.hoodieBack({color,size:512}) : panel('back'),
    sleeve:decorate(CT.sleeve({color:id==='varsity'?white:color,w:256,h:512}),top,style,'sleeve'),
    leg, skirt:skirtSpec, hand:style.longSleeve ? .1 : short ? .52 : .2
  };
}
