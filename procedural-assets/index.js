import { buildings, createAvatar, creature } from './src/bang.js';
import { nusantara } from './src/nusantara.js';
import { vegetation } from './src/vegetation.js';
export { vegetation };
import { interior } from './src/interior.js';
export { interior };
import { hewan } from './src/hewan.js';
export { hewan };
import { kendaraan } from './src/kendaraan.js';
export { kendaraan };
export { POSE_NAMES, EXPRESSIONS, EXPRESSION_ALIASES, ACCESSORIES, SEAT_HEIGHTS, evaluatePose, blendPoseOutputs, poseAvatar, applyWind, updateMoving, attachAccessory, MOUTH_SHAPES, talkLevel, setTalking, HAND_PROPS, attachProp, FACE_DETAILS, setFaceDetail } from './src/animasi.js';
import { createMaterial } from './src/materials.js';
export { createMaterial, listMaterials, SURFACE_TEXTURES, createSurfaceMaterial, PBR_MATERIALS, createPBRMaterial } from './src/materials.js';
export { hairStyles, hairStylesExtra } from './src/hair.js';
export { outfitStyles, womenStyles, createOutfit } from './src/outfits.js';

export { createAvatar };
export { BODY_TYPES } from './src/body.js';
export { CHARACTER_PRESETS, PRESET_NAMES, createPreset } from './src/preset.js';
export { storySeed, resolveVariant, createVariant } from './src/variant.js';
export { CROWD_THEMES, CROWD_THEME_NAMES, createCrowd, createRandomCharacter } from './src/crowd.js';
export const createHouse = buildings.house;
export const createTree = buildings.tree;
export const catalog = Object.freeze({ ...nusantara, ...vegetation, ...interior, ...hewan, ...kendaraan, avatar: createAvatar, creature, ...buildings });

export function createAsset(id, options = {}) {
  if (!Object.hasOwn(catalog, id)) throw new RangeError(`Aset tidak ditemukan: ${id}`);
  return catalog[id](options);
}

export async function createTexturedAsset(id, options = {}) {
  const { mode, baseURL, ...params } = options;
  const slots = {
    house: ['wall','roof','door','base'],
    warung: ['wall','roof','base'],
    tree: ['trunk']
  };
  if (!Object.hasOwn(slots,id)) throw new RangeError(`Slot belum tersedia untuk ${id}`);
  const surfaces = {};
  try {
    for (const key of Object.keys(params).filter(k=>k.endsWith('Material'))) {
      const slot = key.slice(0,-8);
      if (!slots[id].includes(slot) || (slot==='door' && (params.door===false || params.shopfront))
          || (slot==='base' && params.base<=0) || (slot==='roof' && params.roofLook==='pantiles'))
        throw new RangeError(`Slot tidak aktif: ${key}`);
      const spec = params[key];
      const config = typeof spec === 'string' ? {id:spec} : spec;
      surfaces[slot] = await createMaterial(config.id, { mode, baseURL, ...config });
      delete params[key];
    }
    return createAsset(id,{ ...params,surfaces });
  } catch (error) {
    for (const mat of Object.values(surfaces)) {
      for (const map of new Set(Object.values(mat))) if (map?.isTexture) map.dispose();
      mat.dispose();
    }
    throw error;
  }
}

// For an asset owned exclusively by the caller. Do not use on shared clones.
export function disposeAsset(root) {
  const resources = new Set();
  root.traverse(node => {
    if (node.isInstancedMesh) resources.add(node);
    if (node.geometry) resources.add(node.geometry);
    if (!node.material) return;
    for (const m of [node.material].flat()) {
      resources.add(m);
      for (const value of Object.values(m)) if (value?.isTexture) resources.add(value);
    }
  });
  root.removeFromParent();
  for (const resource of resources) resource.dispose();
}
