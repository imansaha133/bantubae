import * as T from 'three';

const tau = 2*Math.PI;
const V = (x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const offset = (p,a,r,h=0)=>p.clone().add(V(Math.cos(a)*r,h,Math.sin(a)*r));
const bark = '#865335', stem = '#67953a', lime = '#adc943';

// Build one indexed, vertex-coloured mesh per plant. Coordinates are Y-up, in metres.
function plant(name,{seed=7,detail='high',height,fruit=true}={}) {
  if (!['high','low'].includes(detail)) throw new RangeError('detail: high / low');
  if (height!==undefined && !(Number.isFinite(height)&&height>0)) throw new RangeError('height harus positif');
  const high=detail==='high';
  let state=seed>>>0;
  const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const between=(a,b)=>a+(b-a)*rand();
  const green=()=>['#397938','#588d26','#74aa32','#398746','#77a92d'][Math.floor(rand()*5)];
  const pos=[],rgb=[],idx=[];
  const color=new T.Color();
  function vertex(p,c,gain=1) {
    pos.push(p.x,p.y,p.z);
    color.set(c);
    rgb.push(color.r*gain,color.g*gain,color.b*gain);
    return pos.length/3-1;
  }
  function quad(a,b,c,d) { idx.push(a,b,d,b,c,d); }
  function rod(p,q,r,s,c,sides=high?8:5) {
    const axis=q.clone().sub(p).normalize();
    const x=V().crossVectors(axis,Math.abs(axis.y)>.95?V(1):V(0,1)).normalize();
    const z=V().crossVectors(axis,x);
    const start=pos.length/3;
    for(let i=0;i<sides;i++) {
      const a=tau*i/sides, v=x.clone().multiplyScalar(Math.cos(a)).addScaledVector(z,Math.sin(a));
      vertex(p.clone().addScaledVector(v,r),c,.78);
      vertex(q.clone().addScaledVector(v,s),c);
      const j=start+i*2,k=start+((i+1)%sides)*2;
      quad(j,k,k+1,j+1);
      if(i>0 && i<sides-1)idx.push(start,j+2,j,start+1,j+1,j+3);
    }
  }
  function oval(p,w,h,c,depth=w,steps=high?9:5) {
    const rows=high?6:3;
    for(let j=0;j<=rows;j++) {
      const b=Math.PI*(j/rows-.5);
      for(let i=0;i<steps;i++) {
        const a=tau*i/steps;
        const k=vertex(p.clone().add(V(w*Math.cos(a)*Math.cos(b),h*Math.sin(b),depth*Math.sin(a)*Math.cos(b))),c,.6+.53*j/rows);
        const m=i===steps-1?k-steps+1:k+1;
        if(j)quad(k-steps,k,m,m-steps);
      }
    }
  }
  // Each blade has an arched midrib, folded edges and a lighter tip.
  function blade(p,a,len,rise,droop,w,c,segments=high?6:2,banana=false) {
    const side=V(-Math.sin(a),0,Math.cos(a));
    let last,previous;
    for(let i=0;i<=segments;i++) {
      const t=i/segments,r=w*Math.pow(Math.sin(Math.PI*t),banana?.47:.78);
      const mid=offset(p,a,len*t,rise*t-droop*t*t);
      const gain=.56+.65*t;
      const cut=banana && i>2 && i%6===0;
      const left=mid.clone().addScaledVector(side,cut?r*.65:r);
      const right=mid.clone().addScaledVector(side,-r);
      left.y-=r*.32;right.y-=r*.48;
      const k=vertex(left,c,gain);
      vertex(mid,c,gain*1.28);vertex(right,c,gain*.88);
      if(i) {
        quad(previous,previous+1,k+1,k);quad(previous+1,previous+2,k+2,k+1);
        if(high&&banana) {
          rod(last,mid,.014*(1-t)+.004,.014*(1-t)+.003,lime,4);
          if(i%2===0)rod(mid,right,.003,.001,lime,3);
        }
      }
      last=mid;previous=k;
    }
    return last;
  }
  function fan(p,angle,n,size) {
    for(let i=0;i<n;i++) {
      const a=angle+tau*i/n;
      blade(p,a,size*between(.68,1),size*.36,size*.48,size*.115,green(),high?5:2);
    }
  }
  function palm() {
    const at=t=>V(.52*t*t,4.8*t,.12*Math.sin(t*Math.PI));
    const count=high?32:7;
    for(let i=0;i<count;i++) {
      const r=.13+.1*(1-i/count)**3;
      rod(at(i/count),at((i+1)/count),r*1.1,r,i%2?'#997459':'#ad8963',high?12:6);
    }
    const top=at(1);
    for(let i=0;i<(high?16:12);i++) {
      const a=i*2.4,u=i%4/3;
      const spine=t=>offset(top,a,(2.35-.88*u)*t,(2.4+.9*u)*t-(3.35-1.65*u)*t*t);
      const n=high?24:9,c=green();
      for(let j=1;j<=n;j++) {
        const t=j/n,p=spine(t);
        rod(spine((j-1)/n),p,.054*(1-t)+.009,.047*(1-t)+.007,stem,5);
        if(t<.11)continue;
        for(const s of [-1,1]) {
          const l=.7*Math.sin(t*Math.PI*.93)**.6;
          blade(p,a+s*(1.2-.58*t),l,.08+l*(u-.35),.43*l,high?.066:.15,c,high?4:2);
        }
      }
    }
    if(fruit)for(let i=0;i<8;i++) {
      const p=offset(top,i*2.4,.29,-.15-i%2*.22);
      rod(top,p,.028,.017,stem);oval(p,.145,.185,i%2?'#afbb39':'#d6a138');
    }
  }
  function banana() {
    for(let i=0;i<3;i++) {
      const base=offset(V(),i*2.4,i?.48:0), size=[1,.68,.43][i];
      const tip=offset(base,i*2.4,i?.35:.08,2.05*size);
      rod(base,tip,.16*size,.105*size,'#779b39');
      if(high)for(let j=0;j<7;j++) {
        const a=j*2.4;
        rod(offset(base,a,.14*size),offset(tip,a,.09*size),.025*size,.022*size,j%2?lime:stem,4);
      }
      for(let j=0;j<(high?12:8);j++) {
        const u=j%5/4;
        blade(tip,j*2.4+i,(1.85-u)*size,(2+u)*size,(2.8-2.22*u)*size,.295*size,green(),high?18:5,true);
      }
      if(!i&&fruit) {
        const a=offset(tip,1.1,.58,-.22),b=offset(a,0,0,-.87);
        rod(tip,a,.041,.033,stem);rod(a,b,.034,.022,stem);
        for(let row=0;row<5;row++)for(let j=0;j<8;j++) {
          const start=offset(a,0,0,-.14*(row+1)), bend=offset(start,j*.785,.155,.022);
          const c=row>2?'#b4c432':'#f2cc35';
          rod(start,bend,.042,.05,c,5);rod(bend,offset(bend,j*.785,.055,.105),.05,.022,c,5);
        }
        oval(b,.09,.16,'#9b3054');
      }
    }
  }
  function papaya() {
    const top=V(0,2.68,0);
    rod(V(),top,.124,.086,'#92a259');
    if(high)for(let i=0;i<20;i++)oval(offset(V(),i*2.4,.105,i*.105+.22),.034,.022,'#b7ab78');
    for(let i=0;i<(high?18:11);i++) {
      const u=i%5/4,a=i*2.4;
      const p=V(0,2.22+.46*u,0),tip=offset(p,a,1.02-.53*u,.85*u-.08);
      rod(p,tip,.029,.012,'#9dbb43');
      fan(tip,a,high?9:7,.53);
    }
    if(fruit)for(let i=0;i<12;i++) {
      const p=offset(top,i*2.4,.236,-1.02+i*.068);
      rod(offset(p,i*2.4,-.23,.19),p,.022,.014,stem);
      oval(p,.132,.247,i<3?'#efa51f':i<6?'#b5c62a':'#458329');
    }
  }
  function broadleaf(banyan) {
    const top=V(.05,1.6,0),r=banyan?.38:.18;
    rod(V(),top,r*1.26,r*.72,bark,11);
    for(let i=0;i<9;i++)rod(V(0,r*2,0),offset(V(),i*2.4,r*3.5,.02),r*.54,.018,bark);
    const n=banyan?14:10;
    for(let i=0;i<n;i++) {
      const a=2.4*i,u=i%4/3;
      const fork=offset(top,a,.72,.4+u*.62);
      const tip=offset(fork,a,(banyan?1.62:1.05)*(1-u*.91),.6+u*.85);
      rod(top,fork,r*.57,r*.39,bark);rod(fork,tip,r*.4,.048,bark);
      if(banyan)for(let k=0;k<(high?6:2);k++) {
        const p=fork.clone().lerp(tip,rand()),end=offset(p,rand()*tau,.065,-p.y*(k===0?1:between(.34,.88)));
        rod(p,end,k===0?.049:.017,.009,'#785439',4);
      }
      for(let j=0;j<5;j++) {
        const b=a+j*2.4, end=offset(tip,b,.59,between(-.22,.58));
        rod(tip,end,.041,.012,bark,5);
        oval(end,.66,.53,green(),.65,high?8:5);
        if(high)for(let k=0;k<42;k++) {
          const az=k*2.4,y=between(-1,1);
          const p=offset(end,az,.55*Math.sqrt(1-y*y),.43*y);
          blade(p,az+between(-.8,.8),.32,.24+y*.17,.39,.092,green(),3);
        }
        if(!banyan && fruit && j%2===0) {
          const p=offset(end,b,.49,-.68);
          rod(end,p,.016,.008,stem,4);oval(p,.087,.151,j===2?'#9db72c':'#f4aa30');
        }
      }
    }
  }
  function bamboo() {
    for(let i=0;i<10;i++) {
      const a=i*2.4,h=between(3,5.8),p=offset(V(),a,.36*rand());
      const at=t=>offset(p,a,.84*t*t,t*h);
      const c=i%2?'#6a913d':'#96ad4e';
      for(let j=0;j<12;j++) {
        const end=at((j+1)/12),r=.06-j*.0028;
        rod(at(j/12),end,r,r-.002,c);
        if(high)rod(end,offset(end,0,0,-.035),r*1.22,r*1.22,'#d0cf70');
        if(j<5)continue;
        const dir=a+j*2.4,tip=offset(end,dir,.62,.27);
        rod(end,tip,.016,.004,stem,4);
        for(let k=0;k<(high?12:5);k++)blade(tip.clone().lerp(end,rand()*.83),dir+between(-1.5,1.5),.4,between(.03,.24),.26,.046,green(),high?4:2);
      }
    }
  }
  function rice() {
    for(let i=0;i<(high?45:15);i++) {
      const p=offset(V(),i*2.4,rand()*.075);
      blade(p,i*2.4,between(.13,.39),between(.88,1.38),.54,high?.014:.027,i%3?'#93ae2a':'#c4ba36',high?6:3);
      if(i>=(high?12:6))continue;
      const a=i*2.4,tip=offset(p,a,.12,between(.68,.86));
      rod(p,tip,.006,.003,stem,3);
      if(fruit)for(let j=0;j<6;j++) {
        const end=offset(tip,a,.032*j,.029*j-.008*j*j);
        if(j)rod(offset(tip,a,.032*(j-1),.029*(j-1)-.008*(j-1)**2),end,.004,.003,'#bf942e',3);
        for(const s of [-1,1]) {
          const grain=offset(end,a+s*1.3,.019,-.04);
          rod(end,grain,.004,.012,'#e9b935',3);
          if(high)rod(grain,offset(grain,a,.009,-.042),.012,.001,'#ffe182',3);
        }
      }
    }
  }
  function crop(corn) {
    rod(V(),V(0,1.88,0),.037,.017,corn?stem:bark);
    for(let i=0;i<14;i++) {
      const p=V(0,.24+i*.115,0),a=i*2.4;
      if(corn)blade(p,a,.75,.93,1.04,.092,green());
      else {
        const end=offset(p,a,.64,.22);
        rod(p,end,.012,.006,'#ab5233',4);fan(end,a,7,.34);
      }
    }
    if(!corn)return;
    for(let i=0;i<9;i++)rod(V(0,1.85,0),offset(V(),i*2.4,.14,between(2,2.22)),.01,.004,'#d2aa59',4);
    if(fruit)for(const s of [-1,1]) {
      const base=V(0,1+s*.21,0),tip=V(s*.17,base.y+.36,.045);
      rod(base,tip,.072,.046,'#f9bd22');
      if(high)for(let j=4;j<13;j++)for(let k=0;k<9;k++)
        oval(offset(base.clone().lerp(tip,j/13),k*tau/9,.069-j*.002),.016,.018,j%2?'#ffdb49':'#ffbe27',.016,5);
      rod(base,base.clone().lerp(tip,.51),.07,.094,lime);
    }
  }
  function ornamental(flower) {
    for(let i=0;i<(high?32:16);i++) {
      const a=i*2.4;
      if(!flower) {
        const tip=offset(V(),a,between(.2,.64),between(.28,1.08));
        rod(V(),tip,.014,.009,stem,5);
        blade(tip,a,.54,.25,.51,.228,green(),high?10:3);
      } else {
        const tip=offset(V(),a,between(.17,.57),between(.42,1.04));
        rod(V(),tip,.017,.008,bark,4);
        for(let j=0;j<7;j++)blade(tip.clone().multiplyScalar(.4+j*.09),a+j*2.4,.25,.22,.19,.082,green(),3);
        for(let j=0;j<(high?18:5);j++) {
          const bud=offset(tip,j*2.4,rand()*.088,rand()*.07);
          const c=j%2?'#ff6839':'#ec3432';
          rod(tip,bud,.004,.006,c,3);
          if(high)for(let k=0;k<4;k++)blade(bud,k*1.57,.028,.015,.016,.012,c,2);
          else oval(bud,.035,.027,c);
        }
      }
    }
  }
  // --- Rute B: spesies baru gaya Lite, bentuk/proporsi mengacu PolyPlant ---
  // Pohon buah: tajuk membulat, batang berbanir; bedanya di siluet tajuk
  // dan buahnya — nangka besar di batang, rambutan merah berambut, durian
  // berduri menggantung, manggis ungu, belimbing kuning berusuk, jambu
  // air merah muda berbentuk lonceng.
  function fruitTree(kind) {
    const cfg={
      nangka:{trunk:1.85,spread:1,dark:0},
      rambutan:{trunk:1.85,spread:1,dark:0},
      durian:{trunk:2.5,spread:.78,dark:.25},
      manggis:{trunk:1.7,spread:.92,dark:.45},
      belimbing:{trunk:1.55,spread:.88,dark:0},
      jambu:{trunk:1.6,spread:.95,dark:.1},
    }[kind];
    const top=V(.04,cfg.trunk,0), r=.21;
    rod(V(),top,r*1.3,r*.7,bark,11);
    for(let i=0;i<8;i++)rod(V(0,r*2.2,0),offset(V(),i*2.4,r*3.2,.02),r*.5,.02,bark);
    const leaf=()=>cfg.dark&&rand()<cfg.dark?'#2c6128':green();
    const ends=[];
    for(let i=0;i<10;i++) {
      const a=2.4*i,u=i%4/3;
      const fork=offset(top,a,.78*cfg.spread,.42+u*.6);
      const tip=offset(fork,a,1.18*cfg.spread*(1-u*.85),.62+u*.8);
      rod(top,fork,r*.55,r*.38,bark);rod(fork,tip,r*.38,.05,bark);
      for(let j=0;j<5;j++) {
        const b=a+j*2.4, end=offset(tip,b,.62*cfg.spread,between(-.2,.55));
        rod(tip,end,.04,.012,bark,5);
        oval(end,.54,.44,leaf(),.52,high?8:5);
        ends.push(end);
        if(high)for(let k=0;k<34;k++) {
          const az=k*2.4,y=between(-1,1);
          const pp=offset(end,az,.46*Math.sqrt(1-y*y),.36*y);
          blade(pp,az+between(-.8,.8),.38,.26+y*.18,.42,.115,leaf(),3);
        }
      }
    }
    if(!fruit)return;
    if(kind==='nangka'||kind==='durian') {
      const spots=[[.24,1.15,.1],[-.2,1.45,.16],[.1,.8,-.22],[-.26,.95,-.08],[.3,1.7,-.12],[-.12,1.9,.24]];
      for(const [x,y,z] of spots) {
        const pp=V(x*1.7,(kind==='durian'?y+.55:y)-.34,z*1.7);
        rod(V(x,kind==='durian'?y+.55:y,z),offset(pp,0,0,.3),.03,.02,stem,5);
        if(kind==='nangka') {
          oval(pp,.17,.27,'#8fae35');
          if(high)for(let k=0;k<8;k++) {
            const az=k*2.4,yy=between(-.8,.8);
            oval(offset(pp,az,.155*Math.sqrt(1-yy*yy),.24*yy),.035,.035,k%2?'#a8c24a':'#7d9c2e',.035,5);
          }
        } else {
          oval(pp,.185,.235,'#7d8f3a');
          for(let k=0;k<(high?16:7);k++) {
            const az=k*2.4,yy=between(-.85,.85);
            const base=offset(pp,az,.13*Math.sqrt(1-yy*yy),.16*yy);
            rod(base,offset(base,az,.07,yy*.05),.016,.001,'#93a34c',4);
          }
        }
      }
      return;
    }
    for(const end of ends) {
      if(rand()<.35)continue;
      for(let k=0;k<(high?3:2);k++) {
        const pp=offset(end,rand()*tau,between(.45,.72),between(-.5,-.15));
        rod(end,pp,.008,.005,stem,3);
        if(kind==='rambutan') {
          oval(pp,.062,.075,k%3?'#d92b20':'#e8a13a',.062,high?7:5);
          if(high)for(let s2=0;s2<5;s2++)rod(pp,offset(pp,s2*2.4,.085,between(-.05,.06)),.004,.001,'#f2762e',3);
        } else if(kind==='manggis') {
          oval(pp,.105,.098,'#5b2340',.105,high?8:5);
          oval(offset(pp,0,0,.105),.06,.026,'#4d8a2a',.06,6);
        } else if(kind==='belimbing') {
          rod(offset(pp,0,0,.14),offset(pp,0,0,-.16),.062,.028,k%2?'#f2c230':'#d9d94a',5);
          if(high)for(let s2=0;s2<5;s2++) {
            const az=s2*tau/5;
            rod(offset(pp,az,.05,.08),offset(pp,az,.028,-.1),.008,.004,'#ffe066',3);
          }
        } else { // jambu air: lonceng merah muda
          rod(offset(pp,0,0,.1),offset(pp,0,0,-.08),.045,.095,k%2?'#e85d75':'#f28ba0',8);
          oval(offset(pp,0,0,-.1),.075,.034,'#d94f68',.075,7);
        }
      }
    }
  }
  function tomato() {
    const tips=[];
    for(let i=0;i<6;i++) {
      const a=i*2.4, base=offset(V(),a,.05);
      const tip=offset(base,a,between(.24,.42),between(.55,.85));
      rod(base,offset(base,a,.12,.3),.016,.011,stem,5);
      rod(offset(base,a,.12,.3),tip,.011,.005,stem,5);
      tips.push(tip);
    }
    for(const tip of tips) {
      for(let j=0;j<(high?8:5);j++)blade(tip,j*2.4,.24,.08,.2,.07,green(),high?4:2);
      if(!fruit)continue;
      for(let j=0;j<(high?3:2);j++) {
        const pp=offset(tip,j*2.4+rand(),between(.1,.24),between(-.22,-.05));
        rod(tip,pp,.005,.004,stem,3);
        oval(pp,.055,.05,j%3?'#d92b20':'#7fae35',.055,high?8:5);
        oval(offset(pp,0,0,.05),.03,.014,'#4d8a2a',.03,6);
      }
    }
  }
  function pineapple() {
    for(let i=0;i<(high?26:14);i++) {
      const a=i*2.4,u=i%4/3;
      blade(V(0,.04,0),a,.5-.18*u,.55+.3*u,.5,.05,i%3?'#4d8a3a':'#74aa32',high?5:3);
    }
    if(!fruit)return;
    rod(V(0,.18,0),V(0,.34,0),.05,.07,stem,7);
    oval(V(0,.52,0),.13,.19,'#d9a13a');
    if(high)for(let row=0;row<5;row++)for(let k=0;k<8;k++) {
      const az=k*tau/8+row*.4, yy=-.13+row*.065;
      oval(offset(V(0,.52+yy,0),az,.115),.028,.028,(row+k)%2?'#e8b84a':'#b97f2a',.028,5);
    }
    for(let i=0;i<(high?12:8);i++)blade(V(0,.7,0),i*2.4,.24,.34,.22,.04,'#588d26',high?4:2);
  }
  function sugarcane() {
    for(let i=0;i<(high?9:6);i++) {
      const a=i*2.4,p=offset(V(),a,rand()*.36),h=between(2.4,3.1);
      const c=i%2?'#8a9c4a':'#a86a7a';
      const segs=9;
      for(let j=0;j<segs;j++) {
        const y0=h*j/segs,y1=h*(j+1)/segs;
        rod(offset(p,a,.12*(y0/h)**2,y0),offset(p,a,.12*(y1/h)**2,y1),.042,.038,c,7);
        if(high)rod(offset(p,a,.12*(y1/h)**2,y1-.03),offset(p,a,.12*(y1/h)**2,y1),.046,.046,'#d8d9a8',7);
      }
      const tip=offset(p,a,.12,h);
      for(let j=0;j<(high?8:5);j++)blade(tip,j*2.4,.85,.75,1.05,.055,green(),high?6:3);
    }
  }
  function mangrove() {
    // Bakau: akar tunjang melengkung dari batang ke lumpur, tajuk oval,
    // propagul hijau menggantung seperti pensil.
    const top=V(0,1.9,0);
    rod(V(0,.7,0),top,.17,.11,'#6d4c2f',9);
    for(let i=0;i<9;i++) {
      const a=i*2.4;
      const knee=offset(V(0,1.15,0),a,.75,-.35);
      rod(V(0,1.15,0),knee,.045,.035,'#785439',6);
      rod(knee,offset(V(),a,1.05,.02),.035,.02,'#785439',6);
      if(high)rod(knee,offset(V(),a+.5,.9,.02),.02,.012,'#6d4c2f',5);
    }
    const ends=[];
    for(let i=0;i<8;i++) {
      const a=2.4*i,u=i%3/2;
      const tip=offset(top,a,.95*(1-u*.6),.55+u*.65);
      rod(top,tip,.07,.03,bark,6);
      for(let j=0;j<4;j++) {
        const end=offset(tip,a+j*2.4,.55,between(-.15,.45));
        rod(tip,end,.03,.01,bark,5);
        oval(end,.44,.36,green(),.42,high?8:5);
        ends.push(end);
        if(high)for(let k=0;k<34;k++) {
          const az=k*2.4,y=between(-1,1);
          const pp=offset(end,az,.44*Math.sqrt(1-y*y),.34*y);
          blade(pp,az+between(-.8,.8),.3,.2+y*.14,.34,.09,green(),3);
        }
      }
    }
    if(!fruit)return;
    for(const end of ends) {
      if(rand()<.4)continue;
      const pp=offset(end,rand()*tau,between(.3,.55),-.2);
      rod(end,pp,.006,.004,stem,3);
      rod(pp,offset(pp,0,0,-.3),.018,.002,'#7fae35',6);
    }
  }
  function chili() {
    const tips=[];
    rod(V(),V(0,.34,0),.026,.018,stem,6);
    for(let i=0;i<7;i++) {
      const a=i*2.4, base=V(0,.2+i*.035,0);
      const tip=offset(base,a,between(.16,.3),between(.3,.52));
      rod(base,tip,.013,.006,stem,5);tips.push(tip);
      const mid=base.clone().lerp(tip,.55);
      rod(mid,offset(mid,a+1.1,.17,.2),.008,.004,stem,4);
    }
    for(const tip of tips) {
      for(let j=0;j<(high?9:5);j++) {
        const a=j*2.4;
        blade(tip,a,.21,.1,.16,.055,green(),high?4:2);
      }
      if(!fruit)continue;
      for(let j=0;j<(high?4:2);j++) {
        const a=j*2.4+rand(), p=offset(tip,a,between(.08,.2),between(-.06,.1));
        rod(tip,p,.005,.004,stem,3);
        oval(offset(p,0,0,.015),.02,.016,'#4d8a2a',.02,5);
        // Buah cabai: kerucut merah melengkung ke bawah.
        const bend=offset(p,a,.035,-.09), end=offset(bend,a,.012,-.1);
        rod(p,bend,.016,.011,'#d92b20',6);
        rod(bend,end,.011,.0015,j%3?'#e5341f':'#f2762e',6);
      }
    }
  }
  function lemongrass() {
    // Rumpun serai: pelepah pucat di pangkal, daun panjang melengkung keluar.
    for(let i=0;i<(high?9:5);i++) {
      const p=offset(V(),i*2.4,rand()*.09);
      oval(offset(p,0,0,.09),.045,.1,i%2?'#cfd69a':'#b9c47e',.045,high?7:5);
    }
    for(let i=0;i<(high?64:24);i++) {
      const a=i*2.4+between(-.4,.4), p=offset(V(),a,rand()*.1);
      blade(p,a,between(.55,1.05),between(.75,1.12),between(.55,1.0),
        high?.024:.038,i%3?'#7fae35':'#a9c24a',high?6:3);
    }
  }
  function fern() {
    // Pakis: pelepah melengkung dari mahkota tengah, anak daun berpasangan.
    oval(V(0,.05,0),.09,.06,'#6d4c2f',.09,high?8:5);
    const fronds=high?13:8;
    for(let i=0;i<fronds;i++) {
      const a=i*2.4, u=i%3/2;
      const len=.36+.17*u, rise=.6+.24*u;
      let prev=V(0,.07,0);
      const segs=high?7:4;
      for(let j=1;j<=segs;j++) {
        const t=j/segs;
        const p=offset(V(0,.07,0),a,len*t,rise*t-.62*t*t);
        rod(prev,p,.011*(1-t)+.003,.01*(1-t)+.002,'#5d7a33',4);
        if(j>1)for(const s of [-1,1]) {
          const ll=.17*Math.sin(Math.PI*Math.min(1,t*1.15))+.02;
          blade(p,a+s*1.25,ll,.05,.09,.032,green(),high?3:2);
        }
        prev=p;
      }
    }
  }
  function climber() {
    // Tanaman rambat: batang bergelombang vertikal selebar ~2 m, daun
    // berbentuk hati, sulur kecil. Dirancang menempel di pagar/dinding.
    const stems=high?9:6;
    for(let i=0;i<stems;i++) {
      const x0=-.85+i*(1.7/(stems-1)), phase=rand()*tau;
      let prev=V(x0,0,between(-.06,.06));
      const segs=high?12:7;
      for(let j=1;j<=segs;j++) {
        const t=j/segs;
        const p=V(x0+Math.sin(phase+t*5.2)*.14,t*2.3,Math.cos(phase+t*4.1)*.09);
        rod(prev,p,.014,.008,'#6d4c2f',4);
        if(j>1)for(const s of [-1,1]) {
          if(rand()<.25)continue;
          const a=s>0?between(-.5,.5):Math.PI+between(-.5,.5);
          const leaf=offset(p,a,.13,between(-.02,.06));
          rod(p,leaf,.005,.003,stem,3);
          blade(leaf,a,.22,.04,.16,.11,green(),high?4:2);
        }
        prev=p;
      }
      if(high)for(let k=0;k<4;k++) {
        const p=V(x0+between(-.15,.15),between(.5,2.1),.08);
        rod(p,offset(p,rand()*tau,.09,-.12),.003,.001,lime,3);
      }
    }
  }
  // --- Gelombang 3: pohon hutan/peneduh, semak kebun, bunga ---
  function teak() {
    // Jati: batang lurus tinggi, tajuk jarang di puncak, daun sangat lebar.
    rod(V(),V(.03,3.1,0),.19,.11,'#9a7a52',10);
    for(let i=0;i<7;i++)rod(V(0,.4,0),offset(V(),i*2.4,.55,.03),.09,.02,'#8a6a44',6);
    for(let i=0;i<8;i++) {
      const a=2.4*i,u=i%3/2;
      const tip=offset(V(.03,3.1,0),a,1.05*(1-u*.55),.75+u*.8);
      rod(V(.03,3.1,0),tip,.06,.025,bark,6);
      for(let j=0;j<4;j++) {
        const end=offset(tip,a+j*2.4,.55,between(-.1,.45));
        rod(tip,end,.025,.01,bark,5);
        oval(end,.5,.4,green(),.48,high?8:5);
        if(high)for(let k=0;k<16;k++) {
          const az=k*2.4,y=between(-1,1);
          const pp=offset(end,az,.42*Math.sqrt(1-y*y),.32*y);
          blade(pp,az+between(-.7,.7),.55,.3+y*.2,.5,.19,green(),3);
        }
        if(fruit&&j===0)oval(offset(end,a,.4,-.45),.07,.07,'#8a6a44',.07,6);
      }
    }
  }
  function kapok() {
    // Kapok/randu: batang lurus berbanir, cabang mendatar berkarang,
    // buah polong panjang menggantung.
    rod(V(),V(0,3.4,0),.24,.13,'#a88a68',10);
    for(let i=0;i<6;i++)rod(V(0,.85,0),offset(V(),i*2.4,.8,.03),.11,.025,'#96795a',6);
    for(let ring=0;ring<3;ring++) {
      const y=2.3+ring*.55, spread=1.7-ring*.35;
      for(let i=0;i<5;i++) {
        const a=i*tau/5+ring*.6;
        const tip=offset(V(0,y,0),a,spread,.28);
        rod(V(0,y,0),offset(V(0,y,0),a,spread*.55,.1),.055,.04,bark,6);
        rod(offset(V(0,y,0),a,spread*.55,.1),tip,.04,.015,bark,6);
        for(let j=0;j<3;j++) {
          const end=offset(tip,a+j*2.4,.45,between(.05,.4));
          oval(end,.42,.32,green(),.4,high?7:5);
          if(high)for(let k=0;k<14;k++) {
            const az=k*2.4,yy=between(-1,1);
            const pp=offset(end,az,.36*Math.sqrt(1-yy*yy),.26*yy);
            blade(pp,az+between(-.8,.8),.3,.2+yy*.14,.34,.09,green(),3);
          }
        }
        if(fruit)for(let j=0;j<2;j++) {
          const pp=offset(tip,a+j*1.7,.3,-.15);
          rod(tip,pp,.008,.005,stem,3);
          rod(pp,offset(pp,0,0,-.42),.05,.018,'#7d8f3a',7);
        }
      }
    }
  }
  function rainTree() {
    // Trembesi: tajuk payung sangat lebar dan rata, batang bercabang rendah.
    rod(V(),V(0,1.5,0),.3,.2,bark,11);
    for(let i=0;i<8;i++)rod(V(0,.5,0),offset(V(),i*2.4,.85,.03),.13,.03,bark,6);
    for(let i=0;i<9;i++) {
      const a=2.4*i,u=i%3/2;
      const tip=offset(V(0,1.5,0),a,1.9-u*.7,.85+u*.5);
      rod(V(0,1.5,0),offset(V(0,1.5,0),a,1,.45),.11,.07,bark,7);
      rod(offset(V(0,1.5,0),a,1,.45),tip,.07,.03,bark,6);
      for(let j=0;j<5;j++) {
        const end=offset(tip,a+j*2.4,.8,between(-.05,.3));
        rod(tip,end,.03,.01,bark,5);
        oval(end,.72,.34,green(),.68,high?8:5);
        if(high)for(let k=0;k<24;k++) {
          const az=k*2.4,y=between(-.6,1);
          const pp=offset(end,az,.62*Math.sqrt(Math.max(0,1-y*y)),.26*y);
          blade(pp,az+between(-.8,.8),.34,.2+y*.12,.34,.1,green(),3);
        }
        if(fruit&&j===1)rod(offset(end,a,.5,-.3),offset(end,a,.55,-.62),.035,.012,'#6d4c2f',6);
      }
    }
  }
  function coffee() {
    // Kopi: semak bercabang mendatar, daun mengkilap berpasangan,
    // ceri merah bergerombol di ketiak daun.
    rod(V(),V(0,.5,0),.045,.03,bark,7);
    for(let i=0;i<8;i++) {
      const a=2.4*i,y=.35+i*.13;
      const tip=offset(V(0,y,0),a,between(.55,.8),.22);
      rod(V(0,y,0),tip,.02,.008,bark,5);
      for(let j=1;j<=(high?6:4);j++) {
        const pp=V(0,y,0).lerp(tip,j/(high?6:4));
        for(const sd of [-1,1])blade(pp,a+sd*1.15,.36,.09,.24,.115,j%2?'#2c6128':'#397938',high?4:2);
        if(fruit&&j>1)for(let k=0;k<3;k++)
          oval(offset(pp,a+between(-.9,.9),.1,-.05),.044,.048,k?'#c1271b':'#e8a13a',.032,6);
      }
    }
    for(let j=0;j<6;j++)blade(V(0,1.42,0),j*2.4,.3,.3,.24,.09,'#397938',high?4:2);
  }
  function cacao() {
    // Kakao: pohon kecil berdaun lebar, buah lonjong kuning/merah
    // menempel langsung di batang dan cabang (kauliflori).
    const top=V(0,1.5,0);
    rod(V(),top,.13,.08,bark,9);
    for(let i=0;i<7;i++) {
      const a=2.4*i,u=i%3/2;
      const tip=offset(top,a,1.05-u*.45,.55+u*.55);
      rod(top,tip,.05,.02,bark,6);
      for(let j=0;j<4;j++) {
        const end=offset(tip,a+j*2.4,.5,between(-.1,.4));
        rod(tip,end,.022,.009,bark,5);
        oval(end,.46,.36,green(),.44,high?8:5);
        if(high)for(let k=0;k<18;k++) {
          const az=k*2.4,y=between(-1,1);
          const pp=offset(end,az,.4*Math.sqrt(1-y*y),.3*y);
          blade(pp,az+between(-.7,.7),.44,.26+y*.16,.44,.15,green(),3);
        }
      }
    }
    if(!fruit)return;
    const spots=[[.16,.75,.08],[-.15,1.05,.12],[.08,.45,-.16],[-.18,.6,-.06],[.2,1.3,-.1]];
    spots.forEach(([x,y,z],si)=>{
      const pp=V(x*1.6,y-.16,z*1.6);
      rod(V(x,y,z),offset(pp,0,0,.2),.018,.012,stem,5);
      oval(pp,.095,.17,si%2?'#e8a13a':'#c1442a',.095,high?8:6);
      if(high)for(let s2=0;s2<6;s2++) {
        const az=s2*tau/6;
        rod(offset(pp,az,.085,.12),offset(pp,az,.05,-.14),.009,.004,'#f2c230',3);
      }
    });
  }
  function hibiscus() {
    // Kembang sepatu: semak berbunga terompet merah besar dengan
    // benang sari menjulur; fruit:false mematikan bunganya.
    for(let i=0;i<9;i++) {
      const a=2.4*i;
      const tip=offset(V(),a,between(.3,.62),between(.7,1.25));
      rod(V(),tip,.02,.009,bark,5);
      for(let j=0;j<(high?8:5);j++) {
        const pp=tip.clone().multiplyScalar(.45+j*.08);
        blade(pp,a+j*2.4,.27,.1,.2,.1,green(),high?4:2);
      }
      if(!fruit)continue;
      for(let j=0;j<2;j++) {
        const pp=offset(tip,a+j*2.1,.16,.08);
        rod(tip,pp,.006,.004,stem,3);
        for(let k=0;k<5;k++)blade(pp,k*tau/5+a,.17,.05,.1,.085,k%2?'#e5341f':'#f24a3a',high?4:2);
        rod(pp,offset(pp,a,.13,-.02),.008,.005,'#f2c230',4);
        oval(offset(pp,a,.14,-.02),.022,.022,'#ffe066',.022,5);
      }
      oval(offset(tip,a+1,.2,-.05),.03,.06,'#c1271b',.03,6);
    }
  }
  // --- Bunga acuan PolyFlora: kamboja, bougainvillea, melati, marigold ---
  // fruit:false mematikan bunga, sama seperti kembangSepatu.
  function frangipani() {
    // Kamboja: cabang tebal sukulen bercabang garpu, daun bergerombol di
    // ujung, bunga putih-kuning lima mahkota.
    rod(V(),V(0,.9,0),.17,.13,'#9a8a72',9);
    const ends=[];
    for(let i=0;i<6;i++) {
      const a=2.4*i;
      const fork=offset(V(0,.9,0),a,.55,.55);
      rod(V(0,.9,0),fork,.1,.075,'#a3947c',8);
      for(let j=0;j<3;j++) {
        const end=offset(fork,a+j*2.4-.8,.5,between(.3,.8));
        rod(fork,end,.07,.045,'#a3947c',7);
        ends.push(end);
        for(let k=0;k<(high?10:6);k++)
          blade(end,k*2.4,.55,.34,.42,.11,green(),high?4:2);
      }
    }
    if(!fruit)return;
    for(const end of ends)for(let j=0;j<2;j++) {
      const pp=offset(end,j*2.4+rand(),.3,.16);
      rod(end,pp,.012,.008,stem,4);
      for(let k=0;k<5;k++)blade(pp,k*tau/5,.16,.045,.07,.075,k%2?'#fff6e8':'#ffe9b8',high?3:2);
      oval(pp,.035,.03,'#f2c230',.035,6);
    }
  }
  function bougainvillea() {
    // Bougainvillea: semak merambat rimbun, braktea magenta/oranye
    // bergerombol menutupi daun.
    for(let i=0;i<10;i++) {
      const a=2.4*i;
      const tip=offset(V(),a,between(.55,1.05),between(1,1.75));
      rod(V(),offset(V(),a,.3,.6),.03,.02,bark,6);
      rod(offset(V(),a,.3,.6),tip,.02,.008,bark,5);
      for(let j=0;j<(high?12:7);j++) {
        const pp=tip.clone().multiplyScalar(.4+j*.055);
        blade(pp,a+j*2.4,.3,.12,.24,.1,green(),high?4:2);
        if(fruit&&j>2)for(let k=0;k<3;k++) {
          const bp=offset(pp,a+j*1.3,.16,.05);
          blade(bp,k*tau/3+a,.18,.05,.1,.1,['#d92b7a','#e85d9a','#f2762e'][(j+k)%3],high?3:2);
        }
      }
    }
  }
  function jasmine() {
    // Melati: semak ramping, daun mengkilap berpasangan, bunga putih
    // bintang dan kuncup.
    for(let i=0;i<8;i++) {
      const a=2.4*i;
      const tip=offset(V(),a,between(.35,.65),between(.8,1.25));
      rod(V(),tip,.018,.007,stem,5);
      for(let j=1;j<=(high?6:4);j++) {
        const pp=tip.clone().multiplyScalar(j/(high?6:4));
        for(const sd of [-1,1])blade(pp,a+sd*1.2,.28,.08,.2,.09,j%2?'#2c6128':'#397938',high?4:2);
        if(fruit&&j>2) {
          const fp=offset(pp,a,.18,.06);
          for(let k=0;k<5;k++)blade(fp,k*tau/5,.11,.035,.05,.045,'#ffffff',high?3:2);
          oval(fp,.024,.02,'#ffe9b8',.024,5);
          oval(offset(pp,a+1.4,.16,-.02),.026,.045,'#eef2d8',.026,6);
        }
      }
    }
  }
  function marigold() {
    // Marigold: rumpun rimbun, daun menyirip, kepala bunga pompom
    // oranye/kuning berlapis.
    for(let i=0;i<11;i++) {
      const a=2.4*i,p=offset(V(),a,rand()*.16);
      const tip=offset(p,a,between(.18,.4),between(.55,.85));
      rod(p,tip,.016,.008,stem,5);
      for(let j=1;j<=(high?5:3);j++) {
        const pp=p.clone().lerp(tip,j/(high?5:3));
        for(const sd of [-1,1])for(let k=0;k<3;k++)
          blade(pp,a+sd*(.7+k*.45),.2,.05,.14,.04,green(),high?3:2);
      }
      if(!fruit)continue;
      const c=i%3?'#f2762e':'#f2c230';
      oval(tip,.085,.075,c,.085,high?9:6);
      if(high)for(let k=0;k<12;k++) {
        const az=k*2.4,y=between(-.5,1);
        oval(offset(tip,az,.075*Math.sqrt(Math.max(0,1-y*y)),.06*y),.032,.032,k%2?c:'#ffe066',.032,5);
      }
      oval(offset(tip,0,0,-.09),.045,.04,'#4d8a2a',.045,6);
    }
  }
  // --- Bunga gelombang 2 acuan PolyFlora ---
  function orchid() {
    // Anggrek: rumpun daun tebal melengkung, tangkai bunga melengkung
    // dengan bunga ungu/merah muda berurutan.
    for(let i=0;i<(high?11:7);i++) {
      const a=2.4*i;
      blade(offset(V(),a,.06),a,between(.42,.62),between(.34,.52),.42,.1,i%2?'#397938':'#4d8a3a',high?5:3);
    }
    if(!fruit)return;
    for(let s2=0;s2<3;s2++) {
      const a=s2*2.4+.6;
      let prev=V(0,.18,0);
      const segs=high?8:5;
      for(let j=1;j<=segs;j++) {
        const t=j/segs;
        const pp=offset(V(0,.18,0),a,.85*t*t,.9*t);
        rod(prev,pp,.011,.006,stem,4);
        if(j>2) {
          const fp=offset(pp,a+.7,.09,-.02);
          rod(pp,fp,.005,.003,stem,3);
          for(let k=0;k<5;k++)blade(fp,k*tau/5+a,.13,.03,.07,.07,k%2?'#d94f9a':'#f28bc0',high?3:2);
          oval(fp,.03,.028,'#8a2a6a',.03,5);
        }
        prev=pp;
      }
    }
  }
  function heliconia() {
    // Heliconia/pisang hias: daun besar seperti pisang, tandan braktea
    // merah menggantung berurutan.
    for(let i=0;i<(high?8:6);i++) {
      const a=2.4*i,u=i%3/2;
      const base=offset(V(),a,.14);
      rod(base,offset(base,a,.18,.8),.035,.025,stem,6);
      blade(offset(base,a,.18,.8),a,1.25-u*.35,1.05,1.25,.24,green(),high?8:4,true);
    }
    if(!fruit)return;
    for(let s2=0;s2<3;s2++) {
      const a=s2*2.4+1;
      const top=offset(V(),a,.42,1.55);
      rod(offset(V(),a,.1,.7),top,.016,.01,stem,5);
      for(let j=0;j<(high?7:5);j++) {
        const pp=offset(top,a,.1*Math.sin(j*.9),-.13*j);
        rod(offset(pp,0,0,.1),pp,.012,.008,'#c1271b',4);
        for(const sd of [-1,1])
          blade(pp,a+sd*1.35,.24,.02,.17,.085,j%2?'#d92b20':'#f2762e',high?4:2);
      }
    }
  }
  function lotus() {
    // Lotus: daun bundar lebar di tangkai tinggi, bunga merah muda
    // berlapis dan buah berbentuk pancuran.
    for(let i=0;i<(high?9:6);i++) {
      const a=2.4*i,p=offset(V(),a,between(.25,.75));
      const h=between(.55,1);
      rod(offset(p,0,0,0),offset(p,0,0,h),.018,.012,stem,5);
      oval(offset(p,0,0,h+.03),between(.3,.44),.045,i%2?'#4d8a3a':'#588d26',between(.3,.44),high?12:8);
    }
    if(!fruit)return;
    for(let s2=0;s2<3;s2++) {
      const a=s2*2.4+.8,p=offset(V(),a,.4);
      rod(p,offset(p,0,0,1.15),.016,.011,stem,5);
      const fp=offset(p,0,0,1.22);
      for(let ring=0;ring<2;ring++)for(let k=0;k<8;k++)
        blade(fp,k*tau/8+ring*.4,.2-ring*.05,.16-ring*.04,.08,.085,ring?'#f7c8dc':'#f28bb4',high?4:2);
      oval(offset(fp,0,0,.07),.05,.06,'#f2c230',.05,7);
    }
    const pp=offset(V(),3.4,.55);
    rod(pp,offset(pp,0,0,1.05),.014,.01,stem,5);
    rod(offset(pp,0,0,1.02),offset(pp,0,0,1.2),.035,.085,'#7fae35',9);
  }
  function sunflower() {
    // Bunga matahari: batang tinggi berdaun lebar, kepala besar kuning
    // berpusat cokelat miring menghadap cahaya.
    for(let s2=0;s2<3;s2++) {
      const a=s2*2.4,p=offset(V(),a,s2?.42:0),h=[1.9,1.55,1.25][s2];
      rod(p,offset(p,a,.12,h),.035,.022,stem,7);
      for(let j=0;j<(high?7:4);j++) {
        const pp=p.clone().lerp(offset(p,a,.12,h),.25+j*.1);
        blade(pp,a+j*2.4,.55,.18,.4,.19,green(),high?5:3);
      }
      if(!fruit)continue;
      const head=offset(p,a,.2,h+.12);
      rod(offset(p,a,.12,h),head,.02,.014,stem,5);
      oval(head,.21,.21,'#6d4c2f',.09,high?12:8);
      if(high)for(let k=0;k<16;k++) {
        const az=k*2.4;
        oval(offset(head,az,.13),.035,.035,k%2?'#8a5a33':'#5b3a24',.03,5);
      }
      for(let k=0;k<(high?22:14);k++) {
        const az=k*tau/(high?22:14);
        blade(offset(head,az,.17),az,.32,.24,.04,.08,k%2?'#f7b731':'#f2c230',high?4:2);
      }
    }
  }
  const builders={kelapa:palm,pisang:banana,pepaya:papaya,mangga:()=>broadleaf(false),
    beringin:()=>broadleaf(true),bambu:bamboo,padi:rice,jagung:()=>crop(true),
    singkong:()=>crop(false),keladi:()=>ornamental(false),soka:()=>ornamental(true),
    nangka:()=>fruitTree('nangka'),rambutan:()=>fruitTree('rambutan'),cabai:chili,
    serai:lemongrass,pakis:fern,rambat:climber,durian:()=>fruitTree('durian'),
    manggis:()=>fruitTree('manggis'),belimbing:()=>fruitTree('belimbing'),
    jambu:()=>fruitTree('jambu'),tomat:tomato,nanas:pineapple,tebu:sugarcane,bakau:mangrove,
    jati:teak,kapok:kapok,trembesi:rainTree,kopi:coffee,kakao:cacao,kembangSepatu:hibiscus,
    kamboja:frangipani,bougainvillea:bougainvillea,melati:jasmine,marigold:marigold,
    anggrek:orchid,heliconia:heliconia,lotus:lotus,bungaMatahari:sunflower};
  builders[name]();
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.translate(0,-geo.boundingBox.min.y,0);
  if(height) {
    const scale=height/geo.boundingBox.max.y;
    geo.scale(scale,scale,scale);
  }
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85}));
  mesh.castShadow=mesh.receiveShadow=true;
  const root=new T.Group();
  root.name=name;
  root.userData={seed,detail,triangles:idx.length/3};
  root.add(mesh);
  return root;
}

export const vegetation=Object.freeze(Object.fromEntries(
  'kelapa pisang mangga pepaya beringin bambu padi singkong jagung keladi soka nangka rambutan cabai serai pakis rambat durian manggis belimbing jambu tomat nanas tebu bakau jati kapok trembesi kopi kakao kembangSepatu kamboja bougainvillea melati marigold anggrek heliconia lotus bungaMatahari'.split(' ')
    .map(id=>[id,options=>plant(id,options)])
));
