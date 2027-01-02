import * as T from 'three';
import { section } from './body.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Modul animasi Lite. Semua gerakan dihitung murni dari waktu absolut
// t (detik): frame yang sama selalu dihasilkan pada play maju, seek
// mundur, dan subframe sampling.
//
// Daftar pose dan ekspresi mengacu katalog roblox-character v1.2.2
// (34 pose, 24 ekspresi). Rig avatar Lite kini punya siku dan lutut:
// poros leg_L/leg_R/knee_L/knee_R/arm_L/arm_R/elbow_L/elbow_R/neck/hips.
// Semua ayunan ke depan = rotasi x negatif (lengan dan kaki sama);
// tekukan lutut ke belakang = knee rotasi x positif relatif paha.

export const POSE_NAMES = [
  'idle','walk','run','sit','duduk_bersila','jump','fall','menoleh_waspada',
  'point','wave','cheer','cower','shrug','hands-on-head','dance','salute',
  'clap','peek','bertolak_pinggang','pull','eat','ride_bike','push_cart',
  'pull_luggage','hug','pat_head','carry_tray','clutch_prop','hold_phone',
  'wipe_tears','ride_motor','angkat_tangan','bawa_tumpukan','memalu',
  'kneel','lie','throw','drive','enter_vehicle','exit_vehicle',
];

// 24 nama ekspresi generator Roblox -> 8 sel lembar wajah Lite.
// 24 sel wajah sungguhan (lembar 6x4) + alias nama generator Roblox.
export const EXPRESSIONS = Object.freeze(['smile','surprised','smirk','sad',
  'sleep','laugh','mischief','scared','neutral','happy','angry','cry',
  'worried','love','determined','scream','blushing','deadpan','wink',
  'menguap','meringis','lelah','side_eye','panicked']);
export const EXPRESSION_ALIASES = Object.freeze({
  neutral:'neutral', happy:'happy', laugh:'laugh', sad:'sad', cry:'cry',
  angry:'angry', shocked:'surprised', scared:'scared', worried:'worried',
  smug:'smirk', confused:'worried', determined:'determined', sleepy:'lelah',
  deadpan:'deadpan', blushing:'blushing', love:'love', silly:'mischief',
  panicked:'panicked', evil_grin:'mischief', side_eye:'side_eye',
  menguap:'menguap', meringis:'meringis', wink:'wink', lelah:'lelah',
});

