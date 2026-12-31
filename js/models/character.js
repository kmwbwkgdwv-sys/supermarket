// ===== キャラクター（キャラメイク対応・被り物たくさん） =====
import { makeEyes, headGeo, sculptHair, brows, staffCap, badge } from './styling.js';
import * as THREE from 'three';
import { faceTexture, nameTexture, bubbleTexture, canvasTex, emoji, shade, surf } from '../textures.js';
import { mat, smat, glassMat, T, box, rbox, cyl, sph, plane, torus, cone, bakeGroup, M, vcolor, merge } from './geo.js';
import { mulberry32 } from '../util.js';

export const SKINS = ['#ffe0c4', '#f8cfa8', '#f1b98c', '#d99b6c', '#b87a4b', '#8d5a36', '#6b4226', '#ffd6e8'];
export const HAIR_COLORS = ['#2b1d16', '#4a2f1f', '#7b4a2a', '#c58a4b', '#f0d27a', '#f5f0e6', '#9e9e9e', '#d63031', '#ff7aa8', '#7c4dff', '#2e86de', '#20bf6b'];
export const CLOTH_COLORS = ['#ff6b35', '#e63946', '#f4a261', '#ffd23f', '#06d6a0', '#2a9d8f', '#118ab2', '#3a86ff', '#7b2cbf', '#ff70a6', '#ffffff', '#adb5bd', '#495057', '#212529', '#8d6e63', '#6d4c41', '#118579', '#283949'];
export const OPT = {
  hair: [['none', 'ボウズ'], ['short', 'ショート'], ['spiky', 'ツンツン'], ['sidepart', '七三'], ['bob', 'ボブ'], ['long', 'ロング'], ['ponytail', 'ポニテ'], ['twintail', 'ツイン'], ['bun', 'おだんご'], ['afro', 'アフロ'], ['mohawk', 'モヒカン'], ['curly', 'くるくる']],
  eyes: [['dot', 'てん'], ['round', 'まんまる'], ['happy', 'にっこり'], ['sleepy', 'ねむい'], ['sparkle', 'キラキラ'], ['wink', 'ウインク'], ['angry', 'むっ'], ['cool', 'クール']],
  mouth: [['smile', 'スマイル'], ['grin', 'ニカッ'], ['open', 'あーん'], ['cat', 'ねこ口'], ['flat', 'むー'], ['tongue', 'ぺろ'], ['o', 'おっ']],
  brow: [['normal', 'ふつう'], ['thick', 'ふと眉'], ['none', 'なし']],
  hat: [['none', 'なし', '🙂'], ['cap', 'キャップ', '🧢'], ['beanie', 'ニット帽', '🧶'], ['chef', 'コック帽', '👨‍🍳'], ['cowboy', 'カウボーイ', '🤠'], ['tophat', 'シルクハット', '🎩'],
    ['crown', '王冠', '👑'], ['bunny', 'うさ耳', '🐰'], ['cat', 'ねこ耳', '🐱'], ['bear', 'くまフード', '🐻'], ['frog', 'カエル帽', '🐸'], ['viking', 'バイキング', '⚔️'],
    ['propeller', 'プロペラ', '🚁'], ['party', 'パーティー', '🥳'], ['headphones', 'ヘッドホン', '🎧'], ['halo', '天使の輪', '😇'], ['pumpkin', 'かぼちゃ頭', '🎃'], ['paperbag', '紙袋', '🛍️'],
    ['fish', 'おさかな', '🐟'], ['santa', 'サンタ帽', '🎅'], ['witch', '魔女帽', '🧙'], ['duck', 'アヒル', '🦆'], ['dino', 'きょうりゅう', '🦖'], ['trafficcone', '三角コーン', '🚧'],
    ['pirate', '海賊帽', '🏴‍☠️'], ['sombrero', 'ソンブレロ', '🇲🇽'], ['astronaut', 'うちゅう', '🧑‍🚀'], ['flowercrown', '花かんむり', '🌸'], ['banana', 'バナナ', '🍌'], ['kabuto', 'かぶと', '🏯'],
    ['hachimaki', 'はちまき', '🎌'], ['mushroom', 'キノコ', '🍄'], ['unicorn', 'ユニコーン', '🦄'], ['sprout', 'ふたば', '🌱'], ['onigiri', 'おにぎり', '🍙'], ['ufo', 'UFO', '🛸']],
  acc: [['none', 'なし'], ['round', '丸メガネ'], ['sun', 'サングラス'], ['star', 'スター眼鏡'], ['monocle', '片メガネ'], ['mask', 'マスク'], ['mustache', 'おひげ'], ['beard', 'あごひげ'], ['clown', 'ピエロ鼻'], ['bandaid', 'ばんそうこう'], ['eyepatch', '眼帯']],
  top: [['tshirt', 'Tシャツ'], ['hoodie', 'パーカー'], ['apron', 'エプロン'], ['suit', 'スーツ'], ['overalls', 'オーバーオール'], ['stripe', 'ボーダー'], ['jersey', 'ユニフォーム'], ['dress', 'ワンピース']],
  bottom: [['pants', 'ズボン'], ['shorts', '短パン'], ['skirt', 'スカート']],
};

