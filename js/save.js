// ===== プロフィール保存・引き継ぎコード・同期 =====
import { randomCode, normalizeCode } from './util.js';
import { newStore, normalizeStore } from './sim.js';
import { defaultAvatar, sanitizeAvatar } from './models/character.js';

const KEY = 'martmates.profile.v1';
const SKEY = 'martmates.settings.v1';

export const DEFAULT_SETTINGS = {
  lite: false, ultra: false, shadows: true, res: 1, fov: 70,
  sens: 1, invertY: false, btnScale: 1, layout: {}, touchUI: 'auto', cam: 'first',
  bgm: 'pop', bgmVol: 0.6, sfxVol: 0.8, bgPlay: false, silentPlay: false, soundMode: 'mix', names: true,
};

function ls() { try { return window.localStorage; } catch (e) { return null; } }
export function loadSettings() {
  let s = {};
  try { s = JSON.parse(ls()?.getItem(SKEY) || '{}') || {}; } catch (e) { s = {}; }
  const out = { ...DEFAULT_SETTINGS, ...s };
  // 初回はスマホなら軽量寄りに
  if (!s.__init) {
    const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3;
    if (weak) { out.lite = true; out.shadows = false; }
    const mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || '');
    if (!weak && !mobile && (navigator.hardwareConcurrency || 4) >= 8) out.ultra = true; // PCは最初から最高画質
    out.__init = true;
  }
  // v3：一人称視点がデフォルトに（一度だけ切り替え）
  if (!s.__fp) { out.cam = 'first'; out.__fp = true; }
  // v6.6：BGM はふだんゲームの中だけで鳴らす（ダイナミックアイランドに出さない）。一度だけオフに戻す
  out.bgPlay = false; out.__island = true; // バックグラウンド再生はしない（常にオフ）
  // v6.9：Spotify などほかのアプリの音楽と一緒に鳴らすのがふつうに（一度だけ切り替え）
  if (!s.__mix) { out.soundMode = 'mix'; out.silentPlay = false; out.__mix = true; }
  out.silentPlay = out.soundMode === 'solo';
  return out;
}
export function saveSettings(s) { try { ls()?.setItem(SKEY, JSON.stringify(s)); } catch (e) { /* noop */ } }

export function createProfile(name) {
  const now = Date.now();
  return {
    v: 1, code: randomCode(12), pid: randomCode(10), name: String(name).slice(0, 12),
    av: defaultAvatar(), playTime: 0, created: now, updated: now, store: newStore(String(name).slice(0, 8) + 'マート'),
    synced: 0,
  };
}
export function loadProfile() {
  try {
    const raw = ls()?.getItem(KEY);
    if (!raw) return null;
    return fixProfile(JSON.parse(raw));
  } catch (e) { console.warn('save broken', e); return null; }
}
export function fixProfile(p) {
  if (!p || !p.code) return null;
  p.av = sanitizeAvatar(p.av);
  p.store = normalizeStore(p.store || newStore(p.name + 'マート'));
  p.playTime ||= 0; p.pid ||= randomCode(10);
  p.slots ||= []; p.cur ||= randomCode(6); // 自分のお店（何個も持てる）：いま遊ぶお店は p.store、ほかは p.slots に入れておく
  return p;
}
// 端末の容量がいっぱいのとき、いちばん古い「みんなの店」の控えを1つ消す（keep は消さない）。消せたら true
export function evictOldShop(keep) {
  const s = ls(); if (!s) return false;
  let oldK = null, oldT = Infinity;
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i); if (!k || !k.startsWith('martmates.shop.') || k === keep) continue;
    let t = 0; try { t = JSON.parse(s.getItem(k))?.t || 0; } catch (e) { t = 0; }
    if (t < oldT) { oldT = t; oldK = k; }
  }
  if (!oldK) return false;
  s.removeItem(oldK); return true;
}
// 自分のお店の保存。容量がいっぱいなら古いみんなの店の控えから消して、自分のお店は必ず保存する
export function saveProfileLocal(p) {
  p.updated = Date.now();
  const json = JSON.stringify(p);
  const storage=ls(); if (!storage) return false;
  for (let tries = 0; tries < 20; tries++) {
    try { storage.setItem(KEY, json); return true; } catch (e) { if (!evictOldShop(null)) { console.warn('保存できません', e); return false; } }
  }
  return false;
}
export function clearProfile() { try { ls()?.removeItem(KEY); } catch (e) { /* noop */ } }
export { normalizeCode };

