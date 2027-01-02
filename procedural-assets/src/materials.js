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
  "brushed-iron-01": "#c1c4c4",
  "roof-tiles-clay": "#9a4a32",
  "roof-tiles-dark": "#6e3a2c",
  "thatch-straw": "#b89a58",
  "sand-01": "#cbb489",
  "moss-01": "#5c7038",
  "dry-leaves-01": "#8a5a30",
  "water-pond": "#2e6b6e",
  "carpet-red": "#7e2430",
  "terracotta-01": "#a85f3f",
  "road-marking-white": "#e8e8e2",
  "road-marking-yellow": "#e0b62e",
  "bamboo-01": "#b3a05e",
  "clay-wall": "#a97c50",
  "charcoal-01": "#2c2c2e"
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

// Tekstur PBR asli (CGBookcase CC0, 1K diturunkan ke 512px JPG) hanya
// untuk permukaan besar: tanah, jalan, atap. Benda kecil dan tokoh tetap
// bidang warna agar tidak jomplang dengan gaya blocky.
export const SURFACE_TEXTURES = ['rumput','tanah','jalan','jalan-tanah','atap-seng'];
const texLoader = new T.TextureLoader();
export async function createSurfaceMaterial(id, {repeat=8, repeatY}={}){
  if(!SURFACE_TEXTURES.includes(id)) throw new RangeError(`Tekstur permukaan tidak tersedia: ${id}`);
  const base = new URL('../textures/', import.meta.url);
  const load = async (kind, srgb) => {
    const tex = await texLoader.loadAsync(new URL(`${id}-${kind}.jpg`, base).href);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(repeat, repeatY ?? repeat);
    tex.anisotropy = 4;
    if(srgb) tex.colorSpace = T.SRGBColorSpace;
    return tex;
  };
  const [map, normalMap, roughnessMap] = await Promise.all([
    load('basecolor', true), load('normal'), load('roughness')]);
  const mat = new T.MeshStandardMaterial({name:id, map, normalMap, roughnessMap,
    roughness:1, metalness: id==='atap-seng' ? .55 : 0});
  mat.userData = {mode:'pbr-surface', source:'CGBookcase CC0'};
  return mat;
}

// Material PBR asli CGBookcase CC0 (base+normal+ORM 512px webp) untuk
// 50 id palet lama, di folder materials/<kategori>/<id>/. Opsional:
// bawaan library tetap warna rata; pakai ini untuk permukaan besar
// proyek (dinding, lantai, jalan, kayu) yang punya UV rapi.
export const PBR_MATERIALS = {"wood-03": "wood", "wood-06": "wood", "wood-08": "wood", "wood-10": "wood", "wooden-planks-02": "wood", "wooden-planks-06": "wood", "old-wooden-wall-02": "wood", "wooden-floor-01": "wood", "brick-wall-29": "walls", "brick-wall-16": "walls", "brick-wall-05": "walls", "white-brick-wall-01": "walls", "white-stucco-wall-03": "walls", "stucco-wall-01": "walls", "concrete-wall-01": "walls", "concrete-wall-02": "walls", "stone-wall-03": "walls", "white-tiles-03": "floor", "bathroom-floor-tiles-02": "floor", "blue-tiles-01": "floor", "stone-tiles-floor-02": "floor", "parquet-flooring-06": "floor", "marble-04": "floor", "polished-concrete-01": "floor", "asphalt-01": "road", "asphalt-02": "road", "paving-12": "road", "paving-stone-03": "road", "paving-stone-08": "road", "gravel-04": "road", "gravel-driveway-01": "road", "path-01": "road", "bark-19": "nature", "grass-01": "nature", "ground-dirt-03": "nature", "forest-ground-01": "nature", "dirt-02": "nature", "rock-13": "nature", "fabric-02": "fabric", "fabric-08": "fabric", "blue-cotton-01": "fabric", "red-cotton-01": "fabric", "jeans-02": "fabric", "brown-leather-01": "fabric", "painted-metal-02": "metal", "old-iron-01": "metal", "galvanized-steel-02": "metal", "rusty-metal-panel-01": "metal", "corrugated-metal-panel-01": "metal", "brushed-iron-01": "metal"};
const PBR_METALLIC = new Set(["rock-13", "painted-metal-02", "old-iron-01", "rusty-metal-panel-01", "brushed-iron-01"]);
export async function createPBRMaterial(id, {repeat=4, repeatY}={}){
  const category = PBR_MATERIALS[id];
  if(!category) throw new RangeError(`Material PBR tidak tersedia: ${id}`);
  const base = new URL(`../materials/${category}/${id}/`, import.meta.url);
  const load = async (kind, srgb) => {
    const tex = await texLoader.loadAsync(new URL(`${kind}.webp`, base).href);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(repeat, repeatY ?? repeat);
    tex.anisotropy = 4;
    if(srgb) tex.colorSpace = T.SRGBColorSpace;
    return tex;
  };
  const [map, normalMap, orm] = await Promise.all([
    load('base', true), load('normal'), load('orm')]);
  // ORM: R=AO, G=roughness, B=metalness (konvensi glTF).
  const mat = new T.MeshStandardMaterial({name:id, map, normalMap,
    roughnessMap:orm, metalnessMap:orm, aoMap:orm,
    roughness:1, metalness: PBR_METALLIC.has(id) ? 1 : 0});
  mat.userData = {mode:'pbr', source:'CGBookcase CC0'};
  return mat;
}