export function defaultAvatar() {
  return { skin: SKINS[1], hair: 'short', hairColor: HAIR_COLORS[1], eyeColor: '#5b3a24', eyes: 'round', mouth: 'smile', brow: 'normal', blush: true, hat: 'cap', hatColor: '#ff6b35',
    acc: 'none', top: 'apron', topColor: '#118579', bottom: 'pants', bottomColor: '#283949', shoeColor: '#ffffff', height: 1 };
}
export function randomAvatar(seed, { hatChance = 0.3, limited = false } = {}) {
  const r = mulberry32(seed), P = (a) => a[Math.floor(r() * a.length)];
  const ids = (k) => OPT[k].map((o) => o[0]);
  const av = {
    skin: P(SKINS.slice(0, 7)), hair: P(ids('hair')), hairColor: P(HAIR_COLORS.slice(0, 7).concat(HAIR_COLORS)), eyeColor: P(['#5b3a24', '#2b1d16', '#3a6ea5', '#3f8f5a', '#8a6a3a']), eyes: limited ? P(['dot', 'round', 'happy']) : P(ids('eyes')),
    mouth: limited ? P(['smile', 'grin', 'flat']) : P(ids('mouth')), brow: P(['normal', 'thick']), blush: r() < 0.5,
    hat: r() < hatChance ? P(ids('hat').slice(1)) : 'none', hatColor: P(CLOTH_COLORS), acc: r() < 0.25 ? P(ids('acc').slice(1)) : 'none',
    top: P(ids('top').filter((t) => t !== 'apron')), topColor: P(CLOTH_COLORS), bottom: P(ids('bottom')), bottomColor: P(CLOTH_COLORS), shoeColor: P(CLOTH_COLORS), height: 0.92 + r() * 0.16,
  };
  if (limited) {
    av.bottomColor=P(['#394867','#425875','#3c3436','#607781','#967254','#f2d6ae','#575248']);
    av.shoeColor=P(['#fff6df','#ffefe5','#292734','#45342d',av.topColor]);
    av.hatColor=P([av.topColor,av.bottomColor,'#b8865e','#e6d2b4']);
    av.acc = ['mustache', 'beard', 'eyepatch', 'bandaid'].includes(av.acc) ? 'none' : av.acc; }
  return av;
}
export function sanitizeAvatar(av) {
  const d = defaultAvatar(), o = { ...d, ...(av || {}) };
  for (const k of ['hair', 'eyes', 'mouth', 'brow', 'hat', 'acc', 'top', 'bottom']) if (!OPT[k].some((x) => x[0] === o[k])) o[k] = d[k];
  for (const k of ['skin', 'hairColor', 'hatColor', 'topColor', 'bottomColor', 'shoeColor', 'eyeColor']) if (!/^#[0-9a-fA-F]{6}$/.test(o[k] || '')) o[k] = d[k];
  o.height = Math.min(1.12, Math.max(0.88, +o.height || 1));
  o.blush = !!o.blush;
  return o;
}

const C = (c, o = {}) => mat(c, { r: 0.6, ...o });
const R = 0.25; // 頭の半径


// ---------- 髪 ----------
// 髪の毛の流れ（細い筋の明暗）
let hairStreak = null;
const hairMap = () => hairStreak ||= canvasTex(128, 256, (g, w, h) => {
  g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, w, h);
  const r = mulberry32(77);
  for (let i = 0; i < 220; i++) { const x = r() * w, lw = 0.6 + r() * 1.8; g.strokeStyle = r() < 0.5 ? `rgba(255,255,255,${0.25 + r() * 0.4})` : `rgba(0,0,0,${0.08 + r() * 0.18})`; g.lineWidth = lw; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 10, h * 0.33, x + (r() - 0.5) * 10, h * 0.66, x + (r() - 0.5) * 8, h); g.stroke(); }
  const gl = g.createLinearGradient(0, 0, 0, h); gl.addColorStop(0.18, 'rgba(255,255,255,0)'); gl.addColorStop(0.28, 'rgba(255,255,255,0.35)'); gl.addColorStop(0.38, 'rgba(255,255,255,0)');
  g.fillStyle = gl; g.fillRect(0, 0, w, h);
});
// ---------- 被り物 ----------
function buildHat(h, av, keep) {
  const hc = av.hatColor || '#ff6b35';
  const A = (g, m) => { const o = M(g, m); h.add(o); return o; };
  const top = R * 0.82;
  switch (av.hat) {
    case 'cap': staffCap(h,hc); break;
    case 'beanie': A(T(new THREE.SphereGeometry(R * 1.1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0, R * 0.2, 0, 0, 0, 0, 1, 1.15, 1), C(hc, { r: 0.95 })); A(T(torus(R * 1.08, 0.045, 8, 20), 0, R * 0.22, 0, Math.PI / 2), C(hc, { r: 0.95 })); A(T(sph(0.08, 10, 8), 0, R * 1.5), C('#ffffff', { r: 1 })); break;
    case 'chef': A(T(cyl(R * 0.95, R * 0.95, 0.2, 18), 0, R * 0.55), C('#ffffff', { r: 0.9 })); for (let i = 0; i < 6; i++) A(T(sph(0.13, 10, 8), Math.cos(i) * 0.1, R * 0.55 + 0.25, Math.sin(i) * 0.1), C('#ffffff', { r: 0.9 })); break;
    case 'cowboy': A(T(cyl(0.42, 0.42, 0.025, 20), 0, R * 0.6, 0, 0, 0, 0, 1, 1, 0.85), C('#a0522d')); A(T(cyl(0.17, 0.2, 0.2, 14), 0, R * 0.6), C('#a0522d')); A(T(cyl(0.2, 0.2, 0.04, 14), 0, R * 0.62), C('#3b2a20')); break;
    case 'tophat': A(T(cyl(0.34, 0.34, 0.025, 20), 0, R * 0.72), C('#1b1b1f', { r: 0.4 })); A(T(cyl(0.18, 0.18, 0.36, 18), 0, R * 0.72), C('#1b1b1f', { r: 0.4 })); A(T(cyl(0.185, 0.185, 0.06, 18), 0, R * 0.74), C(hc)); break;
    case 'crown': { const g = C('#ffcc33', { r: 0.25, m: 0.8 }); A(T(cyl(0.17, 0.17, 0.1, 16, true), 0, top - 0.02), g); for (let i = 0; i < 6; i++) A(T(cone(0.045, 0.12, 4), Math.cos(i * 1.047) * 0.16, top + 0.07, Math.sin(i * 1.047) * 0.16), g); for (let i = 0; i < 6; i++) A(T(sph(0.022, 8, 6), Math.cos(i * 1.047 + 0.5) * 0.172, top + 0.03, Math.sin(i * 1.047 + 0.5) * 0.172), C(['#e63946', '#3a86ff', '#06d6a0'][i % 3], { r: 0.1 })); break; }
    case 'bunny': for (const s of [-1, 1]) { A(T(new THREE.CapsuleGeometry(0.055, 0.3, 4, 8), s * 0.1, top + 0.2, -0.02, 0, 0, -s * 0.18, 1, 1, 0.55), C('#ffffff')); A(T(new THREE.CapsuleGeometry(0.03, 0.22, 4, 6), s * 0.1, top + 0.2, 0.012, 0, 0, -s * 0.18, 1, 1, 0.3), C('#ffb3c6')); } break;
    case 'cat': for (const s of [-1, 1]) { A(T(cone(0.09, 0.16, 4), s * 0.15, top - 0.04, 0, 0, Math.PI / 4, -s * 0.35), C(hc)); A(T(cone(0.05, 0.1, 4), s * 0.15, top - 0.02, 0.02, 0, Math.PI / 4, -s * 0.35), C('#ffb3c6')); } break;
    case 'bear': A(T(new THREE.SphereGeometry(R * 1.14, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), 0, 0.01, -0.02, -0.4, 0, 0), C('#8d5a36', { r: 0.95 })); for (const s of [-1, 1]) { A(T(sph(0.08, 10, 8), s * 0.2, top + 0.02, -0.04), C('#8d5a36', { r: 0.95 })); A(T(sph(0.045, 8, 6), s * 0.2, top + 0.02, 0.0), C('#f1c27d')); } break;
    case 'frog': A(T(new THREE.SphereGeometry(R * 1.12, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), 0, 0.02, 0, -0.25), C('#4caf50', { r: 0.5 })); for (const s of [-1, 1]) { A(T(sph(0.08, 12, 8), s * 0.12, top + 0.06, 0.08), C('#ffffff', { r: 0.3 })); A(T(sph(0.04, 8, 6), s * 0.12, top + 0.07, 0.15), C('#111111', { r: 0.2 })); } A(T(sph(0.04, 8, 6), 0, top - 0.05, 0.2, 0, 0, 0, 2.2, 0.4, 1), C('#e57373')); break;
    case 'viking': { A(T(new THREE.SphereGeometry(R * 1.1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0, R * 0.12, 0), C('#9ea7b0', { r: 0.3, m: 0.8 })); A(T(torus(R * 1.08, 0.025, 6, 20), 0, R * 0.14, 0, Math.PI / 2), C('#c9a227', { r: 0.3, m: 0.8 }));
      for (const s of [-1, 1]) { const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(s * 0.22, top - 0.05, 0), new THREE.Vector3(s * 0.42, top, 0), new THREE.Vector3(s * 0.38, top + 0.25, 0)); A(new THREE.TubeGeometry(curve, 8, 0.035, 6), C('#fff3d6', { r: 0.5 })); } break; }
    case 'propeller': { A(T(new THREE.SphereGeometry(R * 1.1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0, R * 0.15, 0), mat('#ffffff', { map: propTex(), r: 0.6 })); A(T(cyl(0.012, 0.012, 0.1, 6), 0, top + 0.08), C('#333')); A(T(box(0.18, 0.025, 0.012), 0, top + 0.06, 0.012), C('#111')); const pr = new THREE.Group(); pr.add(M(T(box(0.42, 0.012, 0.07), 0, 0), C('#e63946'))); pr.add(M(T(box(0.07, 0.012, 0.42), 0, 0), C('#3a86ff'))); pr.position.y = top + 0.18; pr.userData.keep = true; pr.userData.spin = true; h.add(pr); keep.push(pr); break; }
    case 'party': A(T(cone(0.13, 0.36, 16), 0, top - 0.02), mat('#ffffff', { map: partyTex(hc), r: 0.5 })); A(T(sph(0.05, 10, 8), 0, top + 0.36), C('#ffd23f')); break;
    case 'headphones': { const g = C(hc, { r: 0.35 }); A(T(torus(R * 1.08, 0.025, 6, 20, Math.PI), 0, 0.02, 0, 0, 0, 0), g); for (const s of [-1, 1]) A(T(cyl(0.09, 0.09, 0.07, 14), s * (R + 0.02), -0.03, 0, 0, 0, Math.PI / 2), C('#222', { r: 0.4 })); break; }
    case 'halo': { const o = A(T(torus(0.17, 0.022, 8, 24), 0, top + 0.2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff27a, toneMapped: false })); o.castShadow = false; break; }
    case 'pumpkin': { const pm = C('#ff8c1a', { r: 0.55 }); for (let i = 0; i < 8; i++) A(T(sph(0.21, 12, 10), Math.cos(i * 0.785) * 0.1, 0.02, Math.sin(i * 0.785) * 0.1, 0, -i * 0.785, 0, 0.75, 0.95, 1.15), pm); A(T(cyl(0.03, 0.04, 0.1, 6), 0, R * 0.8), C('#3e7b27')); A(T(plane(0.34, 0.22), 0, 0.0, R * 1.18), new THREE.MeshBasicMaterial({ map: pumpkinFace(), transparent: true, toneMapped: false })); break; }
    case 'paperbag': A(T(box(0.56, 0.62, 0.54), 0, -0.32), mat('#ffffff', { map: bagTex(), r: 0.95 })); break;
    case 'fish': { const fm = C(hc === '#ffffff' ? '#4cc9f0' : hc, { r: 0.35 }); A(T(sph(0.22, 16, 10), 0, top + 0.08, 0, 0, 0, 0, 0.55, 0.5, 1.2), fm); A(T(cone(0.13, 0.16, 4), 0, top + 0.08, -0.32, -Math.PI / 2, 0, Math.PI / 4, 1, 1, 0.3), fm); for (const s of [-1, 1]) { A(T(sph(0.035, 8, 6), s * 0.1, top + 0.13, 0.14), C('#ffffff')); A(T(sph(0.018, 6, 4), s * 0.115, top + 0.135, 0.165), C('#111')); } break; }
    case 'santa': { const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, top - 0.05, 0), new THREE.Vector3(0, top + 0.28, 0), new THREE.Vector3(0.06, top + 0.2, -0.25)); A(T(cone(R * 1.05, 0.3, 18), 0, top - 0.08, -0.02, -0.4), C('#d62828')); A(T(torus(R * 1.04, 0.05, 8, 22), 0, top - 0.06, -0.01, Math.PI / 2 - 0.25), C('#ffffff', { r: 1 })); A(T(sph(0.06, 10, 8), 0, top + 0.18, -0.15), C('#ffffff', { r: 1 })); void curve; break; }
    case 'witch': A(T(cyl(0.45, 0.45, 0.02, 24), 0, top - 0.06), C('#2b2340')); A(T(cone(0.2, 0.5, 18), 0, top - 0.05, 0, -0.18), C('#2b2340')); A(T(cyl(0.2, 0.2, 0.05, 18), 0, top - 0.04), C(hc)); break;
    case 'duck': A(T(sph(0.17, 14, 10), 0, top + 0.08, -0.02, 0, 0, 0, 1, 0.75, 1.2), C('#ffd60a', { r: 0.45 })); A(T(sph(0.1, 12, 8), 0, top + 0.24, 0.12), C('#ffd60a', { r: 0.45 })); A(T(sph(0.05, 8, 6), 0, top + 0.22, 0.23, 0, 0, 0, 1.2, 0.5, 1.4), C('#ff8c1a')); for (const s of [-1, 1]) A(T(sph(0.018, 6, 4), s * 0.05, top + 0.27, 0.2), C('#111')); break;
    case 'dino': { const dm = C(hc === '#ffffff' ? '#52b788' : '#52b788', { r: 0.8 }); A(T(new THREE.SphereGeometry(R * 1.14, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), 0, 0.01, -0.02, -0.45), dm); for (let i = 0; i < 5; i++) A(T(cone(0.05, 0.1, 4), 0, top + 0.03 - i * 0.04 * (i > 2 ? 2 : 0.3), 0.1 - i * 0.09, -0.4 * i * 0.3), C('#ffd166')); A(T(cyl(R * 1.05, R * 1.05, 0.03, 20, true), 0, top - 0.04, 0.06, -1.1, 0, 0, 1, 1, 0.3), C('#ffffff')); break; }
    case 'trafficcone': A(T(cone(0.2, 0.5, 16), 0, top - 0.06), mat('#ffffff', { map: coneTex(), r: 0.45 })); A(T(box(0.42, 0.04, 0.42), 0, top - 0.08), C('#ff6d00')); break;
    case 'pirate': A(T(cyl(0.36, 0.36, 0.03, 3), 0, top - 0.03, 0, 0, 0, 0, 1, 1, 0.9), C('#1b1b1f')); A(T(new THREE.SphereGeometry(R * 1.05, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0, top - 0.06, 0, 0, 0, 0, 1, 0.8, 1), C('#1b1b1f')); A(T(plane(0.12, 0.12), 0, top + 0.08, 0.255), new THREE.MeshBasicMaterial({ map: skullTex(), transparent: true })); break;
    case 'sombrero': A(T(cyl(0.58, 0.58, 0.03, 24), 0, top - 0.06), mat('#ffffff', { map: sombreroTex(), r: 0.8 })); A(T(cone(0.2, 0.3, 18), 0, top - 0.05), C('#e9c46a', { r: 0.8 })); A(T(cyl(0.18, 0.2, 0.06, 18), 0, top - 0.02), C(hc)); break;
    case 'astronaut': { const o = A(T(sph(0.36, 20, 14), 0, 0.02), glassMat()); o.castShadow = false; A(T(torus(0.26, 0.06, 8, 22), 0, -0.25, 0, Math.PI / 2), C('#f5f5f5', { r: 0.4 })); A(T(box(0.12, 0.06, 0.02), 0, -0.3, 0.3), C('#3a86ff')); break; }
    case 'flowercrown': { const cols = ['#ff70a6', '#ffd23f', '#ffffff', '#c77dff', '#ff9f1c']; for (let i = 0; i < 12; i++) { const a = i * 0.5236; A(T(sph(0.045, 8, 6), Math.cos(a) * R * 0.98, R * 0.45, Math.sin(a) * R * 0.98), C(cols[i % 5], { r: 0.5 })); A(T(sph(0.03, 6, 4), Math.cos(a + 0.26) * R * 0.98, R * 0.42, Math.sin(a + 0.26) * R * 0.98, 0, 0, 0, 1.4, 0.5, 0.8), C('#52b788')); } break; }
    case 'banana': { const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.05, top - 0.05, 0), new THREE.Vector3(0.18, top + 0.2, 0), new THREE.Vector3(0.0, top + 0.5, 0)); A(new THREE.TubeGeometry(curve, 12, 0.08, 10), C('#ffd60a', { r: 0.45 })); A(T(cyl(0.02, 0.025, 0.06, 6), 0, top + 0.48), C('#6b4423')); break; }
    case 'kabuto': { A(T(new THREE.SphereGeometry(R * 1.12, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0, R * 0.12, 0), C('#2b2d42', { r: 0.3, m: 0.5 })); A(T(cyl(0.36, 0.38, 0.05, 20, true), 0, R * 0.05, -0.02, -0.25), C('#2b2d42', { r: 0.3, m: 0.5 })); const gm = C('#ffcc33', { r: 0.2, m: 0.9 }); for (const s of [-1, 1]) A(T(box(0.04, 0.3, 0.02), s * 0.08, top - 0.05, R * 0.95, 0, 0, -s * 0.45), gm); A(T(sph(0.04, 8, 6), 0, top - 0.06, R * 1.0), C('#d62828')); break; }
    case 'hachimaki': A(T(cyl(R * 1.03, R * 1.03, 0.07, 20, true), 0, R * 0.32), C('#ffffff', { r: 0.9 })); A(T(sph(0.03, 8, 6), 0, R * 0.36, R * 1.02, 0, 0, 0, 1, 1, 0.3), C('#d62828')); for (const s of [-1, 1]) A(T(box(0.05, 0.15, 0.01), s * 0.04, R * 0.18, -R * 1.02, 0, 0, s * 0.4), C('#ffffff')); break;
    case 'mushroom': A(T(new THREE.SphereGeometry(0.34, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0, top - 0.04, 0, 0, 0, 0, 1, 0.7, 1), mat('#ffffff', { map: mushroomTex(), r: 0.5 })); break;
    case 'unicorn': A(T(new THREE.ConeGeometry(0.05, 0.28, 10), 0, top + 0.16, 0.12, 0.35), C('#ffd6f6', { r: 0.25, m: 0.4 })); for (const s of [-1, 1]) A(T(cone(0.05, 0.1, 4), s * 0.17, top - 0.04, -0.02, 0, 0, -s * 0.4), C('#ffffff')); A(T(sph(0.1, 10, 8), 0, top - 0.02, -0.18, 0, 0, 0, 0.6, 1, 1.3), C('#c77dff')); break;
    case 'sprout': A(T(cyl(0.01, 0.012, 0.12, 6), 0, top), C('#52b788')); for (const s of [-1, 1]) A(T(sph(0.07, 10, 6), s * 0.07, top + 0.12, 0, 0, 0, s * 0.5, 1, 0.25, 0.6), C('#74c69d', { r: 0.5 })); break;
    case 'onigiri': A(T(cyl(0.2, 0.2, 0.18, 3), 0, top - 0.05, 0, 0, Math.PI / 6, 0, 1, 1, 0.75), C('#ffffff', { r: 0.9 })); A(T(box(0.16, 0.12, 0.13), 0, top - 0.05), C('#1b4332', { r: 0.8 })); break;
    case 'ufo': { A(T(sph(0.3, 18, 8), 0, top + 0.14, 0, 0, 0, 0, 1, 0.22, 1), C('#b0bec5', { r: 0.2, m: 0.85 })); const o = A(T(sph(0.12, 14, 10), 0, top + 0.2), glassMat()); o.castShadow = false; for (let i = 0; i < 6; i++) A(T(sph(0.025, 6, 4), Math.cos(i * 1.05) * 0.26, top + 0.13, Math.sin(i * 1.05) * 0.26), new THREE.MeshBasicMaterial({ color: ['#ff4d6d', '#ffd23f', '#4cc9f0'][i % 3], toneMapped: false })); break; }
    default: break;
  }
}
function buildAcc(h, av) {
  const A = (g, m) => { const o = M(g, m, false); h.add(o); return o; };
  const z = .268, y = -.005;
  switch (av.acc) {
    case 'eyepatch': A(T(sph(.061,14,8),.091,y,z,0,0,0,1,1,.21),C('#292231'));A(T(box(.366,.017,.011),0,.018,.258,0,0,-.24),C('#292231'));break;
    case 'round': for (const s of [-1, 1]) A(T(torus(0.066, 0.007, 6, 22), s * 0.091, y, z), C('#222', { m: 0.5 })); A(T(box(0.057, 0.01, 0.01), 0, y, z), C('#222')); break;
    case 'sun': for (const s of [-1, 1]) A(T(rbox(0.148, 0.117, 0.02, 0.02), s * 0.09, y - 0.06, z), C('#111', { r: 0.1, m: 0.5 })); A(T(box(0.26, 0.012, 0.015), 0, y + 0.03, z), C('#111')); break;
    case 'star': for (const s of [-1, 1]) A(T(plane(0.14, 0.14), s * 0.08, y, z + 0.02), new THREE.MeshBasicMaterial({ map: starTex(), transparent: true })); break;
    case 'monocle': A(T(torus(0.055, 0.01, 6, 16), 0.075, y, z), C('#d4af37', { m: 0.9, r: 0.2 })); A(T(cyl(0.003, 0.003, 0.2, 4), 0.12, y - 0.2, z), C('#d4af37', { m: 0.9 })); break;
    case 'mask': A(new THREE.SphereGeometry(R * 1.02, 16, 8, Math.PI * 0.22, Math.PI * 0.56, Math.PI * 0.56, Math.PI * 0.24), C('#e3f2fd', { r: 0.9, side: THREE.DoubleSide })); break;
    case 'clown': A(T(sph(0.045, 10, 8), 0, -0.02, R * 1.0), C('#ff1744', { r: 0.25 })); break;
    default: break;
  }
}