const S = Math.sin, C = Math.cos;
// Rotasi poros [x,y,z] koordinat set avatar: x kanan, y belakang, z atas.
// Lengan/kaki menggantung ke -z; ayun depan-belakang = rotasi x negatif
// ke depan; angkat lengan ke samping/atas = rotasi y (kanan negatif).
function poseOutput(name, t) {
  const o = { leg_L:[0,0,0], leg_R:[0,0,0], knee_L:[0,0,0], knee_R:[0,0,0], ankle_L:[0,0,0], ankle_R:[0,0,0],
              arm_L:[0,0,0], arm_R:[0,0,0], elbow_L:[0,0,0], elbow_R:[0,0,0],
              neck:[0,0,0], hips:[0,0,0], rootY:0, squash:0, rootPitch:0 };
  const breathe = S(t*1.6)*0.02;
  switch (name) {
    case 'idle':
      o.arm_L=[breathe,0.06,0]; o.arm_R=[-breathe,-0.06,0];
      o.neck=[0,0,S(t*0.5)*0.08]; break;
    case 'walk': case 'run': {
      const f = name==='run'?11:6.5, a = name==='run'?0.85:0.55, p = t*f;
      o.leg_L=[-S(p)*a,0,0]; o.leg_R=[S(p)*a,0,0];
      o.knee_L=[Math.max(0,-C(p))*(name==='run'?1.5:0.7),0,0];
      o.knee_R=[Math.max(0,C(p))*(name==='run'?1.5:0.7),0,0];
      o.ankle_L=[Math.max(0,C(p))*0.55,0,0];   // toe-off
      o.ankle_R=[Math.max(0,-C(p))*0.55,0,0];
      o.elbow_L=[-0.35,0,0]; o.elbow_R=[-0.35,0,0];
      o.arm_L=[-S(p)*a*0.8,0.05,0]; o.arm_R=[S(p)*a*0.8,-0.05,0];
      o.hips=[name==='run'?0.18:0.05,0,S(p)*0.05];
      o.rootY=Math.abs(C(p))*(name==='run'?0.06:0.025); break;
    }
    case 'sit':
      o.leg_L=[-1.45,0,0]; o.leg_R=[-1.45,0,0]; o.knee_L=[1.45,0,0]; o.knee_R=[1.45,0,0]; o.hips=[0.12,0,0];
      o.arm_L=[-0.35,0.08,0]; o.arm_R=[-0.35,-0.08,0]; o.elbow_L=[-0.65,0,0]; o.elbow_R=[-0.65,0,0]; o.rootY=-0.30; break;
    case 'duduk_bersila':
      o.leg_L=[-1.35,0.65,0]; o.leg_R=[-1.35,-0.65,0]; o.knee_L=[1.9,0,0]; o.knee_R=[1.9,0,0]; o.hips=[0.1,0,0];
      o.arm_L=[-0.4,0.25,0]; o.arm_R=[-0.4,-0.25,0]; o.rootY=-0.38; break;
    case 'jump': {
      const p = (t%1.1)/1.1, air = S(p*Math.PI);
      o.rootY = air*0.45; o.squash = p<0.18||p>0.85 ? -0.12 : 0.08;
      o.leg_L=[0.5*air,0,0]; o.leg_R=[-0.35*air,0,0]; o.knee_L=[0.8*air,0,0]; o.knee_R=[0.4*air,0,0];
      o.arm_L=[0,2.6*air,0]; o.arm_R=[0,-2.6*air,0]; break;
    }
    case 'fall':
      o.arm_L=[S(t*13)*0.5,2.4,0]; o.arm_R=[-S(t*13)*0.5,-2.4,0];
      o.leg_L=[-S(t*11)*0.6,0,0]; o.leg_R=[S(t*11)*0.6,0,0];
      o.hips=[-0.15,0,S(t*7)*0.12]; o.rootY=-0.1; break;
    case 'menoleh_waspada':
      o.neck=[0.05,0,S(t*2.2)>0?0.75:-0.75]; o.hips=[0.14,0,0];
      o.arm_L=[-0.35,0.18,0]; o.arm_R=[-0.35,-0.18,0]; break;
    case 'point':
      o.arm_R=[-1.5,-0.08,0]; o.neck=[0,0,-0.12]; o.hips=[0,0,-0.06]; break;
    case 'wave':
      o.arm_R=[S(t*7)*0.2,-2.75,0]; o.elbow_R=[-0.5+S(t*7)*0.55,0,0]; o.neck=[0,0,-0.1];
      o.arm_L=[breathe,0.06,0]; break;
    case 'cheer': {
      const b = Math.abs(S(t*5));
      o.arm_L=[S(t*10)*0.25,2.8,0]; o.arm_R=[-S(t*10)*0.25,-2.8,0];
      o.rootY=b*0.14; o.leg_L=[0.25*b,0,0]; o.leg_R=[-0.2*b,0,0]; break;
    }
    case 'cower':
      o.hips=[0.5,0,0]; o.neck=[0.45,0,0]; o.rootY=-0.16;
      o.arm_L=[-1.5,0.7,0]; o.arm_R=[-1.5,-0.7,0]; o.elbow_L=[-1.7,0,0]; o.elbow_R=[-1.7,0,0]; o.knee_L=[0.35,0,0]; o.knee_R=[0.35,0,0];
      o.leg_L=[-0.3,0,0]; o.leg_R=[0.2,0,0]; break;
    case 'shrug':
      o.arm_L=[-0.3,1.0,0]; o.arm_R=[-0.3,-1.0,0]; o.elbow_L=[-0.9,0,0]; o.elbow_R=[-0.9,0,0];
      o.neck=[0,0,S(t*3)*0.1]; o.hips=[-0.05,0,0]; break;
    case 'hands-on-head':
      o.arm_L=[-0.2,2.5,0]; o.arm_R=[-0.2,-2.5,0]; o.elbow_L=[-1.15,0,0]; o.elbow_R=[-1.15,0,0];
      o.neck=[0.28,0,0]; o.hips=[0.12,0,0]; break;
    case 'dance': {
      const p=t*6;
      o.hips=[0.08,0,S(p)*0.22]; o.rootY=Math.abs(S(p))*0.07;
      o.arm_L=[S(p)*0.9,1.6+S(p*2)*0.5,0];
      o.arm_R=[-S(p)*0.9,-1.6-S(p*2)*0.5,0];
      o.leg_L=[-S(p)*0.4,0,0]; o.leg_R=[S(p)*0.4,0,0]; o.knee_L=[Math.max(0,S(p))*0.9,0,0]; o.knee_R=[Math.max(0,-S(p))*0.9,0,0]; o.elbow_L=[-0.7,0,0]; o.elbow_R=[-0.7,0,0];
      o.neck=[0,0,S(p)*0.18]; break;
    }
    case 'salute':
      o.arm_R=[-0.25,-2.2,0]; o.elbow_R=[-1.5,0,0]; o.hips=[-0.03,0,0]; o.neck=[-0.05,0,0]; break;
    case 'clap': {
      const a = -1.15 + S(t*9)*0.28;
      o.arm_L=[a*0.75,0.42,0]; o.arm_R=[a*0.75,-0.42,0]; o.elbow_L=[-0.55,0,0]; o.elbow_R=[-0.55,0,0]; o.rootY=Math.abs(S(t*9))*0.02; break;
    }
    case 'peek':
      o.hips=[0.32,0,0.3]; o.neck=[0,0,-0.55];
      o.arm_L=[-0.7,0.3,0]; o.arm_R=[-0.7,-0.3,0]; o.rootY=-0.08; break;
    case 'bertolak_pinggang':
      o.arm_L=[0.15,0.95,0]; o.arm_R=[0.15,-0.95,0]; o.elbow_L=[-1.35,0,0]; o.elbow_R=[-1.35,0,0];
      o.hips=[-0.06,0,0.05]; o.neck=[-0.06,0,-0.06];
      o.leg_L=[0,0.14,0]; o.leg_R=[0,-0.14,0]; break;
    case 'pull': case 'pull_luggage': {
      const lean = name==='pull'?-0.3:-0.18, p=t*6.5;
      o.hips=[lean,0,0];
      o.arm_R=[0.75,-0.1,0]; o.arm_L=[-S(p)*0.4,0.08,0];
      o.leg_L=[-S(p)*0.5,0,0]; o.leg_R=[S(p)*0.5,0,0];
      o.rootY=Math.abs(C(p))*0.02; break;
    }
    case 'eat':
      o.arm_R=[-0.55,-0.25,0]; o.elbow_R=[-1.85+S(t*3.4)*0.55,0,0]; o.elbow_L=[-0.8,0,0]; o.neck=[0.32+S(t*3.4)*0.08,0,0];
      o.arm_L=[-0.7,0.3,0]; break;
    case 'ride_bike': case 'ride_motor': {
      const pedal = name==='ride_bike';
      o.leg_L=[-1.05+(pedal?S(t*7)*0.4:0),0.1,0];
      o.leg_R=[-1.05+(pedal?-S(t*7)*0.4:0),-0.1,0];
      o.knee_L=[1.25+(pedal?C(t*7)*0.45:0),0,0];
      o.knee_R=[1.25+(pedal?-C(t*7)*0.45:0),0,0]; o.elbow_L=[-0.35,0,0]; o.elbow_R=[-0.35,0,0];
      o.arm_L=[-0.95,0.22,0]; o.arm_R=[-0.95,-0.22,0];
      o.hips=[0.22,0,0]; o.rootY=-0.2; break;
    }
    case 'push_cart': {
      const p=t*6;
      o.hips=[0.3,0,0]; o.arm_L=[-1.0,0.18,0]; o.arm_R=[-1.0,-0.18,0];
      o.leg_L=[-S(p)*0.5,0,0]; o.leg_R=[S(p)*0.5,0,0];
      o.rootY=Math.abs(C(p))*0.02; break;
    }
    case 'hug':
      o.arm_L=[-0.95,0.55,0]; o.arm_R=[-0.95,-0.55,0]; o.elbow_L=[-0.75,0,0]; o.elbow_R=[-0.75,0,0];
      o.hips=[0.16,0,0]; o.neck=[0.14,0,0.1]; break;
    case 'pat_head':
      o.arm_R=[-0.95+S(t*4.5)*0.15,-0.3,0]; o.elbow_R=[-0.85+S(t*4.5)*0.3,0,0]; o.neck=[0.08,0,-0.08]; break;
    case 'carry_tray':
      o.arm_R=[-0.65,-0.12,0]; o.elbow_R=[-1.35,0,0]; o.arm_L=[-0.15,0.1,0];
      o.hips=[-0.04,0,0.04]; o.neck=[0.05,0,0]; break;
    case 'clutch_prop':
      o.arm_L=[-0.6,0.5,0]; o.arm_R=[-0.6,-0.5,0]; o.elbow_L=[-1.15,0,0]; o.elbow_R=[-1.15,0,0];
      o.hips=[0.14,0,0]; o.neck=[0.18,0,0]; break;
    case 'hold_phone':
      o.arm_R=[-0.45,-0.28,0]; o.elbow_R=[-1.5,0,0]; o.arm_L=[-0.4,0.35,0]; o.elbow_L=[-1.1,0,0];
      o.neck=[0.42,0,0]; o.hips=[0.1,0,0]; break;
    case 'wipe_tears':
      o.arm_R=[-0.8+S(t*6)*0.15,-0.35,0]; o.elbow_R=[-2.0+S(t*6)*0.35,0,0]; o.neck=[0.3,0,0.12];
      o.hips=[0.18,0,0]; break;
    case 'angkat_tangan':
      o.arm_R=[0,-3.05,0]; o.neck=[-0.14,0,-0.08];
      o.arm_L=[breathe,0.06,0]; break;
    case 'bawa_tumpukan':
      o.arm_L=[-0.55,0.42,0]; o.arm_R=[-0.55,-0.42,0]; o.elbow_L=[-1.25,0,0]; o.elbow_R=[-1.25,0,0];
      o.hips=[-0.16,0,0]; o.neck=[0,0,0.34]; break;
    case 'memalu': {
      const s = S(t*5.2), up = Math.max(0,s), hit = Math.max(0,-s);
      o.arm_L=[-0.4-up*1.2,0.3,0]; o.arm_R=[-0.4-up*1.2,-0.3,0]; o.elbow_L=[-up*0.9,0,0]; o.elbow_R=[-up*0.9,0,0]; o.knee_L=[hit*0.3,0,0]; o.knee_R=[hit*0.3,0,0];
      o.hips=[hit*0.42-up*0.1,0,0]; o.neck=[hit*0.25,0,0];
      o.rootY=-hit*0.05; break;
    }
    case 'kneel': // berlutut satu kaki, tangan memohon
      o.leg_R=[-1.45,0,0]; o.knee_R=[1.45,0,0];
      o.leg_L=[0.25,0,0]; o.knee_L=[1.95,0,0];
      o.hips=[0.14,0,0]; o.neck=[-0.18+S(t*1.8)*0.04,0,0];
      o.arm_L=[-0.85,0.12,0]; o.arm_R=[-0.85,-0.12,0];
      o.elbow_L=[-1.15,0,0]; o.elbow_R=[-1.15,0,0];
      o.rootY=-0.27; break;
    case 'lie': // berbaring; pakai seatHeight = tinggi kasur
      o.rootPitch=Math.PI/2; o.rootY=0.12;
      o.leg_L=[0.04,0.05,0]; o.leg_R=[-0.03,-0.05,0];
      o.knee_L=[0.08,0,0]; o.knee_R=[0.14,0,0];
      o.arm_L=[0.1,0.35,0]; o.arm_R=[0.1,-0.35,0];
      o.elbow_L=[-0.25,0,0]; o.elbow_R=[-0.25,0,0];
      o.neck=[0.12,0,S(t*0.4)*0.06]; o.squash=S(t*1.4)*0.012; break;
    case 'throw': { // siklus 1,2 dtk: ancang-ancang, lempar, ikut
      const u=((t%1.2)+1.2)%1.2/1.2;
      const wind=u<0.45?u/0.45:0, rel=u>=0.45&&u<0.62?(u-0.45)/0.17:0,
            fol=u>=0.62?Math.min(1,(u-0.62)/0.2):0;
      const arm=wind*2.5-rel*3.4-fol*0.4;
      o.arm_R=[arm,-0.25,0]; o.elbow_R=[-wind*1.3+rel*1.1,0,0];
      o.arm_L=[-wind*0.7+rel*0.9,0.3,0]; o.elbow_L=[-0.4,0,0];
      o.hips=[rel*0.35+fol*0.25,0,-wind*0.35+rel*0.45];
      o.neck=[-wind*0.12,0,-wind*0.2+rel*0.25];
      o.leg_L=[-0.45*wind-0.2*rel,0,0]; o.leg_R=[0.35*wind+0.3*fol,0,0];
      o.knee_L=[0.4*wind+0.3*rel,0,0]; o.knee_R=[0.25*fol,0,0];
      o.rootY=-wind*0.05+rel*0.03; break;
    }
    case 'drive': { // duduk menyetir; options.steer -1..1, options.vehicle
      const steer=S(t*0.7)*0.35;
      o.leg_L=[-1.3,0.12,0]; o.leg_R=[-1.3,-0.12,0];
      o.knee_L=[1.25,0,0]; o.knee_R=[1.25,0,0];
      o.arm_L=[-1.05,0.42,0]; o.arm_R=[-1.05,-0.42,0];
      o.elbow_L=[-0.35,0,0]; o.elbow_R=[-0.35,0,0];
      o.hips=[0.1,0,steer*0.25]; o.neck=[0.05,0,steer*0.4];
      o.rootY=-0.3; o.steer=steer; break;
    }
    case 'enter_vehicle': case 'exit_vehicle': {
      // t = detik sejak mulai (0..1,2); exit adalah kebalikannya.
      let u=Math.min(1,Math.max(0,t/1.2));
      if(name==='exit_vehicle') u=1-u;
      const step=Math.sin(Math.min(1,u*1.6)*Math.PI);      // melangkah masuk
      const sitK=Math.max(0,(u-0.45)/0.55);                 // lalu duduk
      const duck=Math.sin(u*Math.PI);                       // menunduk di pintu
      o.leg_R=[-1.45*sitK-0.8*step*(1-sitK),0,0];
      o.knee_R=[1.45*sitK+0.9*step*(1-sitK),0,0];
      o.leg_L=[-1.45*sitK,0,0]; o.knee_L=[1.45*sitK,0,0];
      o.hips=[0.12*sitK+0.38*duck,0,-0.3*duck];
      o.neck=[0.3*duck,0,0.2*duck];
      o.arm_R=[-0.9*duck-0.35*sitK,-0.5*duck-0.08,0];       // pegang pintu/atap
      o.elbow_R=[-0.5*duck-0.65*sitK,0,0];
      o.arm_L=[-0.35*sitK,0.08,0]; o.elbow_L=[-0.65*sitK,0,0];
      o.rootY=-0.3*sitK-0.06*duck; break;
    }
    default:
      throw new RangeError(`Pose tidak dikenal: ${name}`);
  }
  return o;
}

