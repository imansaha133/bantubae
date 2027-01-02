import * as T from 'three';

// Work in hip space (Z up). Only draw the lower legs below the moving hem.
export function attachSkirt(parts, kit, engine, {fabric,pleats,length,flare=1}) {
  const drop = T.MathUtils.clamp(length,.23,.43);
  const outline = [];
  // Straight panels and short bevels keep the printed pattern evenly spaced.
  const corners = [[-1,-.9],[-.95,-1],[.95,-1],[1,-.9],[1,.9],[.95,1],[-.95,1],[-1,.9],[-1,-.9]];
  let distance = 0;
  for(let k=0;k<8;k++) {
    const [x,y]=corners[k], [u,v]=corners[k+1];
    const size=Math.hypot((x-u)*.3,(y-v)*.18);
    const steps=k%2===0 ? 1 : x===u ? 24 : 40;
    for(let i=0;i<steps;i++) {
      const t=i/steps;
      outline.push([x+(u-x)*t,y+(v-y)*t,distance+t*size,pleats && i%4===2 ? .012 : 0]);
    }
    distance+=size;
  }
  outline.push([-1,-.9,distance,0]);
  const n=outline.length, uv=[], indices=[];
  for(const row of [0,1]) for(let i=0;i<n;i++) {
    uv.push(outline[i][2]/distance*3,1-row);
    if(!row && i<n-1) indices.push(i,i+n,i+1,i+1,i+n,i+1+n);
  }
  const geo=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(n*6),3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',pos);
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
  const material=kit.ghostify(new T.MeshPhysicalMaterial({
    map:engine.texture(fabric,{repeat:true}),roughness:.8,side:T.DoubleSide
  }),parts.ch);
  const mesh=new T.Mesh(geo,material);
  mesh.name='skirt';
  mesh.castShadow=mesh.receiveShadow=true;
  parts.hips.add(mesh);
  parts.skirt=mesh;
  parts.ch.meshes.push(mesh);

  const legs=[parts.leg_L,parts.leg_R].map(pivot=>{
    const leg=pivot.children[0], geometry=leg.geometry;
    const position=geometry.attributes.position.setUsage(T.DynamicDrawUsage);
    // The upper half of the UV block is inside the garment. Preserve shoe UVs.
    const upper=[];
    for(let i=0;i<position.count;i++) {
      if(position.getZ(i)<0) continue;
      upper.push(i);
      if(geometry.attributes.uv.getY(i)>.8) geometry.attributes.uv.setY(i,1-2*(drop-.025));
    }
    return {pivot,leg,geometry,position,upper,original:position.clone(),last:new T.Matrix4()};
  });
  const v=new T.Vector3(), axis=new T.Vector3(), inverse=new T.Matrix4();
  const direction=new T.Quaternion(), back=new T.Quaternion();
  function fit() {
    for(const {pivot} of legs) pivot.updateMatrix();
    if(legs.every(l=>l.last.equals(l.pivot.matrix))) return;
    direction.copy(legs[0].pivot.quaternion).slerp(legs[1].pivot.quaternion,.5);
    back.copy(direction).invert();
    let depth=drop;
    for(const {pivot} of legs) {
      axis.set(0,0,1).applyQuaternion(pivot.quaternion).applyQuaternion(back);
      depth=Math.min(depth,drop*Math.max(.48,axis.z));
    }
    const {waist,depth:thickness}=parts.body;
    let width=.314*waist, front=.193*thickness;
    for(const {pivot,leg,position,original,upper,geometry,last} of legs) {
      last.copy(pivot.matrix);
      inverse.copy(pivot.matrix).invert();
      axis.set(0,0,1).applyQuaternion(pivot.quaternion).applyQuaternion(back);
      for(const i of upper) {
        v.fromBufferAttribute(original,i).add(leg.position).applyMatrix4(pivot.matrix).applyQuaternion(back);
        // Intersect each leg edge with the hem, leaving a small concealed overlap.
        const offset=(-depth+.018-v.z)/Math.max(.48,axis.z);
        v.addScaledVector(axis,offset);
        v.z=-depth+.018;
        v.x=T.MathUtils.clamp(v.x,-.43,.43);
        v.y=T.MathUtils.clamp(v.y,-.48,.48);
        width=Math.max(width,Math.abs(v.x)+.04);
        front=Math.max(front,Math.abs(v.y)+.05);
        v.applyQuaternion(direction).applyMatrix4(inverse).sub(leg.position);
        position.setXYZ(i,v.x,v.y,v.z);
      }
      position.needsUpdate=true;
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
      if(geometry.boundingBox) geometry.computeBoundingBox();
    }
    for(let i=0;i<n;i++) {
      const [x,y,,fold]=outline[i];
      pos.setXYZ(i,x*.267*waist*(1+(flare-1)*.4),y*.143*thickness*(1+(flare-1)*.4),.006);
      v.set(x*(width*flare+fold),y*(front*flare+fold),-depth).applyQuaternion(direction);
      pos.setXYZ(n+i,v.x,v.y,v.z);
    }
    pos.needsUpdate=true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    if(geo.boundingBox) geo.computeBoundingBox();
  }
  mesh.updateMatrixWorld=function(force) {
    fit();
    T.Mesh.prototype.updateMatrixWorld.call(this,force);
  };
  fit();
}