// ---------- 小物テクスチャ ----------
const tc = {};
function propTex() { return tc.prop ||= canvasTex(128, 64, (g, w, h) => { const c = ['#e63946', '#ffd23f', '#3a86ff', '#06d6a0']; for (let i = 0; i < 4; i++) { g.fillStyle = c[i]; g.fillRect(i * w / 4, 0, w / 4, h); } }); }
function partyTex(c) { return (tc['party' + c] ||= canvasTex(128, 64, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc((i * 37) % w, (i * 23) % h, 5, 0, 7); g.fill(); } })); }
function coneTex() { return tc.cone ||= canvasTex(64, 128, (g, w, h) => { g.fillStyle = '#ff6d00'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.fillRect(0, h * 0.25, w, h * 0.15); g.fillRect(0, h * 0.58, w, h * 0.15); }); }
function bagTex() { return tc.bag ||= canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#c8a27a'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b1d16'; g.beginPath(); g.ellipse(w * 0.36, h * 0.42, 8, 10, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(w * 0.64, h * 0.42, 8, 10, 0, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#2b1d16'; g.beginPath(); g.arc(w / 2, h * 0.55, 14, 0.3, Math.PI - 0.3); g.stroke(); }); }
function pumpkinFace() { return tc.pf ||= canvasTex(128, 96, (g, w, h) => { g.fillStyle = '#ffde59'; g.beginPath(); g.moveTo(20, 30); g.lineTo(40, 10); g.lineTo(55, 34); g.fill(); g.beginPath(); g.moveTo(108, 30); g.lineTo(88, 10); g.lineTo(73, 34); g.fill(); g.beginPath(); g.moveTo(15, 55); for (let i = 0; i <= 8; i++) g.lineTo(15 + i * 12.25, i % 2 ? 62 : 52); g.lineTo(113, 60); g.quadraticCurveTo(64, 100, 15, 60); g.fill(); }); }
function skullTex() { return tc.sk ||= canvasTex(64, 64, (g) => emoji(g, '☠️', 32, 32, 50)); }
function starTex() { return tc.st ||= canvasTex(64, 64, (g) => emoji(g, '⭐', 32, 32, 56)); }
function sombreroTex() { return tc.so ||= canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#e9c46a'; g.fillRect(0, 0, w, h); const c = ['#e63946', '#2a9d8f', '#ffd23f']; for (let i = 0; i < 3; i++) { g.strokeStyle = c[i]; g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 50 - i * 8, 0, 7); g.stroke(); } }); }
function mushroomTex() { return tc.mu ||= canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#e63946'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; [[16, 16, 9], [52, 10, 7], [90, 20, 10], [30, 42, 7], [72, 44, 8], [112, 46, 6]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); }); }
function stripeTex(c) { return (tc['str' + c] ||= canvasTex(64, 64, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (let y = 4; y < h; y += 16) g.fillRect(0, y, w, 7); })); }

// ---------- キャラクター本体 ----------
// ---------- キャラクター本体（7頭身・肘/膝の関節つき） ----------
export const EYE_COLORS = ['#5b3a24', '#2b1d16', '#3a6ea5', '#3f8f5a', '#8a6a3a', '#6b6b6b', '#8e44ad', '#c0392b'];
const capsule = (r, len, cs = 4, rs = 10) => new THREE.CapsuleGeometry(r, len, cs, rs);
// 先細りの手足（上の太さ・ふくらみ・下の太さ）。カプセルの代わりに使うと筋肉のついた自然な形になる
function limb(rTop, rMid, rBot, len, midAt = 0.35, rs = 12) {
  const h = len / 2, pts = [];
  const cap = (r, cy, from, to, n) => { for (let i = 0; i <= n; i++) { const a = from + (to - from) * i / n; pts.push(new THREE.Vector2(Math.max(1e-4, Math.cos(a) * r), cy + Math.sin(a) * r)); } };
  cap(rBot, -h, -Math.PI / 2, 0, 4);
  pts.push(new THREE.Vector2(rMid, h - len * midAt));
  cap(rTop, h, 0, Math.PI / 2, 4);
  return new THREE.LatheGeometry(pts, rs);
}
export class Character {
  constructor(av, { lite = false, small = false, uniform = null } = {}) {
    this.av = sanitizeAvatar(av);
    if (uniform) { this.av.top = 'apron'; this.av.topColor = '#ffffff'; this.av.apronColor = uniform; if (this.av.hat === 'none') { this.av.hat = 'cap'; this.av.hatColor = uniform; } }
    this.root = new THREE.Group();
    this.body = new THREE.Group(); this.root.add(this.body);
    this.lite = lite;
    this.phase = Math.random() * 10; this.t = Math.random() * 10;
    this.anim = 'idle'; this.carry = false; this.speed = 0;
    this.spin = [];
    this.parts = {};
    this._build(small);
    this.body.scale.setScalar(this.av.height);
  }
  _pv(name, parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); this[name] = g; this.parts[name] = new THREE.Group(); return this.parts[name]; }
  _build(small) {
    const av=this.av, type=av.top;
    const light=small||this.lite;
    const colors={apron:'#fff7e5',suit:'#28354a'};
    const top=colors[type]||av.topColor;
    const pc=type==='overalls'?'#365478':type==='suit'?'#28354a':av.bottomColor;
    const full=type==='hoodie'||type==='suit', skirt=type==='dress'||(av.bottom==='skirt'&&type!=='overalls');
    const pants=!skirt&&(av.bottom==='pants'||type==='overalls'), shorts=!skirt&&!pants;
    const A=(parent,geo,m,x=0,y=0,z=0)=>{const o=M(geo,typeof m==='string'?C(m,{r:.75}):m);o.position.set(x,y,z);parent.add(o);return o};
    const fabric=c=>light?C(c,{r:.75}):smat(surf('fabric'),c,{r:.82,ns:.3});
    const skin=C(av.skin,{r:.75}),cloth=type==='stripe'?mat('#ffffff',{map:stripeTex(top),r:.8}):fabric(top);
    const trim=shade(top,-.09),milk='#fff6e2',shoe=av.shoeColor,navy='#293449';
    const path=(g,pts,r,c)=>A(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(x=>new THREE.Vector3(...x))),Math.max(3,pts.length*2),r,5),c);
    const revolve=(g,pts,c,d=.75,arc=Math.PI)=>A(g,T(new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),light?16:28,Math.PI*2-arc,arc*2),0,0,0,0,0,0,1,1,d),c);
    const ring=(g,r,th,y,c,depth=1)=>A(g,T(torus(r,th,5,light?13:22),0,y,0,Math.PI/2,0,0,1,depth,1),c);
    const dot=(g,x,y,z,r,c)=>A(g,T(sph(r,9,6),x,y,z,0,0,0,1,1,.55),c);
    const rib=(g,w,h,d,r,x,y,z,c)=>A(g,rbox(w,h,d,r,1),c,x,y,z);
    for(const [side,s] of [['L',-1],['R',1]]){
      const leg=this._pv('thigh'+side,this.body,s*.099,.825,0);
      const knee=this._pv('knee'+side,this['thigh'+side],0,-.373,0);
      const foot=this._pv('ankle'+side,this['knee'+side],0,-.376,0);
      A(leg,limb(.102,.096,pants?.076:.069,.33,.38),pants?pc:skin,0,-.18,0);
      A(knee,limb(.075,pants?.08:.07,pants?.067:.047,.33,.38),pants?pc:skin,0,-.163,0);
      if(shorts){A(leg,limb(.104,.11,.099,.18,.32),pc,0,-.09,0);A(leg,cyl(.11,.106,.12),pc,0,-.255);ring(leg,.103,.009,-.256,shade(pc,-.08))}
      A(knee,cyl(pants?.075:.059,pants?.074:.059,pants?.056:.138,14),pants?shade(pc,.075):milk,0,-.361);
      if(!pants)ring(knee,.057,.006,-.245,top);
      rib(foot,.152,.039,.28,.018,0,-.075,.042,navy);
      rib(foot,.158,.043,.284,.019,0,-.066,.042,milk);
      rib(foot,.152,.105,.265,.047,0,-.037,.04,shoe);
      A(foot,T(sph(.075,12,8),0,.032,.004,-.1,0,0,1,1,1.33),shoe);
      rib(foot,.154,.023,.066,.008,0,.005,-.052,shade(shoe,-.19));
      if(!light){
        for(let i=0;i<3;i++)A(foot,T(cyl(.006,.006,.084,7),.042,.093-.012*i,.053+i*.026,0,0,Math.PI/2),milk);
        path(foot,[[s*.076,.038,.038],[s*.077,.002,.079],[s*.074,.023,.109]],.009,trim);
      }
    }
    const P=this._pv('torso',this.body,0,.826,0);
    revolve(P,[[0,-.091],[.152,-.09],[.19,-.043],[.193,.042],[.153,.117],[0,.123]],skirt?cloth:pc,.743);
    revolve(P,[[0,.008],[.185,.006],[.204,.023],[.203,.09],[.19,.16],[.201,.28],[.211,.359],[.201,.401],[.145,.441],[.074,.474],[0,.475]],cloth,.737);
    if(skirt){
      const sc=type==='dress'?top:pc;
      revolve(P,[[.301,-.314],[.308,-.302],[.301,-.27],[.219,-.024],[.197,.068]],mat(sc,{side:THREE.DoubleSide,r:.77}),.81);
      ring(P,.309,.008,-.289,shade(sc,.15),.81);
    }
    if(!['apron','overalls'].includes(type))ring(P,.205,.009,.036,trim,.74);
    ring(P,.088,.017,.464,trim,.86);
    if(type==='apron'||type==='overalls'){
      const bib=type==='apron',ac=bib?(av.apronColor||av.topColor):pc;
      const dark=shade(ac,-.097),gold='#f9b645';
      const seam=shade(ac,.145);
      revolve(P,[[.206,.015],[.21,.086],[.206,.143]],ac,.775);
      if(bib){
        const r=skirt?.31:.238;
        revolve(P,[[r,-.22],[r-.006,-.18],[.217,.028],[.21,.105]],fabric(ac),.79,1.48);
        revolve(P,[[r+.001,-.214],[r,-.203]],seam,.795,1.482);
        for(const s of [-1,1])path(P,[[0,.091,-.164],[s*.077,.128,-.18],[s*.084,.069,-.187],[0,.09,-.174],[s*.058,-.01,-.167]],.016,ac);
      }
      revolve(P,[[.212,.091],[.204,.153],[.213,.261],[.217,.367]],fabric(ac),.781,.718);
      for(const s of [-1,1]){
        path(P,[[s*.11,.341,.142],[s*.117,.41,.102],[s*.138,.448,.006],[s*.126,.405,-.102],[s*.035,.241,-.148],[-s*.099,.116,-.143]],.021,ac);
        dot(P,s*.111,.342,.154,.015,gold);
      }
      rib(P,.204,.088,.019,.009,0,.053,.172,dark);
      rib(P,.207,.014,.021,.006,0,.134,.173,seam);
      rib(P,.012,.082,.008,.003,-.059,.119,.177,navy);
      rib(P,.011,.054,.008,.003,-.039,.133,.178,'#ffd15a');
      rib(P,.122,.061,.013,.005,.015,.237,.17,milk);
      badge(P,-.013,.266,.18,.026,'#e94529');
      rib(P,.043,.009,.005,.002,.041,.26,.179,navy);
    }else if(type==='hoodie'){
      A(P,T(torus(.132,.058,10,20),0,.421,-.078,Math.PI/2+.5),cloth);
      rib(P,.255,.104,.058,.026,0,.08,.132,trim);
      for(const s of [-1,1]){
        path(P,[[s*.044,.462,.081],[s*.055,.402,.153],[s*.044,.296,.163]],.006,milk);
        A(P,cyl(.008,.008,.029,6),navy,s*.044,.282,.163);
      }
    }else if(type==='suit'){
      for(const s of [-1,1]){
        A(P,T(rbox(.056,.205,.017,.007,1),s*.015,.216,.156,-.185,0,-s*.45),shade(top,.07));
        A(P,T(rbox(.061,.085,.02,.008,1),s*.036,.364,.139,-.34,0,-s*.46),milk);
      }
      rib(P,.036,.146,.02,.009,0,.259,.152,'#bd343c');dot(P,0,.405,.153,.023,'#a92732');
      for(let i=0;i<2;i++)dot(P,0,.084+i*.072,.151,.012,'#b99353');
    }else if(type==='jersey'){
      for(const s of [-1,1])path(P,[[s*.081,.455,.042],[s*.141,.434,.034],[s*.211,.41,0]],.013,milk);
      rib(P,.036,.135,.013,.006,-.049,.235,.159,milk);
      A(P,T(torus(.043,.012,6,18),.035,.301,.162,0,0,0,1,1.46,1),milk);
    }else if(type==='dress'){
      ring(P,.201,.022,.084,milk,.75);
      for(const s of [-1,1])A(P,T(sph(.043),s*.047,.101,.176,0,0,s*.27,1.2,.78,.51),trim);
      dot(P,0,.098,.197,.023,trim);
      for(let i=0;i<3;i++)dot(P,0,.226+i*.064,.155,.013,milk);
    }else if(type==='tshirt'){
      A(P,T(rbox(.095,.094,.012,.006,1),.074,.244,.145,0,.302),trim);
      A(P,T(box(.096,.012,.015),.074,.325,.146,0,.302),milk);
      badge(P,.069,.279,.159,.026,milk);
    }
    for(const [side,s] of [['L',-1],['R',1]]){
      const sh=this._pv('shoulder'+side,this.torso,s*.207,.36,0);
      const el=this._pv('elbow'+side,this['shoulder'+side],0,-.258,0);
      A(sh,limb(.083,.076,.057,.207),full?top:skin,0,-.135,0);
      A(sh,limb(.084,.089,.076,full?.152:.086),cloth,0,-.046,0);
      if(!full){A(sh,cyl(.085,.083,.069,16),cloth,0,-.15,0);ring(sh,.081,.009,-.146,type==='jersey'?milk:trim)}
      A(el,limb(.058,.059,full?.053:.042,.203,.24),full?top:skin,0,-.107,0);
      if(full)A(el,cyl(.059,.056,.043,12),trim,0,-.232,0);
      A(el,T(sph(.058,12,8),0,-.263,.009,0,0,0,.83,1.17,.78),skin);
      if(!light)for(let i=0;i<4;i++)A(el,T(capsule(.012,.029,2,6),i*.021-.031,-.313+.004*Math.abs(1.5-i),.014,-.38),skin);
      A(el,T(capsule(.019,.034,3,7),-.042*s,-.266,.037,-.45,0,-s*.47),skin);
    }
    const NK=this._pv('neck',this.torso,0,.458,0);
    A(NK,cyl(.071,.067,.096,16),skin);
    const hs=[.75,.78,.747];
    const hg=new THREE.Group();hg.position.set(0,.231,.013);hg.scale.set(...hs);NK.add(hg);
    const coversHead=['pumpkin','paperbag'].includes(av.hat);
    if(!coversHead){
      A(hg,headGeo(light),mat('#fff',{map:faceTexture(av,small),r:.8}));
      for(const s of [-1,1]){
        A(hg,T(sph(.052,12,9),s*.245,-.036,.015,0,0,s*.21,.63,1,.65),skin);
        A(hg,T(sph(.029,10,6),s*.255,-.038,.039,0,0,s*.24,.58,1,.58),shade(av.skin,-.105));
      }
      brows(hg,av);
      A(hg,T(sph(.023,12,8),0,-.056,.242,0,0,0,1.01,.82,.77),shade(av.skin,-.035));
      if(!['bear','dino','frog'].includes(av.hat))sculptHair(hg,av,hairMap(),light);
      buildAcc(hg,av);
      const eyeGroup=new THREE.Group();eyeGroup.position.copy(hg.position);eyeGroup.scale.copy(hg.scale);
      this.blink=makeEyes(av);this.blinkT=1.5+Math.random()*3;
      eyeGroup.add(this.blink);this.neck.add(eyeGroup);
    }
    const keep=[];
    const brimLift={cap:.025,beanie:.072,propeller:.052,viking:.067,frog:.042,bear:.037,dino:.03,hachimaki:.03,kabuto:.028}[av.hat]||0;
    const firstHat=hg.children.length;
    buildHat(hg,av,keep);
    for(const piece of hg.children.slice(firstHat))piece.position.y+=brimLift;
    for(const k2 of keep)hg.remove(k2);
    // 頭の部品は neck の parts へ移す
    this.parts.neck.add(hg);
    // 部位ごとに結合（単色は頂点カラーでまとめる）
    for (const [name, grp] of Object.entries(this.parts)) {
      const pivot = this[name];
      const baked = bakeGroup(grp);
      for (const c of [...baked.children]) pivot.add(c);
    }
    // 回る部品（プロペラ）は頭の動きに合わせて付ける
    for (const k2 of keep) {
      const holder = new THREE.Group(); holder.position.copy(hg.position); holder.scale.copy(hg.scale);
      holder.add(k2); this.neck.add(holder); if (k2.userData.spin) this.spin.push(k2);
    }
    this.parts = null;
    this.head = this.neck;
    this.armL = this.elbowL; this.armR = this.elbowR; // かご・荷物の取り付け先
    this.root.traverse((o) => { if (o.isMesh) { o.castShadow = !this.lite && o!==this.blink && !o.material.transparent; o.receiveShadow = false; } });
  }
  setName(text, color) {
    if (this.nameSprite) { this.nameSprite.material.map.dispose(); this.nameSprite.material.dispose(); this.root.remove(this.nameSprite); this.nameSprite = null; }
    if (!text) return;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: nameTexture(text, color), depthWrite: false, transparent: true }));
    sp.scale.set(0.8, 0.2, 1); sp.position.y = 1.98 * this.av.height + (this.av.hat !== 'none' ? 0.14 : 0);
    sp.renderOrder = 5;
    this.root.add(sp); this.nameSprite = sp;
  }
  setBubble(kind, text) {
    const key = kind ? kind + (text || '') : null;
    if (key === this.bubbleKey) return;
    this.bubbleKey = key;
    if (this.bubble) { if (this.bubble.userData.own) this.bubble.material.map.dispose(); this.bubble.material.dispose(); this.root.remove(this.bubble); this.bubble = null; }
    if (!kind) return;
    const t = bubbleTexture(kind, text);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, transparent: true }));
    const chat = kind === 'chat';
    sp.scale.set(chat ? 1.5 : 0.38, chat ? 0.375 : 0.38, 1);
    sp.position.y = 2.18 * this.av.height + (this.av.hat !== 'none' ? 0.16 : 0) + (chat ? 0.12 : 0);
    sp.userData.own = chat; sp.renderOrder = 6;
    this.root.add(sp); this.bubble = sp;
  }
  update(dt) {
    this.t += dt;
    const a = this.anim, walk = a === 'walk';
    if (walk) this.phase += dt * Math.min(15, 3.7 + this.speed * 2.53);
    const s = walk ? Math.sin(this.phase) : 0;
    const k = Math.min(1, dt * 12);
    const to = (o, ax, v) => { o.rotation[ax] += (v - o.rotation[ax]) * k; };
    // Contact, push-off and recovery. Compensate for knee bend at the hip.
    this.stride = (this.stride || 0) + ((walk ? Math.min(1.24,.45+this.speed*.22) : 0)-(this.stride || 0))*k;
    let drop=1;
    for(const side of ['L','R']){
      const phase=this.phase+(side==='R'?Math.PI:0);
      const swing=Math.sin(phase),lift=Math.max(0,Math.cos(phase)),weight=this.stride;
      const bend=.05+weight*(.11+.84*lift*lift);
      const hip=-swing*.43*weight-bend*.53;
      const ankle=-hip-bend+(.31*lift-.13*swing)*weight;
      this['thigh'+side].rotation.x=hip;
      this['knee'+side].rotation.x=bend;
      this['ankle'+side].rotation.x=ankle;
      drop=Math.min(drop,.373*(1-Math.cos(hip))+.376*(1-Math.cos(hip+bend)));
    }
    this.body.position.y=-drop*this.av.height;
    this.body.position.x=walk?.019*Math.cos(this.phase):0;
    // 腕
    // 前にふる腕はひじが少し曲がる
    let sl = s * 0.42, sr = -s * 0.42, el = -0.2 - Math.max(0, -s) * 0.28, er = -0.2 - Math.max(0, s) * 0.28, zl = -.136, zr = .136;
    if (!walk) { const b = Math.sin(this.t * 1.5) * 0.03; sl = b; sr = -b; el = -0.12; er = -0.12; }
    if (this.carry) { sl = sr = -1.05; el = er = -0.75; zl = 0.18; zr = -0.18; }
    else if (a === 'reach') { sr = -1.4 + Math.sin(this.t * 6) * 0.2; er = -0.25; sl = -0.15; }
    else if (a === 'scan') { sr = -0.55; er = -1.05 + Math.sin(this.t * 7) * 0.25; sl = -0.45; el = -0.95; }
    else if (a === 'wave') { sr = -.12; zr = 2.32 + Math.sin(this.t*5.8)*.2; er = -.37; }
    if(this.basket?.visible){zl=-.32;sl=-.13+s*.075;el=-.24;}
    to(this.shoulderL, 'x', sl); to(this.shoulderR, 'x', sr); to(this.elbowL, 'x', el); to(this.elbowR, 'x', er);
    to(this.shoulderL, 'z', zl); to(this.shoulderR, 'z', zr);
    // 体
    to(this.neck,'x',a==='scan'?.34:a==='reach'?.16:walk?-.045:.014*Math.sin(this.t*1.1));
    to(this.neck,'z',a==='wave'?.09:Math.sin(this.t*.74)*.025);
    to(this.torso, 'y', s * 0.07); to(this.torso,'x',a==='reach'?.14:a==='scan'?.09:this.carry?-.064:walk?.07:0);
    to(this.torso, 'z', walk ? Math.sin(this.phase) * 0.022 : Math.sin(this.t * 0.45) * 0.01); // 体重の移動で少し左右にゆれる
    this.torso.scale.y = 1 + (walk ? 0 : Math.sin(this.t * 1.7) * 0.006); // 呼吸
    if (this.blink) {
      this.blinkT -= dt;
      const t = Math.max(0,-this.blinkT);
      this.blink.morphTargetInfluences[0] = Math.max(0, Math.sin(Math.min(1,t/.165)*Math.PI));
      if (t >= .165) this.blinkT = 2.3 + Math.random()*3.4;
    }
    to(this.neck, 'y', !walk && a === 'idle' ? Math.sin(this.t * 0.7) * 0.2 : -s * 0.05);
    for (const sp of this.spin) sp.rotation.y += dt * 14;
  }
  dispose() {
    this.setName(null); this.setBubble(null);
    this.root.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
    this.root.removeFromParent();
  }
}