export function evaluatePose(name, t) {
  if (!POSE_NAMES.includes(name)) throw new RangeError(`Pose tidak dikenal: ${name}`);
  return { poseName:name, time:t, ...poseOutput(name,t) };
}

export function blendPoseOutputs(a, b, alpha) {
  const u = Math.min(1, Math.max(0, alpha));
  const out = { rootY:a.rootY+(b.rootY-a.rootY)*u, squash:a.squash+(b.squash-a.squash)*u,
    rootPitch:(a.rootPitch||0)+((b.rootPitch||0)-(a.rootPitch||0))*u };
  for (const k of ['leg_L','leg_R','knee_L','knee_R','ankle_L','ankle_R','arm_L','arm_R','elbow_L','elbow_R','neck','hips'])
    out[k] = a[k].map((v,i)=>v+(b[k][i]-v)*u);
  return out;
}

// Tinggi dudukan aset interior/Nusantara kita, untuk pose sit.
export const SEAT_HEIGHTS = Object.freeze({
  kursiSekolah: 0.47, bangku: 0.44, sofa: 0.64,
});

const baseRootZ = new WeakMap();
// Terapkan pose ke avatar Lite. options: {blendFrom, alpha, expression,
// seatHeight} — seatHeight menempelkan pinggul tepat di dudukan kursi,
// mis. poseAvatar(a,t,'sit',{seatHeight:SEAT_HEIGHTS.kursiSekolah}).
export function poseAvatar(avatar, t, name='idle', options={}) {
  const P = avatar?.parts;
  if (!P) throw new TypeError('poseAvatar butuh avatar dari createAvatar (punya .parts)');
  let out = evaluatePose(name, t);
  if (options.blendFrom)
    out = blendPoseOutputs(evaluatePose(options.blendFrom,t), out, options.alpha ?? 0.5);
  for (const k of ['leg_L','leg_R','knee_L','knee_R','ankle_L','ankle_R','arm_L','arm_R','elbow_L','elbow_R','neck','hips'])
    if (P[k]) P[k].rotation.set(...out[k]);
  if(P.body?.lean) P.neck.rotation.x+=P.body.lean;
  if (options.seatHeight !== undefined)
    out.rootY = options.seatHeight - 0.5 * (P.scale || 1);
  if (P.root) {
    if (!baseRootZ.has(P.root)) baseRootZ.set(P.root, P.root.position.z);
    P.root.position.z = baseRootZ.get(P.root) + out.rootY;
    P.root.rotation.x = out.rootPitch || 0;
    const s = out.squash || 0;
    P.root.scale.set(1/Math.sqrt(1+s), 1/Math.sqrt(1+s), 1+s).multiplyScalar(P.scale ?? 1);
  }
  for (const child of avatar.children) {
    if (!child.name?.startsWith('aksesori-')) continue;
    if (child.userData.baseY===undefined) child.userData.baseY = child.position.y;
    child.position.y = child.userData.baseY + out.rootY;
  }
  if (options.vehicle?.userData?.parts?.steer)
    options.vehicle.userData.parts.steer.rotation.y =
      (options.steer ?? out.steer ?? 0) * 0.6;
  if (options.expression && avatar.setExpression)
    avatar.setExpression(EXPRESSION_ALIASES[options.expression] || options.expression);
  return out;
}

