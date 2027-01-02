import * as T from 'three';

// Rasio terhadap rig standar. belly dan lean dalam meter lokal.
const shape=(waist,shoulder,depth,arm,leg,belly=0,lean=0)=>
  Object.freeze({waist,shoulder,depth,arm,leg,belly,lean});
export const BODY_TYPES=Object.freeze({
  normal:shape(1,1,1,1,1),
  slim:shape(.81,.88,.84,.84,.84),
  athletic:shape(.98,1.24,1.15,1.21,1.05),
  chubby:shape(1.18,1.11,1.19,1.09,1.14,.065),
  fat:shape(1.37,1.22,1.36,1.17,1.28,.12),
  elderly:shape(.94,.92,.97,.91,.94,0,.072)
});

// t: 0 di sabuk, 1 di bahu. Bagian depan lebih menonjol di bawah dada.
export function section(b,t){
  t=T.MathUtils.clamp(t,0,1);
  const bulge=b.belly*Math.sin(Math.PI*Math.pow(t,.68));
  return {
    width:T.MathUtils.lerp(b.waist,b.shoulder,t)+bulge*.43,
    front:.125*b.depth+bulge+b.lean*t,
    back:.125*b.depth-b.lean*t
  };
}

export function fitBody(p,type){
  if(!Object.hasOwn(BODY_TYPES,type)) throw new RangeError(`Tipe tubuh tidak dikenal: ${type}`);
  const b=BODY_TYPES[type];
  p.body=b;p.bodyType=type;
  if(type==='normal') return;
  const torso=p.torso;
  // Sisi depan rig menghadap -Y. Pertahankan urutan material dan UV baju.
  const geo=new T.BoxGeometry(.5,.25,.5,1,1,12);
  const {position:v,uv}=geo.attributes;
  for(const group of geo.groups){
    const seen=new Set();
    for(let j=group.start;j<group.start+group.count;j++){
      const i=geo.index.getX(j);
      if(seen.has(i)) continue;
      seen.add(i);
      const x=v.getX(i),y=v.getY(i),t=v.getZ(i)*2+.5;
      const a=section(b,t),side=group.materialIndex;
      if(side<4) uv.setXY(i,[.5+y*4,.5-y*4,.5-x*2,.5+x*2][side],t);
      else uv.setXY(i,.5+x*2,side===4?.75+2*y:.045+.2*y);
      v.setX(i,x*a.width);
      v.setY(i,y<0?-a.front:a.back);
    }
  }
  geo.computeVertexNormals();
  torso.geometry.dispose();torso.geometry=geo;
  p.neck.position.y=-b.lean;
  p.neck.rotation.x=b.lean;
  for(const side of ['L','R']){
    const sign=side==='L'?1:-1;
    const arm=p['arm_'+side],leg=p['leg_'+side];
    arm.position.x=sign*(.25*section(b,.75).width+.1*b.arm);
    arm.position.y=-b.lean*.75;
    leg.position.x=sign*.125*b.leg;
    for(const key of ['arm','elbow','leg','knee','ankle']){
      const scale=key==='arm'||key==='elbow'?b.arm:b.leg;
      const mesh=p[key+'_'+side].children[0];
      mesh.geometry.scale(scale,scale,1);
      if(key==='arm'||key==='elbow'){
        const pos=mesh.geometry.attributes.position;
        for(let i=0;i<pos.count;i++){
          const t=(key==='arm'?.75:.25)+2*pos.getZ(i);
          const delta=section(b,t).width-section(b,.75).width;
          pos.setX(i,pos.getX(i)+sign*.25*delta);
          pos.setY(i,pos.getY(i)+b.lean*(.75-t));
        }
        mesh.geometry.computeVertexNormals();
        mesh.geometry.computeBoundingSphere();
        mesh.geometry.computeBoundingBox();
      }
    }
  }
}
