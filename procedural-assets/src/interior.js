import * as T from 'three';

const tau = 2*Math.PI;
const V = (x=0,y=0,z=0)=>new T.Vector3(x,y,z);

// Set interior Lite: satu mesh vertex-colour per item, satuan meter,
// Y-up, origin di lantai (lampuGantung: origin di plafon, menggantung
// ke bawah). Bentuk mengacu katalog PolyInterior (MIT); tidak ada kode,
// tekstur, atau geometri PolyInterior yang dipakai.
// Opsi: seed, detail 'high'|'low', color (warna utama), scale.
function item(name,{seed=7,detail='high',color,scale=1}={}) {
  if (!['high','low'].includes(detail)) throw new RangeError('detail: high / low');
  if (!(Number.isFinite(scale)&&scale>0)) throw new RangeError('scale harus positif');
  const high=detail==='high';
  let state=seed>>>0;
  const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const pos=[],rgb=[],idx=[];
  const col=new T.Color();
  function vertex(p,c,gain=1) {
    pos.push(p.x,p.y,p.z); col.set(c);
    rgb.push(col.r*gain,col.g*gain,col.b*gain);
    return pos.length/3-1;
  }
  function quad(a,b,c,d) { idx.push(a,b,d,b,c,d); }
  // Kotak berpusat di (x,y,z), ukuran w x h x d, opsional rotasi Y lalu Z.
  function box(x,y,z,w,h,d,c,ry=0,rz=0) {
    const cs=Math.cos(ry),sn=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
    const corner=(sx,sy,sz2)=>{
      let px=sx*w/2,py=sy*h/2; const pz=sz2*d/2;
      const tx=px*cz-py*sz, ty=px*sz+py*cz; px=tx; py=ty;
      return V(x+px*cs+pz*sn,y+py,z-px*sn+pz*cs);
    };
    const faces=[ // [normal gain, empat sudut]
      [1,[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]],
      [.55,[-1,-1,1],[1,-1,1],[1,-1,-1],[-1,-1,-1]],
      [.92,[-1,-1,1],[-1,1,1],[1,1,1],[1,-1,1]],
      [.62,[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,-1]],
      [.8,[1,-1,1],[1,1,1],[1,1,-1],[1,-1,-1]],
      [.7,[-1,-1,-1],[-1,1,-1],[-1,1,1],[-1,-1,1]],
    ];
    for(const [g,...pts] of faces) {
      const ids=pts.map(p=>vertex(corner(...p),c,g));
      quad(...ids);
    }
  }
  function rod(p,q,r,s,c,sides=high?10:6) {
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
  function oval(p,w,h,c,depth=w,steps=high?14:8) {
    const rows=high?8:4;
    for(let j=0;j<=rows;j++) {
      const b=Math.PI*(j/rows-.5);
      for(let i=0;i<steps;i++) {
        const a=tau*i/steps;
        const k=vertex(p.clone().add(V(w*Math.cos(a)*Math.cos(b),h*Math.sin(b),depth*Math.sin(a)*Math.cos(b))),c,.65+.45*j/rows);
        const m=i===steps-1?k-steps+1:k+1;
        if(j)quad(k-steps,k,m,m-steps);
      }
    }
  }
  // Profil putar: daftar [radius, y] dari bawah ke atas.
  function lathe(profile,c,steps=high?18:10) {
    let prev=null;
    for(const [r,y] of profile) {
      const ring=[];
      for(let i=0;i<steps;i++) {
        const a=tau*i/steps;
        ring.push(vertex(V(r*Math.cos(a),y,r*Math.sin(a)),c,.72+.28*Math.abs(Math.sin(a))));
      }
      if(prev)for(let i=0;i<steps;i++)quad(prev[i],prev[(i+1)%steps],ring[(i+1)%steps],ring[i]);
      prev=ring;
    }
  }
  const extras={};
  const extraMat=c=>new T.MeshStandardMaterial({color:c,roughness:.85,metalness:0});
  function extraBox(parent,w,h,d,c,x,y,z,rz=0) {
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),extraMat(c));
    m.position.set(x,y,z); m.rotation.z=rz;
    m.castShadow=m.receiveShadow=true; parent.add(m); return m;
  }
  const wood='#a06a3a', woodDark='#7a4e2a', woodLight='#c98d5a';
  const main=color;
  const builders={
    sofa() {
      const c=main||'#2e7d74', c2=main||'#359084';
      box(0,.32,0,1.9,.42,.85,c);                    // dudukan
      box(0,.72,-.34,1.9,.62,.22,c);                 // sandaran
      for(const s of [-1,1])box(s*.82,.55,0,.26,.66,.88,c); // lengan
      for(const s of [-1,1]) {
        box(s*.42,.56,.05,.72,.16,.62,c2);           // bantal duduk
        box(s*.42,.82,-.2,.72,.42,.16,c2,0,s*.03);   // bantal sandar
        box(s*.8,.06,.34,.09,.12,.09,woodDark);
        box(s*.8,.06,-.34,.09,.12,.09,woodDark);
      }
      box(-.62,.68,.22,.34,.34,.12,'#f2b234',.3);    // bantal aksen
      box(.62,.68,.22,.34,.34,.12,'#e4572e',-.25);
    },
    mejaMakan() {
      const c=main||woodLight;
      box(0,.74,0,1.6,.06,.95,c);
      box(0,.68,0,1.44,.07,.8,wood);
      for(const sx of [-1,1])for(const sz of [-1,1])
        box(sx*.7,.35,sz*.38,.08,.7,.08,woodDark);
      box(0,.16,0,1.4,.05,.06,woodDark);
      for(const px of [-.45,.45])for(const pz of [-.25,.25]) {
        oval(V(px,.775,pz),.13,.018,'#f5f0e6',.13,12);   // piring
        oval(V(px,.79,pz),.085,.02,'#f2b234',.085,10);   // nasi/lauk
      }
      oval(V(0,.82,0),.16,.07,'#b5562e',.16,12);         // mangkuk tengah
    },
    lemari() {
      const c=main||wood;
      box(0,1.0,0,1.2,2.0,.55,c);
      for(const s of [-1,1]) {
        box(s*.295,1.02,.285,.55,1.86,.03,woodLight);       // pintu
        box(s*.295,1.35,.305,.4,.95,.015,'#bfe3e8');        // cermin/kaca
        rod(V(s*.07,1.0,.32),V(s*.07,1.22,.32),.014,.014,'#4a3520',6); // gagang
      }
      box(0,2.04,0,1.3,.08,.62,woodDark);                   // lis atas
      box(0,.05,0,1.26,.1,.6,woodDark);                     // kaki/plint
    },
    tempatTidur() {
      const c=main||wood;
      box(0,.32,0,1.5,.3,2.1,c);                            // rangka
      box(0,.75,-1.02,1.5,1.05,.1,c);                       // kepala ranjang
      box(0,.45,1.02,1.5,.5,.08,c);
      box(0,.53,0,1.42,.16,2.0,'#f5f0e6');                  // kasur
      box(0,.6,.35,1.46,.07,1.35,main?'#f5f0e6':'#2e7d74'); // selimut
      box(0,.63,-.18,1.46,.05,.18,'#f2b234');               // lipatan
      for(const s of [-1,1])box(s*.38,.65,-.78,.6,.13,.38,'#ffffff',s*.05); // bantal
      for(const sx of [-1,1])for(const sz of [-1,1])
        box(sx*.68,.09,sz*.98,.09,.18,.09,woodDark);
    },
    mejaSekolah() {
      const c=main||woodLight;
      box(0,.73,0,.65,.045,.48,c);                          // daun meja
      box(0,.62,-.02,.58,.16,.4,'#8a5a33');                 // laci terbuka
      box(0,.63,.19,.5,.12,.02,'#6d4525');
      for(const sx of [-1,1])for(const sz of [-1,1])
        box(sx*.28,.35,sz*.19,.045,.7,.045,'#3c4650');
      box(.12,.77,.05,.3,.025,.22,'#2e5fa3',.15);           // buku
      box(.12,.785,.05,.28,.012,.2,'#ffffff',.15);
      rod(V(-.2,.76,.12),V(-.05,.76,.16),.008,.008,'#f2b234',6); // pensil
    },
    kursiSekolah() {
      const c=main||'#2e7d74';
      box(0,.45,0,.44,.04,.42,c);
      box(0,.78,-.2,.44,.34,.035,c,0,0);
      box(0,.63,-.2,.44,.05,.03,'#3c4650');
      for(const sx of [-1,1])for(const sz of [-1,1])
        box(sx*.19,.22,sz*.18,.04,.45,.04,'#3c4650');
      box(0,.16,.18,.38,.03,.03,'#3c4650');
    },
    papanTulis() {
      const c=main||'#1f4d3a';
      box(0,0,0,2.4,1.25,.06,wood);                         // bingkai
      box(0,0,.035,2.26,1.11,.02,c);                        // bidang tulis
      box(0,-.68,.09,2.4,.05,.16,woodLight);                // talang kapur
      rod(V(-.9,-.63,.1),V(-.78,-.63,.1),.012,.012,'#ffffff',6); // kapur
      box(.85,-.62,.1,.14,.05,.06,'#8a5a33');               // penghapus
    },
    televisi() {
      box(0,.62,0,1.25,.74,.06,'#22262b');                  // panel
      box(0,.62,.035,1.15,.64,.012,main||'#14424a');        // layar toska gelap
      box(-.28,.72,.045,.5,.3,.006,'#2e7d8a',0,.12);        // pantulan
      rod(V(0,.25,0),V(0,.08,0),.03,.03,'#22262b',8);
      box(0,.03,0,.6,.05,.3,'#22262b');                     // kaki
      box(0,-.28,0,1.5,.5,.42,wood);                        // meja TV menyatu
      box(0,-.28,.22,1.34,.34,.02,woodDark);
    },
    kipas() {
      const c=main||'#e4572e';
      lathe([[0,0],[.16,0],[.17,.04],[.08,.09],[.05,.14]],'#3c4650');
      rod(V(0,.1,0),V(0,.52,0),.028,.024,'#3c4650',8);
      oval(V(0,.68,-.04),.11,.13,'#3c4650',.14,10);         // motor
      const hub=V(0,.68,.1);
      const rotor=new T.Group(); rotor.position.copy(hub); extras.rotor=rotor;
      for(let i=0;i<3;i++) {                                // bilah (berputar)
        const a=rand()*tau+i*tau/3;
        extraBox(rotor,.3,.15,.015,c,Math.cos(a)*.17,Math.sin(a)*.17,-.02,a+.5);
      }
      const hubMesh=new T.Mesh(new T.SphereGeometry(1,12,8),extraMat('#f5f0e6'));
      hubMesh.scale.set(.055,.055,.05); hubMesh.castShadow=true; rotor.add(hubMesh);
      const steps=high?28:16;                               // jeruji sangkar
      for(let i=0;i<steps;i++) {
        const a=tau*i/steps;
        rod(hub.clone().add(V(Math.cos(a)*.05,Math.sin(a)*.05,.03)),
            hub.clone().add(V(Math.cos(a)*.34,Math.sin(a)*.34,-.02)),.004,.004,'#9aa7b1',4);
      }
      for(const r of [.18,.26,.34])for(let i=0;i<steps;i++) {
        const a=tau*i/steps,b=tau*(i+1)/steps,z=.03-.05*r/.34;
        rod(hub.clone().add(V(Math.cos(a)*r,Math.sin(a)*r,z)),
            hub.clone().add(V(Math.cos(b)*r,Math.sin(b)*r,z)),.004,.004,'#9aa7b1',4);
      }
    },
    lampuGantung() {
      // Origin di plafon; kap menggantung ke bawah.
      rod(V(0,0,0),V(0,-.55,0),.012,.012,'#3c4650',6);      // kabel
      lathe([[.05,0],[.07,-.04],[.03,-.08]],'#3c4650',10);  // dudukan plafon
      const c=main||'#e4572e';
      const profile=[[.035,-.55],[.1,-.6],[.24,-.78],[.3,-.92],[.29,-.94],[.22,-.8],[.08,-.66]];
      // kap di lathe terbalik: gambar manual agar sisi dalam terlihat
      lathe(profile,c,high?20:12);
      const bohlam=new T.Mesh(new T.SphereGeometry(1,14,10),
        new T.MeshStandardMaterial({color:'#ffd98a',emissive:'#ffb84d',emissiveIntensity:.9,roughness:.4}));
      bohlam.scale.set(.07,.09,.07); bohlam.position.set(0,-.9,0);
      extras.bohlam=bohlam;
    },
    kendi() {
      const c=main||'#b5562e';
      lathe([[0,0],[.09,0],[.14,.05],[.165,.14],[.15,.24],[.09,.3],[.055,.33],[.06,.38],[.085,.4],[.09,.43]],c);
      // cerat miring
      rod(V(.1,.2,0),V(.24,.3,0),.035,.02,c,10);
      oval(V(.245,.305,0),.022,.022,'#7a3a1e',.022,8);
      // leher hias
      lathe([[.062,.345],[.075,.36],[.062,.375]],'#8a3f20',14);
    },
    kompor() {
      // Kompor gas dua tungku di atas meja dapur, wajan dan panci.
      box(0,.4,0,1.1,.8,.6,wood);                       // kabinet
      box(0,.82,0,1.16,.05,.66,'#d8dde2');              // permukaan
      for(const s of [-1,1]) {
        box(s*.27,.42,.31,.46,.62,.02,woodLight);       // pintu kabinet
        rod(V(s*.06,.42,.34),V(s*.06,.58,.34),.012,.012,'#4a3520',6);
      }
      for(const s of [-1,1]) {
        oval(V(s*.27,.87,0),.15,.025,'#22262b',.15,14);
        oval(V(s*.27,.885,0),.09,.02,'#3c4650',.09,12);
        rod(V(s*.27,.8,.34),V(s*.27,.8,.38),.02,.02,'#e4572e',8); // kenop
      }
      oval(V(-.27,.93,0),.17,.06,'#4a4f55',.17,16);     // wajan
      rod(V(-.42,.95,0),V(-.62,1.0,0),.014,.012,'#22262b',6);
      oval(V(-.27,.96,0),.13,.025,'#f2b234',.13,12);    // masakan
      oval(V(.27,1.02,0),.13,.09,'#b8c2ca',.13,16);
      oval(V(.27,1.12,0),.125,.025,'#8a97a3',.125,14);  // tutup
      oval(V(.27,1.16,0),.03,.025,'#22262b',.03,8);
    },
    kulkas() {
      const c=main||'#7fc4bd';
      box(0,.85,0,.72,1.7,.66,c);                       // badan retro membulat kesan
      box(0,1.32,.34,.64,.62,.03,c);                    // pintu freezer
      box(0,.62,.34,.64,.72,.03,c);                     // pintu bawah
      box(0,1.0,.355,.64,.03,.015,'#e8f2f0');           // garis pisah
      rod(V(.26,1.18,.38),V(.26,1.42,.38),.016,.016,'#e8f2f0',8); // gagang
      rod(V(.26,.72,.38),V(.26,.94,.38),.016,.016,'#e8f2f0',8);
      box(-.18,1.45,.365,.16,.2,.01,'#ffffff',.06);     // catatan tempel
      box(.05,1.5,.365,.07,.07,.012,'#e4572e');         // magnet
      box(-.05,1.28,.365,.06,.06,.012,'#f2b234');
      box(0,.04,.2,.66,.08,.5,'#3c4650');               // kaki
    },
    rakBuku() {
      const c=main||wood;
      for(const s of [-1,1])box(s*.55,.9,0,.05,1.8,.32,c);
      box(0,1.82,0,1.15,.05,.34,c);
      box(0,.05,0,1.15,.1,.34,woodDark);
      const palette=['#e4572e','#2e7d74','#f2b234','#2e5fa3','#d94f9a','#588d26','#8a5a33'];
      for(let shelf=0;shelf<4;shelf++) {
        const y=.14+shelf*.44;
        box(0,y,0,1.06,.04,.3,c);
        let x=-.48;
        while(x<.42) {
          const w=.035+rand()*.035,h=.26+rand()*.1;
          if(rand()<.12){x+=.09;continue;}              // celah
          box(x+w/2,y+.02+h/2,0,w,h,.22,palette[Math.floor(rand()*palette.length)],0,rand()<.08?.12:0);
          x+=w+.006;
        }
      }
    },
    karpet() {
      const c=main||'#b5342a';
      box(0,.015,0,2.6,.03,1.8,c);
      box(0,.032,0,2.36,.006,1.56,'#e8d3ac');
      box(0,.036,0,2.12,.006,1.32,c);
      for(let i=0;i<7;i++)for(let j=0;j<5;j++)          // motif belah ketupat
        box(-.9+i*.3,.042,-.48+j*.24,.11,.006,.11,(i+j)%2?'#f2b234':'#2e7d74',Math.PI/4);
      for(const s of [-1,1])for(let i=0;i<13;i++)       // rumbai
        rod(V(s*1.3,.015,-.78+i*.13),V(s*1.44,.01,-.78+i*.13),.008,.005,'#e8d3ac',4);
    },
    gorden() {
      // Origin di tengah rel; dua panel kain berlipat.
      const c=main||'#2e7d74';
      rod(V(-1.1,0,0),V(1.1,0,0),.02,.02,'#8a5a33',8);  // rel
      for(const s of [-1,1])oval(V(s*1.13,0,0),.045,.045,'#f2b234',.045,10);
      for(const s of [-1,1]) {
        const folds=high?9:6;
        for(let i=0;i<folds;i++) {
          const x=s*(.18+i*.085), z=Math.sin(i*1.9)*.045;
          box(x,-1.05,z,.085,2.0,.035,i%2?c:'#359084',0,s*.015);
        }
        box(s*.52,-.08,.02,.78,.16,.05,'#f2b234');      // poni atas
        rod(V(s*.86,-1.15,.06),V(s*.86,-1.32,.06),.02,.014,'#f2b234',6); // tali pengikat
      }
    },
    jamDinding() {
      // Origin di tengah jam; jarum menunjukkan 07.05 (pagi sekolah).
      const c=main||'#e4572e';
      oval(V(0,0,0),.32,.32,c,.045,high?28:18);        // bingkai bundar
      oval(V(0,0,.045),.27,.27,'#ffffff',.015,high?28:18); // bidang jam
      for(let i=0;i<12;i++) {
        const a=i*tau/12;
        box(Math.sin(a)*.225,Math.cos(a)*.225,.062,.018,i%3?.035:.06,.01,'#22262b',0,-a);
      }
      const jarumJam=new T.Group(); jarumJam.position.set(0,0,.07);
      jarumJam.rotation.z=-7*tau/12; extras.jarumJam=jarumJam;
      extraBox(jarumJam,.028,.15,.012,'#22262b',0,.075,0);
      const jarumMenit=new T.Group(); jarumMenit.position.set(0,0,.072);
      jarumMenit.rotation.z=-tau/12; extras.jarumMenit=jarumMenit;
      extraBox(jarumMenit,.02,.21,.012,'#22262b',0,.1,0);
      oval(V(0,0,.075),.028,.028,c,.015,10);
    },
    radio() {
      const c=main||'#a06a3a';
      box(0,.19,0,.62,.38,.24,c);                       // badan kayu retro
      box(-.14,.19,.125,.3,.3,.015,'#e8d3ac');          // kisi speaker
      for(let i=0;i<5;i++)box(-.14,.08+i*.055,.135,.26,.018,.008,'#8a5a33');
      box(.17,.27,.125,.2,.1,.015,'#14424a');           // jendela frekuensi
      box(.13,.27,.135,.012,.08,.008,'#e4572e');        // jarum frekuensi
      for(const dx of [.1,.24]) {
        rod(V(dx,.1,.12),V(dx,.1,.17),.032,.032,'#f2b234',12); // kenop
      }
      rod(V(.24,.38,-.05),V(.62,.95,-.12),.006,.004,'#9aa7b1',6); // antena
      oval(V(.62,.95,-.12),.014,.014,'#e4572e',.014,8);
      for(const s of [-1,1])box(s*.26,.015,.07,.06,.03,.06,woodDark);
    },
    tingkat() {
      // Rantang enamel Peranakan bertingkat dengan gagang lengkung.
      const cols=main?[main,main,main,main]:['#7fc4bd','#f28bb4','#7fc4bd','#f2b234'];
      for(let i=0;i<4;i++) {
        const y=.07+i*.13;
        lathe([[.02,y-.06],[.15,y-.06],[.165,y],[.16,y+.055],[.14,y+.065]],cols[i],high?20:14);
        lathe([[.165,y+.045],[.17,y+.06],[.16,y+.07]],'#e8f2f0',high?20:14); // bibir putih
      }
      const top=.07+3*.13+.07;
      lathe([[.02,top],[.12,top],[.15,top+.045],[.05,top+.09],[.02,top+.1]],cols[3],high?20:14); // tutup
      for(const s of [-1,1]) {                          // rangka gagang
        rod(V(s*.17,0,0),V(s*.19,top+.1,0),.011,.011,'#8a97a3',6);
        rod(V(s*.19,top+.1,0),V(s*.08,top+.3,0),.011,.011,'#8a97a3',6);
      }
      rod(V(-.08,top+.3,0),V(.08,top+.3,0),.014,.014,'#8a5a33',8); // pegangan kayu
    },
  };
  if (!Object.hasOwn(builders,name)) throw new RangeError(`Interior tidak ditemukan: ${name}`);
  builders[name]();
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(idx);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0,side:T.DoubleSide}));
  mesh.castShadow=mesh.receiveShadow=true;
  const group=new T.Group();
  group.name=name;
  group.add(mesh);
  let triangles=idx.length/3;
  if (name==='papanTulis' && typeof document!=='undefined') {
    // Tulisan kapur Indonesia sebagai tekstur canvas kecil.
    const cv=document.createElement('canvas'); cv.width=1024; cv.height=512;
    const g=cv.getContext('2d');
    g.clearRect(0,0,1024,512);
    g.fillStyle='rgba(255,255,255,.92)';
    g.font='bold 64px "Comic Sans MS", cursive';
    g.fillText('Belajar Matematika',48,96);
    g.font='56px "Comic Sans MS", cursive';
    g.fillText('2 + 3 = 5',64,210);
    g.fillText('7 x 8 = 56',64,300);
    g.fillText('12 : 4 = 3',64,390);
    g.strokeStyle='rgba(255,255,255,.9)'; g.lineWidth=6;
    g.beginPath(); g.moveTo(640,400); g.lineTo(940,400); g.lineTo(640,150); g.closePath(); g.stroke();
    g.font='44px "Comic Sans MS", cursive';
    g.fillText('a',600,300); g.fillText('b',770,455); g.fillText('c',820,260);
    const tex=new T.CanvasTexture(cv);
    tex.colorSpace=T.SRGBColorSpace; tex.anisotropy=4;
    const writing=new T.Mesh(new T.PlaneGeometry(2.2,1.05),
      new T.MeshBasicMaterial({map:tex,transparent:true}));
    writing.position.set(0,0,.048);
    group.add(writing);
    triangles+=2;
  }
  for(const part of Object.values(extras))group.add(part);
  group.scale.setScalar(scale);
  group.userData={triangles,detail,seed,parts:extras};
  return group;
}

export const interior=Object.freeze(Object.fromEntries(
  'sofa mejaMakan lemari tempatTidur mejaSekolah kursiSekolah papanTulis televisi kipas lampuGantung kendi kompor kulkas rakBuku karpet gorden jamDinding radio tingkat'
    .split(' ').map(id=>[id,options=>item(id,options)])));