// Angin shader untuk vegetasi/bendera: geser vertex menurut tinggi
// (vegetasi) atau jarak dari tiang (bendera, sumbu x lokal).
// Kembalikan pengendali {setTime(t)}; panggil tiap frame dengan t absolut.
export function applyWind(object, { strength=0.06, speed=1.6, seed=0, mode='height' } = {}) {
  const uniforms = { uTime:{value:0}, uStrength:{value:strength},
                     uSpeed:{value:speed}, uSeed:{value:seed} };
  object.traverse(node => {
    if (!node.isMesh) return;
    node.geometry.computeBoundingBox();
    const bb = node.geometry.boundingBox;
    const span = mode==='flag' ? Math.max(0.001, bb.max.x-bb.min.x)
                               : Math.max(0.001, bb.max.y-bb.min.y);
    const base = mode==='flag' ? bb.min.x : bb.min.y;
    node.material = node.material.clone();
    node.material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms,
        { uSpan:{value:span}, uBase:{value:base} });
      shader.vertexShader = 'uniform float uTime,uStrength,uSpeed,uSeed,uSpan,uBase;\n'
        + shader.vertexShader.replace('#include <begin_vertex>', `
          #include <begin_vertex>
          {
            float w = clamp((${mode==='flag'?'position.x':'position.y'} - uBase) / uSpan, 0.0, 1.0);
            float ph = uTime * uSpeed + uSeed * 17.0
                     + position.x * 1.7 + position.y * 2.3 + position.z * 1.3;
            float sway = sin(ph) + 0.5 * sin(ph * 2.7);
            transformed.${mode==='flag'?'z':'x'} += sway * uStrength * w * w;
            transformed.${mode==='flag'?'y':'z'} += cos(ph * 0.8) * uStrength * 0.45 * w * w;
          }`);
    };
    node.material.customProgramCacheKey = () => 'lite-wind-'+mode;
  });
  return { uniforms, setTime(t) { uniforms.uTime.value = t; } };
}

// Gerakan bagian interior/bendera dari waktu absolut.
// Memakai userData.parts yang kini disediakan generatornya.
export function updateMoving(asset, t) {
  const parts = asset?.userData?.parts || {};
  if (parts.rotor) parts.rotor.rotation.z = -t * 14;              // kipas
  if (parts.jarumMenit) parts.jarumMenit.rotation.z = -t * Math.PI/30;
  if (parts.jarumJam) parts.jarumJam.rotation.z = -7*Math.PI/6 - t * Math.PI/360;
  if (parts.bohlam) {                                             // lampu berkedip halus
    const glow = 0.82 + 0.18 * Math.sin(t*23) * Math.sin(t*7.3);
    parts.bohlam.material.emissiveIntensity = glow;
  }
  if (parts.kain) parts.kain.rotation.y = Math.sin(t*1.9) * 0.14; // bendera (selain angin shader)
  const speed = asset?.userData?.speed || 0;                      // kendaraan: roda + pedal
  if (speed) for (const [k, part] of Object.entries(parts))
    if (k.startsWith('wheel')) part.rotation.x = t * speed / (part.userData.radius || 0.35);
  if (parts.pedal && speed) parts.pedal.rotation.x = t * speed / 0.35 * 0.45;
  return asset;
}

// Aksesori kampung yang belum ada di avatar Lite, meniru katalog
// roblox-character. Dipasang pada grup avatar; height = tinggi avatar.
export const ACCESSORIES = [
  'peci','blangkon','caping','hijab','cap','helm_motor','topi_sekolah',
  'glasses_round','sunglasses','scarf','backpack','tas_selempang',
  'kumis','jenggot','anting','kalung','jam_tangan','topi_cowboy',
  'topi_bucket','bandana','mahkota','headphone','pita','dasi_kupu',
  'ikat_kepala','gelang','pita_leher','sarung','penutup_botak',
];

// Rambut vs aksesori kepala (saran Arena): vertex rambut di atas tepi
// aksesori diperas masuk rongga aksesori, di bawah tepi dibiarkan agar
// rambut samping/belakang tetap terlihat. Ukuran aksesori mengikuti
// kepala, bukan rambut; tanpa varian per kombinasi.
const HAIR_FIT = {
  peci:{rim:1.27,top:1.39,half:0.140}, blangkon:{rim:1.27,top:1.37,half:0.145},
  cap:{rim:1.27,top:1.37,half:0.140}, topi_sekolah:{rim:1.27,top:1.37,half:0.140},
  topi_bucket:{rim:1.26,top:1.36,half:0.145}, topi_cowboy:{rim:1.27,top:1.41,half:0.140},
  helm_motor:{rim:1.20,top:1.34,half:0.145},
  caping:{rim:1.27,top:1.44,cone:true},
  bandana:{band:[1.22,1.34],half:0.155}, ikat_kepala:{band:[1.22,1.34],half:0.155},
};
// Aksesori digambar Y-atas dari telapak kaki. Rig lokal memakai Z-atas.
// Pasang dalam koordinat sendi agar skala dan pose diwarisi sekali.
function mount(avatar, object, head) {
  const p = avatar.parts;
  if (!p?.hips || !p.neck) return avatar.add(object);
  const joint = head ? p.neck : p.hips;
  object.rotateX(Math.PI/2);
  object.position.applyQuaternion(object.quaternion);
  object.position.z -= p.hips.position.z + (head ? p.neck.position.z : 0);
  joint.add(object);
}
function hairMatrix(hair) {
  hair.updateMatrix();
  return new T.Matrix4().makeRotationX(-Math.PI/2).setPosition(0,1.004,0).multiply(hair.matrix);
}
function fitHairUnder(avatar, id, s) {
  const fit = HAIR_FIT[id];
  let hair = null;
  avatar.traverse(o => { if (o.name === 'hair') hair = o; });
  if (!hair) return;
  if (id === 'hijab' || id === 'penutup_botak') { hair.visible = false; return; }
  if (!fit) return;
  const toAvatar = hairMatrix(hair);
  const back = toAvatar.clone().invert();
  const geo = hair.geometry.clone().applyMatrix4(toAvatar);
  const p = geo.attributes.position, clamp = T.MathUtils.clamp;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (fit.band) {
      if (y > fit.band[0]*s && y < fit.band[1]*s) {
        x = clamp(x, -fit.half*s, fit.half*s);
        z = clamp(z, -fit.half*s, fit.half*s);
      }
    } else {
      const rim = (fit.rimFront && z > 0.08*s ? fit.rimFront : fit.rim) * s;
      if (y > rim) {
        y = Math.min(y, fit.top*s);
        if (fit.cone) {
          const h = Math.max(0.02, 0.34*s*(fit.top*s - y)/(0.20*s));
          const k = Math.min(1, h/(Math.hypot(x,z)||1)); x *= k; z *= k;
        } else {
          const k = Math.min(1,fit.half*s/(Math.hypot(x,z)||1));
          x *= k; z *= k;
        }
      } else if (y > rim - 0.06*s) {
        // transisi bertahap agar tidak ada pita botak di sisi kepala
        const t = (y - (rim - 0.06*s)) / (0.06*s);
        const h = (0.20 - 0.035*t) * s;
        x = clamp(x, -h, h); z = clamp(z, -h, h);
      }
    }
    p.setXYZ(i, x, y, z);
  }
  // Pita rambut di bawah tepi aksesori: menutup celah botak antara
  // rambut yang diperas dan rambut samping yang tersisa.
  if (!fit.band && id !== 'caping' && id !== 'helm_motor') {
    const rimY = fit.rim * s;
    const ring = new T.Mesh(
      new T.CylinderGeometry(0.163*s, 0.168*s, 0.07*s, 20, 1, true),
      hair.material);
    ring.position.y = rimY - 0.015*s;
    ring.name = 'hair-band';
    mount(avatar,ring,true);
  }
  geo.applyMatrix4(back);
  geo.computeVertexNormals(); geo.computeBoundingBox(); geo.computeBoundingSphere();
  hair.geometry = geo;
}
function hairTopY(avatar) {
  let hair = null;
  avatar.traverse(o => { if (o.name === 'hair') hair = o; });
  if (!hair) return 0;
  if (!hair.geometry.boundingBox) hair.geometry.computeBoundingBox();
  return hair.geometry.boundingBox.clone().applyMatrix4(hairMatrix(hair)).max.y;
}

