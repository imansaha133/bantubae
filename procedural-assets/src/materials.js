import * as T from 'three';
const palette={
  "wood-03": "#693324",
  "wood-06": "#c8955f",
  "wood-08": "#cd9a74",
  "wood-10": "#5a4232",
  "wooden-planks-02": "#766962",
  "wooden-planks-06": "#948f8c",
  "old-wooden-wall-02": "#766e6c",
  "wooden-floor-01": "#867967",
  "brick-wall-29": "#63433c",
  "brick-wall-16": "#905438",
  "brick-wall-05": "#a65e3b",
  "white-brick-wall-01": "#dedede",
  "white-stucco-wall-03": "#cbcbcb",
  "stucco-wall-01": "#767370",
  "concrete-wall-01": "#8d8277",
  "concrete-wall-02": "#5c5a58",
  "stone-wall-03": "#676662",
  "white-tiles-03": "#c2c2c2",
  "bathroom-floor-tiles-02": "#787878",
  "blue-tiles-01": "#5a6281",
  "stone-tiles-floor-02": "#818180",
  "parquet-flooring-06": "#b28868",
  "marble-04": "#3e4747",
  "polished-concrete-01": "#6c6a69",
  "asphalt-01": "#767679",
  "asphalt-02": "#444242",
  "paving-12": "#544f4b",
  "paving-stone-03": "#a39fa0",
  "paving-stone-08": "#8c867d",
  "gravel-04": "#746766",
  "gravel-driveway-01": "#a09e9d",
  "path-01": "#5f5f5e",
  "bark-19": "#52472c",
  "grass-01": "#969953",
  "ground-dirt-03": "#68635f",
  "forest-ground-01": "#655c55",
  "dirt-02": "#8a7d71",
  "rock-13": "#6d6756",
  "fabric-02": "#630f16",
  "fabric-08": "#d6c9b2",
  "blue-cotton-01": "#484e64",
  "red-cotton-01": "#853b44",
  "jeans-02": "#414042",
  "brown-leather-01": "#4a3120",
  "painted-metal-02": "#9c8448",
  "old-iron-01": "#7d807d",
  "galvanized-steel-02": "#9a9a9a",
  "rusty-metal-panel-01": "#a8a39d",
  "corrugated-metal-panel-01": "#984f51",
  "brushed-iron-01": "#c1c4c4"
};
export async function listMaterials(){
  return Object.entries(palette).map(([id,color])=>({id,color,category:'Warna dasar'}));
}
export async function createMaterial(id,{tile=.65}={}){
  if(!Object.hasOwn(palette,id)) throw new RangeError(`Warna tidak tersedia: ${id}`);
  const mat=new T.MeshStandardMaterial({name:id,color:palette[id],roughness:.85});
  mat.userData={tile,mode:'cartoon'};
  return mat;
}
