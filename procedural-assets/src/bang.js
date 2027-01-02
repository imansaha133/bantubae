import * as T from 'three';
import { createBuildings } from '../vendor/bang/buildings.js';
import { createAvatarKit, EXPR } from '../vendor/bang/avatar.js';
import { createCreature } from '../vendor/bang/creature.js';
import * as CT from '../vendor/bang/codetex.js';
import { hairStyles, hairStylesExtra } from './hair.js';
import { createOutfit } from './outfits.js';
import { fitBody } from './body.js';
import { attachSkirt } from './skirt.js';

// Each asset owns a local coordinate frame. No camera, renderer or loop is created.
// Cache global: avatar/crowd dengan wajah/outfit sama berbagi satu
// kanvas dan satu tekstur GPU, bukan satu lembar per orang.
const CANVAS_CACHE = new Map();
const TEX_CACHE = new Map();
function cachedCanvas(key, make) {
  if (!CANVAS_CACHE.has(key)) CANVAS_CACHE.set(key, make());
  return CANVAS_CACHE.get(key);
}
function context({ renderer, fps = 30 }) {
  const SET = new T.Group();
  SET.rotation.x = -Math.PI / 2;
  const loader = new T.TextureLoader();
  const cache = TEX_CACHE;
  function texture(source, { repeat = false, unique = false, anisotropy = 8 } = {}) {
    const entry = cache.get(source) ?? {};
    if (!unique && entry[repeat]) return entry[repeat];
    const map = typeof source === 'string' ? loader.load(source) : new T.CanvasTexture(source);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = anisotropy;
    if (repeat) map.wrapS = map.wrapT = T.RepeatWrapping;
    if (!unique) {
      entry[repeat] = map;
      cache.set(source, entry);
    }
    return map;
  }
  return { SET, renderer, texture, FPS: fps, L: { glow: 1.8 }, afterFrame() {} };
}

function wrap(name, E) {
  const root = new T.Group();
  root.name = name;
  root.add(E.SET);
  return root;
}

function building(type, options = {}) {
  const { renderer, height, surfaces, ...params } = options;
  if (height !== undefined) params.h = height;
  if (params.roofLook === 'pantiles' && !renderer)
    throw new Error('Atap pantiles memerlukan opsi renderer (WebGLRenderer).');
  const E = context({ renderer });
  E.surfaces = surfaces;
  createBuildings(E)[type](params);
  return wrap(type, E);
}

export const buildings = Object.fromEntries(
  ['house','tree','bush','fence','mailbox','lamp','bench','bin','hydrant','car','snowman','pot']
    .map(type => [type, options => building(type, options)])
);

export function createAvatar(options = {}) {
  const { name = 'Avatar', color = '#168e91', face = {}, expression = 'smile', ...spec } = options;
  const E = context(options);
  if (typeof spec.outfit === 'string') spec.outfit = cachedCanvas('outfit:'+spec.outfit+':'+JSON.stringify(options.clothes??{}), () => createOutfit(spec.outfit,options.clothes));
  if (Object.hasOwn(hairStyles, spec.hairStyle) || Object.hasOwn(hairStylesExtra, spec.hairStyle)) {
    const overrides = typeof spec.hair === 'string' ? {color:spec.hair} : spec.hair;
    spec.hair = { color:'#1c1513', ...(hairStyles[spec.hairStyle] ?? hairStylesExtra[spec.hairStyle]), ...overrides };
  }
  const kit = createAvatarKit(E);
  const hairStart = kit.hair.list.length;
  const shirt = () => CT.tshirt({ color, graphic: 'none' });
  const parts = kit.buildAvatar(name, {
    faces: cachedCanvas('face:'+JSON.stringify(face), () => CT.faceSheet(face)),
    outfit: spec.outfit ?? { front: shirt(), back: shirt(), sleeve: CT.sleeve({color}), leg: CT.jeansSneakers() },
    ...spec
  });
  fitBody(parts,spec.bodyType ?? 'normal');
  if(spec.outfit?.skirt) attachSkirt(parts,kit,E,spec.outfit.skirt);
  const root = wrap(name, E);
  root.parts = parts;
  root.userData.bodyType=parts.bodyType;
  root.userData.uniform = typeof options.outfit==='string' ? options.outfit : null;
  root.setExpression = value => {
    const index = typeof value === 'string' ? EXPR[value] : value;
    if (!Number.isInteger(index) || index < 0 || index > 23) throw new RangeError('Ekspresi tidak dikenal');
    kit.setExpr(parts, index);
  };
  root.setExpression(expression);
  root.setPhase = value => kit.setPhase(parts, T.MathUtils.clamp(value, 0, 1));
  // The standalone avatar is static; release references held by the shared wind simulation.
  kit.hair.list.splice(hairStart);
  return root;
}

export function creature(options = {}) {
  const E = context(options);
  const root = wrap('creature', E);
  root.parts = createCreature(E, { fur: false, ...options });
  return root;
}