export function attachAccessory(avatar, id, { height=1.55, color } = {}) {
  if (!ACCESSORIES.includes(id)) throw new RangeError(`Aksesori tidak dikenal: ${id}`);
  const s = height/1.55, g = new T.Group(); g.name = 'aksesori-'+id;
  const body=avatar.parts?.body;
  const fitted=body && avatar.parts.bodyType!=='normal';
  const bag=fitted && ['backpack','tas_selempang'].includes(id);
  const mat = c => new T.MeshStandardMaterial({ color:c, roughness:.85 });
  const box = (w,h,d,c,x,y,z,rz=0,rx=0) => {
    const m = new T.Mesh(new T.BoxGeometry(w,h,d,1,bag?12:1), mat(c));
    m.position.set(x,y,z); m.rotation.set(rx,0,rz);
    if(bag){
      // Tekuk tali mengikuti kontur dada. Kotak tas tetap kaku.
      const strap=h>.3*s && d<.04*s;
      m.updateMatrix();
      const geo=m.geometry.applyMatrix4(m.matrix),p=geo.attributes.position;
      // Badan tas, tutup dan pengait harus memakai titik acuan yang sama.
      const pouch=id==='tas_selempang' && y<.7*s && z>0;
      const anchor=section(body,pouch?.32:(y/s-.5)*2);
      for(let i=0;i<p.count;i++){
        const a=strap?section(body,(p.getY(i)/s-.5)*2):anchor;
        const front=p.getZ(i)>0;
        p.setX(i,p.getX(i)*a.width);
        p.setZ(i,p.getZ(i)+s*(front?a.front-.125:.125-a.back));
      }
      geo.computeVertexNormals();
      m.position.set(0,0,0);m.rotation.set(0,0,0);
    }
    m.castShadow = m.receiveShadow = true; g.add(m); return m;
  };
  const cyl = (r,h,c,x,y,z,seg=18) => {
    const m = new T.Mesh(new T.CylinderGeometry(r,r,h,seg), mat(c));
    m.position.set(x,y,z); m.castShadow = m.receiveShadow = true; g.add(m); return m;
  };
  const headY = 1.13*s, topY = 1.31*s;
  switch (id) {
    case 'penutup_botak': {
      // Selaput tipis mengikuti radius kepala, turun ke arah tengkuk.
      const geo=new RoundedBoxGeometry(.321,.322,.312,7,.089);
      const pos=geo.attributes.position;
      for(let i=0;i<pos.count;i++){
        const z=pos.getZ(i);
        const edge=.092-.138*(1-z/.156)/2;
        pos.setY(i,Math.max(edge,pos.getY(i)));
      }
      geo.computeVertexNormals();
      const cap=new T.Mesh(geo,mat(color||'#f0d8a6'));
      cap.position.y=1.16*s;cap.scale.setScalar(s);
      cap.castShadow=true;g.add(cap);break;
    }
    case 'peci': cyl(0.193*s,0.16*s,color||'#1c1c22',0,topY+0.02*s,0); break;
    case 'blangkon':
      cyl(0.155*s,0.11*s,color||'#5a3a5e',0,topY+0.02*s,0);
      box(0.1*s,0.09*s,0.06*s,color||'#5a3a5e',0,topY+0.02*s,-0.15*s); break;
    case 'caping': {
      const m = new T.Mesh(new T.ConeGeometry(0.34*s,0.16*s,20),
        new T.MeshStandardMaterial({ color:color||'#d8b96a', roughness:.95, side:T.DoubleSide }));
      m.position.y = topY+0.05*s; m.castShadow = true; g.add(m); break;
    }
    case 'hijab': {
      // Satu cangkang kain (loft cincin superellipse), bukan bola+panel:
      // menyambung ubun-ubun -> bawah dagu -> bahu -> dada, bukaan wajah
      // oval dengan bibir lipatan + ciput gelap di dalamnya.
      // (Hasil konsultasi Arena, disesuaikan ke rig Lite.)
      const c = color||'#34558b';
      const H = 0.3125*s, cy = headY + 0.02*s;
      const N = 24, E = 4;
      const RINGS = [
        [ 0.66,0.001,0.001,0.001,0],[ 0.63,0.42,0.42,0.44,0],
        [ 0.52,0.60,0.60,0.64,0],[ 0.36,0.61,0.61,0.66,0],
        [ 0.28,0.61,0.61,0.66,0.32],[ 0.12,0.61,0.60,0.66,0.42],
        [-0.22,0.60,0.60,0.62,0.42],[-0.39,0.59,0.59,0.58,0.30],
        [-0.47,0.60,0.59,0.55,0],[-0.50,0.72,0.60,0.57,0],
        [-0.54,0.95,0.62,0.60,0],[-0.80,0.93,0.62,0.60,0],
        [-1.00,0.88,0.60,0.58,0],
      ];
      const pw = v => Math.sign(v)*Math.pow(Math.abs(v), 2/E);
      const pos = [], idx = [], kiri = [], kanan = [];
      RINGS.forEach(([y,rx,rzF,rzB,open],i) => {
        const t0 = open ? Math.asin(Math.pow(open/rx, E/2)) : 0;
        for (let j=0;j<=N;j++) {
          const t = t0 + (j/N)*(Math.PI*2 - 2*t0);
          const co = Math.cos(t), si = Math.sin(t);
          const lipat = y < -0.6 ? 1 + 0.04*Math.cos(8*t) : 1;
          let yy = y;
          if (i === RINGS.length-1)
            yy -= 0.40*Math.max(0,co)**2 + 0.15*Math.max(0,-co)**2;
          const pt = new T.Vector3(
            rx*pw(si)*lipat*H, cy + yy*H,
            (co>=0?rzF:rzB)*pw(co)*lipat*H);
          if(fitted && i>=9){
            const a=section(body,(pt.y/s-.5)*2);
            pt.x*=a.width;
            pt.z+=s*((co>=0?a.front-.125:.125-a.back)-body.lean);
          }
          pos.push(pt.x, pt.y, pt.z);
          if (i>=3 && i<=8) {
            if (j===0) kanan.push(pt);
            if (j===N) kiri.push(pt);
          }
        }
      });
      for (let i=0;i<RINGS.length-1;i++)
        for (let j=0;j<N;j++) {
          const a=i*(N+1)+j, b=a+N+1;
          idx.push(a,b,a+1, a+1,b,b+1);
        }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos,3));
      geo.setIndex(idx); geo.computeVertexNormals();
      const cloth = w => new T.MeshStandardMaterial({ color:w,
        roughness:.92, flatShading:true, side:T.DoubleSide });
      const shell = new T.Mesh(geo, cloth(c));
      shell.castShadow = shell.receiveShadow = true; g.add(shell);
      const loop = [...kanan, ...kiri.slice(1,-1).reverse()];
      const pipa = (titik,r,w) => {
        const m = new T.Mesh(new T.TubeGeometry(
          new T.CatmullRomCurve3(titik,true), 48, r, 5, true), cloth(w));
        m.castShadow = true; g.add(m);
      };
      pipa(loop, 0.035*H, c);
      const gelap = new T.Color(c).multiplyScalar(0.55);
      pipa(loop.map(pt => new T.Vector3(pt.x*0.93,
        cy + (pt.y-cy)*0.94, pt.z - 0.03*H)), 0.022*H, gelap);
      break;
    }
    case 'cap': case 'topi_sekolah': {
      const c = color||(id==='cap'?'#d92b20':'#253d78');
      cyl(0.195*s,0.12*s,c,0,topY+0.02*s,0);
      box(0.29*s,0.025*s,0.16*s,c,0,topY-0.028*s,0.2*s);
      if (id==='topi_sekolah') box(0.065*s,0.065*s,0.02*s,'#f2b234',0,topY+0.018*s,0.195*s);
      if (id==='cap' && avatar.userData.uniform==='satpam') {
        box(.075*s,.068*s,.009*s,'#e3b658',0,topY+.022*s,.195*s);
        box(.061*s,.055*s,.009*s,'#28517a',0,topY+.022*s,.2*s);
        box(.025*s,.033*s,.008*s,'#ffdf87',0,topY+.022*s,.205*s);
      }
      break;
    }
    case 'helm_motor': {
      const c = color||'#2e7d74';
      const m = new T.Mesh(new T.SphereGeometry(0.23*s,24,14,0,Math.PI*2,0,Math.PI*0.53),
        new T.MeshStandardMaterial({ color:c, roughness:.35 }));
      m.position.y = headY+0.09*s; m.castShadow = true; g.add(m);
      const visor = box(0.35*s,0.13*s,0.015*s,'#bfe3e8',0,headY+0.055*s,0.213*s,0,0.2);
      visor.material = new T.MeshStandardMaterial({ color:'#bfe3e8',
        transparent:true, opacity:0.45, roughness:0.15 });
      box(0.05*s,0.14*s,0.24*s,c,-0.17*s,headY,0);
      box(0.05*s,0.14*s,0.24*s,c,0.17*s,headY,0); break;
    }
    case 'glasses_round': case 'sunglasses': {
      const c = color||'#1c1c22';
      for (const sx of [-1,1]) {
        const m = new T.Mesh(new T.TorusGeometry(0.045*s,0.008*s,8,20), mat(c));
        m.position.set(sx*0.065*s,headY+0.03*s,0.166*s); g.add(m);
        box(.052*s,.009*s,.01*s,c,sx*.133*s,headY+.04*s,.166*s);
        box(.009*s,.009*s,.18*s,c,sx*.159*s,headY+.04*s,.08*s);
        if (id==='sunglasses') box(0.085*s,0.085*s,0.012*s,'#22262b',sx*0.065*s,headY+0.03*s,0.163*s);
      }
      box(0.05*s,0.012*s,0.012*s,c,0,headY+0.05*s,0.166*s); break;
    }
    case 'scarf': {
      const c = color||'#d92b20';
      cyl(0.14*s,0.11*s,c,0,1.03*s,0);
      box(0.11*s,0.34*s,0.035*s,c,0.07*s,0.84*s,0.14*s,0.08); break;
    }
    case 'backpack': {
      const c = color||'#2e5fa3';
      box(0.38*s,0.44*s,0.18*s,c,0,0.75*s,-0.21*s);
      box(0.30*s,0.2*s,0.06*s,'#f2b234',0,0.68*s,-0.32*s);
      for (const side of [-1,1]) {
        box(.052*s,.395*s,.022*s,c,side*.19*s,.81*s,.133*s);
        box(.052*s,.018*s,.30*s,c,side*.19*s,1.004*s,-.01*s);
        box(.04*s,.072*s,.025*s,'#354151',side*.19*s,.68*s,.136*s);
      }
      break;
    }
    case 'tas_selempang': {
      const c = color||'#8a5a33';
      box(.245*s,.205*s,.105*s,c,.195*s,.555*s,.176*s);
      box(.25*s,.095*s,.02*s,new T.Color(c).multiplyScalar(.74),.195*s,.612*s,.233*s);
      box(.045*s,.042*s,.012*s,'#dea958',.195*s,.57*s,.25*s);
      box(.05*s,.545*s,.022*s,c,-.016*s,.81*s,.14*s,.75);
      box(.06*s,.022*s,.3*s,c,-.195*s,1.002*s,0);
      box(.05*s,.60*s,.022*s,c,.01*s,.79*s,-.135*s,.79);
      box(.05*s,.055*s,.30*s,c,.225*s,.58*s,0); break;
    }
    case 'kumis':
      box(0.13*s,0.03*s,0.02*s,color||'#2e1d12',0,headY-0.075*s,0.16*s); break;
    case 'jenggot':
      box(0.16*s,0.14*s,0.03*s,color||'#2e1d12',0,headY-0.14*s,0.14*s);
      box(0.13*s,0.03*s,0.02*s,color||'#2e1d12',0,headY-0.075*s,0.16*s); break;
    case 'anting':
      for (const sx of [-1,1]) cyl(0.018*s,0.05*s,color||'#f2b234',sx*0.16*s,headY-0.02*s,0.02*s,10); break;
    case 'kalung': {
      const m = new T.Mesh(new T.TorusGeometry(0.11*s,0.012*s,8,24),
        mat(color||'#f2b234'));
      m.position.set(0,0.99*s,0.06*s); m.rotation.x = 1.15; g.add(m);
      cyl(0.03*s,0.02*s,'#e2574c',0,0.88*s,0.16*s,12); break;
    }
    case 'jam_tangan':
      cyl(0.055*s,0.05*s,color||'#1c2430',-0.31*s,0.62*s,0.02*s,14); break;
    case 'gelang':
      cyl(0.055*s,0.035*s,color||'#f2b234',0.31*s,0.62*s,0.02*s,14); break;
    case 'topi_cowboy': {
      const c = color||'#9a6a3a';
      cyl(0.27*s,0.025*s,c,0,topY+0.01*s,0,22);
      cyl(0.15*s,0.13*s,c,0,topY+0.08*s,0,18); break;
    }
    case 'topi_bucket': {
      const c = color||'#3a6b4f';
      cyl(0.2*s,0.03*s,c,0,topY-0.01*s,0,20);
      cyl(0.155*s,0.12*s,c,0,topY+0.06*s,0,18); break;
    }
    case 'bandana': case 'ikat_kepala': {
      const c = color||(id==='bandana'?'#d92b20':'#f2b234');
      cyl(0.165*s,0.09*s,c,0,topY-0.01*s,0,18);
      if (id==='bandana') box(0.09*s,0.16*s,0.03*s,c,0.1*s,topY-0.1*s,-0.15*s,0.2);
      break;
    }
    case 'mahkota': {
      const c = color||'#f2b234';
      cyl(0.15*s,0.1*s,c,0,topY+0.06*s,0,18);
      for (let i=0;i<6;i++){ const a=i/6*Math.PI*2;
        box(0.05*s,0.09*s,0.05*s,c,Math.sin(a)*0.14*s,topY+0.14*s,Math.cos(a)*0.14*s); }
      break;
    }
    case 'headphone': {
      const c = color||'#1c2430';
      const m = new T.Mesh(new T.TorusGeometry(0.197*s,0.025*s,8,24,Math.PI), mat(c));
      if(avatar.getObjectByName('aksesori-penutup_botak')) m.scale.y=.87;
      m.position.set(0,headY+0.05*s,0); g.add(m);
      for (const side of [-1,1]) {
        for(const [offset,radius,width,tint] of [[.173,.085,.049,'#201f27'],[.201,.081,.013,'#42414b'],[.217,.076,.026,c],[.232,.056,.009,'#252532']]){
          const pad=cyl(radius*s,width*s,tint,side*offset*s,headY+.015*s,0,32);
          pad.rotation.z=Math.PI/2;
          pad.scale.x=1.12;
        }
      }
      break;
    }
    case 'pita': {
      const c = color||'#e83e6b';
      box(0.11*s,0.07*s,0.03*s,c,-0.07*s,topY+0.1*s,0.05*s,0.5);
      box(0.11*s,0.07*s,0.03*s,c,0.07*s,topY+0.1*s,0.05*s,-0.5);
      cyl(0.03*s,0.04*s,c,0,topY+0.1*s,0.06*s,10); break;
    }
    case 'sarung': {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128;
      const x = cv.getContext('2d');
      x.fillStyle = color||'#2e4a3a'; x.fillRect(0,0,128,128);
      x.strokeStyle = 'rgba(240,220,160,.8)'; x.lineWidth = 3;
      for (let i=0;i<=128;i+=32) {
        x.beginPath(); x.moveTo(i,0); x.lineTo(i,128); x.stroke();
        x.beginPath(); x.moveTo(0,i); x.lineTo(128,i); x.stroke();
      }
      const tex = new T.CanvasTexture(cv);
      tex.colorSpace = T.SRGBColorSpace;
      tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(3,2);
      const m = new T.Mesh(new T.CylinderGeometry(0.30*s,0.33*s,0.52*s,4),
        new T.MeshStandardMaterial({ map:tex, roughness:.9 }));
      m.position.y = 0.36*s;
      m.geometry.rotateY(Math.PI/4);
      m.scale.set(1.22*(body?.waist??1),1,.68*(body?.depth??1));
      m.castShadow = m.receiveShadow = true; g.add(m); break;
    }
    case 'pita_leher': {
      const c = color||'#e83e8c';
      for(const side of [-1,1]){
        const loop=new T.Mesh(new T.TorusGeometry(.052*s,.023*s,10,28),mat(c));
        loop.scale.set(1.28,.83,1);
        loop.rotation.z=-side*.4;
        loop.position.set(side*.077*s,1.021*s,.19*s);
        g.add(loop);
        box(.067*s,.23*s,.024*s,c,side*.034*s,.908*s,.18*s,side*.12);
      }
      const knot=new T.Mesh(new RoundedBoxGeometry(.09*s,.082*s,.08*s,4,.026*s),mat(c));
      knot.position.set(0,1.022*s,.21*s);g.add(knot);
      g.position.set(0,-.065*s,-.03*s); break;
    }
    case 'dasi_kupu': {
      const c = color||'#7a1f3d';
      box(0.09*s,0.06*s,0.03*s,c,-0.055*s,1.0*s,0.16*s,0.4);
      box(0.09*s,0.06*s,0.03*s,c,0.055*s,1.0*s,0.16*s,-0.4); break;
    }
  }
  fitHairUnder(avatar, id, s);
  if (id === 'headphone' || id === 'mahkota') {
    const lift = Math.max(0, hairTopY(avatar) - topY);
    g.position.y += Math.min(lift, (id==='headphone' ? .04 : .16)*s);
  }
  // Aksesori kepala menempel ke pivot leher agar mengikuti pose
  // menunduk/menoleh, tidak melayang tertinggal di badan.
  const HEAD_ACC = ['peci','blangkon','caping','cap','helm_motor',
    'topi_sekolah','glasses_round','sunglasses','topi_cowboy',
    'topi_bucket','bandana','ikat_kepala','mahkota','headphone','pita',
    'kumis','jenggot','anting','hijab','penutup_botak'];
  if(fitted && ['pita_leher','dasi_kupu','scarf','kalung'].includes(id))
    g.position.z+=s*(section(body,.8).front-.125);
  mount(avatar,g,HEAD_ACC.includes(id));
  return g;
}