// クラウドへ保存（失敗しても続行）
export async function syncUp(cloud, p) {
  if (!cloud.configured) return { ok: false, reason: 'Firebase未設定' };
  try {
    const data = { ...p }; delete data.synced;
    if (!await cloud.saveProfile(p.code, data)) return {ok:false,reason:cloud.error || 'オフラインです'};
    p.synced = Date.now();
    saveProfileLocal(p);
    return { ok: true };
  } catch (e) { console.warn('sync failed', e); return { ok: false, reason: e.message || '通信エラー' }; }
}
// 起動時：クラウドの方が新しければ取り込む
export async function syncDown(cloud, p) {
  if (!cloud.configured) return p;
  try {
    const r = await cloud.loadProfile(p.code);
    if (r && r.data && (r.data.updated || 0) > (p.updated || 0) + 1000) {
      const np = fixProfile({ ...r.data, code: p.code });
      np.synced = Date.now();
      saveProfileLocal(np);
      return np;
    }
  } catch (e) { console.warn('syncDown', e); }
  return p;
}
export async function restoreByCode(cloud, code) {
  const c = normalizeCode(code);
  if (c.length !== 12) throw new Error('引き継ぎコードは12文字です');
  if (!cloud.configured) throw new Error('オンライン機能(Firebase)が未設定のため復元できません');
  const r = await cloud.loadProfile(c);
  if (!r) throw new Error('そのコードのデータが見つかりません');
  const p = fixProfile({ ...r.data, code: c });
  p.synced = Date.now();
  saveProfileLocal(p);
  return p;
}
// ---------- 自分のお店を何個も持つ ----------
export const MAX_OWN_STORES = 10;
const slotInfo = (sid, st) => ({ sid, n: String(st.name || '').slice(0, 16), lv: st.level, day: st.day, sales: Math.round(st.totalSales || 0), t: Date.now() });
// 自分のお店の一覧（いまのお店が先頭）
export function listOwnStores(p) {
  return [{ ...slotInfo(p.cur, p.store), cur: true }, ...(p.slots || []).map((s) => ({ sid: s.sid, n: s.n, lv: s.lv, day: s.day, sales: s.sales, t: s.t }))];
}
function stashCurrent(p) { p.slots = [{ ...slotInfo(p.cur, p.store), d: JSON.stringify(p.store) }, ...(p.slots || []).filter((s) => s.sid !== p.cur)]; }
// ほかのお店に切りかえる
export function switchStore(p, sid) {
  if (sid === p.cur) return true;
  const s = (p.slots || []).find((o) => o.sid === sid);
  if (!s) return false;
  let st; try { st = normalizeStore(JSON.parse(s.d)); } catch (e) { return false; }
  stashCurrent(p);
  p.slots = p.slots.filter((o) => o.sid !== sid);
  p.store = st; p.cur = sid;
  return true;
}
// 新しいお店をつくる（いままでのお店はとっておく）
export function newOwnStore(p, name) {
  if (listOwnStores(p).length >= MAX_OWN_STORES) return false;
  stashCurrent(p);
  p.store = newStore(String(name || p.name + 'マート').slice(0, 16)); p.cur = randomCode(6);
  return true;
}
// ほかから来たお店を自分のお店に入れる。同じお店（作った時刻 created が同じ）があれば、進んでいる方を残す
// 戻り値：{ k: 'cur'（いまのお店を置きかえ）/'slot'（ほかのお店を置きかえ）/'new'（一覧に追加）/'full'（いっぱい）/null（今のままの方が進んでいる）, sid }
export const storeProgress = (s) => (s.level || s.lv || 1) * 1e10 + (s.day || 1) * 1e6 + Math.min(999999, Math.round((s.totalSales ?? s.sales ?? 0) / 1000));
export function importStore(p, st) {
  const prog = storeProgress;
  if (st.created && p.store?.created === st.created) { if (prog(st) > prog(p.store)) { p.store = st; return { k: 'cur', sid: p.cur }; } return { k: null, sid: p.cur }; }
  for (const s of p.slots || []) {
    let o = null; try { o = JSON.parse(s.d); } catch (e) { continue; }
    if (st.created && o?.created === st.created) { if (prog(st) > prog(o)) { Object.assign(s, slotInfo(s.sid, st), { d: JSON.stringify(st) }); return { k: 'slot', sid: s.sid }; } return { k: null, sid: s.sid }; }
  }
  if (listOwnStores(p).length >= MAX_OWN_STORES) return { k: 'full' };
  const sid = randomCode(6);
  p.slots = [...(p.slots || []), { ...slotInfo(sid, st), d: JSON.stringify(st) }];
  return { k: 'new', sid };
}
export function deleteStore(p, sid) {
  if (sid === p.cur) return false;
  p.slots = (p.slots || []).filter((o) => o.sid !== sid);
  return true;
}
// ランキング：自分のお店のうち、いちばん進んでいるお店で載せる
export function rankEntry(p) {
  const best = listOwnStores(p).sort((a, b) => (b.lv || 1) - (a.lv || 1) || (b.sales || 0) - (a.sales || 0))[0];
  const st = best && !best.cur ? best : { lv: p.store.level, sales: Math.round(p.store.totalSales), day: p.store.day, n: p.store.name };
  return { n: p.name, lv: st.lv || 1, s: Math.round(st.sales || 0), p: Math.round(p.playTime), d: st.day || 1, h: p.av.hat, st: String(st.n || '').slice(0, 16), t: Date.now() };
}