// --- Lip-sync dialog: lapisan mulut di atas lembar wajah. ---
// Hanya untuk tokoh yang benar-benar berbicara; narasi voice-over
// tidak memakai ini (tokoh berakting + berekspresi saja).
export const MOUTH_SHAPES = Object.freeze(['closed','small','wide','round']);

// Tingkat bukaan mulut pada waktu absolut t.
// options.amplitude: 0..1 (atau fungsi t->0..1) dari keras suara.
// options.words: [{start,end,word}] waktu kata; di dalam kata mulut
// membuka per suku kata, vokal o/u menjadi bentuk bulat.
export function talkLevel(t, options = {}) {
  let amp = 0, round = false;
  if (options.words) {
    const w = options.words.find(w => t >= w.start && t <= w.end);
    if (!w) return { level:0, shape:'closed', amplitude:0 };
    const text = String(w.word || '').toLowerCase();
    const vowels = [...text].filter(c => 'aiueo'.includes(c));
    const syl = Math.max(1, vowels.length);
    const u = (t - w.start) / Math.max(0.01, w.end - w.start);
    const phase = u * syl;
    amp = Math.sin(Math.min(1, phase % 1) * Math.PI) * 0.85 + 0.15;
    const v = vowels[Math.min(syl - 1, Math.floor(phase))];
    round = v === 'o' || v === 'u';
  } else {
    amp = typeof options.amplitude === 'function'
      ? options.amplitude(t) : (options.amplitude ?? 0);
    amp = Math.min(1, Math.max(0, amp));
    // Tanpa data vokal, bentuk berganti mengikuti irama bicara.
    round = Math.floor(t * 6.5) % 3 === 2;
  }
  if (amp < 0.08) return { level:0, shape:'closed', amplitude:amp };
  const level = amp < 0.38 ? 1 : amp < 0.72 ? 2 : 3;
  return { level, shape: round ? 'round' : level === 1 ? 'small' : 'wide',
           amplitude: amp };
}

// Tekstur bicara: salinan sel ekspresi aktif dari faceSheet asli
// (mata, alis, kacamata, detail wajah tetap identik), lalu mulut
// digambar ulang 3 level dengan gaya garis dan warna yang sama
// (#4A1020, lidah #FF6F86, outline #141414). Level 0 = tekstur asli.
const talkTextures = new WeakMap();
function talkTexture(avatar) {
  if (talkTextures.has(avatar)) return talkTextures.get(avatar);
  const P = avatar.parts;
  const sheet = P.faceTex.image;
  const canvas = document.createElement('canvas');
  canvas.width = sheet.width; canvas.height = sheet.height;
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.repeat.copy(P.faceTex.repeat);
  const state = { canvas, tex, sheet, key: null };
  talkTextures.set(avatar, state);
  return state;
}

function drawTalkFace(avatar, state, shape, level) {
  const P = avatar.parts;
  const idx = P.exprIdx ?? 0, col = idx % 6, row = Math.floor(idx / 6);
  const cw = state.sheet.width / 6, ch = state.sheet.height / 4;
  const g = state.canvas.getContext('2d');
  g.clearRect(col * cw, row * ch, cw, ch);
  g.drawImage(state.sheet, col * cw, row * ch, cw, ch,
              col * cw, row * ch, cw, ch);
  // Hapus mulut ekspresi asli (area mulut sel), gambar mulut bicara.
  const ox = col * cw, oy = row * ch;
  g.clearRect(ox + 0.23 * cw, oy + 0.74 * cw, 0.54 * cw, 0.4 * cw);
  const cx = ox + 0.5 * cw, cy = oy + 0.93 * cw;
  const rx = (shape === 'round' ? 0.045 + level * 0.02
            : 0.07 + level * 0.045) * cw;
  const ry = (0.035 + level * 0.038) * cw;
  const path = () => { g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); };
  path(); g.fillStyle = '#4A1020'; g.fill();
  g.save(); path(); g.clip();
  g.fillStyle = '#FF6F86';
  g.beginPath();
  g.ellipse(cx, cy + ry * 0.75, rx * 0.62, ry * 0.55, 0, 0, Math.PI * 2);
  g.fill(); g.restore();
  path(); g.strokeStyle = '#141414'; g.lineWidth = 0.034 * cw; g.stroke();
  state.tex.offset.copy(P.faceTex.offset);
  state.tex.needsUpdate = true;
  state.key = idx + shape + level;
}

// Gerakkan mulut avatar pada waktu absolut t. Panggil tiap frame
// selama tokoh berbicara; di luar kata/suara mulut menutup sendiri.
// setTalking(avatar, t, { words }) atau { amplitude }.
export function setTalking(avatar, t, options = {}) {
  if (!avatar?.parts?.face)
    throw new TypeError('setTalking butuh avatar dari createAvatar');
  const P = avatar.parts;
  const result = talkLevel(t, options);
  if (result.level === 0) {
    if (P.face.material.map !== P.faceTex) {
      P.face.material.map = P.faceTex;
      P.face.material.needsUpdate = true;
    }
    return result;
  }
  const state = talkTexture(avatar);
  const key = (P.exprIdx ?? 0) + result.shape + result.level;
  if (state.key !== key) drawTalkFace(avatar, state, result.shape, result.level);
  if (P.face.material.map !== state.tex) {
    P.face.material.map = state.tex;
    P.face.material.needsUpdate = true;
  }
  return result;
}

// --- Prop di tangan (mount genggaman) ---
export const HAND_PROPS = Object.freeze([
  'phone','buku','nampan','palu','payung','tas','bola','botol','sapu','koper',
]);

// Tempel prop ke tangan avatar; mengikuti pose karena menempel di
// poros siku. attachProp(avatar,'phone') / {hand:'L', color}.
export function attachProp(avatar, id, { hand = 'R', color } = {}) {
  if (!HAND_PROPS.includes(id)) throw new RangeError(`Prop tidak dikenal: ${id}`);
  const pivot = avatar?.parts?.['elbow_' + hand];
  if (!pivot) throw new TypeError('attachProp butuh avatar dari createAvatar');
  const g = new T.Group(); g.name = 'prop-' + id;
  const mat = c => new T.MeshStandardMaterial({ color: c, roughness: .8 });
  const box = (w,h,d,c,x,y,z,rz=0) => {
    const m = new T.Mesh(new T.BoxGeometry(w,h,d), mat(c));
    m.position.set(x,y,z); m.rotation.z = rz; m.castShadow = true; g.add(m);
  };
  const cyl = (r,h,c,x,y,z,rz=0) => {
    const m = new T.Mesh(new T.CylinderGeometry(r,r,h,12), mat(c));
    m.position.set(x,y,z); m.rotation.z = rz; m.castShadow = true; g.add(m);
  };
  // Koordinat poros siku: z atas, tangan di z=-0.28, depan = -y.
  if (id === 'phone') { box(.09,.02,.16,'#1c2430',0,-.03,-.3);
    box(.075,.005,.14,color||'#7fd4e8',0,-.045,-.3); }
  else if (id === 'buku') { box(.16,.04,.22,color||'#b83a3a',0,-.04,-.3);
    box(.14,.045,.2,'#fff6ea',0,-.04,-.3); }
  else if (id === 'nampan') { cyl(.19,.02,'#c8ccd2',0,-.02,-.3);
    cyl(.06,.07,'#e2574c',-.06,-.02,-.26); cyl(.05,.09,'#2f9e8f',.07,-.02,-.26); }
  else if (id === 'palu') { cyl(.025,.34,'#9a6a3a',0,0,-.34);
    box(.16,.07,.07,'#6b7280',0,0,-.52); }
  else if (id === 'payung') { cyl(.018,.75,'#4a3520',0,0,-.05);
    const cone = new T.Mesh(new T.ConeGeometry(.48,.22,10),
      mat(color||'#e2574c'));
    cone.position.set(0,0,.38); cone.rotation.x = Math.PI;
    cone.castShadow = true; g.add(cone); }
  else if (id === 'tas') { box(.24,.1,.3,color||'#8a5a34',0,0,-.48);
    box(.16,.03,.05,'#6e4525',0,0,-.3); }
  else if (id === 'bola') {
    const ball = new T.Mesh(new T.SphereGeometry(.14,16,12),
      mat(color||'#e2574c'));
    ball.position.set(0,-.05,-.36); ball.castShadow = true; g.add(ball); }
  else if (id === 'botol') { cyl(.045,.2,color||'#2f9e8f',0,-.02,-.36);
    cyl(.02,.07,'#1c2430',0,-.02,-.49); }
  else if (id === 'sapu') { cyl(.02,.85,'#9a6a3a',0,0,-.1,.25);
    box(.2,.06,.28,'#d8b25a',.11,0,-.55,.25); }
  else if (id === 'koper') { box(.34,.12,.44,color||'#37506e',0,0,-.55);
    box(.18,.03,.05,'#1c2430',0,0,-.3); }
  pivot.add(g);
  return g;
}

// --- Detail wajah terpisah dari ekspresi ---
export const FACE_DETAILS = Object.freeze(
  ['blush','blushBulat','sweat','freckles','eyelid','tear','bandage','lipstik','eyeshadow']);

// Gambar detail di atas salinan sel ekspresi aktif (cara yang sama
// dengan lip-sync): mata/alis tetap identik. Panggil setelah
// setExpression; setFaceDetail(avatar, []) mengembalikan wajah asli.
export function setFaceDetail(avatar, details = []) {
  const parts = avatar?.parts;
  if (!parts?.face || !parts?.faceTex)
    throw new TypeError('setFaceDetail butuh avatar dari createAvatar');
  for (const d of details)
    if (!FACE_DETAILS.includes(d)) throw new RangeError(`Detail wajah tidak dikenal: ${d}`);
  if (!details.length) { parts.face.material.map = parts.faceTex; return; }
  const sheet = parts.faceTex.image;
  const cw = sheet.width / 6, ch = sheet.height / 4;
  const idx = parts.exprIdx ?? 0;
  const canvas = document.createElement('canvas');
  canvas.width = cw; canvas.height = ch;
  const g = canvas.getContext('2d');
  g.drawImage(sheet, (idx % 6) * cw, Math.floor(idx / 6) * ch, cw, ch,
              0, 0, cw, ch);
  const u = cw / 512;
  if (details.includes('blush')) {
    g.fillStyle = 'rgba(255,120,150,.55)';
    for (const x of [118, 394]) {
      g.beginPath(); g.ellipse(x*u, 330*u, 52*u, 30*u, 0, 0, 7); g.fill();
    }
  }
  if (details.includes('blushBulat')) {
    for(const x of [101,411]){
      // Kompensasi pemendekan vertikal tekstur di lengkung pipi.
      g.save();g.translate(x*u,0);g.scale(.81,1);g.translate(-x*u,0);
      const pink=g.createRadialGradient(x*u,438*u,0,x*u,438*u,54*u);
      pink.addColorStop(0,'#ff82aa');
      pink.addColorStop(.72,'#ff5288dc');
      pink.addColorStop(1,'#ff528800');
      g.fillStyle=pink;
      g.beginPath();g.arc(x*u,438*u,54*u,0,Math.PI*2);g.fill();
      g.restore();
    }
  }
  if (details.includes('sweat')) {
    g.fillStyle = '#7fd4e8';
    for (const [x,y] of [[430,150],[452,205],[82,180]]) {
      g.beginPath(); g.ellipse(x*u, y*u, 16*u, 26*u, .3, 0, 7); g.fill();
    }
  }
  if (details.includes('freckles')) {
    g.fillStyle = 'rgba(150,90,50,.8)';
    for (const [x,y] of [[170,320],[205,335],[240,325],[285,325],
                         [320,335],[350,320],[256,345]])
      { g.beginPath(); g.arc(x*u, y*u, 7*u, 0, 7); g.fill(); }
  }
  if (details.includes('eyelid')) {
    g.strokeStyle = '#141414'; g.lineWidth = 10*u; g.lineCap = 'round';
    for (const x of [180, 332]) {
      g.beginPath(); g.moveTo((x-52)*u, 215*u);
      g.quadraticCurveTo(x*u, 245*u, (x+52)*u, 215*u); g.stroke();
    }
  }
  if (details.includes('eyeshadow')) {
    g.fillStyle = 'rgba(40,30,60,.55)';
    for (const x of [180, 332]) {
      g.beginPath(); g.ellipse(x*u, 225*u, 62*u, 42*u, 0, 0, 7); g.fill();
    }
  }
  if (details.includes('lipstik')) {
    g.fillStyle = '#7b2d8b';
    g.beginPath(); g.ellipse(256*u, 462*u, 58*u, 24*u, 0, 0, 7); g.fill();
    g.fillStyle = '#9b4dca';
    g.beginPath(); g.ellipse(256*u, 455*u, 44*u, 13*u, 0, 0, 7); g.fill();
  }
  if (details.includes('tear')) {
    g.fillStyle = '#7fd4e8';
    for (const x of [180, 332]) {
      g.beginPath(); g.ellipse(x*u, 300*u, 20*u, 44*u, 0, 0, 7); g.fill();
    }
  }
  if (details.includes('bandage')) {
    g.save(); g.translate(392*u, 190*u); g.rotate(-.5);
    g.fillStyle = '#f2d8a8'; g.fillRect(-62*u, -20*u, 124*u, 40*u);
    g.fillStyle = '#e8c88f'; g.fillRect(-22*u, -20*u, 44*u, 40*u);
    g.restore();
  }
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  parts.face.material.map = tex;
  parts.face.material.needsUpdate = true;
}
