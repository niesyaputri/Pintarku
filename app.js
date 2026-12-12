/* PintarKu v1.11 — aplikasi belajar kelas 1–6 + Persiapan TKA, Asah Otak, paket sekolah, hadiah berkategori
   Created by CreanovativeCo. Data tersimpan di perangkat (offline). */
(function () {
  'use strict';
  const C = window.PK_CONTENT;
  const CFG = window.PK_CONFIG || {};
  const BUILTIN_PACKS = window.PK_PACKS || [];
  const VERSION = '1.11';
  const KEY = 'pintarku.v1';
  const AVATARS = ['🦊', '🐼', '🐯', '🐰', '🦄', '🐸', '🐧', '🦁', '🐨', '🐙', '🦋', '🐬'];
  const CALLS = ['Mommy & Daddy', 'Mommy', 'Daddy', 'Mama', 'Ayah', 'Umi', 'Abi'];
  const QUIZ_LEN = 10;          // topik umum (soal otomatis)
  const SERI_PG = 10, SERI_ES = 3;   // latihan bab: 1 seri = 10 PG + 3 essay
  const EXAM_PG = 25, EXAM_ES = 5;   // simulasi: 25 PG + 5 essay
  const WRONG_SHARE = 0.3;           // maks 30% isi seri = soal yang dulu salah
  const app = document.getElementById('app');
  const { shuffle, pick } = C.util;

  // ---------- SHA-256 (tanpa ketergantungan) ----------
  function sha256(ascii) {
    const rr = (v, a) => (v >>> a) | (v << (32 - a));
    const bytes = unescape(encodeURIComponent(ascii));
    const K = []; const H = []; let p = 2;
    for (let n = 0; n < 64; p++) { let prime = true; for (let d = 2; d * d <= p; d++) if (p % d === 0) { prime = false; break; } if (prime) { if (n < 8) H[n] = (Math.pow(p, 1 / 2) * 4294967296) | 0; K[n++] = (Math.pow(p, 1 / 3) * 4294967296) | 0; } }
    const words = []; const bl = bytes.length * 8; let s = bytes + '\x80';
    while (s.length % 64 - 56) s += '\x00';
    for (let i = 0; i < s.length; i++) words[i >> 2] |= s.charCodeAt(i) << ((3 - i) % 4) * 8;
    words[words.length] = (bl / 4294967296) | 0; words[words.length] = bl;
    const h = H.slice();
    for (let j = 0; j < words.length;) {
      const w = words.slice(j, j += 16); const old = h.slice();
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = h[0], e = h[4];
        const t1 = h[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & h[5]) ^ (~e & h[6])) + K[i] +
          (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        const t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & h[1]) ^ (a & h[2]) ^ (h[1] & h[2]));
        h.unshift((t1 + t2) | 0); h[4] = (h[4] + t1) | 0; h.pop();
      }
      for (let i = 0; i < 8; i++) h[i] = (h[i] + old[i]) | 0;
    }
    return h.map((x) => ('00000000' + (x >>> 0).toString(16)).slice(-8)).join('');
  }
  const inviteHash = (code) => sha256('pintarku:' + String(code).trim().toUpperCase());
  const pinHash = (pin) => sha256('pintarku-pin:' + pin);

  // ---------- penyimpanan ----------
  let memStore = null;
  function load() {
    let d = null;
    try { const raw = localStorage.getItem(KEY); if (raw) d = JSON.parse(raw); } catch (e) { d = memStore; }
    d = d || { unlocked: false, pin: null, kids: [], currentKid: null, sound: true };
    d.packs = d.packs || []; d.reviewed = d.reviewed || {}; d.callName = d.callName || 'Mommy & Daddy';
    d.packDates = d.packDates || {}; d.outbox = d.outbox || []; d.remote = d.remote || { tasks: [], rewards: [], redemptions: [] };
    d.sync = Object.assign({ url: '', token: '', role: 'local', kidId: null, lastSync: 0, pushedAt: 0, err: '' }, d.sync || {});
    (d.kids || []).forEach((k) => { k.taskDone = k.taskDone || {}; });
    d.packAt = d.packAt || {}; // waktu simpan paket impor yang sudah sinkron
    d.gmem = d.gmem || {}; // soal game yang sudah keluar (per anak, di HP ini)
    d.books = d.books || []; // buku latihan hasil impor
    d.qmem = d.qmem || {}; // catatan soal per anak (hanya di HP ini): { kidId: { soal: {n, w, r}, '@round': { bucket: n } } }
    d.wbank = d.wbank || {}; // v1.9: soal yang salah per topik (untuk "Ulangi yang salah")
    d.lmem = d.lmem || {}; // v1.8: soal TKA/Asah Otak yang sudah keluar (per anak, di HP ini)
    d.cfg = Object.assign({ exams: [], hidden: {}, aoMonthly: true, at: 0 }, d.cfg || {}); // v1.8: jadwal tes & topik disembunyikan (sinkron keluarga)
    return d;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { memStore = S; } }
  let S = load();
  // v1.8: materi ASAS dihapus (paket bawaan & paket impor berawalan "asas")
  if (!S.v18) { const asas = S.packs.filter((p) => /^asas/i.test(p.id)).map((p) => p.id); S.packs = S.packs.filter((p) => !/^asas/i.test(p.id)); Object.keys(S.packDates).forEach((id) => { if (/^asas/i.test(id)) delete S.packDates[id]; }); S.kids.forEach((k) => { if (/^asas/i.test(k.packId || '')) k.packId = null; }); S.v18 = { asas }; save(); }

  const dstr = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => dstr(new Date());
  const uid = () => Math.random().toString(36).slice(2, 10);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // teks campuran Latin + Arab: setiap bagian Arab dibungkus agar arah bacanya benar
  const AR_RUN = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+(?:[ \u064B-\u065F\u0670ـ؟،]+[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+)*/g;
  const rt = (s) => esc(s).replace(AR_RUN, (m) => `<bdi dir="rtl" class="ar">${m}</bdi>`);
  const kid = () => S.kids.find((k) => k.id === S.currentKid);
  const level = (xp) => Math.floor(xp / 100) + 1;
  const subj = (id) => C.SUBJECTS.find((s) => s.id === id);
  const topicsOf = (sid, g) => (subj(sid).grades[g] || []);
  const findTopic = (sid, g, tid) => topicsOf(sid, g).find((t) => t.id === tid);
  const starsTxt = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  const caller = () => (S.callName && S.callName !== 'Orang Tua' ? S.callName : 'Orang tua');

  // ---------- paket ASAS ----------
  // paket hasil impor = "tambahan": mapel/bab dengan id sama menggantikan, yang baru ditambahkan, sisanya tetap
  function mergePack(base, add) {
    if (!base) return add;
    const out = Object.assign({}, base, { title: add.title || base.title, level: add.level || base.level, subjects: base.subjects.map((s) => Object.assign({}, s, { babs: s.babs.slice() })) });
    (add.subjects || []).forEach((as) => {
      const s = out.subjects.find((x) => x.id === as.id);
      if (!s) { out.subjects.push(as); return; }
      Object.keys(as).forEach((key) => { if (key !== 'babs') s[key] = as[key]; });
      (as.babs || []).forEach((ab) => { const i = s.babs.findIndex((b) => b.id === ab.id); if (i >= 0) s.babs[i] = ab; else s.babs.push(ab); });
    });
    return out;
  }
  function allPacks() {
    const map = new Map(); BUILTIN_PACKS.forEach((p) => map.set(p.id, p)); S.packs.forEach((p) => map.set(p.id, mergePack(map.get(p.id), p)));
    return [...map.values()].map((p) => { const dt = S.packDates[p.id]; return dt ? Object.assign({}, p, { start: dt.start !== undefined ? dt.start : p.start, end: dt.end !== undefined ? dt.end : p.end }) : p; });
  }
  const packById = (id) => allPacks().find((p) => p.id === id);
  function kidPack(k) {
    if (!k) return null;
    if (k.packId === 'none') return null;
    return (k.packId && packById(k.packId)) || allPacks().find((p) => p.level === k.grade) || null;
  }
  const findPackSubj = (pack, sid) => pack.subjects.find((s) => s.id === sid);
  const findBab = (pack, sid, bid) => (findPackSubj(pack, sid) || { babs: [] }).babs.find((b) => b.id === bid);
  const isReviewed = (pack, s) => !s.review || !!S.reviewed[pack.id + ':' + s.id];
  function babReady(k, b) { const p = k.progress[b.id]; return p && p.total ? (p.bestPct || 0) : 0; }
  function subjReady(k, s) { if (!s.babs.length) return 0; return Math.round(s.babs.reduce((a, b) => a + babReady(k, b), 0) / s.babs.length); }
  function daysTo(dateStr) { if (!dateStr) return null; const t = new Date(dateStr + 'T00:00:00'); const n = new Date(today() + 'T00:00:00'); return Math.round((t - n) / 864e5); }
  function fmtDate(dateStr) { try { return new Date(dateStr + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return dateStr; } }

  function newKid(name, grade, avatar) {
    return { id: uid(), name, grade, avatar, xp: 0, streak: 0, lastDay: null, progress: {}, log: [], games: {}, badges: [], taskDone: {}, created: Date.now(), profileAt: Date.now(), stateAt: 0 };
  }

  // ---------- SINKRON KELUARGA (Google Sheet) ----------
  const connected = () => !!(S.sync.url && S.sync.token);
  const isParentPhone = () => connected() && S.sync.role === 'parent';
  const isKidPhone = () => connected() && S.sync.role === 'kid';
  const SAFE_VIEWS = ['home', 'who', 'materi', 'ujian', 'main', 'parent', 'packSubj', 'subject', 'syncRole', 'tka', 'asah'];
  function joinCode() { return 'PK1-' + btoa(unescape(encodeURIComponent(JSON.stringify({ u: S.sync.url, t: S.sync.token })))); }
  function joinLink() { return location.origin + location.pathname + '#join=' + joinCode(); }
  function parseJoin(code) {
    try { const c = String(code).trim().replace(/^.*#join=/, '').replace(/^PK1-/, ''); const j = JSON.parse(decodeURIComponent(escape(atob(c)))); if (j.u && j.t) return j; } catch (e) { /* */ }
    return null;
  }
  async function apiGet(url, token) {
    const r = await fetch(url + (url.includes('?') ? '&' : '?') + 'action=pull&token=' + encodeURIComponent(token) + '&_=' + Date.now(), { cache: 'no-store' });
    return r.json();
  }
  async function apiPost(body) {
    const r = await fetch(S.sync.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ token: S.sync.token }, body)) });
    return r.json();
  }
  async function apiGetPacks(ids) {
    const url = S.sync.url;
    const r = await fetch(url + (url.includes('?') ? '&' : '?') + 'action=getPacks&ids=' + encodeURIComponent(ids.join(',')) + '&token=' + encodeURIComponent(S.sync.token) + '&_=' + Date.now(), { cache: 'no-store' });
    return r.json();
  }
  // paket soal hasil impor ikut sinkron lewat Google Sheet: HP Orang Tua mengirim, semua HP mengambil
  function pushPack(id) {
    const p = id.startsWith('book:') ? S.books.find((x) => 'book:' + x.id === id) : S.packs.find((x) => x.id === id); const at = Date.now(); S.packAt[id] = at;
    if (!connected()) return;
    S.outbox = S.outbox.filter((o) => !(o.action === 'savePack' && o.data.id === id));
    S.outbox.push(p ? { action: 'savePack', data: { id, at, json: JSON.stringify(p) } } : { action: 'savePack', data: { id, at, deleted: true } });
  }
  async function syncPacks(d) {
    if (!Array.isArray(d.packs)) return false; // Code.gs lama: belum mendukung sinkron paket
    if (isParentPhone() && S.v18 && S.v18.asas && S.v18.asas.length) { S.v18.asas.forEach((id) => pushPack(id)); S.v18.asas = []; save(); }
    if (isParentPhone() && S.cfg.at && !d.packs.some((m) => m.id === CFG_ID) && !S.outbox.some((o) => o.action === 'savePack' && o.data.id === CFG_ID)) S.outbox.push({ action: 'savePack', data: { id: CFG_ID, at: S.cfg.at, json: JSON.stringify(S.cfg) } });
    if (isParentPhone()) { S.packs.forEach((p) => { if (!S.packAt[p.id] && !d.packs.some((m) => m.id === p.id)) pushPack(p.id); }); S.books.forEach((b) => { const id = 'book:' + b.id; if (!S.packAt[id] && !d.packs.some((m) => m.id === id)) pushPack(id); }); }
    const need = d.packs.filter((m) => !/^asas/i.test(m.id) && Number(m.at) > (S.packAt[m.id] || 0) && !S.outbox.some((o) => o.action === 'savePack' && o.data.id === m.id));
    if (!need.length) return false;
    const res = await apiGetPacks(need.map((m) => m.id));
    if (!res || !res.ok) return false;
    let changed = false; let soal = false;
    res.packs.forEach((r) => {
      if (r.id.startsWith('cfg:')) { try { const c = JSON.parse(r.json); if (c && Number(c.at || 0) >= Number(S.cfg.at || 0)) S.cfg = Object.assign({ exams: [], hidden: {}, aoMonthly: true }, c); S.packAt[r.id] = Number(r.at); changed = true; } catch (e) { /* */ } return; }
      soal = true;
      if (r.id.startsWith('book:')) { // buku latihan
        if (r.deleted === '1') { S.books = S.books.filter((x) => 'book:' + x.id !== r.id); S.packAt[r.id] = Number(r.at); changed = true; return; }
        try { const b = JSON.parse(r.json); if (!validBook(b)) return; S.books = S.books.filter((x) => x.id !== b.id).concat([b]); S.packAt[r.id] = Number(r.at); changed = true; } catch (e) { /* potongan belum lengkap */ }
        return;
      }
      if (r.deleted === '1') { S.packs = S.packs.filter((x) => x.id !== r.id); S.packAt[r.id] = Number(r.at); changed = true; return; }
      try { const p = JSON.parse(r.json); if (!validPack(p)) return; S.packs = S.packs.filter((x) => x.id !== r.id).concat([p]); S.packAt[r.id] = Number(r.at); changed = true; } catch (e) { /* potongan belum lengkap: coba lagi nanti */ }
    });
    if (changed) { save(); if (isKidPhone() && soal) toast('📦 Ada soal baru dari ' + caller()); }
    return changed;
  }
  const normTask = (t) => Object.assign({}, t, { target: Math.max(1, Number(t.target) || 1), createdAt: Number(t.createdAt) || 0 });
  const normRed = (r) => Object.assign({}, r, { cost: Number(r.cost) || 0, at: Number(r.at) || 0 });
  function upsertBy(arr, obj) { const i = arr.findIndex((x) => x.id === obj.id); if (i >= 0) arr[i] = Object.assign({}, arr[i], obj); else arr.push(obj); }
  // terapkan perubahan langsung di HP ini (sebelum/ tanpa internet)
  function applyLocal(op) {
    const d = op.data || {}; const R = S.remote;
    switch (op.action) {
      case 'saveProfile': { let k = S.kids.find((x) => x.id === d.id); if (!k) { k = newKid(d.name, Number(d.grade) || 1, d.avatar); k.id = d.id; S.kids.push(k); } Object.assign(k, { name: d.name, grade: Number(d.grade) || k.grade, avatar: d.avatar || k.avatar, packId: d.packId || null, profileAt: Number(d.profileAt) || Date.now() }); break; }
      case 'deleteKid': S.kids = S.kids.filter((x) => x.id !== d.id); break;
      case 'saveTask': upsertBy(R.tasks, normTask(d)); break;
      case 'deleteTask': R.tasks = R.tasks.filter((x) => x.id !== d.id); break;
      case 'saveReward': upsertBy(R.rewards, Object.assign({}, d, { cost: Number(d.cost) || 0 })); break;
      case 'deleteReward': R.rewards = R.rewards.filter((x) => x.id !== d.id); break;
      case 'redeem': if (!R.redemptions.some((x) => x.id === d.id)) R.redemptions.push(normRed(Object.assign({ status: 'menunggu' }, d))); break;
      case 'setRedemption': { const r = R.redemptions.find((x) => x.id === d.id); if (r) r.status = d.status; break; }
      case 'savePack': break; // paket sudah tersimpan di S.packs sebelum dikirim
      case 'saveSettings': if (['callName', 'pin'].includes(d.key)) S[d.key] = d.value; else if (['reviewed', 'packDates'].includes(d.key)) S[d.key] = d.value; break;
      default: break;
    }
  }
  function queueOp(action, data) { applyLocal({ action, data }); if (connected()) S.outbox.push({ action, data }); save(); syncSoon(300); }
  function kidState(k) { return { xp: k.xp, streak: k.streak, lastDay: k.lastDay, progress: k.progress, log: k.log.slice(0, 80), games: k.games, badges: k.badges, taskDone: k.taskDone || {}, books: k.books || {}, ao: (k.ao || []).slice(0, 24), tkMiss: k.tkMiss || {}, daily: k.daily || '' }; }
  function applyState(k, st, at) { Object.assign(k, { xp: st.xp || 0, streak: st.streak || 0, lastDay: st.lastDay || null, progress: st.progress || {}, log: st.log || [], games: st.games || {}, badges: st.badges || [], taskDone: st.taskDone || {}, books: st.books || {}, ao: st.ao || [], tkMiss: st.tkMiss || {}, daily: st.daily || '' }); k.stateAt = at; }
  function touchKid(k) { k.stateAt = Date.now(); save(); if (isKidPhone() && k.id === S.sync.kidId) syncSoon(1500); }
  function mergeRemote(d) {
    const st = d.settings || {};
    const J = (v, f) => { try { return JSON.parse(v); } catch (e) { return f; } };
    if (st.callName) S.callName = st.callName;
    if (st.pin) S.pin = st.pin;
    if (st.reviewed) S.reviewed = J(st.reviewed, S.reviewed);
    if (st.packDates) S.packDates = J(st.packDates, S.packDates);
    const oldTaskIds = new Set(S.remote.tasks.map((t) => t.id)); const oldPending = new Set(S.remote.redemptions.filter((r) => r.status === 'menunggu').map((r) => r.id));
    S.remote = { tasks: (d.tasks || []).map(normTask), rewards: (d.rewards || []).map((r) => Object.assign({}, r, { cost: Number(r.cost) || 0 })), redemptions: (d.redemptions || []).map(normRed) };
    S.outbox.forEach(applyLocal);
    const remoteKids = (d.kids || []).filter((r) => r.id);
    // HP anak: profil lokal lain tidak diunggah; progresnya (jika ada) dipindah ke anak yang dipilih
    if (isKidPhone() && remoteKids.some((r) => r.id === S.sync.kidId)) {
      const chosenRemote = remoteKids.find((r) => r.id === S.sync.kidId);
      S.kids.filter((k) => !k.synced && k.id !== S.sync.kidId).forEach((lk) => {
        const remoteHasState = chosenRemote.state && chosenRemote.state.length > 2;
        if (lk.log.length && !remoteHasState) { const ch = S.kids.find((x) => x.id === S.sync.kidId); if (ch) { applyState(ch, kidState(lk), Date.now()); } else { lk.id = S.sync.kidId; lk.synced = true; lk.stateAt = Date.now(); lk.profileAt = 0; return; } }
        S.kids = S.kids.filter((x) => x !== lk);
      });
      S.currentKid = S.sync.kidId;
    }
    // profil lokal yang belum pernah tersinkron: gabungkan dengan nama yang sama, atau unggah
    S.kids.filter((k) => !k.synced).forEach((lk) => {
      const rk = remoteKids.find((r) => r.deleted !== '1' && r.name && r.name.trim().toLowerCase() === lk.name.trim().toLowerCase() && !S.kids.some((x) => x !== lk && x.id === r.id));
      if (rk) {
        const remoteAt = Number(rk.stateAt) || 0;
        if (lk.log.length && (!rk.state || (lk.stateAt || 0) > remoteAt || remoteAt === 0)) { const oldId = lk.id; lk.id = rk.id; lk.stateAt = Date.now(); if (S.currentKid === oldId) S.currentKid = rk.id; if (S.sync.kidId === oldId) S.sync.kidId = rk.id; S.outbox.push({ action: 'pushKid', data: { id: lk.id, state: kidState(lk), stateAt: lk.stateAt } }); }
        else { if (S.currentKid === lk.id) S.currentKid = rk.id; if (S.sync.kidId === lk.id) S.sync.kidId = rk.id; S.kids = S.kids.filter((x) => x !== lk); }
      } else if (S.sync.role !== 'pending') {
        lk.profileAt = lk.profileAt || Date.now();
        S.outbox.push({ action: 'saveProfile', data: { id: lk.id, name: lk.name, grade: lk.grade, avatar: lk.avatar, packId: lk.packId || '', profileAt: lk.profileAt } });
        if (lk.log.length) { lk.stateAt = lk.stateAt || Date.now(); S.outbox.push({ action: 'pushKid', data: { id: lk.id, state: kidState(lk), stateAt: lk.stateAt } }); }
        lk.synced = true;
      }
    });
    remoteKids.forEach((rk) => {
      let lk = S.kids.find((k) => k.id === rk.id);
      if (rk.deleted === '1') { if (lk && !S.outbox.some((o) => o.action === 'saveProfile' && o.data.id === rk.id && o.data.profileAt > Number(rk.profileAt))) S.kids = S.kids.filter((k) => k !== lk); return; }
      if (!rk.name) return;
      if (!lk) { lk = newKid(rk.name, Number(rk.grade) || 1, rk.avatar || '🦊'); lk.id = rk.id; lk.profileAt = 0; lk.stateAt = 0; S.kids.push(lk); }
      lk.synced = true;
      if (Number(rk.profileAt) >= (lk.profileAt || 0)) Object.assign(lk, { name: rk.name, grade: Number(rk.grade) || lk.grade, avatar: rk.avatar || lk.avatar, packId: rk.packId || null, profileAt: Number(rk.profileAt) || 0 });
      const rAt = Number(rk.stateAt) || 0; const own = isKidPhone() && lk.id === S.sync.kidId;
      if (rk.state && (own ? rAt > (lk.stateAt || 0) : rAt >= (lk.stateAt || 0))) { try { applyState(lk, JSON.parse(rk.state), rAt); } catch (e) { /* */ } }
    });
    if (S.sync.role !== 'pending') S.kids = S.kids.filter((k) => !k.synced || remoteKids.some((r) => r.id === k.id && r.deleted !== '1') || S.outbox.some((o) => o.data && o.data.id === k.id));
    // pemberitahuan kecil
    if (isKidPhone()) { const fresh = S.remote.tasks.filter((t) => t.kidId === S.sync.kidId && !oldTaskIds.has(t.id)); if (fresh.length && oldTaskIds.size + S.remote.tasks.length > fresh.length) toast(`📝 Ada ${fresh.length} tugas baru dari ${caller()}`); }
    if (isParentPhone()) { const np = S.remote.redemptions.filter((r) => r.status === 'menunggu' && !oldPending.has(r.id)); if (np.length && oldPending.size + S.remote.redemptions.length > np.length) { const k = S.kids.find((x) => x.id === np[0].kidId); toast(`🎁 ${k ? k.name : 'Anak'} ingin menukar ${np[0].rewardName}`); } }
  }
  let syncTimer = null; let syncing = false; let autoSync = null;
  function syncSoon(ms) { if (!connected() || S.sync.role === 'pending') return; clearTimeout(syncTimer); syncTimer = setTimeout(() => syncNow(), ms); }
  async function syncNow(manual) {
    if (!connected() || syncing || S.sync.role === 'pending') return;
    syncing = true;
    try {
      const sentN = S.outbox.length; const ops = S.outbox.slice(); let pushAt = 0;
      if (isKidPhone()) { const k = S.kids.find((x) => x.id === S.sync.kidId); if (k && (k.stateAt || 0) > (S.sync.pushedAt || 0)) { pushAt = k.stateAt; ops.push({ action: 'pushKid', data: { id: k.id, state: kidState(k), stateAt: k.stateAt } }); } }
      let data;
      if (ops.length) {
        const res = await apiPost({ action: 'batch', ops, withPull: true });
        if (!res.ok) throw new Error(res.error || 'gagal');
        S.outbox.splice(0, sentN); if (pushAt) S.sync.pushedAt = pushAt; data = res.pull;
      } else data = await apiGet(S.sync.url, S.sync.token);
      if (!data || !data.ok) throw new Error((data && data.error) || 'gagal');
      mergeRemote(data);
      try { await syncPacks(data); } catch (e) { /* coba lagi di sinkron berikutnya */ }
      S.sync.lastSync = Date.now(); S.sync.err = ''; save();
      if (S.outbox.length) syncSoon(500);
      if (manual) toast('Tersinkron ✓');
    } catch (e) {
      S.sync.err = String(e.message) === 'token' ? 'Token salah' : 'Tidak bisa terhubung (cek internet)'; save();
      if (manual) toast('Gagal sinkron: ' + S.sync.err);
    } finally {
      syncing = false;
      const ae = document.activeElement; const typing = ae && ['INPUT', 'SELECT', 'TEXTAREA'].includes(ae.tagName);
      if (SAFE_VIEWS.includes(view.name) && !typing) render();
    }
  }
  function startAutoSync() { clearInterval(autoSync); if (!connected()) return; autoSync = setInterval(() => { if (document.visibilityState === 'visible') syncNow(); }, 45000); }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncSoon(400); });
  async function connectWith(url, token) {
    url = String(url || '').trim(); token = String(token || '').trim();
    if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(url) && !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(url)) return toast('URL harus URL Aplikasi web Apps Script (https://script.google.com/…)');
    if (!token) return toast('Token belum diisi');
    toast('Menghubungkan…');
    try {
      const d = await apiGet(url, token);
      if (!d.ok) throw new Error(d.error || 'gagal');
      S.sync = Object.assign({}, S.sync, { url, token, role: 'pending', kidId: null, lastSync: 0, pushedAt: 0, err: '' });
      S.unlocked = true; S.lastPull = d; save();
      go('syncRole');
    } catch (e) { toast(String(e.message) === 'token' ? 'Token salah' : 'Tidak bisa terhubung. Cek URL dan internet.'); }
  }
  function chooseRole(role, kidId) {
    S.sync.role = role; S.sync.kidId = kidId || null; S.sync.pushedAt = 0;
    if (S.lastPull) { mergeRemote(S.lastPull); delete S.lastPull; }
    if (role === 'kid') { S.currentKid = S.sync.kidId; const k = S.kids.find((x) => x.id === S.sync.kidId); if (k && k.log.length) k.stateAt = Math.max(k.stateAt || 0, 1); }
    save(); startAutoSync(); syncNow();
    toast(role === 'parent' ? 'HP ini menjadi HP Orang Tua' : 'HP ini tersambung untuk ' + ((S.kids.find((x) => x.id === S.sync.kidId) || {}).name || 'anak'));
    go(role === 'parent' ? 'parent' : 'home');
  }
  function disconnect() { S.sync = { url: '', token: '', role: 'local', kidId: null, lastSync: 0, pushedAt: 0, err: '' }; S.outbox = []; S.kids.forEach((k) => { k.synced = false; }); clearInterval(autoSync); save(); }
  const fmtTime = (t) => (t ? new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '–');

  // ---------- TUGAS & HADIAH ----------
  const tasksFor = (kidId) => S.remote.tasks.filter((t) => t.kidId === kidId && t.status !== 'dihapus');
  const taskDone = (k, t) => Math.min(t.target, (k.taskDone || {})[t.id] || 0);
  function bumpTasks(k, type, match) {
    k.taskDone = k.taskDone || {};
    tasksFor(k.id).filter((t) => t.type === type && match(t)).forEach((t) => {
      const c = k.taskDone[t.id] || 0;
      if (c < t.target) { k.taskDone[t.id] = c + 1; if (c + 1 >= t.target) setTimeout(() => toast('✅ Tugas selesai: ' + t.title), 400); }
    });
  }
  function dueLabel(due) { if (!due) return ''; const n = daysTo(due); if (n === null) return ''; if (n < 0) return 'lewat tenggat'; if (n === 0) return 'hari ini'; if (n === 1) return 'besok'; try { return new Date(due + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return due; } }
  const xpSpent = (k) => S.remote.redemptions.filter((r) => r.kidId === k.id && r.status !== 'ditolak').reduce((a, r) => a + r.cost, 0);
  const xpAvail = (k) => Math.max(0, k.xp - xpSpent(k));
  function taskTitle(tf, pack) {
    const s = pack && tf.subj && tf.subj !== 'all' ? findPackSubj(pack, tf.subj) : null; const b = s && tf.babId ? s.babs.find((x) => x.id === tf.babId) : null;
    if (tf.type === 'latihan') return `${s ? s.name : ''} · ${b ? b.title : ''} — latihan ${tf.target}x`;
    if (tf.type === 'kartu') return `${s ? s.name : ''} · ${b ? b.title : ''} — baca kartu materi`;
    if (tf.type === 'simulasi') return `Simulasi ${s ? s.name : 'campuran'}${tf.target > 1 ? ' ' + tf.target + 'x' : ''}`;
    if (tf.type === 'tka') { const n = tf.target > 1 ? ' ' + tf.target + 'x' : ''; if (String(tf.subj).startsWith('try-')) return `Tryout TKA ${tf.subj === 'try-mat' ? 'Matematika' : 'Bahasa Indonesia'}${n}`; const t = tkaTopic(tf.subj); return `TKA · ${t ? t.title : ''} — latihan ${tf.target}x`; }
    if (tf.type === 'asah') { const nm = tf.subj === 'test' ? 'Tes Asah Otak lengkap' : tf.subj === 'daily' ? 'Tantangan harian' : (aoSub(tf.subj) || {}).name || ''; return `Asah Otak · ${nm}${tf.target > 1 ? ' — ' + tf.target + 'x' : ''}`; }
    if (tf.type === 'buku') { const bk_ = bookById(tf.subj); return `${bk_ ? bk_.title + ' (kelas ' + bk_.grade + ')' : 'Buku latihan'} — ${tf.target} halaman`; }
    return tf.title || 'Tugas';
  }
  function kidTasksCard(k) {
    const ts = tasksFor(k.id).slice().sort((a, b) => (taskDone(k, a) >= a.target) - (taskDone(k, b) >= b.target) || String(a.due || '9').localeCompare(String(b.due || '9')));
    if (!ts.length) return '';
    const doneN = ts.filter((t) => taskDone(k, t) >= t.target).length;
    return `<div class="card stack" style="padding:14px 16px"><div class="row between"><h3>📝 Tugas dari ${esc(caller())}</h3><span class="small muted">${doneN} dari ${ts.length} selesai</span></div>
      ${ts.slice(0, 6).map((t) => { const dn = taskDone(k, t); const ok = dn >= t.target; const dl = dueLabel(t.due); return `<div class="task-row ${ok ? 'done' : ''}"><span class="tick">${ok ? '✅' : '⬜'}</span><div class="grow"><div class="t">${esc(t.title)}</div><div class="small muted">${[t.by ? `dari ${esc(t.by)}` : '', t.target > 1 ? `${dn}/${t.target}` : '', dl ? `<span class="due ${dl === 'lewat tenggat' ? 'late' : ''}">${dl}</span>` : '', t.note ? esc(t.note) : ''].filter(Boolean).join(' · ')}</div></div>${ok ? '' : `<button class="pill" data-act="doTask" data-id="${t.id}">${t.type === 'bebas' ? 'Selesai' : 'Kerjakan'}</button>`}</div>`; }).join('')}</div>`;
  }
  function rewardsCard(k) {
    const rs = S.remote.rewards; const mine = S.remote.redemptions.filter((r) => r.kidId === k.id).sort((a, b) => b.at - a.at).slice(0, 4);
    if (!rs.length && !mine.length) return `<div class="card small muted">🎁 Belum ada hadiah. Nanti ${esc(caller())} bisa menambahkan hadiah yang bisa ditukar dengan XP.</div>`;
    const av = xpAvail(k);
    return `<div class="card stack"><div class="row between"><h3>🎁 Tukar hadiah</h3><span class="pill">⭐ ${av} XP bisa ditukar</span></div>
      ${rs.map((r) => { const can = av >= r.cost; const conf = view.confirmR === r.id; return `<div class="row"><span style="font-size:26px">${esc(r.emoji || '🎁')}</span><div class="grow"><b>${esc(r.name)}</b><div class="small muted">${r.cost} XP${can ? '' : ` · kurang ${r.cost - av} XP`}</div></div><button class="pill" data-act="redeem" data-id="${r.id}" ${can ? '' : 'disabled style="opacity:.4"'}>${conf ? 'Yakin?' : 'Tukar'}</button></div>`; }).join('')}
      ${mine.length ? `<div class="small" style="border-top:1px solid var(--line);padding-top:8px">${mine.map((r) => `<div>${r.status === 'menunggu' ? '⏳' : r.status === 'disetujui' ? '✅' : '↩️'} ${esc(r.rewardName)} — ${r.status === 'menunggu' ? `menunggu ${esc(caller())}` : r.status}</div>`).join('')}</div>` : ''}</div>`;
  }

  // ---------- suara & ucapan ----------
  let actx = null;
  function beep(ok) {
    if (!S.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = ok ? [660, 880] : [300, 220];
      notes.forEach((f, i) => { const o = actx.createOscillator(); const g = actx.createGain(); o.frequency.value = f; o.type = 'sine'; g.gain.setValueAtTime(0.12, actx.currentTime + i * 0.12); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + i * 0.12 + 0.18); o.connect(g).connect(actx.destination); o.start(actx.currentTime + i * 0.12); o.stop(actx.currentTime + i * 0.12 + 0.2); });
    } catch (e) { /* abaikan */ }
  }
  const AR = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]+(?:[\sً-ٰٟـ؟،]*[؀-ۿﭐ-﷿ﹰ-﻿]+)*/g;
  function speak(text, lang) {
    try {
      if (!('speechSynthesis' in window)) return toast('Perangkat ini belum mendukung suara.');
      speechSynthesis.cancel();
      const base = lang === 'en' ? 'en-US' : 'id-ID';
      const clean = String(text).replace(/<[^>]+>/g, ' ').replace(/\.\.\./g, ' titik titik ').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1B80}-\u{1BBF}]/gu, ' ');
      // pisahkan bagian Arab dan bukan Arab supaya dibaca dengan suara yang tepat
      const parts = []; let last = 0; let m; AR.lastIndex = 0;
      while ((m = AR.exec(clean))) { if (m.index > last) parts.push([clean.slice(last, m.index), base]); parts.push([m[0], 'ar-SA']); last = m.index + m[0].length; }
      if (last < clean.length) parts.push([clean.slice(last), base]);
      parts.filter(([t]) => t.trim()).forEach(([t, l]) => { const u = new SpeechSynthesisUtterance(t); u.lang = l; u.rate = l === 'ar-SA' ? 0.8 : 0.9; speechSynthesis.speak(u); });
    } catch (e) { /* abaikan */ }
  }
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2400); }
  function confetti() { const box = document.createElement('div'); box.className = 'confetti'; for (let i = 0; i < 26; i++) { const s = document.createElement('span'); s.textContent = pick(['🎉', '⭐', '✨', '🎈', '💜']); s.style.left = Math.random() * 100 + 'vw'; s.style.animationDelay = Math.random() * 0.5 + 's'; box.appendChild(s); } document.body.appendChild(box); setTimeout(() => box.remove(), 2400); }

  // ---------- progres, XP, lencana ----------
  function touchStreak(k) {
    const t = today(); if (k.lastDay === t) return;
    const y = new Date(); y.setDate(y.getDate() - 1);
    k.streak = k.lastDay === dstr(y) ? k.streak + 1 : 1; k.lastDay = t;
  }
  const BADGES = [
    { id: 'first', icon: '🌱', name: 'Langkah Pertama', test: (k) => k.log.length >= 1 },
    { id: 'streak3', icon: '🔥', name: '3 Hari Beruntun', test: (k) => k.streak >= 3 },
    { id: 'streak7', icon: '🏅', name: '7 Hari Beruntun', test: (k) => k.streak >= 7 },
    { id: 'xp100', icon: '⭐', name: '100 XP', test: (k) => k.xp >= 100 },
    { id: 'xp500', icon: '🌟', name: '500 XP', test: (k) => k.xp >= 500 },
    { id: 'master5', icon: '🎓', name: '5 Topik Dikuasai', test: (k) => Object.values(k.progress).filter((p) => p.best === 3).length >= 5 },
    { id: 'allsubj', icon: '🌈', name: 'Coba Semua Pelajaran', test: (k) => new Set(k.log.map((l) => l.subj)).size >= 4 },
    { id: 'exam1', icon: '📝', name: 'Simulasi Pertama', test: (k) => k.log.some((l) => l.mode === 'ujian') },
    { id: 'exam90', icon: '🏆', name: 'Nilai Simulasi ≥ 90', test: (k) => k.log.some((l) => l.mode === 'ujian' && l.score / l.total >= 0.9) },
    { id: 'gamer', icon: '🎮', name: 'Jago Main', test: (k) => Object.keys(k.games || {}).length >= 3 },
    { id: 'asah1', icon: '🧠', name: 'Tes Asah Otak Pertama', test: (k) => (k.ao || []).length >= 1 },
    { id: 'tka80', icon: '🎯', name: 'Tryout TKA ≥ 80', test: (k) => k.log.some((l) => l.mode === 'ujian' && l.subj === 'tka' && l.score / l.total >= 0.8) },
    { id: 'kb30', icon: '✖️', name: 'Kali-Bagi Kilat 30', test: (k) => (k.games.kalibagi || 0) >= 30 }
  ];
  function checkBadges(k) {
    const got = [];
    BADGES.forEach((b) => { if (!k.badges.includes(b.id) && b.test(k)) { k.badges.push(b.id); got.push(b); } });
    return got;
  }
  function subjProgress(k, sid, g) {
    const ts = topicsOf(sid, g); if (!ts.length) return 0;
    return ts.reduce((s, t) => s + ((k.progress[t.id] || {}).best || 0), 0) / (ts.length * 3);
  }
  const subjLabel = (l) => { if (l.subj === 'tka') return '🎯'; if (l.subj === 'asah') return '🧠'; if (l.packId) { const p = packById(l.packId); const s = p && findPackSubj(p, l.subj); return s ? s.icon + ' ' + s.name : '📦'; } const s = subj(l.subj); return s ? s.icon : ''; };

  // ---------- router ----------
  let view = { name: 'boot' }; let session = null; let gameState = null; let timerId = null; let examTimer = null;
  function go(name, params = {}) { clearInterval(timerId); timerId = null; if (name !== 'quiz') { clearInterval(examTimer); examTimer = null; } try { speechSynthesis.cancel(); } catch (e) { /* */ } view = { name, ...params }; render(); window.scrollTo(0, 0); }
  function topbar(title, back, right = '') {
    return `<div class="top">${back ? `<button class="icon-btn" data-act="${back}" aria-label="Kembali">←</button>` : ''}<div class="title">${title}</div>${right}</div>`;
  }
  const footer = () => `<div class="footer" data-act="footerTap">PintarKu v${VERSION} · ${esc(CFG.CREDIT || 'Created by CreanovativeCo')}</div>`;
  let footerTaps = 0; let footerTimer = null;
  const tabsFor = (k) => [['home', '🏠', 'Beranda'], ['materi', '📚', 'Materi']].concat(k && k.grade >= 4 ? [['tka', '🎯', 'TKA']] : []).concat([['asah', '🧠', 'Asah Otak'], ['main', '🎮', 'Main']]);
  const tabbar = (on) => `<nav class="tabbar">${tabsFor(kid()).map(([id, ic, n]) => `<button class="${id === on ? 'on' : ''}" data-act="tab" data-v="${id}"><span>${ic}</span>${n}</button>`).join('')}</nav>`;

  function render() {
    if (CFG.INVITE_HASH && !S.unlocked && view.name !== 'syncSetup') view = { name: 'gate' };
    else if (connected() && S.sync.role === 'pending' && !['syncRole', 'syncSetup'].includes(view.name)) view = { name: 'syncRole' };
    else if (isParentPhone() && ['boot', 'who', 'welcome'].includes(view.name)) view = { name: 'parent', tab: view.tab };
    else if (!S.kids.length && !['kidForm', 'pin', 'parent', 'syncSetup', 'syncRole'].includes(view.name)) view = { name: 'welcome' };
    else if (view.name === 'boot') { if (isKidPhone() && S.kids.some((k) => k.id === S.sync.kidId)) { S.currentKid = S.sync.kidId; view = { name: 'home' }; } else view = { name: S.kids.length > 1 || !kid() ? 'who' : 'home' }; }
    const fn = VIEWS[view.name] || VIEWS.home;
    app.innerHTML = fn();
    document.body.classList.toggle('has-tabs', !!app.querySelector('.tabbar'));
    if (AFTER[view.name]) AFTER[view.name]();
  }

  const VIEWS = {};
  const AFTER = {};

  // --- gerbang kode undangan
  VIEWS.gate = () => `
    <div class="stack" style="padding-top:12vh">
      <div class="center result-big">🔐</div>
      <h1 class="center">PintarKu</h1>
      <p class="center muted">Aplikasi belajar keluarga. Masukkan kode undangan untuk mulai.</p>
      <div class="field"><label for="inv">Kode undangan</label><input id="inv" autocomplete="off" autocapitalize="characters" placeholder="contoh: ABCD123"></div>
      <button class="btn" data-act="checkInvite">Masuk</button>
      <button class="btn ghost" data-act="syncSetup">🔗 Punya kode sambung keluarga?</button>
      ${footer()}
    </div>`;

  VIEWS.welcome = () => `
    <div class="stack" style="padding-top:10vh">
      <div class="center result-big">🦉</div>
      <h1 class="center">Halo! Selamat datang di PintarKu</h1>
      <p class="center muted">Persiapan TKA, Asah Otak, dan latihan Matematika, Bahasa Indonesia, IPAS, serta English untuk kelas 1–6. Bisa dipakai tanpa internet.</p>
      <div class="card stack"><h3>HP siapa ini?</h3>
        <button class="list-item" data-act="syncSetup" style="box-shadow:none;background:#EEF2FF"><span class="ico" style="background:#fff">🧒</span><span class="meta"><h3>HP Ken / Seira</h3><span class="small muted">Tempel kode keluarga dari HP Mommy, lalu pilih nama</span></span>›</button>
        <button class="list-item" data-act="syncSetup" style="box-shadow:none;background:#F6F4FF"><span class="ico" style="background:#fff">👪</span><span class="meta"><h3>HP Mommy / Daddy</h3><span class="small muted">Sambungkan dengan kode keluarga, atau URL + token untuk HP pertama</span></span>›</button>
        <button class="btn ghost" data-act="addKid">Pakai tanpa sinkron (buat profil di HP ini)</button></div>
      ${footer()}
    </div>`;

  // --- form profil anak
  VIEWS.kidForm = () => {
    const k = view.id ? S.kids.find((x) => x.id === view.id) : null;
    const f = view.draft || (view.draft = { name: k ? k.name : '', grade: k ? k.grade : 1, avatar: k ? k.avatar : AVATARS[S.kids.length % AVATARS.length], packId: k ? (k.packId || '') : '' });
    const packs = allPacks();
    return `${topbar(k ? 'Ubah profil' : 'Profil baru', S.kids.length ? (k ? 'parent' : 'back') : 'welcome')}
    <div class="card stack">
      <div class="center"><div class="avatar lg" style="margin:0 auto">${f.avatar}</div></div>
      <div class="field"><label for="kname">Nama</label><input id="kname" value="${esc(f.name)}" placeholder="Nama panggilan" maxlength="20"></div>
      <div class="field"><label>Pilih avatar</label><div class="avatar-pick">${AVATARS.map((a) => `<button data-act="pickAvatar" data-v="${a}" class="${a === f.avatar ? 'on' : ''}">${a}</button>`).join('')}</div></div>
      <div class="field"><label>Kelas</label><div class="grade-pick">${[1, 2, 3, 4, 5, 6].map((g) => `<button data-act="pickGrade" data-v="${g}" class="${g === f.grade ? 'on' : ''}">${g}</button>`).join('')}</div></div>
      <div class="field"><label for="kpack">Paket ujian</label><select id="kpack"><option value="">Otomatis sesuai kelas</option>${packs.map((p) => `<option value="${esc(p.id)}" ${f.packId === p.id ? 'selected' : ''}>${esc(p.title)}</option>`).join('')}<option value="none" ${f.packId === 'none' ? 'selected' : ''}>Tanpa paket</option></select></div>
      <button class="btn" data-act="saveKid">Simpan</button>
      ${k ? `<button class="btn danger" data-act="delKid">${view.confirmDel ? 'Ketuk lagi untuk menghapus' : 'Hapus profil ini'}</button>` : ''}
    </div>`;
  };

  // ---------- tampilan beranda gaya BrightKids ----------
  function ago(t) { if (!t) return 'belum pernah'; const m = Math.round((Date.now() - t) / 60000); if (m < 1) return 'baru saja'; if (m < 60) return m + ' menit lalu'; const h = Math.round(m / 60); if (h < 24) return h + ' jam lalu'; return Math.round(h / 24) + ' hari lalu'; }
  function hLabel(due) { const n = daysTo(due); if (n === null) return ''; if (n < 0) return 'Lewat'; if (n === 0) return 'Hari ini'; return 'H-' + n; }
  const todayLong = () => new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
  function examRow(k) {
    const pack = kidPack(k); if (!pack || !pack.start) return '';
    const n = daysTo(pack.start); const ne = daysTo(pack.end || pack.start);
    if (n === null || n > 21 || (ne !== null && ne < 0)) return '';
    return `<div class="next-row"><span class="ico-sm" style="background:#FFEBD2">📅</span><div class="grow"><b>${esc(pack.title)}</b><div class="small muted">${n > 0 ? 'Mulai ' + fmtDate(pack.start) : 'Sedang berlangsung'} · siap ${pack.subjects.length ? Math.round(pack.subjects.reduce((a, s) => a + subjReady(k, s), 0) / pack.subjects.length) : 0}%</div></div><span class="hpill">${n > 0 ? 'H-' + n : 'Ujian'}</span></div>`;
  }
  function kidStatTiles(k) {
    const pack = kidPack(k); const ready = pack && pack.subjects.length ? Math.round(pack.subjects.reduce((a, s) => a + subjReady(k, s), 0) / pack.subjects.length) : null;
    const la = (k.ao || [])[0]; const third = ready !== null ? ['📚 ' + ready + '%', 'siap ujian'] : la ? ['🧠 ' + la.tot, 'skor asah otak'] : ['🏅 ' + k.badges.length, 'lencana'];
    return `<div class="tiles3"><div class="t3" style="background:#FDE8EF"><b>🔥 ${k.streak}</b><span>hari beruntun</span></div><div class="t3" style="background:#FFF1E2"><b>⭐ ${xpAvail(k)}</b><span>XP · Level ${level(k.xp)}</span></div><div class="t3" style="background:#ECE8FF"><b>${third[0]}</b><span>${third[1]}</span></div></div>`;
  }
  VIEWS.who = () => {
    const kids = S.kids.filter((k) => !isKidPhone() || k.id === S.sync.kidId);
    return `<div class="stack" style="padding-top:calc(16px + env(safe-area-inset-top))">
      <div class="hero"><div class="row between"><div><h1 style="font-size:28px">Halo! 👋</h1><div class="muted" style="font-weight:700">${esc(todayLong())}</div></div><div class="result-big" style="font-size:46px">🦉</div></div>
        <div style="font-weight:800;margin-top:8px">Siapa yang mau belajar hari ini?</div></div>
      ${kids.map((k) => { const ts = tasksFor(k.id).filter((t) => taskDone(k, t) < t.target); return `<div class="kid-card">
        <div class="row"><span class="avatar lg" style="width:64px;height:64px;font-size:38px">${k.avatar}</span><div class="grow"><h2>${esc(k.name)}</h2><div class="small muted" style="font-weight:700">Kelas ${k.grade}${kidPack(k) ? ' · ' + esc(kidPack(k).title) : ''}</div></div></div>
        ${kidStatTiles(k)}
        ${examRow(k)}${nextExamRow(k)}
        ${ts.length ? `<div class="small" style="font-weight:800">📝 ${ts.length} tugas dari ${esc(caller())} menunggu</div>` : ''}
        <button class="btn" data-act="chooseKid" data-id="${k.id}">Mulai belajar →</button></div>`; }).join('')}
      ${connected() ? '' : `<button class="kid-card" data-act="syncSetup" style="text-align:left;width:100%;flex-direction:row;align-items:center;background:#EEF2FF"><span class="ico-sm" style="background:#fff;width:48px;height:48px;font-size:26px">🔗</span><div class="grow"><h3>Sambungkan ke keluarga</h3><div class="small muted">Tempel kode keluarga dari HP Mommy</div></div><span>›</span></button>`}
      ${isKidPhone() ? '' : `<button class="kid-card" data-act="parent" style="text-align:left;width:100%;flex-direction:row;align-items:center"><span class="ico-sm" style="background:#E7DEFF;width:48px;height:48px;font-size:26px">👪</span><div class="grow"><h3>Mode Orang Tua</h3><div class="small muted">Pantau progres, beri tugas & hadiah</div></div><span>›</span></button>`}
      ${footer()}
    </div>`;
  };

  // --- BERANDA
  VIEWS.home = () => {
    const k = kid(); if (!k) { view = { name: 'who' }; return VIEWS.who(); }
    return `<div class="home-head"><div class="grow"><h1>Halo, ${esc(k.name)}! 👋</h1><div class="small muted" style="font-weight:700">${fmtDate(today())}</div></div>${avatarBtn(k)}</div>
    <div class="stack">
      <div class="card stack sum-card">
        <div class="kicker">RINGKASAN MINGGU INI</div>
        <div class="sum-txt">${esc(weekSummary(k))}</div>
        <div class="tiles3"><div class="t3" style="background:#FDE8EF"><b>🔥 ${k.streak}</b><span>hari beruntun</span></div><div class="t3" style="background:#FFF1E2"><b>⭐ ${k.xp}</b><span>XP · Level ${level(k.xp)}</span></div><button class="t3" data-act="tab" data-v="main" style="background:#E2F4EA"><b>🏅 ${k.badges.length}</b><span>lencana</span></button></div>
        ${rewardNudge(k)}
      </div>
      ${connected() ? '' : `<button class="list-item" data-act="syncSetup" style="background:#EEF2FF"><span class="ico" style="background:#fff">🔗</span><span class="meta"><h3>Sambungkan ke keluarga</h3><span class="small muted">Tempel kode keluarga dari HP Mommy supaya tugas & progres tersambung</span></span>›</button>`}
      <h2 class="sec">📌 Hari ini</h2>
      ${todayCard(k)}
      ${continueCard(k)}
      <h2 class="sec">🧭 Mau belajar apa?</h2>
      ${goGrid(k)}
      ${footer()}
    </div>${tabbar('home')}`;
  };

  // --- MATERI
  VIEWS.materi = () => {
    const k = kid(); const pack = kidPack(k); const g = view.grade || k.grade; const sj = subj(view.sj) ? view.sj : C.SUBJECTS[0].id; const s = subj(sj); const ts = topicsOf(sj, g);
    return `${topbar('📚 Materi', '', avatarBtn(k))}
    <div class="stack">
      <p class="tab-desc">Pelajaran sekolah per kelas: baca materinya, lalu latihan soal.</p>
      <div class="chips">${[1, 2, 3, 4, 5, 6].map((x) => `<button class="chip ${x === g ? 'on' : ''}" data-act="browseGrade" data-v="${x}">Kelas ${x}</button>`).join('')}</div>
      <div class="grid2">${C.SUBJECTS.map((x) => `<button class="sj-tile ${x.id === sj ? 'on' : ''}" style="background:${x.color}" data-act="pickSj" data-v="${x.id}"><span style="font-size:24px">${x.icon}</span><b>${x.name}</b><span class="small">${topicsOf(x.id, g).length} topik · ${Math.round(subjProgress(k, x.id, g) * 100)}%</span><span class="prog"><i style="width:${Math.round(subjProgress(k, x.id, g) * 100)}%"></i></span></button>`).join('')}</div>
      <div class="row between"><h2 style="margin:0">${s.icon} ${s.name} kelas ${g}</h2><span class="small muted">materi + latihan</span></div>
      <div class="card" style="padding:4px 16px">${ts.map((t) => `<button class="tr" data-act="openTopik" data-src="c" data-s="${sj}" data-g="${g}" data-t="${t.id}"><span class="grow"><b>${t.icon} ${esc(t.title)}</b><span class="small muted" style="display:block;font-weight:600">${t.learn.length} kartu · latihan 10 soal${(k.progress[t.id] || {}).uji >= 80 ? ' · 🏅' : ''}</span></span>${statusPill(k, t.id)}<span aria-hidden="true">›</span></button>`).join('')}</div>
      ${pack || allBooks().length ? '<h2 class="sec">📘 Dari sekolah & buku</h2>' : ''}
      ${pack ? `<div class="stack">${pack.subjects.map((x) => `<button class="list-item" data-act="packSubj" data-s="${x.id}"><span class="ico" style="background:${x.color}">${x.icon}</span><span class="meta"><h3>${esc(x.name)}</h3><span class="muted small">${esc(pack.title)} · ${x.babs.length} bab · siap ${subjReady(k, x)}%</span></span>${isReviewed(pack, x) ? '›' : '<span class="chk">menunggu dicek</span>'}</button>`).join('')}</div>` : ''}
      ${booksSection(k).replace('<h2 style="margin:6px 0 0">📘 Buku Latihan</h2>', '')}
      ${footer()}
    </div>${tabbar('materi')}`;
  };

  // --- daftar bab paket
  VIEWS.packSubj = () => {
    const k = kid(); const pack = kidPack(k); const s = findPackSubj(pack, view.s);
    return `${topbar(`${s.icon} ${esc(s.name)}`, 'tabMateri')}
    <div class="stack">
      <div class="card" style="background:${s.color}"><div class="small" style="font-weight:800">${esc(pack.title)}</div><div style="font-weight:900;font-size:17px">${s.babs.length} bab · siap ujian ${subjReady(k, s)}%</div><div class="prog" style="margin-top:8px"><i style="width:${subjReady(k, s)}%"></i></div>${isReviewed(pack, s) ? '' : `<div class="small" style="margin-top:8px;font-weight:700">⚠️ Materi ini menunggu dicek ${esc(caller())}. Cocokkan dengan buku sekolah ya.</div>`}</div>
      ${s.babs.map((b) => { const p = k.progress[b.id] || {}; return `<div class="card stack" style="padding:14px 16px">
        <div class="row"><span class="ico-sm" style="background:${s.color}">${b.icon}</span><div class="grow"><h3>${esc(b.title)}</h3><span class="small muted">${b.cards.length} kartu · ${babPG(b).length} PG${babES(b).length ? ` · ${babES(b).length} essay` : ''}${p.total ? ` · terbaik ${p.bestPct}%` : ''}</span></div></div>
        ${babCount(b) ? `<div><div class="row between small muted"><span>Bank soal: ${babTried(k, b)} dari ${babCount(b)} sudah dicoba</span></div><div class="prog thin"><i style="width:${Math.round(babTried(k, b) / babCount(b) * 100)}%"></i></div></div>` : ''}
        <div class="row"><button class="btn secondary sm" data-act="packLearn" data-s="${s.id}" data-b="${b.id}">📇 Kartu materi</button><button class="btn sm" data-act="packQuiz" data-s="${s.id}" data-b="${b.id}">✏️ Latihan · Seri ${(p.attempts || 0) + 1}</button></div></div>`; }).join('')}
      <button class="btn pink" data-act="examStart" data-s="${s.id}">⏱️ Simulasi ${esc(s.name)} (${examLabel(s.babs)})</button>
    </div>`;
  };

  // --- daftar topik per kelas (v1.0)
  VIEWS.subject = () => {
    const k = kid(); const s = subj(view.id); const g = view.g;
    return `${topbar(`${s.icon} ${s.name} · Kelas ${g}`, 'tabMateri')}
    <div class="stack">${topicsOf(s.id, g).map((t) => {
      const p = k.progress[t.id] || {}; const acc = p.total ? Math.round(p.correct / p.total * 100) : null;
      return `<button class="list-item" data-act="topic" data-s="${s.id}" data-g="${g}" data-t="${t.id}">
        <span class="ico" style="background:${s.color}">${t.icon}</span>
        <span class="meta"><h3>${t.title}</h3><span class="row small"><span class="stars">${starsTxt(p.best || 0)}</span>${acc !== null ? `<span class="muted">· ${acc}% benar</span>` : '<span class="muted">· belum dicoba</span>'}</span></span>
        ${p.best === 3 ? '<span class="badge-done">Dikuasai</span>' : '›'}</button>`;
    }).join('')}</div>`;
  };

  // --- kartu materi (paket & topik)
  function learnSource() {
    if (view.kind === 'topik') { const D = topicDesc(view.ret); return { title: D.title, icon: D.icon, color: D.color, cards: D.cards, lang: D.lang || 'id', back: 'learnRet', startAct: 'learnRetGo' }; }
    if (view.kind === 'tka') { const t = tkaTopic(view.t); return { title: t.title, icon: t.icon, color: '#FFF1E2', cards: t.cards, lang: 'id', back: 'tabTka', startAct: 'tkaGoFromLearn' }; }
    if (view.kind === 'ao') { const a = aoSub(view.t); return { title: a.name, icon: a.icon, color: a.color, cards: a.cards, lang: 'id', back: 'tabAsah', startAct: 'aoGoFromLearn' }; }
    if (view.kind === 'pack') { const pack = kidPack(kid()); const s = findPackSubj(pack, view.s); const b = findBab(pack, view.s, view.b); return { title: b.title, icon: b.icon, color: s.color, cards: b.cards, lang: s.id.startsWith('eng') ? 'en' : 'id', back: 'backPackSubj', startAct: 'packQuizFromLearn' }; }
    const s = subj(view.s); const t = findTopic(view.s, view.g, view.t); return { title: t.title, icon: t.icon, color: s.color, cards: t.learn.map((c) => ({ t: c.t, b: c.b })), lang: t.lang, back: 'backSubject', startAct: 'startQuiz' };
  }
  VIEWS.learn = () => {
    const L = learnSource(); const i = view.i || 0; const card = L.cards[i]; const last = i === L.cards.length - 1;
    if (last && view.kind === 'pack' && !view.counted) { view.counted = true; const k = kid(); const before = JSON.stringify(k.taskDone || {}); bumpTasks(k, 'kartu', (t) => t.babId === view.b); if (JSON.stringify(k.taskDone) !== before) touchKid(k); }
    return `${topbar(esc(L.title), L.back, `<span class="pill">${i + 1}/${L.cards.length}</span>`)}
    <div class="stack">
      <div class="card learn-card" style="background:${L.color}">
        <div class="big">${i === 0 ? L.icon : '💡'}</div>
        <h2>${rt(card.t)}</h2><p class="learn-body" style="white-space:pre-line">${rt(card.b)}</p>
        <div><button class="pill speak" data-act="speakLearn">🔊 Dengarkan</button></div>
      </div>
      <div class="dots">${L.cards.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="row">${i > 0 ? '<button class="btn secondary" data-act="prevLearn">← Sebelumnya</button>' : ''}<button class="btn" data-act="${last ? L.startAct : 'nextLearn'}">${last ? 'Mulai latihan ✏️' : 'Lanjut →'}</button></div>
      ${!last ? `<button class="btn ghost" data-act="${L.startAct}">Langsung latihan ✏️</button>` : ''}
    </div>`;
  };

  // --- latihan & simulasi (jawab langsung + penjelasan)
  function packQ(q) { return { q: q.q, visual: '', answer: q.a, options: shuffle([q.a, ...q.d]), explain: q.e }; }
  // ---------- BANK SOAL v1.4 ----------
  // setiap soal punya kode tetap (q.id, atau dibuat dari teks soal untuk paket lama)
  function hashStr(t) { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  const pgId = (b, q) => q.id || (b.id + ':' + hashStr(q.q));
  const esId = (b, q) => q.id || (b.id + ':es:' + hashStr(q.q));
  const babPG = (b) => b.qs || [];
  const babES = (b) => b.es || [];
  const babCount = (b) => babPG(b).length + babES(b).length;
  function qmem(k) { const m = S.qmem[k.id] || (S.qmem[k.id] = {}); m['@round'] = m['@round'] || {}; return m; }
  const roundOf = (m, bucket) => m['@round'][bucket] || 1;
  // berapa soal di bab ini yang sudah pernah dicoba
  function babTried(k, b) { const m = qmem(k); return babPG(b).filter((q) => m[pgId(b, q)]).length + babES(b).filter((q) => m[esId(b, q)]).length; }
  // ambil n soal dari 1 bab: soal yang dulu salah (maks 30%) → soal yang belum keluar di putaran ini → putaran baru
  function drawFromBab(k, b, kind, n, taken) {
    if (n <= 0) return [];
    const m = qmem(k); const bucket = b.id + ':' + kind; const idf = kind === 'es' ? esId : pgId;
    const items = (kind === 'es' ? babES(b) : babPG(b)).map((q) => ({ id: idf(b, q), q, b, kind, bucket }));
    const out = []; const has = (it) => taken.has(it.id);
    const add = (it) => { if (out.length < n && !has(it)) { out.push(it); taken.add(it.id); } };
    const wrongCap = Math.min(n, Math.max(n >= 3 ? 1 : 0, Math.round(n * WRONG_SHARE)));
    shuffle(items.filter((it) => m[it.id] && m[it.id].w)).slice(0, wrongCap).forEach(add);
    const fresh = () => shuffle(items.filter((it) => !has(it) && (!m[it.id] || (m[it.id].r || 0) < roundOf(m, bucket))));
    // yang belum pernah keluar sama sekali didahulukan
    const f1 = fresh(); f1.filter((it) => !m[it.id]).concat(f1.filter((it) => m[it.id])).forEach(add);
    if (out.length < n && items.some((it) => !has(it))) { m['@round'][bucket] = roundOf(m, bucket) + 1; fresh().forEach(add); }
    return out;
  }
  // bagi jatah soal rata ke beberapa bab (bab yang soalnya sedikit, sisanya dilempar ke bab lain)
  function drawSpread(k, babs, kind, total, taken) {
    const pool = babs.filter((b) => (kind === 'es' ? babES(b) : babPG(b)).length);
    if (!pool.length) return [];
    const cap = new Map(pool.map((b) => [b.id, (kind === 'es' ? babES(b) : babPG(b)).length]));
    const quota = new Map(pool.map((b) => [b.id, 0])); let left = total; let guard = 0;
    while (left > 0 && guard++ < 1000) {
      const open = shuffle(pool.filter((b) => quota.get(b.id) < cap.get(b.id))); if (!open.length) break;
      open.sort((a, b2) => quota.get(a.id) - quota.get(b2.id));
      quota.set(open[0].id, quota.get(open[0].id) + 1); left--;
    }
    let out = []; pool.forEach((b) => { out = out.concat(drawFromBab(k, b, kind, quota.get(b.id), taken)); });
    return shuffle(out);
  }
  function toSessionQ(it) {
    if (it.kind === 'es') return { type: 'es', qid: it.id, bucket: it.bucket, q: it.q.q, key: it.q.k, kw: it.q.kw || [], explain: it.q.e || '', visual: '', options: [], answer: it.q.k };
    return Object.assign(packQ(it.q), { qid: it.id, bucket: it.bucket });
  }
  // catat soal yang sudah dijawab (dipanggil tiap menjawab)
  function markQ(q, right) {
    if (!q.qid) return; const k = kid(); const m = qmem(k);
    const r = m[q.qid] || (m[q.qid] = { n: 0, w: 0, r: 0 });
    r.n++; r.w = right ? 0 : 1; r.r = roundOf(m, q.bucket); r.t = Date.now(); save();
  }
  function makeTopicSession(sid, g, tid) {
    const t = findTopic(sid, g, tid); const qs = []; const seen = new Set(); let guard = 0;
    while (qs.length < QUIZ_LEN && guard++ < 80) { const q = t.gen.call(t); const key = q.q + '|' + q.answer + '|' + q.visual.length; if (seen.has(key) && guard < 60) continue; seen.add(key); q.explain = q.explain + (q.hint ? ` Tips: ${q.hint}` : ''); qs.push(q); }
    return baseSession({ mode: 'latihan', key: tid, subj: sid, g, title: t.title, icon: t.icon, lang: t.lang, qs, retry: { type: 'topic', sid, g, tid } });
  }
  function makePackSession(sid, bid) {
    const k = kid(); const pack = kidPack(k); const s = findPackSubj(pack, sid); const b = findBab(pack, sid, bid);
    const taken = new Set(); const p = k.progress[b.id] || {};
    const pg = drawFromBab(k, b, 'pg', SERI_PG, taken); const es = drawFromBab(k, b, 'es', SERI_ES, taken);
    const qs = shuffle(pg).map(toSessionQ).concat(es.map(toSessionQ));
    return baseSession({ mode: 'latihan', key: b.id, subj: s.id, packId: pack.id, title: b.title, seri: (p.attempts || 0) + 1, icon: b.icon, lang: s.id.startsWith('eng') ? 'en' : 'id', qs, retry: { type: 'pack', sid, bid } });
  }
  function makeExamSession(sid) {
    const k = kid(); const pack = kidPack(k);
    const subs = sid === 'all' ? pack.subjects : [findPackSubj(pack, sid)];
    const babs = [].concat(...subs.map((s) => s.babs)); const taken = new Set();
    const pg = drawSpread(k, babs, 'pg', EXAM_PG, taken); const es = drawSpread(k, babs, 'es', EXAM_ES, taken);
    const qs = pg.map(toSessionQ).concat(es.map(toSessionQ));
    const s0 = subs[0];
    return baseSession({ mode: 'ujian', key: 'exam:' + pack.id + ':' + sid, subj: sid === 'all' ? 'all' : s0.id, packId: pack.id, title: sid === 'all' ? 'Simulasi campuran' : 'Simulasi ' + s0.name, icon: sid === 'all' ? '🎯' : s0.icon, lang: sid.startsWith('eng') ? 'en' : 'id', qs, secs: pg.length * 90 + es.length * 150, retry: { type: 'exam', sid } });
  }
  // label jumlah soal satu sesi, mis. "25 PG + 5 essay"
  function examLabel(babs) {
    const pg = Math.min(EXAM_PG, babs.reduce((a, b) => a + babPG(b).length, 0)); const es = Math.min(EXAM_ES, babs.reduce((a, b) => a + babES(b).length, 0));
    return `${pg} PG${es ? ` + ${es} essay` : ''}`;
  }
  function baseSession(o) { return Object.assign({ i: 0, score: 0, xp: 0, picked: null, mistakes: [], start: Date.now() }, o); }

  // kata kunci essay: cek apakah muncul di jawaban anak (huruf besar/kecil & tanda baca diabaikan)
  const normTxt = (t) => ' ' + String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\u2018\u2019'`]/g, '').replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').trim() + ' ';
  const kwHit = (ans, kw) => { const a = normTxt(ans); return String(kw).split('/').some((alt) => { const w = normTxt(alt).trim(); return w && a.includes(' ' + w); }); };
  function essayView(ss, q) {
    const shown = !!ss.esShown; const done = ss.picked !== null; const right = ss.picked === 1;
    const timer = ss.mode === 'ujian' ? `<span class="pill timer-pill" id="examTimer">⏱️ ${fmtSecs(ss.left)}</span>` : '';
    const nES = ss.qs.filter((x) => x.type === 'es').length; const iES = ss.qs.slice(0, ss.i + 1).filter((x) => x.type === 'es').length;
    return `${topbar(`<div class="row"><div class="qbar"><i style="width:${(ss.i + (done ? 1 : 0)) / ss.qs.length * 100}%"></i></div><span class="small">${ss.i + 1}/${ss.qs.length}</span></div>`, 'quitQuiz', timer)}
    <div class="stack">
      <div class="card stack">
        <div class="row between"><span class="muted small">✍️ Essay ${iES}/${nES} · ${esc(ss.title)}</span><button class="pill speak" data-act="speakQ" aria-label="Bacakan soal">🔊</button></div>
        <div class="question">${rt(q.q)}</div>
      </div>
      ${shown ? `<div class="card stack es-mine"><div class="small muted">Jawabanmu</div><div>${rt(ss.esText || '')}</div></div>`
        : `<textarea id="esAns" class="es-input" rows="4" placeholder="Tulis jawabanmu di sini…">${esc(ss.esText || '')}</textarea>
      <button class="btn" data-act="esShow">🔑 Lihat kunci jawaban</button>`}
      ${shown ? `<div class="feedback ${done ? (right ? 'ok' : 'no') : 'key'}">
        <div class="fb-head">🔑 Kunci jawaban</div><div><b>${rt(q.key)}</b></div>
        ${q.kw.length ? `<div class="kw-row">${q.kw.map((w) => { const hit = kwHit(ss.esText, w); return `<span class="kw ${hit ? 'hit' : ''}">${hit ? '✓ ' : ''}${rt(String(w).split('/')[0])}</span>`; }).join('')}</div><div class="small muted">Kata kunci yang hijau sudah ada di jawabanmu.</div>` : ''}
        ${q.explain ? `<div class="fb-ex">💡 ${rt(q.explain)}</div>` : ''}
      </div>
      ${done ? `<button class="btn ${right ? 'good' : ''}" data-act="nextQ">${ss.i === ss.qs.length - 1 ? 'Lihat hasil 🏁' : 'Lanjut →'}</button>`
        : `<div class="small" style="font-weight:800;text-align:center">Bandingkan dengan kuncinya. Jawabanmu sudah benar?</div>
      <div class="row"><button class="btn good" data-act="esGrade" data-v="1">✅ Sudah benar</button><button class="btn secondary" data-act="esGrade" data-v="0">❌ Belum</button></div>`}` : ''}
    </div>`;
  }
  VIEWS.quiz = () => {
    const ss = session; const q = ss.qs[ss.i]; if (q.type === 'es') return essayView(ss, q); if (q.kind === 'pgk' || q.kind === 'bs') return multiView(ss, q); const two = q.options.length === 2; const done = ss.picked !== null;
    const right = done && q.options[ss.picked] === q.answer;
    const timer = ss.mode === 'ujian' ? `<span class="pill timer-pill" id="examTimer">⏱️ ${fmtSecs(ss.left)}</span>` : '';
    return `${topbar(`<div class="row"><div class="qbar"><i style="width:${(ss.i + (done ? 1 : 0)) / ss.qs.length * 100}%"></i></div><span class="small">${ss.i + 1}/${ss.qs.length}</span></div>`, 'quitQuiz', timer)}
    <div class="stack">
      ${bacaanBlock(q)}
      <div class="card stack">
        <div class="row between"><span class="muted small">${ss.icon} ${esc(ss.title)}${ss.mode === 'ujian' ? ` · skor ${ss.score}` : ''}</span><button class="pill speak" data-act="speakQ" aria-label="Bacakan soal">🔊</button></div>
        <div class="question">${rt(q.q)}</div>
        ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
      </div>
      <div class="opts ${q.optHtml ? 'fig' : two ? 'two' : ''}">${q.options.map((o, j) => {
        let cls = ''; if (done && o === q.answer) cls = 'correct'; else if (done && j === ss.picked) cls = 'wrong';
        return `<button class="opt ${cls}" data-act="answer" data-j="${j}" ${done ? 'disabled' : ''}><span class="letter-k">${'ABCD'[j]}</span><span class="grow">${q.optHtml ? o : rt(o)}</span>${cls === 'correct' ? '✅' : cls === 'wrong' ? '❌' : ''}</button>`;
      }).join('')}</div>
      ${done ? `<div class="feedback ${right ? 'ok' : 'no'}"><div class="fb-head">${right ? pick(['🎉 Benar!', '👏 Hebat, benar!', '✅ Tepat sekali!']) : '❌ Belum tepat'}</div>${right ? '' : `<div>Jawaban yang benar: <b>${q.optHtml ? 'pilihan ' + 'ABCD'[q.options.indexOf(q.answer)] : rt(q.answer)}</b></div>`}<div class="fb-ex">💡 ${rt(q.explain)}</div></div>
      <button class="btn ${right ? 'good' : ''}" data-act="nextQ">${ss.i === ss.qs.length - 1 ? 'Lihat hasil 🏁' : 'Lanjut →'}</button>` : ''}
    </div>`;
  };
  AFTER.quiz = () => {
    const ss = session; if (ss.mode !== 'ujian' || examTimer) return;
    examTimer = setInterval(() => {
      ss.left--; const el = document.getElementById('examTimer'); if (el) el.textContent = '⏱️ ' + fmtSecs(ss.left);
      if (ss.left <= 0) { clearInterval(examTimer); examTimer = null; toast('Waktu habis!'); finishQuiz(); }
    }, 1000);
  };
  const fmtSecs = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, '0')}`;
  function answer(j) {
    const ss = session; if (ss.picked !== null) return; const q = ss.qs[ss.i];
    ss.picked = j; const ok = q.options[j] === q.answer; markQ(q, ok);
    if (ok) { ss.score++; ss.xp += 10; if (ss.aoTest && q.sub) ss.subScore[q.sub] = (ss.subScore[q.sub] || 0) + 1; wbDel(ss, q); beep(true); } else { ss.mistakes.push({ q, picked: q.options[j] }); recMiss(q, q.options[j]); wbAdd(ss, q); beep(false); }
    render();
    const fb = app.querySelector('.feedback'); if (fb) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function esShow() {
    const ss = session; const el = document.getElementById('esAns'); ss.esText = el ? el.value.trim() : (ss.esText || '');
    if (ss.esText.replace(/\s/g, '').length < 3) { toast('Tulis jawabanmu dulu ya ✍️'); return; }
    ss.esShown = true; render();
  }
  function esGrade(v) {
    const ss = session; const q = ss.qs[ss.i]; if (ss.picked !== null) return;
    ss.picked = v; markQ(q, v === 1);
    if (v === 1) { ss.score++; ss.xp += 15; beep(true); } else { ss.mistakes.push({ q, picked: ss.esText }); beep(false); }
    render();
  }
  function nextQ() {
    const ss = session;
    if (ss.i < ss.qs.length - 1) { ss.i++; ss.picked = null; ss.esShown = false; ss.esText = ''; ss.sel = {}; render(); window.scrollTo(0, 0); return; }
    finishQuiz();
  }
  function finishQuiz() {
    clearInterval(examTimer); examTimer = null;
    const ss = session; const k = kid(); const answered = ss.i + (ss.picked !== null ? 1 : 0); const total = ss.qs.length;
    const pct = Math.round(ss.score / total * 100); const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;
    if (ss.uji || ss.ulang) {
      const p = k.progress[ss.key] || (k.progress[ss.key] = { best: 0, attempts: 0, correct: 0, total: 0, subj: ss.subj, title: ss.title.replace(/^.*? · /, '') });
      if (ss.uji) { ss.ujiOld = p.uji || 0; p.uji = Math.max(p.uji || 0, pct); p.ujiAt = Date.now(); ss.xp += pct >= 80 ? 30 : 10; }
    } else if (ss.mode === 'latihan') {
      const p = k.progress[ss.key] || (k.progress[ss.key] = { best: 0, attempts: 0, correct: 0, total: 0 });
      ss.newBest = stars > p.best; p.best = Math.max(p.best, stars); p.bestPct = Math.max(p.bestPct || 0, pct); p.attempts++; p.correct += ss.score; p.total += total; p.lastAt = Date.now(); p.subj = ss.subj; if (ss.g) p.grade = ss.g; if (ss.packId) p.packId = ss.packId; p.title = ss.title; if (ss.subj === 'tka' || ss.subj === 'asah') p.icon = ss.icon;
      if (stars === 3) ss.xp += 20;
    } else { ss.xp += pct >= 80 ? 30 : 10; }
    if (ss.aoTest) { const r = { at: Date.now(), tot: ss.score, secs: Math.round((Date.now() - ss.start) / 1000) }; LT.AO.forEach((x) => { r[AO_KEY[x.id]] = ss.subScore[x.id] || 0; }); k.ao = [r].concat(k.ao || []).slice(0, 24); ss.aoRes = r; ss.aoPrev = k.ao[1] || null; }
    if (ss.daily && k.daily !== today()) { ss.xp += 20; k.daily = today(); ss.dailyBonus = true; }
    k.xp += ss.xp; touchStreak(k);
    bumpTasks(k, 'tka', (t) => ss.key === 'tka:' + t.subj || ss.key === 'tkaTry:' + String(t.subj).replace('try-', ''));
    bumpTasks(k, 'asah', (t) => ss.key === 'ao:' + t.subj || (t.subj === 'test' && ss.aoTest) || (t.subj === 'daily' && ss.daily));
    if (ss.mode === 'latihan' && ss.packId) bumpTasks(k, 'latihan', (t) => t.babId === ss.key);
    if (ss.mode === 'ujian') bumpTasks(k, 'simulasi', (t) => t.subj === ss.subj);
    k.log.unshift({ at: Date.now(), mode: ss.uji ? 'uji' : ss.ulang ? 'ulang' : ss.mode, subj: ss.subj, packId: ss.packId, g: ss.g, tid: ss.key, title: ss.title, score: ss.score, total, answered, stars, secs: Math.round((Date.now() - ss.start) / 1000) });
    k.log = k.log.slice(0, 300);
    ss.newBadges = checkBadges(k); ss.stars = stars; ss.pct = pct; touchKid(k);
    go('result');
    if (pct >= 70) confetti();
  }
  VIEWS.result = () => {
    const ss = session; const exam = ss.mode === 'ujian';
    const msg = ss.pct >= 90 ? 'Luar biasa! 🏆' : ss.pct >= 70 ? 'Keren sekali! 😄' : ss.pct >= 50 ? 'Bagus, terus berlatih! 🙂' : 'Tidak apa-apa, ayo coba lagi! 💪';
    return `${topbar(exam ? (ss.aoTest ? 'Hasil tes' : 'Hasil simulasi') : 'Hasil latihan', '')}
    <div class="stack center">
      <div class="card stack">
        ${exam ? `<div class="small muted">NILAI</div><div class="score-big">${ss.pct}</div>` : `<div class="result-stars">${starsTxt(ss.stars)}</div>`}
        <h2>${msg}</h2>
        <p class="muted" style="margin:0">Benar <b>${ss.score}</b> dari ${ss.qs.length} soal · +${ss.xp} XP${ss.dailyBonus ? ' (termasuk bonus harian +20)' : ''}</p>
        ${ss.uji ? `<div class="small" style="font-weight:800">${ss.pct >= 80 ? '🏅 Topik ini sekarang DIKUASAI!' : `Uji topik butuh ≥ 80% untuk lencana Dikuasai${ss.ujiOld ? ` · terbaik sebelumnya ${ss.ujiOld}` : ''}.`}</div>` : ''}
        ${ss.aoRes ? `<div class="stack" style="text-align:left"><b>Profil kemampuan</b>${aoProfile(ss.aoRes, ss.aoPrev)}<p class="small muted" style="margin:0">Skor latihan untuk melihat perkembangan, bukan skor IQ resmi.</p></div>` : ''}
        ${ss.mistakes.length && ss.packId ? `<p class="small muted" style="margin:0">Soal yang salah akan muncul lagi di seri berikutnya.</p>` : ''}
        ${ss.newBadges.length ? `<div class="row wrap" style="justify-content:center">${ss.newBadges.map((b) => `<span class="pill">${b.icon} Lencana baru: ${b.name}</span>`).join('')}</div>` : ''}
      </div>
      ${ss.mistakes.length ? `<div class="card stack" style="text-align:left"><h3>📌 Ulang baca yang salah</h3>${ss.mistakes.map((m) => `<div class="small"><b>${m.q.type === 'es' ? '✍️ ' : ''}${rt(m.q.q)}</b>${m.q.optHtml ? `<br>Jawaban yang benar:<div class="visual">${m.q.answer}</div>` : `<br>Jawabanmu: ${rt(m.picked)} · ${m.q.type === 'es' ? 'Kunci' : 'Benar'}: <b>${rt(m.q.answer)}</b>`}<br><span class="muted">${rt(m.q.explain)}</span></div>`).join('')}</div>` : ''}
      <button class="btn" data-act="retry">${ss.retry.type === 'topic' ? '🔁 Ulangi' : ss.retry.type === 'daily' ? '🔁 Latihan 5 soal lagi' : exam ? (ss.aoTest ? '🔁 Tes lagi (soal baru)' : '🔁 Coba lagi (soal baru)') : '➡️ Latihan lagi (soal baru)'}</button>
      <button class="btn secondary" data-act="resultBack">Kembali</button>
    </div>`;
  };

  // --- UJIAN tab
  VIEWS.ujian = () => {
    const k = kid(); const pack = kidPack(k);
    const exams = k.log.filter((l) => l.mode === 'ujian').slice(0, 6);
    return `${topbar('⏱️ Simulasi Ujian', '', `<button class="avatar" data-act="who" aria-label="Ganti anak">${k.avatar}</button>`)}
    <div class="stack">
      ${pack ? `<div class="card small" style="font-weight:700">Seperti ujian sungguhan: ada waktu dan nilai akhir. Setiap soal langsung ada penjelasannya supaya kamu langsung paham.</div>
      <button class="btn pink" data-act="examStart" data-s="all">🎯 Simulasi campuran semua mapel (${examLabel([].concat(...pack.subjects.map((s) => s.babs)))})</button>
      <div class="stack">${pack.subjects.map((s) => { const best = Math.max(0, ...k.log.filter((l) => l.mode === 'ujian' && l.subj === s.id && l.packId === pack.id).map((l) => Math.round(l.score / l.total * 100))); return `<button class="list-item" data-act="examStart" data-s="${s.id}"><span class="ico" style="background:${s.color}">${s.icon}</span><span class="meta"><h3>${esc(s.name)}</h3><span class="muted small">${examLabel(s.babs)}${best ? ` · nilai terbaik ${best}` : ''}</span></span>›</button>`; }).join('')}</div>`
      : `<div class="card center stack"><div class="result-big">📦</div><p>Belum ada paket ujian untuk kelas ${k.grade}. Minta ${esc(caller())} menambahkan paket di Mode Orang Tua.</p></div>`}
      ${exams.length ? `<h2>Riwayat simulasi</h2><div class="card stack">${exams.map((l) => `<div class="row between small"><span>${subjLabel(l)} ${esc(l.title)}</span><b>${Math.round(l.score / l.total * 100)}</b></div>`).join('')}</div>` : ''}
      ${footer()}
    </div>${tabbar('ujian')}`;
  };

  // --- MAIN tab (permainan + lencana)
  VIEWS.main = () => {
    const k = kid(); const mt = view.mt === 'hadiah' ? 'hadiah' : 'game';
    return `${topbar('🎮 Main', '', avatarBtn(k))}
    <div class="stack">
      <p class="tab-desc">Main game seru dan tukar XP dengan hadiah.</p>
      <div class="chips"><button class="chip ${mt === 'game' ? 'on' : ''}" data-act="mainTab" data-v="game">🕹️ Game</button><button class="chip ${mt === 'hadiah' ? 'on' : ''}" data-act="mainTab" data-v="hadiah">🎁 Hadiah</button></div>
      ${mt === 'hadiah' ? kidRewards(k) : `<p class="muted small" style="margin:0">${Object.values(GAME_NAME).length} permainan. Soal yang sudah keluar tidak diulang sampai semua dicoba.</p>
      ${GAME_MENU.map(([sec, items]) => `<h2 style="margin:6px 0 0">${sec}</h2>${items.map(([id, ico, name, desc, rec]) => `<button class="list-item" data-act="game" data-id="${id}"><span class="ico" style="background:var(--game)">${ico}</span><span class="meta"><h3>${name}</h3><span class="muted small">${desc}${k.games[id] ? ` · rekor ${k.games[id]}${rec || ''}` : ''}</span></span>›</button>`).join('')}`).join('')}
      <h2>Lencanaku</h2>
      <div class="card"><div class="row wrap">${BADGES.map((b) => `<span class="pill" style="${k.badges.includes(b.id) ? '' : 'opacity:.35'}">${b.icon} ${b.name}</span>`).join('')}</div></div>`}
      ${footer()}
    </div>${tabbar('main')}`;
  };

  // ---------- BUKU LATIHAN v1.7 (lembar kerja CreanovativeCo jadi kuis) ----------
  // Data buku: books.js (bawaan) + buku hasil impor (S.books, ikut sinkron seperti paket soal).
  // Progres per anak: k.books[bookId][nomorHalaman] = skor terbaik.
  const BOOKS_BUILTIN = window.PK_BOOKS || [];
  function allBooks() { const m = new Map(); BOOKS_BUILTIN.forEach((b) => m.set(b.id, b)); (S.books || []).forEach((b) => m.set(b.id, b)); return [...m.values()]; }
  const bookById = (id) => allBooks().find((b) => b.id === id);
  const validBook = (b) => b && b.kind === 'book' && typeof b.id === 'string' && typeof b.title === 'string' && Array.isArray(b.pages) && b.pages.every((p) => p.n && Array.isArray(p.acts));
  const bookProg = (k, b) => ((k.books || {})[b.id] || {});
  const bookTotal = (b) => b.pts || 10;
  function bookStats(k, b) { const pr = bookProg(k, b); const done = Object.keys(pr).length; const sum = Object.values(pr).reduce((a, v) => a + v, 0); const next = (b.pages.find((p) => pr[p.n] === undefined) || b.pages[0]).n; return { done, n: b.pages.length, avg: done ? Math.round(sum / done / bookTotal(b) * 100) : 0, next, stars: Object.values(pr).reduce((a, v) => a + bkStars(v, bookTotal(b)), 0) }; }
  const bkStars = (v, t) => (v / t >= 0.9 ? 3 : v / t >= 0.7 ? 2 : 1);
  const kidBooks = (k) => { const all = allBooks(); const mine = all.filter((b) => b.grade === k.grade); return { mine, other: all.filter((b) => b.grade !== k.grade) }; };
  const themeOf = (b, n) => (b.themes || []).find((t) => n >= t.from && n <= t.to) || { name: b.title, icon: b.icon || '📘' };

  // daftar buku di tab Main
  function booksSection(k) {
    const { mine, other } = kidBooks(k); if (!mine.length && !other.length) return '';
    const row = (b) => { const st = bookStats(k, b); return `<button class="list-item" data-act="bookOpen" data-id="${esc(b.id)}"><span class="ico" style="background:${b.color || '#E3D7FF'}">${b.icon || '📘'}</span><span class="meta"><h3>${esc(b.title)} · Kelas ${b.grade}</h3><span class="muted small">${st.done ? `${st.done}/${st.n} halaman · ⭐ ${st.stars} · rata-rata ${st.avg}` : `${st.n} halaman · ${(b.themes || []).length} tema · mulai dari halaman 1`}</span></span>›</button>`; };
    const showOther = view.bkOther || !mine.length;
    return `<h2 style="margin:6px 0 0">📘 Buku Latihan</h2>${mine.map(row).join('')}
      ${other.length ? (showOther ? other.map(row).join('') : `<button class="btn ghost" data-act="bkOther">Lihat buku kelas lain (${other.length})</button>`) : ''}`;
  }

  // halaman buku: star chart per tema
  VIEWS.book = () => {
    const k = kid(); const b = bookById(view.id); if (!b) return VIEWS.main();
    const pr = bookProg(k, b); const st = bookStats(k, b); const T = bookTotal(b);
    const themes = b.themes && b.themes.length ? b.themes : [{ name: b.title, icon: b.icon || '📘', from: 1, to: b.pages.length }];
    return `${topbar(`${b.icon || '📘'} ${esc(b.title)}`, 'tabMateri')}
    <div class="stack">
      <div class="hero"><div class="small" style="font-weight:800;color:#6B4A8C">${esc((b.brand || '').toUpperCase())} · KELAS ${b.grade}</div>
        <div style="font-size:20px;font-weight:900;line-height:1.25">${st.done ? `${st.done} dari ${st.n} halaman selesai` : `${st.n} lembar kerja seru menunggumu!`}</div>
        <div class="small muted">Satu halaman = ${b.pages[0].acts.length} aktivitas, nilai maksimal ${T}. ${st.done ? `⭐ ${st.stars} bintang · rata-rata ${st.avg}` : 'Kerjakan berurutan, makin lama makin menantang.'}</div>
        <button class="btn" style="margin-top:12px" data-act="bkStart" data-n="${st.next}">${st.done ? `Lanjut ke halaman ${st.next} →` : 'Mulai halaman 1 →'}</button></div>
      ${themes.map((t) => `<div class="card stack"><div class="row between"><h3>${t.icon || ''} ${esc(t.name)}</h3><span class="small muted">${esc(t.level || `hlm ${t.from}–${t.to}`)}</span></div>
        <div class="bk-chart">${b.pages.filter((p) => p.n >= t.from && p.n <= t.to).map((p) => { const v = pr[p.n]; const s = v === undefined ? 0 : bkStars(v, T); return `<button class="bk-pg s${s}" data-act="bkStart" data-n="${p.n}"><b>${p.n}</b><span>${v === undefined ? '' : `${'★'.repeat(s)}`}</span></button>`; }).join('')}</div></div>`).join('')}
      <p class="small muted center">★★★ nilai ≥ 90% · ★★ ≥ 70% · ★ selesai. Halaman boleh diulang; yang dicatat nilai terbaik.</p>
      ${footer()}
    </div>${tabbar('main')}`;
  };

  // ----- daftar isian (blank) setiap aktivitas
  const BK_TOK = /\[_\]|\[\?\]|\{[^{}]*\}|\n/g;
  function bkBlanks(act) {
    if (act.x === 'cells') { const out = []; let j = 0; act.g.forEach((v, i) => { if (v === null) out.push({ id: 'c' + i, ans: String(act.a[j++]), kind: 'in' }); }); return out; }
    if (act.x === 'multi') return [{ id: 'ms', ans: act.a, kind: 'ms' }];
    const out = [];
    act.it.forEach((it, i) => {
      if (it.pt) { out.push({ id: i + '.pt', ans: it.a[0], kind: 'pt' }); return; }
      let j = 0; (it.q.match(/\[_\]|\[\?\]/g) || []).forEach((m) => { out.push({ id: `${i}.${j}`, ans: String(it.a[j]), kind: m === '[?]' ? 'ch' : 'in', opts: it.o, strict: !!it.strict }); j++; });
    });
    return out;
  }
  // kunci yang dibutuhkan papan angka
  function bkKeys(act) {
    const ans = bkBlanks(act).filter((x) => x.kind === 'in').map((x) => x.ans).join('|');
    const ex = [];
    if (/\./.test(ans)) ex.push('.'); if (/\//.test(ans)) ex.push('/'); if (/\d \d/.test(ans)) ex.push(' '); if (/:/.test(ans)) ex.push(':'); if (/[−-]/.test(ans)) ex.push('−');
    return ex;
  }
  // samakan jawaban: koma ribuan, tanda minus, pecahan, desimal, campuran
  const bkNorm = (s) => String(s == null ? '' : s).trim().replace(/[−–]/g, '-').replace(/\s+/g, ' ').replace(/(\d),(?=\d{3}(\D|$))/g, '$1').replace(/^0+(?=\d)/, '').toLowerCase();
  function bkNum(s) {
    const t = bkNorm(s).replace(/%$/, ''); let m;
    if ((m = t.match(/^(-?)(\d+) (\d+)\/(\d+)$/))) return (m[1] ? -1 : 1) * (Number(m[2]) + Number(m[3]) / Number(m[4]));
    if ((m = t.match(/^(-?\d+)\/(\d+)$/))) return Number(m[2]) ? Number(m[1]) / Number(m[2]) : null;
    if (/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return parseFloat(t);
    return null;
  }
  function bkEq(u, a, strict) {
    if (u == null || u === '') return false;
    const U = bkNorm(u), A = bkNorm(a); if (U === A) return true;
    if (A.includes(':') && U.replace('.', ':') === A) return true;
    const x = bkNum(U), y = bkNum(A); if (x === null || y === null || Math.abs(x - y) > 1e-9) return false;
    return strict ? 'almost' : true;
  }

  // ----- tampilan teks soal: pecahan {a/b}, campuran {w a/b}, pangkat {^n}, bentuk {star}, isian [_] / [?]
  const SHAPES = {
    star: '<svg viewBox="0 0 24 24" class="bk-sh"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z" fill="#F2B544"/></svg>',
    square: '<svg viewBox="0 0 24 24" class="bk-sh"><rect x="3" y="3" width="18" height="18" rx="3" fill="#5BA4E0"/></svg>',
    circle: '<svg viewBox="0 0 24 24" class="bk-sh"><circle cx="12" cy="12" r="10" fill="#FFD54F" stroke="#F9A825" stroke-width="2"/></svg>',
    triangle: '<svg viewBox="0 0 24 24" class="bk-sh"><path d="M12 3l10 18H2z" fill="#80CBC4" stroke="#26A69A" stroke-width="2" stroke-linejoin="round"/></svg>',
    dot: '<svg viewBox="0 0 24 24" class="bk-sh"><circle cx="12" cy="12" r="7" fill="#E5533D"/></svg>',
  };
  // warna bentuk Shape Code mengikuti buku (lingkaran hijau)
  const SHAPES6 = Object.assign({}, SHAPES, { circle: '<svg viewBox="0 0 24 24" class="bk-sh"><circle cx="12" cy="12" r="10" fill="#5DBB9A"/></svg>', triangle: '<svg viewBox="0 0 24 24" class="bk-sh"><path d="M12 3l10 18H2z" fill="#F28B82"/></svg>' });
  function bkMarkup(q, i, ctx) {
    let j = 0;
    const blank = (ch) => { const id = `${i}.${j++}`; return ch ? bkChoiceBox(id, ctx) : bkInBox(id, ctx); };
    const part = (s) => (s === '[_]' ? blank(false) : esc(s));
    return q.replace(BK_TOK, '\u0000$&\u0000').split('\u0000').map((t) => {
      if (!t) return '';
      if (t === '\n') return '<br>';
      if (t === '[_]') return blank(false);
      if (t === '[?]') return blank(true);
      if (t[0] === '{' && t.slice(-1) === '}') {
        const b = t.slice(1, -1); let m;
        if ((m = b.match(/^\^(.+)$/))) return `<sup>${esc(m[1])}</sup>`;
        if (ctx.shapes[b]) return ctx.shapes[b];
        if ((m = b.match(/^(\S+) (\S+)\/(\S+)$/))) return `${part(m[1])}<span class="vf"><span>${part(m[2])}</span><span>${part(m[3])}</span></span>`;
        if ((m = b.match(/^(\S+)\/(\S+)$/))) return `<span class="vf"><span>${part(m[1])}</span><span>${part(m[2])}</span></span>`;
        return esc(t);
      }
      return esc(t);
    }).join('');
  }
  function bkRes(id, ctx) { return ctx.res ? ctx.res[id] : undefined; }
  function bkInBox(id, ctx) {
    const v = ctx.vals[id]; const r = bkRes(id, ctx); const cls = r === undefined ? (ctx.sel === id ? 'on' : '') : r === true ? 'ok' : 'no';
    const wrong = r !== undefined && r !== true;
    if (id[0] === 'c') return `<button class="bk-b cell ${cls}" data-act="bkSel" data-b="${id}" ${r !== undefined ? 'disabled' : ''}>${wrong ? `<s>${v ? esc(v) : '–'}</s><small class="fx">${esc(ctx.ans[id])}</small>` : v ? esc(v) : '&nbsp;'}</button>`;
    return `<button class="bk-b ${cls}" data-act="bkSel" data-b="${id}" ${r !== undefined ? 'disabled' : ''}>${wrong ? `<s>${v ? esc(v) : '–'}</s>` : v ? esc(v) : '&nbsp;'}</button>${wrong ? `<span class="bk-fix">${esc(ctx.ans[id])}</span>` : ''}`;
  }
  function bkChoiceBox(id, ctx) {
    const v = ctx.vals[id]; const r = bkRes(id, ctx); const cls = r === undefined ? '' : r === true ? 'ok' : 'no';
    const fix = r !== undefined && r !== true ? `<span class="bk-fix">${esc(ctx.ans[id])}</span>` : '';
    return `<span class="bk-b ch ${cls}">${v ? esc(v) : '?'}</span>${fix}`;
  }

  // ----- gambar (SVG) untuk soal yang butuh gambar
  const svgT = (x, y, s, opt = '') => `<text x="${x}" y="${y}" ${opt}>${esc(s)}</text>`;
  function bkFig(f, ctx) {
    if (!f) return '';
    const W = (w, h, body, cls = '') => `<svg class="bk-fig ${cls}" viewBox="0 0 ${w} ${h}" width="${w}" style="max-width:100%">${body}</svg>`;
    if (f.k === 'vop') {
      return `<div class="bk-vop"><div>${esc(f.a)}</div><div><span class="op">${esc(f.op)}</span>${esc(f.b)}</div></div>`;
    }
    if (f.k === 'div') return `<div class="bk-div"><span class="d">${esc(f.d)}</span><span class="n">${esc(f.n)}</span></div>`;
    if (f.k === 'rect') return W(220, 120, `<rect x="20" y="10" width="140" height="80" rx="4" class="sh"/>${svgT(90, 112, f.w, 'text-anchor="middle"')}${svgT(168, 55, f.h)}`);
    if (f.k === 'lshape') {
      const S_ = 120 / Math.max(f.bottom, f.left); const B = f.bottom * S_, L = f.left * S_, T = f.top * S_, R = f.right * S_; const x0 = 34, y0 = 10;
      const pts = [[x0, y0], [x0 + T, y0], [x0 + T, y0 + (L - R)], [x0 + B, y0 + (L - R)], [x0 + B, y0 + L], [x0, y0 + L]].map((p) => p.join(',')).join(' ');
      return W(230, L + 40, `<polygon points="${pts}" class="sh"/>${svgT(x0 + T / 2, y0 - 2 + 0, `${f.top} ${f.u}`, 'text-anchor="middle" dy="-2"')}${svgT(x0 - 4, y0 + L / 2, `${f.left} ${f.u}`, 'text-anchor="end"')}${svgT(x0 + B + 4, y0 + (L - R) + R / 2, `${f.right} ${f.u}`)}${svgT(x0 + B / 2, y0 + L + 18, `${f.bottom} ${f.u}`, 'text-anchor="middle"')}`).replace('viewBox="0 0', 'viewBox="0 -12');
    }
    if (f.k === 'tri') return W(220, 120, `<polygon points="20,90 180,90 140,15" class="sh"/><line x1="140" y1="15" x2="140" y2="90" class="dash"/>${svgT(100, 112, f.b, 'text-anchor="middle"')}${svgT(135, 62, f.h, 'text-anchor="end"')}`);
    if (f.k === 'box') return W(240, 140, `<polygon points="50,50 150,50 150,120 50,120" class="sh"/><polygon points="50,50 80,25 180,25 150,50" class="sh2"/><polygon points="150,50 180,25 180,95 150,120" class="sh3"/>${svgT(100, 136, f.l, 'text-anchor="middle"')}${svgT(45, 88, f.h, 'text-anchor="end"')}${svgT(170, 118, f.w)}`);
    if (f.k === 'clock') {
      const [h, m] = f.t.split(':').map(Number); const a1 = ((h % 12) + m / 60) * 30, a2 = m * 6; const hand = (a, r, w) => `<line x1="60" y1="60" x2="${60 + r * Math.sin(a * Math.PI / 180)}" y2="${60 - r * Math.cos(a * Math.PI / 180)}" stroke="var(--ink)" stroke-width="${w}" stroke-linecap="round"/>`;
      return W(120, 120, `<circle cx="60" cy="60" r="54" fill="#fff" stroke="var(--ink)" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * 30 * Math.PI / 180; return svgT(60 + 42 * Math.sin(a), 60 - 42 * Math.cos(a) + 5, String(i + 1), 'text-anchor="middle" class="ck"'); }).join('')}${hand(a1, 28, 5)}${hand(a2, 40, 3)}<circle cx="60" cy="60" r="4" fill="var(--ink)"/>`);
    }
    if (f.k === 'angle') {
      const a = f.deg * Math.PI / 180; const vx = f.deg > 90 ? 105 : 30; const x = vx + 95 * Math.cos(a), y = 100 - 95 * Math.sin(a);
      const arc = f.deg === 90 ? `<path d="M${vx + 15},100 L${vx + 15},85 L${vx},85" fill="none" stroke="#E5533D" stroke-width="2"/>` : `<path d="M${vx + 22},100 A22,22 0 0,0 ${vx + 22 * Math.cos(a)},${100 - 22 * Math.sin(a)}" fill="none" stroke="#E5533D" stroke-width="2"/>`;
      return W(210, 110, `<line x1="${vx}" y1="100" x2="${vx + 100}" y2="100" class="ray"/><line x1="${vx}" y1="100" x2="${x}" y2="${y}" class="ray"/>${arc}<circle cx="${vx}" cy="100" r="4" fill="#7E57C2"/>`);
    }
    if (f.k === 'mangle') {
      if (f.type === 'right') { const a = f.known * Math.PI / 180; return W(170, 120, `<line x1="30" y1="105" x2="150" y2="105" class="ray"/><line x1="30" y1="105" x2="30" y2="10" class="ray"/><line x1="30" y1="105" x2="${30 + 95 * Math.cos(a)}" y2="${105 - 95 * Math.sin(a)}" class="ray"/><path d="M30,90 L45,90 L45,105" fill="none" stroke="#999" stroke-width="1.5"/>${svgT(30 + 52 * Math.cos(a / 2), 105 - 52 * Math.sin(a / 2) + 4, `${f.known}°`, 'class="red"')}${svgT(30 + 40 * Math.cos((a + Math.PI / 2) / 2), 105 - 40 * Math.sin((a + Math.PI / 2) / 2) + 4, '?', 'class="q"')}`); }
      const a = (180 - f.known) * Math.PI / 180; return W(220, 110, `<line x1="10" y1="95" x2="210" y2="95" class="ray"/><line x1="110" y1="95" x2="${110 + 90 * Math.cos(a)}" y2="${95 - 90 * Math.sin(a)}" class="ray"/>${svgT(110 + 45 * Math.cos((a + Math.PI) / 2) - 8, 95 - 45 * Math.sin((a + Math.PI) / 2), `${f.known}°`, 'class="red"')}${svgT(110 + 38 * Math.cos(a / 2), 95 - 38 * Math.sin(a / 2) + 4, '?', 'class="q"')}`);
    }
    if (f.k === 'scale') {
      const pan = (cx, [c, t, w]) => { const n = c + t; const items = []; for (let i = 0; i < n; i++) { const x = cx - 50 + i * 17; items.push(i < c ? `<circle cx="${x}" cy="20" r="7" fill="#FFD54F" stroke="#F9A825" stroke-width="1.5"/>` : `<path d="M${x},12 l8,14 h-16z" fill="#80CBC4" stroke="#26A69A" stroke-width="1.5" stroke-linejoin="round"/>`); } return `${items.join('')}<rect x="${cx + 18}" y="9" width="40" height="20" rx="6" fill="#FFE0B2" stroke="#FF8A65"/>${svgT(cx + 38, 24, `${w} g`, 'text-anchor="middle" class="wt"')}<rect x="${cx - 62}" y="30" width="124" height="5" rx="2" fill="#7E57C2"/><path d="M${cx - 8},35 l8,-0 l8,26 h-16z" fill="#B39DDB"/>`; };
      return W(320, 66, pan(80, f.pans[0]) + pan(240, f.pans[1]));
    }
    return '';
  }
  // bidang koordinat (Grade 6): bintang + titik yang diketuk
  function bkPlane(act, ctx, tapId) {
    const R = act.R || 4; const u = 26; const o = R * u + 14; const sz = 2 * o;
    const X = (x) => o + x * u, Y = (y) => o - y * u; let g = '';
    for (let i = -R; i <= R; i++) g += `<line x1="${X(i)}" y1="${Y(-R)}" x2="${X(i)}" y2="${Y(R)}" class="gl${i === 0 ? ' ax' : ''}"/><line x1="${X(-R)}" y1="${Y(i)}" x2="${X(R)}" y2="${Y(i)}" class="gl${i === 0 ? ' ax' : ''}"/>`;
    for (let i = -R; i <= R; i += 2) if (i) g += svgT(X(i), Y(0) + 14, String(i).replace('-', '−'), 'text-anchor="middle" class="tk"') + svgT(X(0) - 6, Y(i) + 4, String(i).replace('-', '−'), 'text-anchor="end" class="tk"');
    const [sx, sy] = act.star; g += `<g transform="translate(${X(sx) - 10},${Y(sy) - 10}) scale(.83)">${SHAPES.star.replace(/<svg[^>]*>|<\/svg>/g, '')}</g>`;
    const v = ctx.vals[tapId]; if (v) { const [px, py] = v.split(',').map(Number); g += `<circle cx="${X(px)}" cy="${Y(py)}" r="7" fill="#E5533D"/>`; }
    const r = bkRes(tapId, ctx); if (r !== undefined && r !== true) { const [ax, ay] = ctx.ans[tapId].split(',').map(Number); g += `<circle cx="${X(ax)}" cy="${Y(ay)}" r="9" fill="none" stroke="#1F6B45" stroke-width="3"/>`; }
    let hits = ''; if (r === undefined) for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) hits += `<rect x="${X(x) - u / 2}" y="${Y(y) - u / 2}" width="${u}" height="${u}" fill="transparent" data-act="bkPt" data-b="${tapId}" data-v="${x},${y}"/>`;
    return `<svg class="bk-plane" viewBox="0 0 ${sz} ${sz}" width="${sz}" style="max-width:100%">${g}${hits}</svg>`;
  }
  // kotak-kotak: sudoku, magic square, piramida, tabel rasio
  function bkCells(act, ctx) {
    const cell = (i) => { const v = act.g[i]; return v === null ? bkInBox('c' + i, ctx) : `<span class="bk-c">${esc(v)}</span>`; };
    if (act.lay === 'pyr') { let i = 0; const rows = []; for (let r = 0; r < act.n; r++) { const row = []; for (let c = 0; c <= r; c++) row.push(cell(i++)); rows.push(`<div class="bk-pyr-row">${row.join('')}</div>`); } return `<div class="bk-pyr">${rows.join('')}</div>`; }
    if (act.lay === 'table') { const nc = act.cols; return `<table class="bk-tab">${act.rows.map((lab, r) => `<tr><th>${esc(lab)}</th>${Array.from({ length: nc }, (_, c) => `<td>${cell(r * nc + c)}</td>`).join('')}</tr>`).join('')}</table>`; }
    return `<div class="bk-grid ${act.lay}" style="grid-template-columns:repeat(${act.n},1fr)">${act.g.map((_, i) => `<div class="g">${cell(i)}</div>`).join('')}</div>`;
  }
  // terjemahan singkat petunjuk per jenis aktivitas
  const BK_ID = {
    'Multiply It!': 'Kalikan.', 'Divide & Conquer': 'Bagi. Kalau ada sisa, isi kotak sisa.', 'Add & Subtract': 'Jumlahkan atau kurangkan.', 'Equal Fractions': 'Isi kotak supaya pecahannya senilai.',
    'Compare Fractions': 'Pilih >, < atau =.', 'Area & Perimeter': 'Cari luas dan keliling persegi panjang.', 'Tricky Shapes': 'Satu sudut persegi panjang dipotong. Cari luas dan kelilingnya.', 'Round It': 'Bulatkan bilangannya.',
    'Pattern Power': 'Temukan aturannya, isi bilangan yang hilang.', 'Balance the Scales': 'Kedua timbangan seimbang. Berapa berat lingkaran dan segitiga?', 'Angle Hunt': 'Lancip (acute), siku-siku (right), atau tumpul (obtuse)?',
    'Odd One Out': 'Tiga bilangan kelipatan bilangan yang sama. Pilih yang bukan.', 'Magic Square': 'Jumlah setiap baris, kolom, dan diagonal sama.', 'Number Pyramid': 'Setiap bata = jumlah dua bata di bawahnya.',
    'Fraction Math': 'Jumlahkan atau kurangkan pecahan.', 'Convert It!': 'Ubah ke satuan yang lebih kecil.', 'Prime Time': 'Pilih semua bilangan prima.', 'Factor Finder': 'Pilih semua faktornya. (Kelas 6: FPB = GCF, KPK = LCM.)',
    'Number Riddle': 'Baca petunjuknya. Bilangan berapakah aku?', 'Fraction of a Group': 'Cari pecahan dari bilangan itu (bagi, lalu kali).', 'Crack the Safe': 'Baca petunjuk untuk menemukan kodenya, lalu lanjutkan polanya.', 'Time Travel': 'Soal waktu. Tulis jam seperti 11:05.', 'Decimal Detective': 'Tulis sebagai desimal.',
    'Number Builder': 'Tulis bilangannya.', 'Story Problem': 'Soal cerita.', 'Place Value': 'Berapa nilai angka itu?', 'Bigger or Smaller?': 'Pilih >, < atau =.', 'Missing Angles': 'Siku-siku = 90°, garis lurus = 180°.', 'Mini Sudoku': 'Angka 1–4 muncul sekali di setiap baris, kolom, dan kotak 2×2.',
    'Order of Operations': 'Urutan: kurung → pangkat → × ÷ → + −.', 'Ratio Recipe': 'Lengkapi tabel perbandingan.', 'Solve for the Mystery Number': 'Cari nilai hurufnya.', 'Fraction Clues': 'Sederhanakan. Pecahan biasa > 1 ditulis campuran (contoh 1 1/2).',
    'Coordinate Quest': 'Koordinat (x, y). Ketuk titik di grafik.', 'Simplest Ratios': 'Tulis perbandingan paling sederhana.', 'Expression Explorer': 'Hitung nilai bentuk aljabarnya.', 'Fraction · Decimal · Percent': 'Pecahan, desimal, dan persen.',
    'Area Architects': 'Cari luas bangunnya.', 'Decimal Detectives': 'Hitung desimal dengan teliti.', 'Percent Power': 'Persen = per 100.', 'Equivalent Expressions': 'Isi supaya kedua bentuk setara.', 'Fraction Division': 'Pembagian pecahan: kali kebalikannya.',
    'Data Detective': 'Median = nilai tengah, jangkauan (range) = terbesar − terkecil, mean = rata-rata.', 'Power Up!': 'Pangkat: 3⁴ = 3×3×3×3.', 'Rate Race': 'Berapa untuk satu?', 'Box Builder': 'Volume = p×l×t; luas permukaan = jumlah luas 6 sisi.',
    'Shape Code': 'Setiap bentuk mewakili satu bilangan.', 'Integer Investigation': '|x| = nilai mutlak; lawan dari 4 adalah −4.',
  };

  const bkHint = (act) => (act.t === 'Factor Finder' ? (act.x === 'multi' ? 'Pilih semua faktornya.' : 'GCF = FPB (faktor persekutuan terbesar), LCM = KPK (kelipatan persekutuan terkecil).') : /^(Crack|Unlock|Open|Reboot)\b/.test(act.t) ? BK_ID['Crack the Safe'] : BK_ID[act.t] || '');
  let bk = null; // lembar yang sedang dikerjakan
  function bkStartPage(id, n) {
    const b = bookById(id); if (!b) return; const p = b.pages.find((x) => x.n === Number(n)) || b.pages[0];
    bk = { bookId: b.id, n: p.n, ai: 0, vals: {}, sel: null, res: {}, pts: [], start: Date.now(), phase: 'play' };
    bkAutoSel(); go('bkpage');
  }
  const bkAct = () => { const b = bookById(bk.bookId); const p = b.pages.find((x) => x.n === bk.n); return { b, p, act: p.acts[bk.ai] }; };
  const bkKey = (id) => `${bk.ai}:${id}`;
  function bkCtx(act) {
    const vals = {}, ans = {}, res = {}; let anyRes = false;
    bkBlanks(act).forEach((x) => { vals[x.id] = bk.vals[bkKey(x.id)]; ans[x.id] = Array.isArray(x.ans) ? x.ans.join(', ') : x.ans; const r = bk.res[bkKey(x.id)]; if (r !== undefined) { res[x.id] = r; anyRes = true; } });
    const b = bookById(bk.bookId);
    return { vals, ans, res: anyRes ? res : null, sel: bk.sel, shapes: b.grade >= 6 ? SHAPES6 : SHAPES };
  }
  function bkAutoSel() { const { act } = bkAct(); const first = bkBlanks(act).find((x) => x.kind === 'in' && !bk.vals[bkKey(x.id)]); bk.sel = first ? first.id : null; }

  VIEWS.bkpage = () => {
    if (!bk) return VIEWS.main();
    const k = kid(); const { b, p, act } = bkAct(); const T = bookTotal(b); const th = themeOf(b, p.n);
    const got = bk.pts.reduce((a, v) => a + (v || 0), 0);
    if (bk.phase === 'end') {
      const sc = Math.round(got); const s = bkStars(sc, T); const nextP = b.pages.find((x) => x.n === p.n + 1);
      return `${topbar(`${th.icon || '📘'} Halaman ${p.n}`, 'bkBack')}<div class="stack center">
        <div class="card stack"><div class="result-big">${s === 3 ? '🏆' : s === 2 ? '🌟' : '👍'}</div><h2>Nilai ${sc} / ${T}</h2><div style="font-size:30px;color:#F2B544">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</div>
        <p class="muted">${bk.record ? '🎉 Nilai terbaik baru!' : `Nilai terbaik: ${bookProg(k, b)[p.n]} / ${T}`} · +${bk.xpGot} XP</p></div>
        ${p.acts.map((a, i) => `<div class="row small" style="justify-content:space-between;text-align:left"><span>${i + 1}. ${esc(a.t)}</span><b>${(Math.round((bk.pts[i] || 0) * 10) / 10).toString().replace('.', ',')} / ${a.p}</b></div>`).join('')}
        ${nextP ? `<button class="btn" data-act="bkStart" data-n="${nextP.n}">Halaman ${nextP.n} →</button>` : ''}
        <button class="btn secondary" data-act="bkStart" data-n="${p.n}">Ulangi halaman ini</button><button class="btn ghost" data-act="bkBack">Kembali ke buku</button></div>`;
    }
    const ctx = bkCtx(act); const checked = !!ctx.res; const blanks = bkBlanks(act); const hasIn = blanks.some((x) => x.kind === 'in');
    let body = '';
    if (act.x === 'cells') body = bkCells(act, ctx);
    else if (act.x === 'multi') { const sel = ctx.vals.ms || []; const r = ctx.res ? ctx.res.ms : undefined; body = `<div class="chips bk-ms">${act.o.map((o) => { const on = sel.includes(o); const good = act.a.includes(o); const cls = r === undefined ? (on ? 'on' : '') : good ? 'ok' : on ? 'no' : ''; return `<button class="chip ${cls}" data-act="bkMs" data-v="${esc(o)}" ${r !== undefined ? 'disabled' : ''}>${esc(o)}</button>`; }).join('')}</div>${r !== undefined && r !== true ? `<div class="small">Jawaban: <b>${esc(act.a.join(', '))}</b></div>` : ''}`; }
    else {
      const ptItem = act.x === 'coord' ? act.it.findIndex((it) => it.pt) : -1;
      const rowish = act.it.length > 1 && act.it.every((it) => it.f && (it.f.k === 'vop' || it.f.k === 'div'));
      body = (ptItem >= 0 ? bkPlane(act, ctx, ptItem + '.pt') : '') + (rowish ? '<div class="bk-row">' : '') + act.it.map((it, i) => {
        if (it.pt) { const r = ctx.res ? ctx.res[i + '.pt'] : undefined; return `<div class="bk-item"><div class="bk-q">${bkMarkup(it.q, i, ctx)}</div><div class="small ${r === undefined ? 'muted' : ''}">${r === undefined ? (ctx.vals[i + '.pt'] ? `Titikmu: (${esc(ctx.vals[i + '.pt'].replace(',', ', ').replace(/-/g, '−'))})` : '👆 Ketuk titiknya di grafik.') : r === true ? '✅ Tepat!' : `❌ Titik yang benar (lingkaran hijau): (${esc(ctx.ans[i + '.pt'].replace(',', ', ').replace(/-/g, '−'))})`}</div></div>`; }
        const chIds = []; let jj = 0; (it.q.match(/\[_\]|\[\?\]/g) || []).forEach((m) => { if (m === '[?]') chIds.push(`${i}.${jj}`); jj++; });
        const chips = chIds.map((id) => (ctx.res ? '' : `<div class="chips bk-chips">${it.o.map((o) => `<button class="chip ${ctx.vals[id] === o ? 'on' : ''}" data-act="bkPick" data-b="${id}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`)).join('');
        const why = ctx.res && it.w ? `<div class="small muted">💡 ${esc(it.w)}</div>` : '';
        return `<div class="bk-item">${bkFig(it.f, ctx)}<div class="bk-q">${bkMarkup(it.q, i, ctx)}</div>${chips}${why}</div>`;
      }).join('') + (rowish ? '</div>' : '');
    }
    const almost = Object.entries(ctx.res || {}).some(([, r]) => r === 'almost');
    const filled = blanks.every((x) => { const v = bk.vals[bkKey(x.id)]; return x.kind === 'ms' ? v && v.length : !!v; });
    const pad = !checked && hasIn ? `<div class="bk-pad">${['1', '2', '3', '4', '5', '6', '7', '8', '9'].concat(bkKeys(act), ['0']).map((c) => `<button data-act="bkKey" data-v="${c === ' ' ? 'sp' : c}">${c === ' ' ? 'spasi' : c}</button>`).join('')}<button data-act="bkKey" data-v="del">⌫</button><button class="nx" data-act="bkKey" data-v="next">↵</button></div>` : '';
    const ptsNow = bk.pts[bk.ai];
    return `${topbar(`${th.icon || '📘'} Hlm ${p.n} · ${esc(th.name)}`, 'bkBack', `<span class="pill">⭐ ${(Math.round(got * 10) / 10).toString().replace('.', ',')}/${T}</span>`)}
    <div class="stack bk-page ${pad ? 'with-pad' : ''}">
      <div class="bk-dots">${p.acts.map((a, i) => `<span class="${i < bk.ai ? 'done' : i === bk.ai ? 'cur' : ''}">${i + 1}</span>`).join('')}</div>
      <div class="card stack">
        <div class="row between"><h3><span class="bk-num">${bk.ai + 1}</span> ${esc(act.t)}</h3><span class="pill bk-pts">${act.p} poin</span></div>
        ${act.i ? `<div class="bk-ins">${esc(act.i).replace(/\n/g, '<br>')}</div>` : ''}${bkHint(act) ? `<div class="small muted">🇮🇩 ${esc(bkHint(act))}</div>` : ''}
        ${body}
      </div>
      ${checked ? `<div class="feedback ${ptsNow >= act.p - 1e-9 ? 'ok' : ptsNow > 0 ? 'ok' : 'no'}"><div class="fb-head">${ptsNow >= act.p - 1e-9 ? pick(['🎉 Semua benar!', '👏 Hebat!', '✅ Sempurna!']) : ptsNow > 0 ? '👍 Sebagian benar' : '❌ Belum tepat'} · +${(Math.round(ptsNow * 10) / 10).toString().replace('.', ',')} poin</div>${almost ? '<div class="small">Nilainya sudah benar, tapi tulis dalam bentuk paling sederhana (atau pecahan campuran).</div>' : ''}<div class="small muted">Jawaban yang benar ditulis hijau di sebelah kotak merah.</div></div>
        <button class="btn good" data-act="bkNext">${bk.ai === p.acts.length - 1 ? 'Lihat nilai 🏁' : 'Lanjut →'}</button>`
      : `<button class="btn" data-act="bkCheck" ${filled ? '' : 'style="opacity:.7"'}>Cek jawaban ✓</button>`}
      ${pad}
    </div>`;
  };
  function bkType(c) {
    const { act } = bkAct(); if (!bk.sel) bkAutoSel(); const id = bk.sel; if (!id) return;
    const key = bkKey(id); let v = bk.vals[key] || '';
    if (c === 'del') v = v.slice(0, -1);
    else if (c === 'next') { const ins = bkBlanks(act).filter((x) => x.kind === 'in'); const i = ins.findIndex((x) => x.id === id); const nx = ins.slice(i + 1).concat(ins.slice(0, i)).find((x) => !bk.vals[bkKey(x.id)]); bk.sel = nx ? nx.id : null; render(); return; }
    else if (v.length < 12) v += c === 'sp' ? ' ' : c;
    bk.vals[key] = v; render();
  }
  function bkCheck() {
    const { act } = bkAct(); const blanks = bkBlanks(act); let ok = 0;
    blanks.forEach((x) => {
      const v = bk.vals[bkKey(x.id)]; let r;
      if (x.kind === 'ms') { const sel = v || []; const right = sel.filter((o) => x.ans.includes(o)).length; const wrong = sel.length - right; r = right === x.ans.length && !wrong ? true : Math.max(0, (right - wrong) / x.ans.length) || false; ok += r === true ? 1 : r || 0; bk.res[bkKey(x.id)] = r === true ? true : false; return; }
      if (x.kind === 'pt' || x.kind === 'ch') r = bkNorm(v) === bkNorm(x.ans);
      else r = bkEq(v, x.ans, x.strict);
      bk.res[bkKey(x.id)] = r; if (r === true) ok++;
    });
    bk.pts[bk.ai] = blanks.length ? act.p * ok / blanks.length : 0;
    beep(ok === blanks.length); bk.sel = null; render();
    const fb = app.querySelector('.feedback'); if (fb) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function bkNext() {
    const { b, p } = bkAct();
    if (bk.ai < p.acts.length - 1) { bk.ai++; bkAutoSel(); render(); window.scrollTo(0, 0); return; }
    const k = kid(); const T = bookTotal(b); const sc = Math.round(bk.pts.reduce((a, v) => a + (v || 0), 0));
    k.books = k.books || {}; const pr = k.books[b.id] || (k.books[b.id] = {}); const best = pr[p.n];
    bk.record = best === undefined || sc > best; if (bk.record) pr[p.n] = sc;
    bk.xpGot = Math.round(Math.max(0, sc - (best || 0)) * 20 / T) + 2; k.xp += bk.xpGot;
    k.log.unshift({ at: Date.now(), mode: 'buku', subj: 'buku', tid: `${b.id}:${p.n}`, title: `${b.title} K${b.grade} hlm ${p.n}`, score: sc, total: T, answered: p.acts.length, stars: bkStars(sc, T), secs: Math.round((Date.now() - bk.start) / 1000) });
    k.log = k.log.slice(0, 300); bumpTasks(k, 'buku', (t) => !t.subj || t.subj === b.id);
    touchStreak(k); checkBadges(k); touchKid(k); bk.phase = 'end'; render(); window.scrollTo(0, 0); if (bkStars(sc, T) === 3) confetti();
  }
  // kartu kecil di Beranda anak
  function bookHomeCard(k) {
    const b = kidBooks(k).mine[0]; if (!b) return '';
    const st = bookStats(k, b);
    return `<button class="list-item" data-act="bookOpen" data-id="${esc(b.id)}"><span class="ico" style="background:${b.color || '#E3D7FF'}">${b.icon || '📘'}</span><span class="meta"><h3>${esc(b.title)}</h3><span class="muted small">${st.done ? `${st.done}/${st.n} halaman · lanjut ke halaman ${st.next}` : `Buku latihan kelas ${b.grade} · mulai halaman 1`}</span></span>›</button>`;
  }
  // ringkasan untuk orang tua
  function bookParentCard(k) {
    const bs = allBooks().filter((b) => b.grade === k.grade || Object.keys(bookProg(k, b)).length); if (!bs.length) return '';
    return `<div class="card stack"><h3>📘 Buku latihan</h3>${bs.map((b) => { const st = bookStats(k, b); const pr = bookProg(k, b); const last = Object.keys(pr).map(Number).sort((x, y) => y - x).slice(0, 5); return `<div class="small"><b>${esc(b.title)} · kelas ${b.grade}</b>: ${st.done}/${st.n} halaman${st.done ? ` · rata-rata ${st.avg}% · ⭐ ${st.stars}` : ''}${last.length ? `<div class="muted">Terakhir: ${last.map((n) => `hlm ${n} (${pr[n]}/${bookTotal(b)})`).join(', ')}</div>` : ''}</div>`; }).join('')}</div>`;
  }
  const BK_H = {
    bookOpen(d) { go('book', { id: d.id }); },
    bkOther() { view.bkOther = true; render(); },
    bkStart(d) { bkStartPage(view.name === 'book' ? view.id : bk.bookId, d.n); },
    bkBack() { const id = bk ? bk.bookId : view.id; if (bk && bk.phase === 'play' && Object.keys(bk.vals).length && !view.confirmBk) { view.confirmBk = true; toast('Ketuk ← sekali lagi untuk keluar (jawaban di halaman ini belum disimpan)'); return; } bk = null; go('book', { id }); },
    bkSel(d) { bk.sel = d.b; render(); },
    bkPick(d) { bk.vals[bkKey(d.b)] = d.v; render(); },
    bkMs(d) { const key = bkKey('ms'); const s = bk.vals[key] || []; bk.vals[key] = s.includes(d.v) ? s.filter((x) => x !== d.v) : s.concat([d.v]); render(); },
    bkPt(d) { bk.vals[bkKey(d.b)] = d.v; render(); },
    bkKey(d) { bkType(d.v); },
    bkCheck() { bkCheck(); },
    bkNext() { bkNext(); },
  };

  // ---------- PERMAINAN v1.6 ----------
  // Bahan game diambil dari bank kata bawaan + materi ujian anak (bertambah setiap ada impor paket baru)
  const BAD_Q = /KECUALI|BUKAN|TIDAK/;
  function packPG(k) {
    const p = kidPack(k); if (!p) return [];
    const out = []; p.subjects.forEach((s) => s.babs.forEach((b) => (b.qs || []).forEach((q) => out.push({ q, s, b })))); return out;
  }
  // istilah dari jawaban soal: 1–2 kata, huruf latin saja, 4–16 huruf
  function gameTerms(k) {
    const seen = new Set(); const out = [];
    packPG(k).forEach(({ q, s }) => {
      const a = q.a.trim(); const letters = a.replace(/[^A-Za-z]/g, '');
      if (!/^[A-Za-z][A-Za-z' -]{2,20}$/.test(a) || a.split(/\s+/).length > 2 || letters.length < 4 || letters.length > 16 || BAD_Q.test(q.q)) return;
      const word = a.toUpperCase().replace(/[^A-Z ]/g, ' ').replace(/\s+/g, ' ').trim();
      if (seen.has(word) || q.q.toUpperCase().includes(word)) return; seen.add(word);
      out.push({ word, clue: q.q.replace(/\s*\.\.\.\s*/g, ' ___ ').trim(), icon: s.icon, lang: s.id.startsWith('eng') ? 'en' : 'id' });
    });
    return out;
  }
  function generalWord(k) {
    if (G.WORDS_PLUS && Math.random() < 0.55) { const en = k.grade >= 3 && Math.random() < 0.3; const pool = en ? G.WORDS_PLUS.en : k.grade <= 3 ? G.WORDS_PLUS.low : G.WORDS_PLUS.mid.concat(G.WORDS_PLUS.low);
      const [word, clue] = pick(pool); return { word, clue: en ? `Bahasa Inggris dari: ${clue}` : clue, icon: en ? '🌍' : '💡', lang: en ? 'en' : 'id' }; }
    const lang = k.grade >= 3 && Math.random() < 0.4 ? 'en' : 'id';
    const g = Math.max(1, Math.min(6, k.grade)); const pool = C.WORDS[lang][g].concat(g > 1 ? C.WORDS[lang][g - 1] : []);
    return { word: pick(pool), clue: '', icon: lang === 'en' ? '🌍' : '📖', lang };
  }
  // ambil n kata: sebagian dari materi ujian (kalau ada), sisanya bank kata umum; tanpa kembar
  function pickWords(k, n, shareMateri, maxLetters) {
    const terms = shuffle(gameTerms(k)); const out = []; const used = new Set();
    for (let i = 0; i < n; i++) {
      let w = null; let guard = 0;
      while (!w && guard++ < 40) {
        const c = terms.length && Math.random() < shareMateri ? terms.pop() : generalWord(k);
        if (c && !used.has(c.word) && lettersOfW(c.word) <= maxLetters) w = c;
      }
      if (w) { used.add(w.word); out.push(w); }
    }
    return out;
  }
  const lettersOfW = (w) => w.replace(/[^A-Z]/g, '').length;
  const lettersOf = (w) => w.replace(/[^A-Z]/g, '').split('');
  function scramble(arr) { let t; let n = 0; do { t = shuffle(arr); } while (t.join('') === arr.join('') && n++ < 10); return t; }
  function nearOpts(ans) {
    const set = new Set([ans]); let g = 0;
    while (set.size < 4 && g++ < 50) { const d = ans + (Math.floor(Math.random() * 4) + 1) * (Math.random() < 0.5 ? -1 : 1); if (d >= 0 || ans < 0) set.add(d); }
    return shuffle([...set].map(String));
  }
  // Hitung Kilat: soal biasa + variasi (angka hilang, kuadrat, setengah/dua kali)
  function kilatQ(g) {
    const r = Math.random(); const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
    if (g >= 3 && r < 0.25) { const b = R(2, 10); const x = R(2, 10); return { q: `□ × ${b} = ${b * x}`, full: true, answer: String(x), options: nearOpts(x) }; }
    if (g >= 2 && r < 0.4) { const b = R(5, g >= 4 ? 90 : 40); const x = R(3, g >= 4 ? 90 : 30); return { q: `□ + ${b} = ${b + x}`, full: true, answer: String(x), options: nearOpts(x) }; }
    if (g >= 3 && r < 0.5) { const x = R(5, g >= 5 ? 60 : 30) * 2; return Math.random() < 0.5 ? { q: `setengah dari ${x}`, answer: String(x / 2), options: nearOpts(x / 2) } : { q: `dua kali ${x / 2}`, answer: String(x), options: nearOpts(x) }; }
    if (g >= 5 && r < 0.6) { const x = R(2, 15); return { q: `${x}²`, answer: String(x * x), options: nearOpts(x * x) }; }
    return C.quickMath(g);
  }
  function endTimedGame(key, xpPer) {
    clearInterval(timerId); timerId = null; const kk = kid(); const gs = gameState; gs.phase = 'end';
    gs.record = gs.score > (kk.games[key] || 0); kk.games[key] = Math.max(kk.games[key] || 0, gs.score);
    kk.xp += gs.score * xpPer; touchStreak(kk); checkBadges(kk); touchKid(kk); render();
  }
  function startTimer(key, xpPer) {
    clearInterval(timerId);
    timerId = setInterval(() => {
      const gs = gameState; if (!gs || gs.phase !== 'play') { clearInterval(timerId); timerId = null; return; }
      gs.left--; const el = document.getElementById('timer'); if (el) el.textContent = gs.left;
      if (gs.left <= 0) endTimedGame(key, xpPer);
    }, 1000);
  }
  function kilatStart() { const k = kid(); gameState = { id: 'kilat', phase: 'play', left: 60, score: 0, q: kilatQ(k.grade) }; go('game'); startTimer('kilat', 2); }
  // Benar atau Salah: pernyataan dari soal ujian (jawaban benar atau salah satu pengecoh)
  function bsPool(k) { return packPG(k).filter(({ q }) => (q.q.match(/\.\.\./g) || []).length === 1 && !BAD_Q.test(q.q) && q.q.length < 170); }
  function bsItem(k) {
    if (gameState && gameState.mode === 'fakta') { const i = drawFresh('bs-fakta', G.FACTS.map((_, x) => x), 1)[0]; const [st, t, e] = G.FACTS[i]; return { html: rt(st), truth: t, right: t ? 'BENAR' : 'SALAH', explain: e, icon: '🤓', stem: st, fact: true }; }
    const { q, s } = pick(bsPool(k)); const truth = Math.random() < 0.5; const x = truth ? q.a : pick(q.d);
    return { html: rt(q.q).replace('...', `<b class="bs-fill">${rt(x)}</b>`), truth, right: q.a, explain: q.e, icon: s.icon, stem: q.q };
  }
  function bsStart(mode) { const k = kid(); gameState = { id: 'bs', mode: mode || 'fakta', phase: 'play', left: 90, score: 0, n: 0, wrong: [], cur: null, fb: null }; gameState.cur = bsItem(k); go('game'); startTimer('bs', 2); }
  function memoryStart(k) {
    const lvl = k.grade <= 2 ? 'low' : k.grade <= 4 ? 'mid' : 'high';
    const sources = C.MEMORY_SETS[lvl].concat(G.MEMORY_PLUS || []);
    if (k.grade >= 2) { const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a; const pairs = []; const seen = new Set(); let g = 0; while (pairs.length < 8 && g++ < 200) { const a = R(2, k.grade >= 4 ? 12 : 6); const b = R(2, k.grade >= 4 ? 10 : 5); if (seen.has(a * b)) continue; seen.add(a * b); pairs.push([`${a} × ${b}`, String(a * b)]); } sources.push({ name: 'Perkalian ↔ hasil', pairs }); }
    const mat = packPG(k).map(({ q }) => [q.q.replace(/\s*\.\.\.\s*$/, '').trim(), q.a.trim()]).filter(([l, r]) => l.length >= 3 && l.length <= 34 && r.length <= 22 && !l.includes('?') && !l.includes('...') && !BAD_Q.test(l));
    if (mat.length >= 6) { sources.push({ name: 'Materi ujian', pairs: mat }); sources.push({ name: 'Materi ujian', pairs: mat }); } // materi lebih sering muncul
    const src = pick(sources); const chosen = []; const faces = new Set();
    shuffle(src.pairs).forEach((p) => { if (chosen.length < 6 && !faces.has(p[0]) && !faces.has(p[1])) { chosen.push(p); faces.add(p[0]); faces.add(p[1]); } });
    const cards = shuffle(chosen.flatMap((p, i) => [{ face: p[0], pair: i, done: false }, { face: p[1], pair: i, done: false }]));
    return { id: 'ingat', name: src.name, cards, open: [], moves: 0, lock: false };
  }
  // ---------- GAME SERU v1.6: bahan sendiri (games.js), bukan materi ujian ----------
  const G = window.PK_GAMES || {};
  const GAME_MENU = [
    ['🔤 Bahasa', [['spell', '🖼️', 'Tebak Gambar Kata', 'Lihat gambar, pilih ejaan Inggris yang benar'], ['kalimat', '✍️', 'Perbaiki Kalimat', 'Ketuk kata yang salah, 60 detik'], ['lawan', '↔️', 'Lawan Kata', 'Cocokkan pasangan sebelum waktu habis'], ['emoji', '😃', 'Tebak Emoji', 'Emoji ini maksudnya apa?'], ['peri', '📜', 'Peribahasa', 'Lengkapi peribahasa & arti ungkapan'], ['tebak', '🔍', 'Tebak Kata', 'Tebak huruf demi huruf, 6 nyawa', '/5'], ['kata', '🔤', 'Susun Kata', 'Susun huruf acak jadi kata', '/5']]],
    ['🔢 Angka & logika', [['kalibagi', '✖️', 'Kali-Bagi Kilat 1–20', 'Perkalian & pembagian cepat, 60 detik'], ['pizza', '🍕', 'Pecahan Pizza', 'Ambil potongan pizza sesuai pecahan'], ['toko', '🛒', 'Toko Kecil', 'Hitung uang kembalian belanja'], ['pola', '🧮', 'Teka Pola', 'Lanjutkan pola angka & gambar'], ['kilat', '⚡', 'Hitung Kilat', '60 detik, hitung secepatnya'], ['beda', '🧩', 'Si Paling Beda', 'Cari satu yang tidak cocok']]],
    ['🔬 Sains & pengetahuan', [['bs', '✅', 'Benar atau Salah?', 'Geser kanan = benar, kiri = salah'], ['urut', '🔀', 'Urutkan Proses', 'Siklus air, metamorfosis, wudu, dan lainnya'], ['kelompok', '🗂️', 'Kelompokkan Benda', 'Masukkan benda ke kotak yang tepat'], ['kuis', '🌟', 'Kuis Seru', 'Hewan, angkasa, tubuh, Indonesia, dunia, sains, Islam'], ['siapa', '🕵️', 'Siapakah Aku?', 'Tebak dari petunjuk, makin cepat makin banyak poin', ' poin'], ['lebih', '⚖️', 'Mana Lebih …?', 'Lebih besar, cepat, berat? Tebak!']]],
    ['🌏 Dunia & budaya', [['peta', '🗺️', 'Peta Indonesia', 'Ketuk pulau yang tepat di peta'], ['jam', '🕒', 'Waktu Jam', 'Atur jarum jam sesuai jam digital'], ['ingat', '🃏', 'Kartu Ingatan', 'Cari pasangan, banyak tema', ' langkah']]]
  ];
  const GAME_NAME = {}; GAME_MENU.forEach(([, items]) => items.forEach(([id, ico, name]) => { GAME_NAME[id] = `${ico} ${name}`; }));
  const MC_KINDS = ['kuis', 'siapa', 'emoji', 'beda', 'lebih', 'peri', 'pola', 'spell'];
  const rp = (n) => 'Rp' + Number(n).toLocaleString('id-ID');
  // ambil n soal yang belum pernah keluar; kalau habis, mulai putaran baru
  // sisa soal putaran lama keluar dulu, lalu diisi soal lain yang tidak keluar di permainan terakhir
  function drawFresh(key, pool, n) {
    const k = kid(); const m = S.gmem[k.id] || (S.gmem[k.id] = {}); const seen = new Set(m[key] || []); const last = new Set(m[key + '@last'] || []);
    const fresh = pool.filter((i) => !seen.has(i)); let out;
    if (fresh.length >= n) out = shuffle(fresh).slice(0, n);
    else {
      const old = pool.filter((i) => seen.has(i)); const notLast = shuffle(old.filter((i) => !last.has(i))); const wasLast = shuffle(old.filter((i) => last.has(i)));
      out = shuffle(fresh).concat(notLast, wasLast).slice(0, n); seen.clear();
    }
    out.forEach((i) => seen.add(i)); m[key] = [...seen]; m[key + '@last'] = out; save();
    return out;
  }
  const allIdx = (arr) => arr.map((_, i) => i);
  const okLv = (k, lv) => lv === 1 || k.grade >= 4;
  // simpan skor & XP lalu tampilkan layar akhir
  function finishGame(key, xpPer, scoreKey) {
    const k = kid(); const gs = gameState; clearInterval(timerId); timerId = null; gs.phase = 'end';
    const sc = gs[scoreKey || 'score']; gs.record = sc > (k.games[key] || 0) && sc > 0; k.games[key] = Math.max(k.games[key] || 0, sc);
    k.xp += sc * xpPer; gs.xpGot = sc * xpPer; touchStreak(k); checkBadges(k); touchKid(k); render(); if (gs.record) confetti();
  }
  function endScreen(key, line, again) {
    const k = kid(); const gs = gameState; const unit = key === 'siapa' ? ' poin' : '';
    return gameEnd(GAME_NAME[key], gs.record ? '🏆' : '🏁', line, `${gs.record ? '🎉 Rekor baru!' : `Rekor: ${k.games[key] || 0}${unit}`} · +${gs.xpGot || 0} XP`, again || ['game', key]);
  }
  function startTimerFinish(key, xpPer) {
    clearInterval(timerId);
    timerId = setInterval(() => { const gs = gameState; if (!gs || gs.phase !== 'play') { clearInterval(timerId); timerId = null; return; }
      gs.left--; const el = document.getElementById('timer'); if (el) el.textContent = gs.left; if (gs.left <= 0) finishGame(key, xpPer); }, 1000);
  }
  // pindah ke soal berikutnya atau selesai
  function stepNext(key, xpPer) { const gs = gameState; const list = gs.items || gs.rounds; if (gs.i < list.length - 1) { gs.i++; gs.fb = null; render(); window.scrollTo(0, 0); } else finishGame(key, xpPer); }
  const fracHtml = (a, b) => `<span class="frac"><sup>${a}</sup><span>/</span><sub>${b}</sub></span>`;

  // ===== Pilihan ganda (kuis, siapa, emoji, beda, lebih, peri, pola, spell) =====
  function polaItem(g) {
    const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a; const t = R(0, g >= 5 ? 6 : g >= 4 ? 5 : 3);
    if (t <= 1) {
      const sym = shuffle(['🔴', '🔵', '🟡', '🟢', '⭐', '🌙', '🍎', '🐟', '🌸', '🔺']);
      const motif = t === 0 ? sym.slice(0, 2) : [sym[0], sym[0], sym[1]].concat(Math.random() < 0.5 ? [sym[2]] : []);
      const L = motif.length * 2 + R(0, motif.length - 1); const seq = Array.from({ length: L }, (_, i) => motif[i % motif.length]); const ans = motif[L % motif.length];
      const opts = shuffle([...new Set(motif.concat(sym.slice(3, 6)))].slice(0, 4)); if (!opts.includes(ans)) opts[0] = ans;
      return { tag: '🧮 Apa berikutnya?', prompt: `<div class="pola">${seq.join(' ')} <b>❓</b></div>`, options: shuffle(opts), answer: ans, fact: `Polanya berulang: ${motif.join(' ')}.` };
    }
    let seq; let rule;
    if (t === 2) { const a = R(1, 20); const d = R(2, g >= 4 ? 12 : 5); seq = [0, 1, 2, 3, 4].map((i) => a + d * i); rule = `selalu ditambah ${d}`; }
    else if (t === 3) { const d = R(2, g >= 4 ? 9 : 5); const a = d * R(6, 12); seq = [0, 1, 2, 3, 4].map((i) => a - d * i); rule = `selalu dikurangi ${d}`; }
    else if (t === 4) { const r = g >= 5 && Math.random() < 0.4 ? 3 : 2; const a = R(1, 4); seq = [0, 1, 2, 3, 4].map((i) => a * Math.pow(r, i)); rule = `selalu dikali ${r}`; }
    else if (t === 5) { const a = R(1, 10); const x = R(1, 6); const y = R(2, 9); seq = [a]; for (let i = 1; i < 5; i++) seq.push(seq[i - 1] + (i % 2 ? x : y)); rule = `bergantian +${x} lalu +${y}`; }
    else { const o = R(1, 4); seq = [0, 1, 2, 3, 4].map((i) => (i + o) * (i + o)); rule = 'bilangan kuadrat (1×1, 2×2, 3×3, …)'; }
    const ans = seq.pop();
    return { tag: '🧮 Apa berikutnya?', prompt: `<div class="pola">${seq.join(', ')}, <b>?</b></div>`, options: nearOpts(ans), answer: String(ans), fact: `Polanya ${rule}, jadi berikutnya ${ans}.` };
  }
  // Tebak Gambar Kata: kelas 1–3 kata dasar; kelas 4–5 kata sedang + sulit; kelas 6 lebih banyak kata sulit. Kelas 4+ ada 4 pilihan.
  function spellItems(k) {
    if (k.grade < 4 || !G.SPELL2) return drawFresh('spell', allIdx(G.SPELL), 10).map((i) => { const [e, a, d] = G.SPELL[i]; return { tag: 'Pilih ejaan bahasa Inggris yang benar', prompt: `<div class="emoji-big">${e}</div>`, options: shuffle([a, ...d]), answer: a, fact: `${e} dalam bahasa Inggris ditulis "${a}".`, speak: a }; });
    const lv = (L) => allIdx(G.SPELL2).filter((i) => G.SPELL2[i][4] === L);
    const n3 = k.grade >= 6 ? 6 : 3;
    const picks = shuffle(drawFresh('spell2', lv(2), 10 - n3).concat(drawFresh('spell3', lv(3), n3)));
    return picks.map((i) => { const [e, a, d, arti, L] = G.SPELL2[i]; return { tag: `Pilih ejaan bahasa Inggris yang benar · ${L === 3 ? 'sulit' : 'sedang'}`, prompt: `<div class="emoji-big">${e}</div><div class="small muted">(${esc(arti)})</div>`, options: shuffle([a, ...d]), answer: a, fact: `${esc(arti)} dalam bahasa Inggris ditulis "${a}".`, speak: a }; });
  }
  function mcItems(kind, k, cat) {
    if (kind === 'kuis') { const pool = allIdx(G.TRIVIA).filter((i) => okLv(k, G.TRIVIA[i][1]) && (!cat || G.TRIVIA[i][0] === cat)); return drawFresh('kuis' + (cat || ''), pool, 10).map((i) => { const [c, , q, a, d, f] = G.TRIVIA[i]; return { tag: G.CATS[c].join(' '), prompt: rt(q), options: shuffle([a, ...d]), answer: a, fact: f }; }); }
    if (kind === 'siapa') return drawFresh('siapa', allIdx(G.WHO), 8).map((i) => { const [, a, e, clues, d] = G.WHO[i]; return { tag: 'Siapakah aku?', clues, shown: 1, options: shuffle([a, ...d]), answer: a, fact: `${e} Jawabannya: ${a}.` }; });
    if (kind === 'emoji') return drawFresh('emoji', allIdx(G.EMOJI), 10).map((i) => { const [e, a, d] = G.EMOJI[i]; return { tag: 'Emoji ini maksudnya apa?', prompt: `<div class="emoji-big">${e}</div>`, options: shuffle([a, ...d]), answer: a, fact: `${e} = ${a}` }; });
    if (kind === 'spell') return spellItems(k);
    if (kind === 'beda') return drawFresh('beda', allIdx(G.ODD), 10).map((i) => { const [it, j, why] = G.ODD[i]; return { tag: 'Mana yang paling berbeda?', prompt: '', options: shuffle(it), answer: it[j], fact: why }; });
    if (kind === 'lebih') return drawFresh('lebih', allIdx(G.MORE), 10).map((i) => { const [q, a, b, j, f] = G.MORE[i]; return { tag: '⚖️ Bandingkan', prompt: rt(q), options: [a, b, 'Sama saja'], answer: j === -1 ? 'Sama saja' : [a, b][j], fact: f }; });
    if (kind === 'peri') return drawFresh('peri', allIdx(G.PERIBAHASA), 10).map((i) => { const [p, a, d, m] = G.PERIBAHASA[i]; const blank = p.includes('...'); return { tag: blank ? '📜 Lengkapi peribahasa' : '📜 Arti ungkapan', prompt: blank ? rt(p) : `Arti ungkapan “${rt(p)}” adalah ...`, options: shuffle([a, ...d]), answer: a, fact: `${blank ? p.replace('...', a) + ' — ' : ''}${m}` }; });
    return Array.from({ length: 10 }, () => polaItem(k.grade));
  }
  function mcStart(kind, cat) { const k = kid(); gameState = { id: 'mc', kind, cat: cat || '', items: mcItems(kind, k, cat), i: 0, score: 0, picked: null, phase: 'play' }; go('game'); }
  function mcView(k, gs) {
    const title = GAME_NAME[gs.kind];
    if (gs.phase === 'intro') return `${topbar(title, 'tabMain')}<div class="stack center"><div class="card stack"><div class="result-big">🌟</div><h2>Pilih tema kuis</h2><p class="muted">10 soal, setiap jawaban ada fakta serunya. Soal yang sudah keluar tidak diulang sampai semua habis.</p></div>
      <button class="btn" data-act="kuisGo" data-v="">🎲 Acak semua tema</button><div class="grid2">${Object.entries(G.CATS).map(([id, [ic, nm]]) => `<button class="tile" style="background:var(--game)" data-act="kuisGo" data-v="${id}"><span class="ico">${ic}</span><span class="name">${nm}</span><span class="small">${G.TRIVIA.filter((t) => t[0] === id && okLv(k, t[1])).length} soal</span></button>`).join('')}</div></div>`;
    if (gs.phase === 'end') { const max = gs.kind === 'siapa' ? gs.items.length * 3 : gs.items.length; return endScreen(gs.kind, `Skor ${gs.score}${gs.kind === 'siapa' ? ' poin' : ''} dari ${max}`, gs.kind === 'kuis' ? ['kuisAgain'] : null); }
    const it = gs.items[gs.i]; const done = gs.picked !== null; const right = done && it.options[gs.picked] === it.answer;
    const clueHtml = it.clues ? `<div class="stack" style="text-align:left">${it.clues.slice(0, done ? 3 : it.shown).map((c, j) => `<div class="clue-line">🔎 <b>Petunjuk ${j + 1}:</b> ${esc(c)}</div>`).join('')}</div>` : '';
    return `${topbar(`${title} ${gs.i + 1}/${gs.items.length}`, 'tabMain', `<span class="pill">⭐ ${gs.score}</span>`)}
    <div class="stack">
      <div class="card stack"><div class="row between"><span class="small muted">${esc(it.tag)}${it.clues ? ` · nilai ${4 - it.shown} poin` : ''}</span>${it.speak ? '<button class="pill speak" data-act="mcSpeak" aria-label="Dengarkan">🔊</button>' : ''}</div>${it.prompt ? `<div class="question" style="font-size:${it.prompt.length > 90 ? 19 : 22}px">${it.prompt}</div>` : ''}${clueHtml}
        ${it.clues && !done && it.shown < 3 ? '<button class="btn secondary sm" data-act="mcClue">🔎 Petunjuk berikutnya (−1 poin)</button>' : ''}</div>
      <div class="opts">${it.options.map((o, j) => { let cls = ''; if (done && o === it.answer) cls = 'correct'; else if (done && j === gs.picked) cls = 'wrong';
        return `<button class="opt ${cls}" data-act="mcAns" data-j="${j}" ${done ? 'disabled' : ''}><span class="letter-k">${'ABCD'[j]}</span><span class="grow">${rt(o)}</span>${cls === 'correct' ? '✅' : cls === 'wrong' ? '❌' : ''}</button>`; }).join('')}</div>
      ${done ? `<div class="feedback ${right ? 'ok' : 'no'}"><div class="fb-head">${right ? pick(['🎉 Benar!', '👏 Hebat!', '✅ Tepat!']) + (it.clues ? ` +${4 - it.shown} poin` : '') : '❌ Belum tepat'}</div>${right ? '' : `<div>Jawabannya: <b>${rt(it.answer)}</b></div>`}<div class="fb-ex">💡 ${it.clues ? '' : '<b>Tahukah kamu?</b> '}${rt(it.fact)}</div></div>
      <button class="btn ${right ? 'good' : ''}" data-act="mcNext">${gs.i === gs.items.length - 1 ? 'Lihat hasil 🏁' : 'Lanjut →'}</button>` : ''}
    </div>`;
  }
  function mcAnswer(j) {
    const gs = gameState; if (gs.picked !== null) return; const it = gs.items[gs.i]; gs.picked = j;
    const ok = it.options[j] === it.answer; if (ok) gs.score += it.clues ? 4 - it.shown : 1; beep(ok); render();
    if (it.speak) speak(it.speak, 'en');
    const fb = app.querySelector('.feedback'); if (fb) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function mcNext() { const gs = gameState; if (gs.i < gs.items.length - 1) { gs.i++; gs.picked = null; render(); window.scrollTo(0, 0); return; } finishGame(gs.kind, 3); }

  // ===== Perbaiki Kalimat (60 detik) =====
  function kalItem() {
    const i = drawFresh('kalimat', allIdx(G.KALIMAT), 1)[0]; const [sent, fix, why] = G.KALIMAT[i];
    const m = sent.match(/^(.*?)\*(.+?)\*(.*)$/); const before = m[1].trim() ? m[1].trim().split(/\s+/) : []; const after = m[3].trim() ? m[3].trim().split(/\s+/) : [];
    let wrong = m[2]; let tail = after; if (after.length && /^[.,!?]$/.test(after[0])) { wrong += after[0]; tail = after.slice(1); } else if (/^[.,!?]/.test(m[3])) { wrong += m[3].trim()[0]; tail = m[3].trim().slice(1).trim() ? m[3].trim().slice(1).trim().split(/\s+/) : []; }
    return { tokens: before.concat([wrong], tail), wi: before.length, fix, why, en: /^(She|I|They|There|A cat)\b/.test(sent) };
  }
  function kalView(k, gs) {
    const title = GAME_NAME.kalimat;
    if (gs.phase === 'intro') return `${topbar(title, 'tabMain')}<div class="stack center"><div class="card stack"><div class="result-big">✍️</div><h2>Temukan kata yang salah!</h2><p class="muted">Setiap kalimat punya satu kata yang salah: salah fakta, salah tulis, atau salah tata bahasa. Ketuk kata itu secepatnya. Waktumu 60 detik.</p></div><button class="btn" data-act="kalGo">Mulai!</button></div>`;
    if (gs.phase === 'end') return endScreen('kalimat', `Benar ${gs.score} dari ${gs.n} kalimat`);
    const c = gs.cur; const f = gs.fb;
    return `${topbar(title, 'tabMain', `<span class="pill">✅ ${gs.score}</span>`)}<div class="stack center"><div class="timer" id="timer">${gs.left}</div>
      <div class="card stack"><div class="small muted">${c.en ? '🌍 English' : '📖 Kalimat'} ${gs.n + (f ? 0 : 1)} · ketuk kata yang salah</div>
        <div class="tok-row">${c.tokens.map((t, j) => `<button class="tok ${f && j === c.wi ? 'bad' : ''} ${f && f.j === j && j !== c.wi ? 'miss' : ''}" data-act="kalTap" data-j="${j}" ${f ? 'disabled' : ''}>${esc(t)}</button>`).join('')}</div></div>
      ${f ? `<div class="feedback ${f.ok ? 'ok' : 'no'}">${f.ok ? '🎉 Tepat!' : '❌ Bukan itu.'} Seharusnya: <b>${esc(c.fix)}</b><div class="fb-ex">💡 ${esc(c.why)}</div></div>` : ''}
    </div>`;
  }
  function kalTap(j) {
    const gs = gameState; if (gs.phase !== 'play' || gs.fb) return; const ok = j === gs.cur.wi; gs.n++; if (ok) gs.score++; beep(ok); gs.fb = { ok, j }; render();
    setTimeout(() => { if (gameState !== gs || gs.phase !== 'play') return; gs.cur = kalItem(); gs.fb = null; render(); }, ok ? 1300 : 2600);
  }

  // ===== Lawan Kata (cocokkan, 60 detik) =====
  function lawanRound(k) {
    const en = k.grade >= 3 && Math.random() < 0.3; const bank = en ? G.ANTONYM.en : G.ANTONYM.id;
    const pairs = drawFresh(en ? 'lawan-en' : 'lawan', allIdx(bank), 5).map((i) => (Math.random() < 0.5 ? bank[i] : [bank[i][1], bank[i][0]]));
    return { en, pairs, right: shuffle([0, 1, 2, 3, 4]), selL: null, done: [], miss: null };
  }
  function lawanView(k, gs) {
    const title = GAME_NAME.lawan;
    if (gs.phase === 'intro') return `${topbar(title, 'tabMain')}<div class="stack center"><div class="card stack"><div class="result-big">↔️</div><h2>Cocokkan lawan kata!</h2><p class="muted">Ketuk kata di kiri, lalu ketuk lawan katanya di kanan. Setiap pasangan +1. Waktumu 60 detik.${k.grade >= 3 ? ' Kadang muncul kata bahasa Inggris!' : ''}</p></div><button class="btn" data-act="lawanGo">Mulai!</button></div>`;
    if (gs.phase === 'end') return endScreen('lawan', `${gs.score} pasangan cocok`);
    const r = gs.round;
    return `${topbar(title, 'tabMain', `<span class="pill">✅ ${gs.score}</span>`)}<div class="stack center"><div class="timer" id="timer">${gs.left}</div>
      <div class="small muted">${r.en ? '🌍 Antonyms (English)' : '📖 Lawan kata'}</div>
      <div class="match"><div class="col">${r.pairs.map((p, j) => `<button class="mword ${r.done.includes(j) ? 'ok' : r.selL === j ? 'sel' : ''}" data-act="lawanL" data-j="${j}" ${r.done.includes(j) ? 'disabled' : ''}>${esc(p[0])}</button>`).join('')}</div>
      <div class="col">${r.right.map((pi) => `<button class="mword ${r.done.includes(pi) ? 'ok' : r.miss === pi ? 'miss' : ''}" data-act="lawanR" data-j="${pi}" ${r.done.includes(pi) ? 'disabled' : ''}>${esc(r.pairs[pi][1])}</button>`).join('')}</div></div>
    </div>`;
  }
  function lawanTap(side, j) {
    const gs = gameState; if (gs.phase !== 'play') return; const r = gs.round;
    if (side === 'L') { r.selL = j; r.miss = null; render(); return; }
    if (r.selL === null) { toast('Ketuk kata di kiri dulu'); return; }
    if (r.selL === j) { r.done.push(j); gs.score++; beep(true); r.selL = null; if (r.done.length === r.pairs.length) { setTimeout(() => { if (gameState === gs && gs.phase === 'play') { gs.round = lawanRound(kid()); render(); } }, 350); } }
    else { r.miss = j; beep(false); r.selL = null; }
    render();
  }

  // ===== Pecahan Pizza =====
  function pizzaItem(g) {
    const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a; const bs = g <= 3 ? [2, 3, 4] : [2, 3, 4, 5, 6, 8];
    const b = pick(bs); const a = R(1, b - 1); const mult = g >= 5 && b <= 4 && Math.random() < 0.45 ? 2 : 1;
    return { a, b, n: b * mult, sel: [] };
  }
  function pizzaSvg(it, done) {
    const n = it.n; const cx = 110; const cy = 110; const r = 96; const P = (ang, rad) => [cx + rad * Math.cos((ang - 90) * Math.PI / 180), cy + rad * Math.sin((ang - 90) * Math.PI / 180)];
    let out = `<svg viewBox="0 0 220 220" class="pizza-svg"><circle cx="${cx}" cy="${cy}" r="${r + 6}" fill="#E8B06A"/>`;
    for (let i = 0; i < n; i++) {
      const a0 = (360 / n) * i; const a1 = (360 / n) * (i + 1); const [x0, y0] = P(a0, r); const [x1, y1] = P(a1, r); const big = 360 / n > 180 ? 1 : 0; const on = it.sel.includes(i);
      out += `<path d="M${cx},${cy} L${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 ${big} 1 ${x1.toFixed(1)},${y1.toFixed(1)} Z" class="slice ${on ? 'on' : ''}" data-act="pizzaTap" data-j="${i}"/>`;
      const [tx, ty] = P((a0 + a1) / 2, r * 0.58); out += `<circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="9" class="pep" pointer-events="none"/>`;
    }
    return out + '</svg>';
  }
  function pizzaView(k, gs) {
    const title = GAME_NAME.pizza;
    if (gs.phase === 'end') return endScreen('pizza', `Benar ${gs.score} dari ${gs.items.length}`);
    const it = gs.items[gs.i]; const f = gs.fb;
    return `${topbar(`${title} ${gs.i + 1}/${gs.items.length}`, 'tabMain', `<span class="pill">⭐ ${gs.score}</span>`)}<div class="stack center">
      <div class="card stack"><div class="question" style="font-size:22px">Ambil ${fracHtml(it.a, it.b)} bagian pizza 🍕</div><div class="small muted">Pizza dipotong ${it.n} bagian sama besar. Ketuk potongan untuk mengambilnya. Terambil: <b>${it.sel.length}</b> dari ${it.n}</div></div>
      ${pizzaSvg(it, !!f)}
      ${f ? `<div class="feedback ${f.ok ? 'ok' : 'no'}">${f.ok ? '🎉 Pas sekali!' : `❌ Belum tepat. Kamu mengambil ${it.sel.length}/${it.n}.`}<div class="fb-ex">💡 ${it.n === it.b ? `${it.a}/${it.b} artinya ${it.a} dari ${it.b} potongan sama besar.` : `Pizzanya ${it.n} potong, jadi ${it.a}/${it.b} = ${it.a * it.n / it.b}/${it.n}. Ambil ${it.a * it.n / it.b} potong.`}</div></div><button class="btn" data-act="pizzaNext">${gs.i === gs.items.length - 1 ? 'Lihat hasil 🏁' : 'Lanjut →'}</button>`
        : `<button class="btn good" data-act="pizzaCek" ${it.sel.length ? '' : 'disabled'}>✅ Cek</button>`}
    </div>`;
  }

  // ===== Toko Kecil (uang kembalian) =====
  const SHOP = [['🍞', 'roti'], ['🥛', 'susu kotak'], ['✏️', 'pensil'], ['📒', 'buku tulis'], ['🧽', 'penghapus'], ['🍦', 'es krim'], ['🍌', 'pisang'], ['🍎', 'apel'], ['💧', 'air mineral'], ['🍘', 'kerupuk'], ['🍬', 'permen'], ['⭐', 'stiker'], ['⚽', 'bola plastik'], ['🖍️', 'krayon'], ['🧃', 'jus'], ['🍫', 'cokelat']];
  function tokoItem(g) {
    const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a; const low = g <= 3;
    const cnt = low ? R(1, 2) : R(2, 3); const items = shuffle(SHOP).slice(0, cnt).map(([e, n]) => [e, n, low ? R(1, 8) * 1000 : R(2, 24) * 500]);
    const total = items.reduce((a, x) => a + x[2], 0); const pay = [5000, 10000, 20000, 50000, 100000].find((p) => p > total);
    return { items, total, pay, change: pay - total, coins: [], showTotal: low, who: C.util.pickName() };
  }
  function tokoView(k, gs) {
    const title = GAME_NAME.toko;
    if (gs.phase === 'end') return endScreen('toko', `Benar ${gs.score} dari ${gs.items.length}`);
    const it = gs.items[gs.i]; const f = gs.fb; const sum = it.coins.reduce((a, x) => a + x, 0); const notes = (k.grade <= 3 ? [] : [500]).concat([1000, 2000, 5000, 10000, 20000, 50000]).filter((x) => x <= it.change || x <= 5000);
    return `${topbar(`${title} ${gs.i + 1}/${gs.items.length}`, 'tabMain', `<span class="pill">⭐ ${gs.score}</span>`)}<div class="stack">
      <div class="card stack"><div class="small muted">🧾 Belanjaan ${esc(it.who)}</div>${it.items.map(([e, n, p]) => `<div class="row between"><span>${e} ${esc(n)}</span><b>${rp(p)}</b></div>`).join('')}
        <div class="row between" style="border-top:1px dashed var(--line);padding-top:6px"><span>Total</span><b>${it.showTotal || f ? rp(it.total) : '<button class="pill" data-act="tokoTotal">💡 Lihat total</button>'}</b></div>
        <div class="row between"><span>Dibayar dengan</span><b>💵 ${rp(it.pay)}</b></div></div>
      <div class="card stack center"><div class="small muted">Susun uang kembaliannya:</div><div class="change-sum">${rp(sum)}</div><div class="row wrap" style="justify-content:center">${it.coins.map((c) => `<span class="money sm">${rp(c)}</span>`).join('') || '<span class="small muted">belum ada uang</span>'}</div></div>
      ${f ? `<div class="feedback ${f.ok ? 'ok' : 'no'}">${f.ok ? '🎉 Kembaliannya pas!' : `❌ Kembalian seharusnya <b>${rp(it.change)}</b>.`}<div class="fb-ex">💡 ${rp(it.pay)} − ${rp(it.total)} = ${rp(it.change)}</div></div><button class="btn" data-act="tokoNext">${gs.i === gs.items.length - 1 ? 'Lihat hasil 🏁' : 'Lanjut →'}</button>`
        : `<div class="row wrap" style="justify-content:center">${notes.map((x) => `<button class="money" data-act="tokoAdd" data-v="${x}">${rp(x)}</button>`).join('')}</div><div class="row"><button class="btn secondary" data-act="tokoUndo">⌫ Hapus</button><button class="btn good" data-act="tokoCek">✅ Cek</button></div>`}
    </div>`;
  }

  // ===== Urutkan Proses =====
  function urutView(k, gs) {
    const title = GAME_NAME.urut;
    if (gs.phase === 'end') return endScreen('urut', `Benar ${gs.score} dari ${gs.items.length}`);
    const it = gs.items[gs.i]; const f = gs.fb;
    return `${topbar(`${title} ${gs.i + 1}/${gs.items.length}`, 'tabMain', `<span class="pill">⭐ ${gs.score}</span>`)}<div class="stack">
      <div class="card"><div class="question" style="font-size:21px">${it.icon} Urutkan: ${esc(it.title)}</div><div class="small muted">Ketuk langkah dari yang pertama sampai terakhir.</div></div>
      <div class="card stack">${it.steps.map((_, j) => { const pi = it.picked[j]; const ok = f && pi !== undefined && it.steps[pi] === it.correct[j]; return `<div class="ord-slot ${f ? (ok ? 'ok' : 'no') : ''}"><span class="num">${j + 1}</span>${pi !== undefined ? esc(it.steps[pi]) : '<span class="muted">…</span>'}</div>`; }).join('')}</div>
      ${f ? `<div class="feedback ${f.ok ? 'ok' : 'no'}">${f.ok ? '🎉 Urutannya tepat!' : `❌ Urutan yang benar: ${it.correct.map((x, j) => `${j + 1}. ${esc(x)}`).join(' → ')}`}<div class="fb-ex">💡 ${esc(it.fact)}</div></div><button class="btn" data-act="urutNext">${gs.i === gs.items.length - 1 ? 'Lihat hasil 🏁' : 'Lanjut →'}</button>`
        : `<div class="stack">${it.steps.map((s2, j) => `<button class="opt" data-act="urutTap" data-j="${j}" ${it.picked.includes(j) ? 'disabled style="opacity:.35"' : ''}><span class="grow">${esc(s2)}</span></button>`).join('')}</div>${it.picked.length ? '<button class="btn secondary sm" data-act="urutUndo">⌫ Batalkan langkah terakhir</button>' : ''}`}
    </div>`;
  }

  // ===== Kelompokkan Benda =====
  function kelRound(i) { const [title, boxes, items] = G.KELOMPOK[i]; return { title, boxes, items: shuffle(items).slice(0, Math.min(items.length, boxes.length === 3 ? 9 : 8)).map(([n, b]) => ({ n, b, placed: false, miss: false })), sel: null }; }
  function kelView(k, gs) {
    const title = GAME_NAME.kelompok;
    if (gs.phase === 'end') return endScreen('kelompok', `${gs.score} benda tepat pada percobaan pertama`);
    const r = gs.rounds[gs.i]; const left = r.items.filter((x) => !x.placed); const done = !left.length;
    return `${topbar(`${title} ${gs.i + 1}/${gs.rounds.length}`, 'tabMain', `<span class="pill">⭐ ${gs.score}</span>`)}<div class="stack">
      <div class="card"><div class="question" style="font-size:21px">${esc(r.title)}</div><div class="small muted">${done ? 'Semua sudah masuk kotak!' : 'Ketuk benda, lalu ketuk kotak tujuannya.'}</div></div>
      ${done ? '' : `<div class="row wrap" style="justify-content:center">${r.items.map((x, j) => (x.placed ? '' : `<button class="chip-item ${r.sel === j ? 'sel' : ''} ${x.shake ? 'shake' : ''}" data-act="kelPick" data-j="${j}">${esc(x.n)}</button>`)).join('')}</div>`}
      <div class="boxes b${r.boxes.length}">${r.boxes.map((b, bi) => `<button class="box ${r.sel !== null ? 'ready' : ''}" data-act="kelBox" data-v="${bi}"><div class="box-h">${esc(b)}</div><div class="box-c">${r.items.filter((x) => x.placed && x.b === bi).map((x) => `<span class="in ${x.miss ? 'late' : ''}">${esc(x.n)}</span>`).join('')}</div></button>`).join('')}</div>
      ${done ? `<button class="btn" data-act="kelNext">${gs.i === gs.rounds.length - 1 ? 'Lihat hasil 🏁' : 'Lanjut →'}</button>` : ''}
    </div>`;
  }

  // ===== Peta Indonesia =====
  const ISL_SHAPES = {
    sumatra: ['<polygon points="16,20 40,18 70,46 96,78 120,112 122,130 106,132 80,110 50,80 28,52"/>', 70, 82],
    jawa: ['<polygon points="124,138 152,135 186,139 214,145 212,154 182,153 150,151 126,149"/>', 168, 168],
    kalimantan: ['<polygon points="140,42 168,24 202,28 218,54 212,90 196,114 166,120 146,102 136,72"/>', 177, 75],
    sulawesi: ['<polygon points="236,44 270,38 272,47 248,53 247,66 272,61 274,70 250,78 258,108 249,114 240,90 234,112 224,108 232,80 228,60"/>', 250, 128],
    nusa: ['<rect x="212" y="145" width="96" height="24" fill="transparent" stroke="none"/><ellipse cx="222" cy="153" rx="6" ry="4"/><ellipse cx="236" cy="154" rx="7" ry="4"/><ellipse cx="253" cy="153" rx="9" ry="4"/><ellipse cx="272" cy="156" rx="10" ry="4"/><ellipse cx="292" cy="161" rx="11" ry="5"/>', 258, 180],
    maluku: ['<rect x="280" y="44" width="44" height="76" fill="transparent" stroke="none"/><ellipse cx="292" cy="58" rx="5" ry="10"/><ellipse cx="312" cy="70" rx="4" ry="7"/><ellipse cx="300" cy="92" rx="8" ry="4"/><ellipse cx="290" cy="104" rx="9" ry="4"/><ellipse cx="318" cy="112" rx="5" ry="3"/>', 300, 130],
    papua: ['<polygon points="324,66 346,60 354,70 374,74 398,82 398,140 372,132 352,120 336,98 326,88 318,78"/>', 362, 106]
  };
  function petaSvg(it, f) {
    return `<svg viewBox="0 0 400 190" class="peta-svg"><rect x="0" y="0" width="400" height="190" rx="14" class="sea"/>${Object.entries(ISL_SHAPES).map(([id, [shape, lx, ly]]) => {
      const cls = f ? (id === it.ans ? 'right' : id === f.pick ? 'wrong' : '') : '';
      return `<g class="isl ${cls}" data-act="petaTap" data-v="${id}">${shape}</g>${f ? `<text x="${lx}" y="${ly}" class="isl-lbl">${esc(G.ISLANDS[id])}</text>` : ''}`; }).join('')}</svg>`;
  }
  function petaView(k, gs) {
    const title = GAME_NAME.peta;
    if (gs.phase === 'end') return endScreen('peta', `Benar ${gs.score} dari ${gs.items.length}`);
    const it = gs.items[gs.i]; const f = gs.fb;
    return `${topbar(`${title} ${gs.i + 1}/${gs.items.length}`, 'tabMain', `<span class="pill">⭐ ${gs.score}</span>`)}<div class="stack">
      <div class="card"><div class="question" style="font-size:21px">${esc(it.q)}</div><div class="small muted">Ketuk pulaunya di peta.</div></div>
      ${petaSvg(it, f)}
      <div class="small muted center">Peta sederhana (bentuk pulau tidak persis).</div>
      ${f ? `<div class="feedback ${f.ok ? 'ok' : 'no'}">${f.ok ? '🎉 Tepat!' : `❌ Jawabannya: <b>${esc(G.ISLANDS[it.ans])}</b>`}<div class="fb-ex">💡 ${esc(it.fact)}</div></div><button class="btn" data-act="petaNext">${gs.i === gs.items.length - 1 ? 'Lihat hasil 🏁' : 'Lanjut →'}</button>` : ''}
    </div>`;
  }

  // ===== Waktu Jam =====
  const NUM_WORD = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas'];
  function jamItem(g) { const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a; const step = g <= 2 ? 30 : g <= 4 ? 15 : 5; return { th: R(1, 12), tm: R(0, 60 / step - 1) * step, h: 12, m: 0, step }; }
  function jamRead(h, m) { const nh = h % 12 + 1; if (m === 0) return `pukul ${NUM_WORD[h]} tepat`; if (m === 30) return `pukul setengah ${NUM_WORD[nh]}`; if (m === 15) return `pukul ${NUM_WORD[h]} lewat seperempat`; if (m === 45) return `pukul ${NUM_WORD[nh]} kurang seperempat`; return m < 30 ? `pukul ${NUM_WORD[h]} lewat ${m} menit` : `pukul ${NUM_WORD[nh]} kurang ${60 - m} menit`; }
  function clockSvg(h, m) {
    const c = 100; const hand = (deg, len) => { const a = (deg - 90) * Math.PI / 180; return [c + len * Math.cos(a), c + len * Math.sin(a)].map((v) => v.toFixed(1)); };
    const [hx, hy] = hand((h % 12) * 30 + m * 0.5, 48); const [mx, my] = hand(m * 6, 72);
    let nums = ''; for (let i = 1; i <= 12; i++) { const a = (i * 30 - 90) * Math.PI / 180; nums += `<text x="${(c + 80 * Math.cos(a)).toFixed(1)}" y="${(c + 80 * Math.sin(a) + 6).toFixed(1)}" class="cnum">${i}</text>`; }
    let ticks = ''; for (let i = 0; i < 60; i++) { const a = (i * 6 - 90) * Math.PI / 180; const r1 = i % 5 ? 90 : 86; ticks += `<line x1="${(c + r1 * Math.cos(a)).toFixed(1)}" y1="${(c + r1 * Math.sin(a)).toFixed(1)}" x2="${(c + 94 * Math.cos(a)).toFixed(1)}" y2="${(c + 94 * Math.sin(a)).toFixed(1)}" class="tick ${i % 5 ? '' : 'big'}"/>`; }
    return `<svg viewBox="0 0 200 200" class="clock-svg"><circle cx="100" cy="100" r="96" class="face"/>${ticks}${nums}<line x1="100" y1="100" x2="${hx}" y2="${hy}" class="hh"/><line x1="100" y1="100" x2="${mx}" y2="${my}" class="mh"/><circle cx="100" cy="100" r="6" class="pin"/></svg>`;
  }
  const hhmm = (h, m) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  function jamView(k, gs) {
    const title = GAME_NAME.jam;
    if (gs.phase === 'end') return endScreen('jam', `Benar ${gs.score} dari ${gs.items.length}`);
    const it = gs.items[gs.i]; const f = gs.fb;
    return `${topbar(`${title} ${gs.i + 1}/${gs.items.length}`, 'tabMain', `<span class="pill">⭐ ${gs.score}</span>`)}<div class="stack center">
      <div class="card stack"><div class="small muted">Atur jam dinding agar menunjukkan:</div><div class="digital">${hhmm(it.th, it.tm)}</div></div>
      ${clockSvg(it.h, it.m)}
      ${f ? `<div class="feedback ${f.ok ? 'ok' : 'no'}">${f.ok ? '🎉 Jamnya tepat!' : `❌ Jammu menunjukkan ${hhmm(it.h, it.m)}.`}<div class="fb-ex">💡 ${hhmm(it.th, it.tm)} dibaca <b>${jamRead(it.th, it.tm)}</b>. Jarum pendek menunjuk jam, jarum panjang menunjuk menit.</div></div><button class="btn" data-act="jamNext">${gs.i === gs.items.length - 1 ? 'Lihat hasil 🏁' : 'Lanjut →'}</button>`
        : `<div class="clock-ctl"><div><div class="small muted">Jarum pendek (jam)</div><div class="row"><button class="btn secondary sm" data-act="jamSet" data-v="h-">−</button><b>${it.h}</b><button class="btn secondary sm" data-act="jamSet" data-v="h+">+</button></div></div>
          <div><div class="small muted">Jarum panjang (menit)</div><div class="row"><button class="btn secondary sm" data-act="jamSet" data-v="m-">−${it.step}</button><b>${String(it.m).padStart(2, '0')}</b><button class="btn secondary sm" data-act="jamSet" data-v="m+">+${it.step}</button></div></div></div>
          <button class="btn good" data-act="jamCek">✅ Cek</button>`}
    </div>`;
  }

  // ===== Benar atau Salah: geser kartu =====
  function bsAnswer(v) {
    const gs = gameState; if (!gs || gs.id !== 'bs' || gs.phase !== 'play' || gs.fb) return; const ok = (v === '1') === gs.cur.truth;
    gs.n++; if (ok) { gs.score++; beep(true); } else { gs.wrong.push(gs.cur); beep(false); }
    gs.fb = { ok }; render();
    setTimeout(() => { if (gameState !== gs || gs.phase !== 'play') return; gs.cur = bsItem(kid()); gs.fb = null; render(); }, ok ? 700 : (gs.cur.fact ? 2600 : 1800));
  }
  AFTER.game = () => {
    const el = document.getElementById('bsCard'); if (!el) return; let x0 = null; let dx = 0;
    el.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; dx = 0; el.style.transition = 'none'; }, { passive: true });
    el.addEventListener('touchmove', (e) => { if (x0 === null) return; dx = e.touches[0].clientX - x0; el.style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)`; el.classList.toggle('lean-r', dx > 40); el.classList.toggle('lean-l', dx < -40); }, { passive: true });
    el.addEventListener('touchend', () => { el.style.transition = ''; el.style.transform = ''; el.classList.remove('lean-r', 'lean-l'); if (Math.abs(dx) > 70) bsAnswer(dx > 0 ? '1' : '0'); x0 = null; });
  };

  function startGame(id) {
    const k = kid();
    if (MC_KINDS.includes(id)) { if (id === 'kuis') { gameState = { id: 'mc', kind: 'kuis', phase: 'intro' }; go('game'); } else mcStart(id); return; }
    if (id === 'kalimat') { gameState = { id: 'kalimat', phase: 'intro' }; go('game'); return; }
    if (id === 'lawan') { gameState = { id: 'lawan', phase: 'intro' }; go('game'); return; }
    if (id === 'pizza') { gameState = { id: 'pizza', items: Array.from({ length: 6 }, () => pizzaItem(k.grade)), i: 0, score: 0, fb: null, phase: 'play' }; go('game'); return; }
    if (id === 'toko') { gameState = { id: 'toko', items: Array.from({ length: 5 }, () => tokoItem(k.grade)), i: 0, score: 0, fb: null, phase: 'play' }; go('game'); return; }
    if (id === 'urut') { gameState = { id: 'urut', items: drawFresh('urut', allIdx(G.URUT), 5).map((i) => { const [title, icon, steps, fact] = G.URUT[i]; return { title, icon, correct: steps, steps: scramble(steps), picked: [], fact }; }), i: 0, score: 0, fb: null, phase: 'play' }; go('game'); return; }
    if (id === 'kelompok') { gameState = { id: 'kelompok', rounds: drawFresh('kelompok', allIdx(G.KELOMPOK), 3).map(kelRound), i: 0, score: 0, phase: 'play' }; go('game'); return; }
    if (id === 'peta') { gameState = { id: 'peta', items: drawFresh('peta', allIdx(G.PETA), 8).map((i) => ({ q: G.PETA[i][0], ans: G.PETA[i][1], fact: G.PETA[i][2] })), i: 0, score: 0, fb: null, phase: 'play' }; go('game'); return; }
    if (id === 'jam') { gameState = { id: 'jam', items: Array.from({ length: 5 }, () => jamItem(k.grade)), i: 0, score: 0, fb: null, phase: 'play' }; go('game'); return; }
    if (id === 'kalibagi') { gameState = { id, phase: 'intro', mode: (gameState && gameState.id === 'kalibagi' && gameState.mode) || 'kali', max: (gameState && gameState.id === 'kalibagi' && gameState.max) || (k.grade >= 4 ? 20 : 10) }; go('game'); return; }
    if (id === 'kilat') gameState = { id, phase: 'intro' };
    if (id === 'bs') gameState = { id, phase: 'intro' };
    if (id === 'kata') { const items = pickWords(k, 5, 0.6, 10); gameState = { id, items, i: 0, score: 0, built: [], hinted: false, tiles: scramble(lettersOf(items[0].word)), feedback: null }; }
    if (id === 'tebak') { const items = pickWords(k, 5, 0.85, 14); gameState = { id, items, i: 0, score: 0, guessed: [], lives: 6, feedback: null }; }
    if (id === 'ingat') gameState = memoryStart(k);
    go('game');
  }
  function wordView(word, shownFn) {
    let li = 0;
    return `<div class="word-slots ${lettersOfW(word) > 8 ? 'compact' : ''}">${word.split('').map((ch) => (/[A-Z]/.test(ch) ? `<span class="slot">${shownFn(ch, li++)}</span>` : '<span class="gap"></span>')).join('')}</div>`;
  }
  const clueBox = (it) => (it.clue ? `<div class="card small clue">${it.icon} <b>Petunjuk:</b> ${rt(it.clue)}</div>` : `<div class="small muted">${it.icon} Kata ${it.lang === 'en' ? 'bahasa Inggris' : 'bahasa Indonesia'}</div>`);
  function gameEnd(title, emoji, line, xpLine, again) {
    return `${topbar(title, 'tabMain')}<div class="stack center"><div class="card stack"><div class="result-big">${emoji}</div><h2>${line}</h2><p class="muted">${xpLine}</p></div><button class="btn" data-act="${again[0]}" ${again[1] ? `data-id="${again[1]}"` : ''}>Main lagi</button><button class="btn ghost" data-act="tabMain">Kembali</button></div>`;
  }
  VIEWS.game = () => {
    const k = kid(); const gs = gameState;
    const V = { kalibagi: kbView, mc: mcView, kalimat: kalView, lawan: lawanView, pizza: pizzaView, toko: tokoView, urut: urutView, kelompok: kelView, peta: petaView, jam: jamView };
    if (V[gs.id]) return V[gs.id](k, gs);
    if (gs.id === 'kilat') {
      if (gs.phase === 'intro') return `${topbar('⚡ Hitung Kilat', 'tabMain')}<div class="stack center"><div class="card stack"><div class="result-big">⚡</div><h2>60 detik, sebanyak-banyaknya!</h2><p class="muted">Soal menyesuaikan kelas ${k.grade}: hitungan, angka hilang □, setengah & dua kali${k.grade >= 5 ? ', kuadrat' : ''}. Salah tidak mengurangi skor.</p></div><button class="btn" data-act="kilatStart">Mulai!</button></div>`;
      if (gs.phase === 'end') return gameEnd('⚡ Hitung Kilat', '🏁', `Skor kamu: ${gs.score}`, `${gs.record ? '🎉 Rekor baru!' : `Rekor: ${k.games.kilat || 0}`} · +${gs.score * 2} XP`, ['kilatStart']);
      const q = gs.q;
      return `${topbar('⚡ Hitung Kilat', 'tabMain', `<span class="pill">✅ ${gs.score}</span>`)}<div class="stack center"><div class="timer" id="timer">${gs.left}</div><div class="card"><div class="question" style="font-size:${q.q.length > 14 ? 26 : 34}px">${q.full ? q.q : `${q.q} = ?`}</div></div><div class="opts two">${q.options.map((o, j) => `<button class="opt" data-act="kilatAns" data-j="${j}">${o}</button>`).join('')}</div></div>`;
    }
    if (gs.id === 'bs') {
      const n = bsPool(k).length;
      if (gs.phase === 'intro') return `${topbar('✅ Benar atau Salah?', 'tabMain')}<div class="stack center"><div class="card stack"><div class="result-big">🤔</div><h2>90 detik: benar atau salah?</h2><p class="muted">Geser kartu ke <b>kanan = Benar</b>, ke <b>kiri = Salah</b> (atau ketuk tombolnya). Kalau salah, kamu langsung melihat penjelasannya.</p></div><button class="btn" data-act="bsStart" data-v="fakta">🤓 Fakta seru (${G.FACTS.length} fakta)</button>${n ? `<button class="btn secondary" data-act="bsStart" data-v="materi">📚 Materi ujian (${n} soal)</button>` : ''}<button class="btn ghost" data-act="tabMain">Kembali</button></div>`;
      if (gs.phase === 'end') return `${topbar('✅ Benar atau Salah?', 'tabMain')}<div class="stack center"><div class="card stack"><div class="result-big">🏁</div><h2>Benar ${gs.score} dari ${gs.n}</h2><p class="muted">${gs.record ? '🎉 Rekor baru!' : `Rekor: ${k.games.bs || 0}`} · +${gs.score * 2} XP</p></div>
        ${gs.wrong.length ? `<div class="card stack" style="text-align:left"><h3>📌 Ingat yang benar</h3>${gs.wrong.slice(0, 6).map((w) => `<div class="small">${w.icon} ${w.fact ? `${rt(w.stem)} → <b>${w.right}</b>. ${rt(w.explain)}` : rt(w.stem).replace('...', `<b>${rt(w.right)}</b>`)}</div>`).join('')}</div>` : ''}
        <button class="btn" data-act="bsStart" data-v="${gs.mode}">Main lagi</button><button class="btn ghost" data-act="tabMain">Kembali</button></div>`;
      const c = gs.cur; const f = gs.fb;
      return `${topbar('✅ Benar atau Salah?', 'tabMain', `<span class="pill">✅ ${gs.score}</span>`)}<div class="stack center"><div class="timer" id="timer">${gs.left}</div>
        <div class="card stack swipe-card" id="${f ? '' : 'bsCard'}" style="text-align:left"><div class="small muted">${c.icon} Pernyataan ${gs.n + (f ? 0 : 1)}</div><div class="question" style="font-size:20px">${c.html}</div></div>
        ${f ? `<div class="feedback ${f.ok ? 'ok' : 'no'}">${f.ok ? '🎉 Tepat!' : `❌ Belum tepat. ${c.fact ? `Pernyataan ini <b>${c.right}</b>.` : `Jawaban yang benar: <b>${rt(c.right)}</b>`}`}${c.fact && !f.ok ? `<div class="fb-ex">💡 ${rt(c.explain)}</div>` : ''}</div>`
          : `<div class="small muted">⬅️ geser: Salah · Benar: geser ➡️</div><div class="row"><button class="btn pink" data-act="bsAns" data-v="0">❌ Salah</button><button class="btn good" data-act="bsAns" data-v="1">✅ Benar</button></div>`}
      </div>`;
    }
    if (gs.id === 'kata' || gs.id === 'tebak') {
      const tebak = gs.id === 'tebak'; const title = tebak ? '🕵️ Tebak Kata' : '🔤 Susun Kata'; const key = tebak ? 'tebak' : 'kata';
      if (gs.phase === 'end') return gameEnd(title, '🏁', `Benar ${gs.score} dari ${gs.items.length}`, `${(k.games[key] || 0) <= gs.score && gs.score ? '🎉 ' : ''}Rekor: ${k.games[key] || 0}/5 · +${gs.score * (tebak ? 6 : 5)} XP`, ['game', key]);
      const it = gs.items[gs.i]; const L = lettersOf(it.word);
      if (tebak) {
        const solved = L.every((ch) => gs.guessed.includes(ch));
        return `${topbar(`${title} ${gs.i + 1}/${gs.items.length}`, 'tabMain', `<span class="pill">${'❤️'.repeat(gs.lives)}${'🤍'.repeat(6 - gs.lives)}</span>`)}
        <div class="stack center">${clueBox(it)}
          ${wordView(it.word, (ch) => (gs.guessed.includes(ch) || gs.feedback ? ch : ''))}
          ${gs.feedback ? `<div class="feedback ${gs.feedback === 'ok' ? 'ok' : 'no'}">${gs.feedback === 'ok' ? '🎉 Kamu berhasil menebak!' : `Kata yang benar: <b>${it.word}</b>`}</div><button class="btn" data-act="tebakNext">Lanjut →</button>`
            : `<div class="keys">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch) => { const used = gs.guessed.includes(ch); const cls = used ? (L.includes(ch) ? 'hit' : 'miss') : ''; return `<button class="key ${cls}" data-act="tebakTap" data-v="${ch}" ${used ? 'disabled' : ''}>${ch}</button>`; }).join('')}</div>
            ${gs.lives > 1 && !solved ? '<button class="btn secondary sm" data-act="tebakHint">💡 Buka 1 huruf (−1 ❤️)</button>' : ''}`}
        </div>`;
      }
      return `${topbar(`${title} ${gs.i + 1}/${gs.items.length}`, 'tabMain', `<span class="pill">${it.icon}</span>`)}
      <div class="stack center">${clueBox(it)}
        <p class="muted small" style="margin:0">Ketuk huruf sesuai urutan untuk menyusun kata.</p>
        ${wordView(it.word, (ch, li) => (gs.built[li] !== undefined ? gs.tiles[gs.built[li]] : ''))}
        <div class="word-slots ${gs.tiles.length > 8 ? 'compact' : ''}">${gs.tiles.map((l, j) => `<button class="letter ${gs.built.includes(j) ? 'used' : ''}" data-act="kataTap" data-j="${j}" ${gs.built.includes(j) || gs.feedback ? 'disabled' : ''}>${l}</button>`).join('')}</div>
        ${gs.feedback ? `<div class="feedback ${gs.feedback === 'no' ? 'no' : 'ok'}">${gs.feedback === 'ok' ? '🎉 Benar! +1 poin' : gs.feedback === 'hint' ? `👍 Selesai dengan bantuan petunjuk: <b>${it.word}</b> (tanpa poin)` : `Kata yang benar: <b>${it.word}</b>`}</div><button class="btn" data-act="kataNext">Lanjut →</button>`
          : `<div class="row"><button class="btn secondary" data-act="kataUndo">⌫ Hapus</button><button class="btn secondary" data-act="kataHint">💡 Petunjuk</button></div>`}
      </div>`;
    }
    const done = gs.cards.every((c) => c.done);
    return `${topbar('🃏 Kartu Ingatan', 'tabMain', `<span class="pill">👣 ${gs.moves}</span>`)}
    <div class="stack">
      <p class="muted center" style="margin:0">Buka dua kartu, cari pasangannya. Tema: <b>${esc(gs.name)}</b></p>
      <div class="mem-grid">${gs.cards.map((c, j) => `<button class="mem ${c.done ? 'done' : gs.open.includes(j) ? 'open' : ''} ${c.face.length > 12 ? 'xs' : c.face.length > 5 ? 'sm' : ''}" data-act="memTap" data-j="${j}"><span class="face">${rt(c.face)}</span></button>`).join('')}</div>
      ${done ? `<div class="feedback ok center">🎉 Selesai dalam ${gs.moves} langkah! +20 XP</div><button class="btn" data-act="game" data-id="ingat">Main lagi (tema lain)</button>` : ''}
    </div>`;
  };
  if (window.PK_TEST) window.PK_TEST.game = () => gameState; // hanya untuk uji otomatis
  function finishWordGame(key, xpPer) { const k = kid(); const gs = gameState; gs.phase = 'end'; k.games[key] = Math.max(k.games[key] || 0, gs.score); k.xp += gs.score * xpPer; touchStreak(k); checkBadges(k); touchKid(k); render(); }

  // ---------- TKA & ASAH OTAK v1.8 ----------
  // Bahan soal: latih.js (PK_LATIH). Soal yang sudah keluar dicatat per anak (S.lmem, di HP ini) supaya tidak berulang.
  const LT = window.PK_LATIH || { MAT: [], BIN: [], TEKS: [], AO: [], TRIK: null, DOMS: {}, teksQs: () => [] };
  const TKA_TOPICS = LT.MAT.concat(LT.BIN);
  const tkaTopic = (id) => TKA_TOPICS.find((t) => t.id === id);
  const AO_ALL = LT.AO.concat(LT.TRIK ? [LT.TRIK] : []);
  const aoSub = (id) => AO_ALL.find((x) => x.id === id);
  const AO_KEY = { 'ao-verbal': 'v', 'ao-numerik': 'n', 'ao-figural': 'f', 'ao-logika': 'l' };
  const hiddenFor = (k) => new Set(((S.cfg.hidden || {})[k.id]) || []);
  const tkaFor = (k) => !!k && k.grade >= 4;
  const tkaList = (k, all) => TKA_TOPICS.filter((t) => k.grade >= (t.min || 4) && (all || !hiddenFor(k).has(t.id)));
  const aoList = (k, all) => AO_ALL.filter((s) => all || !hiddenFor(k).has(s.id));
  const tkaName = (k) => (k.grade >= 6 ? 'Persiapan TKA' : 'Pemanasan TKA');
  const tkaGradeG = (k) => Math.min(6, Math.max(4, k.grade));
  function topicStat(k, key) { const p = k.progress[key] || {}; return { tried: !!p.total, acc: p.total ? Math.round(p.correct / p.total * 100) : null, best: Math.max(p.bestPct || 0, p.uji || 0), n: p.attempts || 0, at: p.lastAt || 0 }; }
  const readyOf = (k, keys) => (keys.length ? Math.round(keys.reduce((a, key) => a + topicStat(k, key).best, 0) / keys.length) : 0);
  const tkaReady = (k, which) => readyOf(k, tkaList(k, true).filter((t) => (which === 'mat' ? t.dom !== 'bin' : t.dom === 'bin')).map((t) => 'tka:' + t.id));
  function statusPill(k, key) { const s = topicStat(k, key); if (!s.tried) return '<span class="st st-new">belum dicoba</span>'; if (s.best >= 80) return '<span class="st st-ok">dikuasai</span>'; return `<span class="st st-mid">${s.acc}% benar</span>`; }
  const lastAo = (k) => (k.ao && k.ao[0]) || null;
  const tkaExam = () => (S.cfg.exams || []).find((e) => e.kind === 'tka') || null;
  const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
  const dateBox = (ds, bg, fallback) => { if (!ds) return `<div class="datebox" style="background:${bg}"><small>${fallback ? fallback[0] : '—'}</small><b>?</b><small>${fallback ? fallback[1] : ''}</small></div>`; const d = new Date(ds + 'T00:00:00'); return `<div class="datebox" style="background:${bg}"><small>${MON[d.getMonth()]}</small><b>${d.getDate()}</b><small>${d.getFullYear()}</small></div>`; };
  const examsFor = (k) => (S.cfg.exams || []).filter((e) => e.kind !== 'tka' && (!e.kids || !e.kids.length || e.kids.includes(k.id)));
  function nextExamRow(k) {
    const up = examsFor(k).filter((e) => e.start && daysTo(e.end || e.start) >= 0).sort((a, b) => a.start.localeCompare(b.start))[0];
    if (!up || daysTo(up.start) > 30) return '';
    const n = daysTo(up.start);
    return `<div class="next-row"><span class="ico-sm" style="background:#FFEBD2">📅</span><div class="grow"><b>${esc(up.title)}</b><div class="small muted">${n > 0 ? 'Mulai ' + fmtDate(up.start) : 'Sedang berlangsung'}</div></div><span class="hpill">${n > 0 ? 'H-' + n : 'Hari ini'}</span></div>`;
  }

  // ----- sinkron pengaturan keluarga (jadwal tes, topik disembunyikan) lewat jalur paket -----
  const CFG_ID = 'cfg:keluarga';
  function pushCfg() {
    S.cfg.at = Date.now(); S.packAt[CFG_ID] = S.cfg.at;
    if (connected()) { S.outbox = S.outbox.filter((o) => !(o.action === 'savePack' && o.data.id === CFG_ID)); S.outbox.push({ action: 'savePack', data: { id: CFG_ID, at: S.cfg.at, json: JSON.stringify(S.cfg) } }); }
    save(); syncSoon(300);
  }

  // ----- pengambilan soal tanpa pengulangan -----
  function lmem(k, bucket) { const m = S.lmem[k.id] || (S.lmem[k.id] = {}); return m[bucket] || (m[bucket] = []); }
  const qSig = (q) => hashStr(q.q + '|' + (q.visual || '') + '|' + (q.kind === 'pg' ? q.answer : JSON.stringify(q.rows || q.items)));
  function prepQ(q, tk) {
    const o = Object.assign({}, q, { tk, explain: q.explain || '' });
    if (q.kind === 'pgk') o.answer = q.items.filter((x) => x.ok).map((x) => x.t).join('; ');
    if (q.kind === 'bs') o.answer = q.rows.map((r) => `${r.t} → ${r.ok ? 'Benar' : 'Salah'}`).join(' · ');
    if (!o.visual) o.visual = '';
    return o;
  }
  function drawGen(k, bucket, genFn, n) {
    const mem = lmem(k, bucket); const seen = new Set(mem); const here = new Set(); const out = [];
    for (let i = 0; i < n; i++) {
      let got = null; let spare = null;
      for (let t = 0; t < 40; t++) { let c; try { c = genFn(); } catch (e) { continue; } const s = qSig(c); if (here.has(s)) continue; if (!spare) spare = [c, s]; if (!seen.has(s)) { got = [c, s]; break; } }
      got = got || spare; if (!got) continue; here.add(got[1]); mem.push(got[1]); out.push(prepQ(got[0], bucket));
    }
    if (mem.length > 900) mem.splice(0, mem.length - 900);
    save(); return out;
  }
  function drawTeks(k, tipe, nTeks) {
    const pool = LT.TEKS.filter((t) => (!tipe || t.tipe === tipe) && t.lv <= Math.max(4, k.grade)); const mem = lmem(k, 'teks');
    let fresh = shuffle(pool.filter((t) => !mem.includes(t.id)));
    if (fresh.length < nTeks) { const ids = new Set(pool.map((t) => t.id)); for (let i = mem.length - 1; i >= 0; i--) if (ids.has(mem[i])) mem.splice(i, 1); fresh = fresh.concat(shuffle(pool.filter((t) => !fresh.includes(t)))); }
    const chosen = fresh.slice(0, nTeks); chosen.forEach((t) => mem.push(t.id)); save();
    return [].concat(...chosen.map((t) => LT.teksQs(t).map((q) => prepQ(q, 'tka:' + (t.tipe === 'info' ? 'tk-binfo' : 'tk-bfiksi')))));
  }
  function makeTkaSession(tid) {
    const k = kid(); const t = tkaTopic(tid); const g = tkaGradeG(k); const p = k.progress['tka:' + tid] || {};
    const qs = t.dom === 'bin' ? drawTeks(k, t.tipe, 2) : drawGen(k, 'tka:' + tid, () => t.gen(g), QUIZ_LEN);
    return baseSession({ mode: 'latihan', key: 'tka:' + tid, subj: 'tka', title: t.title, icon: t.icon, lang: 'id', qs, seri: (p.attempts || 0) + 1, retry: { type: 'tka', tid } });
  }
  function makeTkaTryout(which) {
    const k = kid(); const g = tkaGradeG(k); let qs = [];
    if (which === 'bin') qs = drawTeks(k, null, 5);
    else { let ts = shuffle(tkaList(k).filter((t) => t.dom !== 'bin')); if (!ts.length) ts = shuffle(tkaList(k, true).filter((t) => t.dom !== 'bin')); for (let i = 0; i < 25; i++) { const t = ts[i % ts.length]; qs = qs.concat(drawGen(k, 'tka:' + t.id, () => t.gen(g), 1)); } }
    return baseSession({ mode: 'ujian', key: 'tkaTry:' + which, subj: 'tka', title: which === 'bin' ? 'Tryout TKA Bahasa Indonesia' : 'Tryout TKA Matematika', icon: '🎯', lang: 'id', qs, secs: 60 * 60, retry: { type: 'tkaTry', which } });
  }
  function makeAoSession(sid) {
    const k = kid(); const s = aoSub(sid); const p = k.progress['ao:' + sid] || {};
    return baseSession({ mode: 'latihan', key: 'ao:' + sid, subj: 'asah', title: s.name, icon: s.icon, lang: 'id', qs: drawGen(k, 'ao:' + sid, () => s.gen(k.grade), QUIZ_LEN), seri: (p.attempts || 0) + 1, retry: { type: 'ao', sid } });
  }
  function makeAoTest() {
    const k = kid(); let qs = [];
    LT.AO.forEach((s) => { qs = qs.concat(drawGen(k, 'ao:' + s.id, () => s.gen(k.grade), 10).map((q) => Object.assign(q, { sub: s.id }))); });
    return baseSession({ mode: 'ujian', key: 'aotest', subj: 'asah', title: 'Tes Asah Otak', icon: '🧠', lang: 'id', qs, secs: 30 * 60, aoTest: true, subScore: {}, retry: { type: 'aoTest' } });
  }
  function makeDaily() {
    const k = kid(); let qs = []; aoList(k, true).forEach((s) => { qs = qs.concat(drawGen(k, 'ao:' + s.id, () => s.gen(k.grade), 1)); });
    return baseSession({ mode: 'latihan', key: 'ao:daily', subj: 'asah', title: 'Tantangan Asah Otak', icon: '🌟', lang: 'id', qs: shuffle(qs), daily: true, retry: { type: 'daily' } });
  }
  // catat soal TKA / Asah Otak yang salah (dilihat orang tua)
  const plain = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  function recMiss(q, picked) {
    if (!q.tk) return; const k = kid(); k.tkMiss = k.tkMiss || {}; const arr = k.tkMiss[q.tk] || (k.tkMiss[q.tk] = []);
    arr.unshift({ q: plain(q.q).slice(0, 180), a: q.optHtml ? '(gambar)' : plain(q.answer).slice(0, 160), p: q.optHtml ? '(gambar)' : plain(picked).slice(0, 120), at: Date.now() }); arr.splice(5);
  }
  // soal pilihan ganda kompleks & benar/salah
  function bacaanBlock(q) {
    if (!q.bacaan) return '';
    return `<details class="card bacaan" ${q.qi === 0 ? 'open' : ''}><summary>📖 ${esc(q.judul)}${q.qi === 0 ? '' : ' · ketuk untuk membaca lagi'}</summary><div class="bacaan-teks">${esc(q.bacaan)}</div></details>`;
  }
  function multiView(ss, q) {
    const done = ss.picked !== null; const sel = ss.sel || (ss.sel = {}); const right = ss.picked === 1;
    const timer = ss.mode === 'ujian' ? `<span class="pill timer-pill" id="examTimer">⏱️ ${fmtSecs(ss.left)}</span>` : '';
    const ready = q.kind === 'pgk' ? Object.values(sel).some(Boolean) : q.rows.every((_, i) => sel[i] !== undefined);
    const body = q.kind === 'pgk'
      ? `<p class="small muted" style="margin:0;font-weight:800">✅ Pilih SEMUA jawaban yang benar (bisa lebih dari satu).</p><div class="opts">${q.items.map((it, i) => { const on = !!sel[i]; let cls = on ? 'pick' : ''; if (done) cls = it.ok ? 'correct' : on ? 'wrong' : ''; return `<button class="opt ${cls}" data-act="mToggle" data-j="${i}" ${done ? 'disabled' : ''}><span class="chk-box">${on ? '✓' : ''}</span><span class="grow">${rt(it.t)}</span>${done ? (it.ok ? '✅' : on ? '❌' : '') : ''}</button>`; }).join('')}</div>`
      : `<div class="card bs-card">${q.rows.map((r, i) => { const v = sel[i]; const mark = done ? (v === r.ok ? '✅' : '❌') : ''; return `<div class="bs-row ${done ? (v === r.ok ? 'ok' : 'no') : ''}"><div class="grow">${rt(r.t)}${done && v !== r.ok ? `<div class="small" style="font-weight:800">Jawaban: ${r.ok ? 'Benar' : 'Salah'}</div>` : ''}</div><button class="tf ${v === true ? 'on' : ''}" data-act="mBS" data-j="${i}" data-v="1" ${done ? 'disabled' : ''}>Benar</button><button class="tf ${v === false ? 'on' : ''}" data-act="mBS" data-j="${i}" data-v="0" ${done ? 'disabled' : ''}>Salah</button>${mark}</div>`; }).join('')}</div>`;
    return `${topbar(`<div class="row"><div class="qbar"><i style="width:${(ss.i + (done ? 1 : 0)) / ss.qs.length * 100}%"></i></div><span class="small">${ss.i + 1}/${ss.qs.length}</span></div>`, 'quitQuiz', timer)}
    <div class="stack">
      ${bacaanBlock(q)}
      <div class="card stack">
        <div class="row between"><span class="muted small">${ss.icon} ${esc(ss.title)} · <b>${q.kind === 'pgk' ? 'PG kompleks' : 'Benar/Salah'}</b></span><button class="pill speak" data-act="speakQ" aria-label="Bacakan soal">🔊</button></div>
        <div class="question">${rt(q.q)}</div>
        ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
      </div>
      ${body}
      ${done ? `<div class="feedback ${right ? 'ok' : 'no'}"><div class="fb-head">${right ? pick(['🎉 Benar semua!', '👏 Tepat sekali!']) : '❌ Belum tepat semuanya'}</div><div class="fb-ex">💡 ${rt(q.explain)}</div></div>
      <button class="btn ${right ? 'good' : ''}" data-act="nextQ">${ss.i === ss.qs.length - 1 ? 'Lihat hasil 🏁' : 'Lanjut →'}</button>`
        : `<button class="btn" data-act="mCheck" ${ready ? '' : 'disabled style="opacity:.5"'}>Periksa jawaban</button>`}
    </div>`;
  }
  function checkMulti() {
    const ss = session; const q = ss.qs[ss.i]; if (ss.picked !== null) return; const sel = ss.sel || {};
    const ok = q.kind === 'pgk' ? q.items.every((it, i) => !!sel[i] === it.ok) : q.rows.every((r, i) => sel[i] === r.ok);
    ss.picked = ok ? 1 : 0;
    const pickedTxt = q.kind === 'pgk' ? q.items.filter((_, i) => sel[i]).map((x) => x.t).join('; ') : q.rows.map((r, i) => (sel[i] ? 'B' : 'S')).join(', ');
    if (ok) { ss.score++; ss.xp += 15; if (ss.aoTest && q.sub) ss.subScore[q.sub] = (ss.subScore[q.sub] || 0) + 1; wbDel(ss, q); beep(true); } else { ss.mistakes.push({ q, picked: pickedTxt }); recMiss(q, pickedTxt); wbAdd(ss, q); beep(false); }
    render(); const fb = app.querySelector('.feedback'); if (fb) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function aoProfile(r, prev) {
    const rows = LT.AO.map((s) => { const v = r[AO_KEY[s.id]] || 0; const pv = prev ? prev[AO_KEY[s.id]] || 0 : null; return `<div><div class="row between small"><span>${s.icon} ${s.name}</span><b>${v}/10${pv !== null && v !== pv ? ` <span class="${v > pv ? 'up' : 'down'}">${v > pv ? '▲' : '▼'}${Math.abs(v - pv)}</span>` : ''}</b></div><div class="bar"><i style="width:${v * 10}%;background:${v >= 7 ? '#7FD8A8' : v >= 5 ? '#8EA8FF' : '#F7B267'}"></i></div></div>`; }).join('');
    return rows;
  }

  // ----- tampilan anak -----
  const avatarBtn = (k) => `<button class="avatar" data-act="who" aria-label="Ganti anak">${k.avatar}</button>`;
  function tkaHomeCard(k) {
    if (!tkaFor(k)) return '';
    const ex = tkaExam(); const m = tkaReady(k, 'mat'), b = tkaReady(k, 'bin'); const six = k.grade >= 6;
    let line = 'Latihan bertahap supaya siap saat kelas 6';
    if (six) line = ex && ex.start ? (daysTo(ex.start) > 0 ? `${fmtDate(ex.start)} · ${daysTo(ex.start)} hari lagi` : daysTo(ex.end || ex.start) >= 0 ? 'Sedang berlangsung, semangat! 💪' : 'Sudah selesai, hebat!') : `Perkiraan April · tanggal resmi diisi ${esc(caller())}`;
    return `<div class="card stack" style="background:#FFF1E2"><div class="row"><div style="font-size:38px">🎯</div><div class="grow"><div class="small" style="font-weight:900;color:#7A4A12;letter-spacing:.03em">${esc(tkaName(k).toUpperCase())} SD</div><div style="font-weight:900;font-size:17px;line-height:1.25">${line}</div></div></div>
      <div class="grid2"><div class="mini-ready"><b>🔢 Matematika</b><div class="bar"><i style="width:${m}%;background:#8EA8FF"></i></div><span class="small muted">siap ${m}%</span></div><div class="mini-ready"><b>📖 B. Indonesia</b><div class="bar"><i style="width:${b}%;background:#F7A8C4"></i></div><span class="small muted">siap ${b}%</span></div></div>
      <button class="btn" data-act="tabTka" style="background:var(--ink);color:#fff">Latihan TKA</button></div>`;
  }
  function aoHomeCard(k) {
    const done = k.daily === today(); const la = lastAo(k); const now = new Date();
    const monthly = S.cfg.aoMonthly !== false && now.getDate() <= 7 && !(k.ao || []).some((r) => new Date(r.at).getMonth() === now.getMonth() && new Date(r.at).getFullYear() === now.getFullYear());
    return `${monthly ? `<div class="card row" style="background:#E2F4EA"><span style="font-size:32px">🗓️</span><div class="grow"><b>Tes Asah Otak bulanan</b><div class="small muted">40 soal · 30 menit · lihat perkembanganmu</div></div><button class="pill" data-act="aoTest" style="background:var(--ink);color:#fff">Mulai</button></div>` : ''}
      <div class="card row" style="background:#ECE8FF"><span style="font-size:34px">🧠</span><div class="grow"><div class="small" style="font-weight:900;color:#4B3A8C;letter-spacing:.03em">TANTANGAN ASAH OTAK</div><b>${done ? 'Hari ini sudah selesai ✅' : '5 soal pola & logika'}</b><div class="small muted">${done ? 'Besok ada tantangan baru' : '± 4 menit · bonus +20 XP'}${la ? ` · tes terakhir ${la.tot}/40` : ''}</div></div><button class="pill" data-act="${done ? 'tabAsah' : 'aoDaily'}" style="${done ? '' : 'background:var(--ink);color:#fff'}">${done ? 'Lihat' : 'Mulai'}</button></div>`;
  }
  function tkaTopicCard(k, t) {
    return `<button class="list-item" data-act="openTopik" data-src="tka" data-t="${t.id}"><span class="ico" style="background:${t.dom === 'bin' ? '#FFD6E0' : '#DCE7FF'}">${t.icon}</span><span class="meta"><h3>${esc(t.title)}</h3>${statusPill(k, 'tka:' + t.id)}</span>›</button>`;
  }
  function tkaSection(k) {
    const list = tkaList(k);
    return ['bil', 'geo', 'data', 'bin'].map((dom) => { const ts = list.filter((t) => t.dom === dom); if (!ts.length) return ''; const [ic, nmd] = LT.DOMS[dom]; return `<h2 style="margin:6px 0 0">${ic} ${nmd}</h2>${ts.map((t) => tkaTopicCard(k, t)).join('')}`; }).join('');
  }
  function aoSection(k) {
    return aoList(k).map((s) => `<button class="list-item" data-act="openTopik" data-src="ao" data-t="${s.id}" style="background:${s.color}"><span class="ico" style="background:#fff">${s.icon}</span><span class="meta"><h3>${esc(s.name)}</h3><span class="small">${esc(s.desc)}</span><br>${statusPill(k, 'ao:' + s.id)}</span>›</button>`).join('');
  }
  VIEWS.tka = () => {
    const k = kid(); if (!k) return VIEWS.who(); if (!tkaFor(k)) return VIEWS.asah();
    return `${topbar('🎯 ' + tkaName(k), '', avatarBtn(k))}
    <div class="stack">
      <p class="tab-desc">Latihan khusus Tes Kemampuan Akademik (TKA) SD kelas 6.</p>
      ${tkaHomeCard(k).replace('<button class="btn" data-act="tabTka" style="background:var(--ink);color:#fff">Latihan TKA</button>', '')}
      <div class="card small" style="font-weight:700">Mengikuti kisi-kisi TKA SD dari Pusmendik: Matematika (bilangan, geometri & pengukuran, data) dan Bahasa Indonesia (membaca). Bentuk soal: pilihan ganda, pilihan ganda kompleks, dan benar/salah. Soalnya selalu baru.</div>
      <div class="tryout"><span style="font-size:28px">⏱️</span><div class="grow"><b>Tryout TKA</b><div class="small">25 soal · 60 menit · ada nilai akhir</div></div></div>
      <div class="row"><button class="btn pink sm" data-act="tkaTry" data-v="mat">🔢 Matematika</button><button class="btn pink sm" data-act="tkaTry" data-v="bin">📖 B. Indonesia</button></div>
      ${tkaSection(k)}
      ${footer()}
    </div>${tabbar('tka')}`;
  };
  VIEWS.asah = () => {
    const k = kid(); if (!k) return VIEWS.who(); const hist = (k.ao || []).slice(0, 6); const la = hist[0];
    return `${topbar('🧠 Asah Otak', '', avatarBtn(k))}
    <div class="stack">
      <p class="tab-desc">Teka-teki logika, pola gambar, dan trik hitung cepat.</p>
      ${aoHomeCard(k)}
      <div class="card stack"><div class="row"><span style="font-size:30px">📝</span><div class="grow"><b>Tes Asah Otak lengkap</b><div class="small muted">40 soal: verbal, numerik, figural, logika · 30 menit</div></div></div>
        ${la ? `<div class="small" style="font-weight:800">Tes terakhir: ${la.tot}/40 · ${new Date(la.at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</div>${aoProfile(la, hist[1])}` : ''}
        <button class="btn" data-act="aoTest">${la ? 'Tes lagi' : 'Mulai tes'}</button>
        <p class="small muted" style="margin:0">Ini skor latihan untuk melihat perkembangan, bukan skor IQ resmi. Tes IQ yang sebenarnya hanya dilakukan oleh psikolog.</p></div>
      ${hist.length > 1 ? `<div class="card stack"><h3>📈 Riwayat tes</h3><div class="small">${hist.slice().reverse().map((r) => r.tot).join(' → ')}</div></div>` : ''}
      <h2 style="margin:6px 0 0">Latihan per jenis</h2>
      ${aoSection(k)}
      ${footer()}
    </div>${tabbar('asah')}`;
  };

  // ----- game Kali-Bagi Kilat 1–20 -----
  function kbNew(gs) {
    const used = new Set(gs.used); let q = null;
    for (let t = 0; t < 60 && !q; t++) {
      const a = 2 + Math.floor(Math.random() * (gs.max - 1)), b = 2 + Math.floor(Math.random() * (gs.max - 1));
      const op = gs.mode === 'campur' ? (Math.random() < 0.5 ? 'x' : ':') : gs.mode === 'kali' ? 'x' : ':';
      const key = op + Math.min(a, b) + '-' + Math.max(a, b); if (used.has(key) && t < 50) continue;
      q = op === 'x' ? { txt: `${a} × ${b}`, ans: a * b, key } : { txt: `${a * b} : ${a}`, ans: b, key };
    }
    gs.used.push(q.key); gs.q = q; gs.typed = '';
  }
  function kbStart() {
    const gs = gameState; Object.assign(gs, { phase: 'play', left: 60, score: 0, n: 0, used: [], wrong: [], flash: null }); kbNew(gs); render();
    clearInterval(timerId); timerId = setInterval(() => { const g = gameState; if (!g || g.id !== 'kalibagi' || g.phase !== 'play') { clearInterval(timerId); timerId = null; return; } g.left--; const el = document.getElementById('timer'); if (el) el.textContent = g.left; if (g.left <= 0) kbEnd(); }, 1000);
  }
  function kbEnd() {
    const k = kid(); const gs = gameState; clearInterval(timerId); timerId = null; gs.phase = 'end';
    const rk = 'kb-' + gs.mode + gs.max; gs.record = gs.score > (k.games[rk] || 0) && gs.score > 0; k.games[rk] = Math.max(k.games[rk] || 0, gs.score); k.games.kalibagi = Math.max(k.games.kalibagi || 0, gs.score);
    gs.xpGot = gs.score * 2; k.xp += gs.xpGot; touchStreak(k); checkBadges(k); touchKid(k); render(); if (gs.record) confetti();
  }
  function kbKey(v) {
    const gs = gameState; if (!gs || gs.id !== 'kalibagi' || gs.phase !== 'play' || gs.flash) return;
    if (v === 'del') { gs.typed = gs.typed.slice(0, -1); render(); return; }
    if (v === 'skip') { gs.n++; gs.wrong.push({ txt: gs.q.txt, ans: gs.q.ans, got: '–' }); kbNew(gs); render(); return; }
    if (gs.typed.length >= 4) return; gs.typed += v; const want = String(gs.q.ans);
    if (gs.typed === want) { gs.score++; gs.n++; beep(true); kbNew(gs); render(); return; }
    if (gs.typed.length >= want.length) { gs.n++; beep(false); gs.wrong.push({ txt: gs.q.txt, ans: gs.q.ans, got: gs.typed }); gs.flash = gs.q; render(); setTimeout(() => { if (gameState !== gs || gs.phase !== 'play') return; gs.flash = null; kbNew(gs); render(); }, 900); return; }
    render();
  }
  function kbView(k, gs) {
    const title = '✖️ Kali-Bagi Kilat';
    if (gs.phase === 'intro') {
      const rec = (m, x) => k.games['kb-' + m + x] || 0;
      return `${topbar(title, 'tabMain')}<div class="stack center"><div class="card stack"><div class="result-big">✖️➗</div><h2>60 detik, ketik jawabannya secepat mungkin!</h2><p class="muted" style="margin:0">Jawaban benar langsung lanjut ke soal berikutnya. Soal tidak diulang dalam satu permainan.</p></div>
        <div class="card stack" style="text-align:left"><b>Jenis soal</b><div class="chips wrap">${[['kali', '✖️ Perkalian'], ['bagi', '➗ Pembagian'], ['campur', '🔀 Campur']].map(([v, n]) => `<button class="chip ${gs.mode === v ? 'on' : ''}" data-act="kbMode" data-v="${v}">${n}</button>`).join('')}</div>
        <b>Angka</b><div class="chips wrap">${[10, 20].map((x) => `<button class="chip ${gs.max === x ? 'on' : ''}" data-act="kbMax" data-v="${x}">1–${x}</button>`).join('')}</div>
        <div class="small muted">Rekor ${gs.mode === 'kali' ? 'perkalian' : gs.mode === 'bagi' ? 'pembagian' : 'campur'} 1–${gs.max}: <b>${rec(gs.mode, gs.max)}</b></div></div>
        <button class="btn" data-act="kbGo">Mulai!</button></div>`;
    }
    if (gs.phase === 'end') return `${topbar(title, 'tabMain')}<div class="stack center"><div class="card stack"><div class="result-big">${gs.record ? '🏆' : '🏁'}</div><h2>Benar ${gs.score} dari ${gs.n}</h2><p class="muted" style="margin:0">${gs.record ? '🎉 Rekor baru!' : `Rekor: ${k.games['kb-' + gs.mode + gs.max] || 0}`} · +${gs.xpGot} XP</p></div>
      ${gs.wrong.length ? `<div class="card stack" style="text-align:left"><h3>📌 Hafalkan ini</h3><div class="kb-wrong">${gs.wrong.slice(0, 12).map((w) => `<span>${w.txt} = <b>${w.ans}</b></span>`).join('')}</div></div>` : ''}
      <button class="btn" data-act="kbGo">Main lagi</button><button class="btn secondary" data-act="kbIntro">Ganti jenis soal</button><button class="btn ghost" data-act="tabMain">Kembali</button></div>`;
    const f = gs.flash;
    return `${topbar(title, 'tabMain', `<span class="pill">✅ ${gs.score}</span>`)}<div class="stack center"><div class="timer" id="timer">${gs.left}</div>
      <div class="card kb-q ${f ? 'no' : ''}"><div class="question" style="font-size:38px">${f ? `${f.txt} = <span style="color:var(--good-ink)">${f.ans}</span>` : `${gs.q.txt} = <span class="kb-typed">${gs.typed || '?'}</span>`}</div></div>
      <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-act="kbKey" data-v="${n}">${n}</button>`).join('')}<button data-act="kbKey" data-v="skip" style="font-size:15px">Lewati</button><button data-act="kbKey" data-v="0">0</button><button data-act="kbKey" data-v="del">⌫</button></div></div>`;
  }
  document.addEventListener('keydown', (ev) => { const gs = gameState; if (!gs || gs.id !== 'kalibagi' || gs.phase !== 'play' || view.name !== 'game') return; if (/^[0-9]$/.test(ev.key)) kbKey(ev.key); else if (ev.key === 'Backspace') kbKey('del'); });

  // ----- tampilan orang tua: Materi, Jadwal Tes, isi topik -----
  function parentMateri() {
    if (!S.kids.length) return '<div class="card">Belum ada profil anak.</div>';
    const k = S.kids.find((x) => x.id === view.kidId) || S.kids[0];
    if (view.msub === 'jadwal') return parentJadwal();
    if (view.msub === 'topic') return parentTopic(k);
    const hid = hiddenFor(k); const ex = tkaExam(); const up = examsFor(k).filter((e) => e.start && daysTo(e.end || e.start) >= 0).sort((a, b) => a.start.localeCompare(b.start))[0];
    const jline = [k.grade >= 6 ? (ex && ex.start ? `TKA SD ${hLabel(ex.start)}` : 'TKA SD belum diatur') : '', up ? `${up.title} ${hLabel(up.start)}` : '', S.cfg.aoMonthly !== false ? 'Asah Otak tiap tgl 1' : ''].filter(Boolean).join(' · ') || 'Belum ada jadwal';
    const row = (key, id, t) => `<button class="tr" data-act="pmTopic" data-id="${id}"><span class="grow">${t.icon} ${esc(t.title || t.name)}${hid.has(id) ? ' <span class="st st-hid">disembunyikan</span>' : ''}</span>${statusPill(k, key)}<span aria-hidden="true">›</span></button>`;
    const tl = tkaList(k, true); const la = lastAo(k);
    return `<div class="chips">${S.kids.map((x) => `<button class="chip ${x.id === k.id ? 'on' : ''}" data-act="pkid" data-v="${x.id}">${x.avatar} ${esc(x.name)} · kelas ${x.grade}</button>`).join('')}</div>
      <button class="list-item" data-act="pmJadwal" style="background:#FFF1E2;box-shadow:none"><span class="ico" style="background:#fff">📅</span><span class="meta"><h3>Jadwal Tes</h3><span class="small muted">${esc(jline)}</span></span>›</button>
      ${tkaFor(k) ? `<div class="card"><div class="row between"><h3>🎯 ${tkaName(k)}</h3><span class="small muted" style="font-weight:800">${tl.length} topik · ${tl.filter((t) => topicStat(k, 'tka:' + t.id).best >= 80).length} dikuasai</span></div>
        ${['bil', 'geo', 'data', 'bin'].map((dom) => { const ts = tl.filter((t) => t.dom === dom); return ts.length ? `<div class="tr-head">${LT.DOMS[dom][0]} ${LT.DOMS[dom][1]}</div>${ts.map((t) => row('tka:' + t.id, t.id, t)).join('')}` : ''; }).join('')}</div>` : `<div class="card small muted">🎯 Materi TKA muncul mulai kelas 4.</div>`}
      <div class="card"><div class="row between"><h3>🧠 Asah Otak</h3><span class="small muted" style="font-weight:800">${la ? `tes terakhir ${la.tot}/40` : 'belum ada tes'}</span></div>
        ${la ? `<div class="ao-tiles">${LT.AO.map((s) => `<div style="background:${s.color}"><b>${la[AO_KEY[s.id]] || 0}</b><span>${s.name}</span></div>`).join('')}</div><div class="small muted" style="margin:6px 0">Skor tes terakhir per jenis (dari 10)</div>` : ''}
        ${AO_ALL.map((s) => row('ao:' + s.id, s.id, s)).join('')}</div>
      <div class="card"><div class="row between"><h3>📘 Pelajaran kelas ${k.grade}</h3><span class="small muted" style="font-weight:800">${C.SUBJECTS.length} mapel</span></div>
        ${C.SUBJECTS.map((s) => `<div class="tr"><span class="grow">${s.icon} ${s.name} · ${topicsOf(s.id, k.grade).length} topik</span><b class="small">${Math.round(subjProgress(k, s.id, k.grade) * 100)}%</b></div>`).join('')}</div>
      ${parentPacks()}`;
  }
  function parentTopic(k) {
    const id = view.mt; const isAo = id.startsWith('ao-'); const t = isAo ? aoSub(id) : tkaTopic(id); if (!t) { view.msub = null; return parentMateri(); }
    const key = (isAo ? 'ao:' : 'tka:') + id; const st = topicStat(k, key); const hid = hiddenFor(k).has(id); const tab = view.ptt || 'kartu';
    let body = '';
    if (tab === 'kartu') body = t.cards.map((c, i) => `<div class="card"><b>${i + 1} · ${rt(c.t)}</b><div class="small" style="white-space:pre-line;margin-top:4px;line-height:1.5">${rt(c.b)}</div></div>`).join('');
    else if (tab === 'soal') {
      if (!view.samples || view.samplesFor !== id + k.id) {
        let qs;
        if (!isAo && t.dom === 'bin') { const pool = LT.TEKS.filter((x) => x.tipe === t.tipe && x.lv <= Math.max(4, k.grade)); qs = LT.teksQs(pick(pool)).map((q) => prepQ(q)); }
        else { const g = isAo ? k.grade : tkaGradeG(k); qs = [0, 1, 2].map(() => prepQ(t.gen(g))); }
        view.samples = qs; view.samplesFor = id + k.id;
      }
      const qs = view.samples;
      body = `${qs[0] && qs[0].bacaan ? `<details class="card bacaan"><summary>📖 ${esc(qs[0].judul)}</summary><div class="bacaan-teks">${esc(qs[0].bacaan)}</div></details>` : ''}
        ${qs.map((q, i) => `<div class="card stack sample"><b>${i + 1}. ${rt(q.q)}</b>${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
          ${q.kind === 'pg' ? `<div class="${q.optHtml ? 'opts fig' : 'sample-opts'}">${q.options.map((o) => `<div class="${o === q.answer ? 'ok' : ''}">${q.optHtml ? o : rt(o)}${o === q.answer ? ' ✓' : ''}</div>`).join('')}</div>`
            : q.kind === 'pgk' ? `<div class="sample-opts">${q.items.map((x) => `<div class="${x.ok ? 'ok' : ''}">${x.ok ? '☑' : '☐'} ${rt(x.t)}</div>`).join('')}</div>`
              : `<div class="sample-opts">${q.rows.map((r) => `<div>${rt(r.t)} → <b>${r.ok ? 'Benar' : 'Salah'}</b></div>`).join('')}</div>`}
          <div class="small muted">💡 ${rt(q.explain)}</div></div>`).join('')}
        <button class="btn secondary" data-act="pmSamples">🔄 Contoh lain</button>
        <p class="small muted" style="margin:0">Ini contoh. Soal yang keluar di HP ${esc(k.name)} selalu berbeda dan tidak diulang.</p>`;
    } else {
      const logs = k.log.filter((l) => l.tid === key || (isAo && l.tid === 'aotest')).slice(0, 10); const miss = (k.tkMiss || {})[key] || [];
      body = `<div class="card stack"><h3>Riwayat latihan</h3>${logs.length ? logs.map((l) => `<div class="small">• ${new Date(l.at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} — ${esc(l.title)}: ${l.score}/${l.total}${l.mode === 'ujian' ? ' (tes)' : ' ' + '★'.repeat(l.stars || 0)}</div>`).join('') : '<div class="small muted">Belum ada latihan.</div>'}</div>
        <div class="card stack"><h3>Soal yang terakhir salah</h3>${miss.length ? miss.map((m) => `<div class="small miss"><b>${esc(m.q)}</b><br>${esc(k.name)} menjawab: ${esc(m.p)} · Kunci: <b>${esc(m.a)}</b></div>`).join('') : '<div class="small muted">Belum ada catatan soal salah.</div>'}</div>`;
    }
    return `<div class="card row" style="background:#FFF1E2;box-shadow:none"><span style="font-size:32px">${k.avatar}</span><div class="grow"><b>${esc(k.name)} · ${st.tried ? `${st.acc}% benar` : 'belum dicoba'}</b><div class="small muted">${st.n ? `${st.n}x latihan · terakhir ${ago(st.at)}` : 'Belum ada latihan'}${st.best ? ` · terbaik ${st.best}%` : ''}</div></div></div>
      <h2 style="margin:0">${t.icon} ${esc(t.title || t.name)}</h2>
      <div class="seg">${[['kartu', 'Kartu materi'], ['soal', 'Contoh soal'], ['riwayat', 'Riwayat']].map(([v, n]) => `<button class="${tab === v ? 'on' : ''}" data-act="pmTab" data-v="${v}">${n}</button>`).join('')}</div>
      ${body}
      <button class="btn" data-act="pmTask">📝 Jadikan tugas untuk ${esc(k.name)}</button>
      <button class="btn secondary" data-act="pmHide">${hid ? `👀 Tampilkan lagi di HP ${esc(k.name)}` : `🙈 Sembunyikan dari HP ${esc(k.name)}`}</button>`;
  }
  function parentJadwal() {
    const ed = view.jedit; const six = S.kids.filter((k) => k.grade >= 6);
    const ex = tkaExam() || { id: 'tka', kind: 'tka', title: 'TKA SD', start: '', end: '' };
    const fields = (e, isNew) => `<div class="jform">${isNew || e.kind === 'custom' ? `<label class="fl">Nama tes<input id="jTitle" value="${esc(e.title || '')}" placeholder="mis. Ujian Semester 2" maxlength="40"></label>
        <div class="fl">Untuk<div class="chips wrap">${S.kids.map((k) => `<label class="chip ${(e.kids || []).includes(k.id) ? 'on' : ''}"><input type="checkbox" data-jk="${k.id}" ${(e.kids || []).includes(k.id) ? 'checked' : ''} hidden> ${k.avatar} ${esc(k.name)}</label>`).join('')}</div><span class="small muted">Tidak dipilih = semua anak</span></div>` : ''}
      <label class="fl">Hari pertama<input type="date" id="jStart" value="${esc(e.start || '')}"></label>
      <label class="fl">Hari terakhir<input type="date" id="jEnd" value="${esc(e.end || '')}"></label>
      ${e.kind === 'tka' ? '<div class="small muted">Sesuaikan dengan pengumuman resmi Kemendikdasmen atau sekolah. TKA SD 2026 berlangsung 20–30 April.</div>' : ''}
      <div class="row"><button class="btn sm" data-act="jSave" data-id="${esc(e.id || 'new')}">Simpan</button><button class="btn secondary sm" data-act="jCancel">Batal</button></div>
      ${e.kind === 'custom' && !isNew ? `<button class="btn ghost" data-act="jDel" data-id="${esc(e.id)}">${view.confirmJ === e.id ? 'Ketuk lagi untuk menghapus' : 'Hapus jadwal ini'}</button>` : ''}</div>`;
    const item = (e, bg, sub, fallback) => { const open = ed === e.id; return `<div class="card stack ${open ? 'open-edit' : ''}"><div class="row">${dateBox(e.start, bg, fallback)}<div class="grow" style="min-width:0"><b>${esc(e.title)}</b><div class="small muted">${sub}</div>${e.start ? `<div class="small" style="font-weight:800">${daysTo(e.start) > 0 ? 'H-' + daysTo(e.start) : daysTo(e.end || e.start) >= 0 ? 'Sedang berlangsung' : 'Sudah lewat'}${e.end && e.end !== e.start ? ` · sampai ${fmtDate(e.end)}` : ''}</div>` : fallback ? `<div class="small" style="font-weight:800;color:#7A4A12">Belum diatur · ${fallback[2]}</div>` : ''}</div><button class="pill" data-act="${open ? 'jCancel' : 'jEdit'}" data-id="${esc(e.id)}">${open ? 'Tutup' : 'Ubah'}</button></div>${open ? fields(e) : ''}</div>`; };
    const kidsTxt = (e) => (!e.kids || !e.kids.length ? 'semua anak' : e.kids.map((id) => { const k = S.kids.find((x) => x.id === id); return k ? k.avatar + ' ' + esc(k.name) : ''; }).join(' · '));
    const customs = (S.cfg.exams || []).filter((e) => e.kind === 'custom');
    const live = customs.filter((e) => !e.start || daysTo(e.end || e.start) >= 0); const past = customs.filter((e) => e.start && daysTo(e.end || e.start) < 0);
    const packs = allPacks();
    const nx = new Date(); nx.setMonth(nx.getMonth() + 1, 1);
    return `<p class="small muted" style="margin:0">Tanggal ini muncul sebagai hitung mundur di beranda anak.</p>
      ${item(Object.assign({}, ex, { id: 'tka' }), '#FFF1E2', `${six.length ? six.map((k) => k.avatar + ' ' + esc(k.name)).join(' · ') : 'anak kelas 6'} · Matematika & B. Indonesia`, ['APR', '2027', 'perkiraan April'])}
      ${live.map((e) => item(e, '#DCE7FF', kidsTxt(e))).join('')}
      ${packs.map((p) => `<div class="card stack"><div class="row">${dateBox(p.start, '#E2F4EA')}<div class="grow"><b>${esc(p.title)}</b><div class="small muted">Paket sekolah · level ${p.level}</div></div></div><div class="jform"><label class="fl">Mulai<input type="date" data-pdate="${esc(p.id)}" data-k="start" value="${esc(p.start || '')}"></label><label class="fl">Selesai<input type="date" data-pdate="${esc(p.id)}" data-k="end" value="${esc(p.end || '')}"></label></div></div>`).join('')}
      <div class="card row">${dateBox(dstr(nx), '#ECE8FF')}<div class="grow"><b>Tes Asah Otak bulanan</b><div class="small muted">semua anak · otomatis tiap tanggal 1–7</div></div><button class="pill" data-act="jAo">${S.cfg.aoMonthly !== false ? 'Nyala ✓' : 'Mati'}</button></div>
      ${ed === 'new' ? `<div class="card stack open-edit"><b>+ Jadwal tes baru</b>${fields({ id: 'new', kind: 'custom', kids: [] }, true)}</div>` : `<button class="list-item" data-act="jEdit" data-id="new"><span class="ico" style="background:#F1EFF8">＋</span><span class="meta"><h3>Tambah jadwal tes</h3><span class="small muted">Tryout sekolah, ujian semester, seleksi SMP</span></span>›</button>`}
      ${past.length ? `<div class="card stack" style="background:#E2F4EA;box-shadow:none"><b>Sudah lewat</b>${past.map((e) => `<div class="small">${esc(e.title)} · ${fmtDate(e.start)} <button class="linkbtn" data-act="jDel" data-id="${esc(e.id)}">${view.confirmJ === e.id ? 'yakin hapus?' : 'hapus'}</button></div>`).join('')}</div>` : ''}`;
  }

  // ---------- v1.9: halaman topik (materi → latihan → uji), beranda rapi, hadiah berkategori ----------
  const UJI_LEN = 15;
  function topicDesc(v) {
    if (!v) return null;
    if (v.src === 'tka') { const t = tkaTopic(v.t); if (!t) return null; return { key: 'tka:' + t.id, title: t.title, icon: t.icon, color: t.dom === 'bin' ? '#FFD6E0' : '#DCE7FF', cards: t.cards, head: `🎯 ${LT.DOMS[t.dom][1]}`, back: 'tabTka', subj: 'tka', make: () => makeTkaSession(t.id), uji: () => { const k = kid(); return t.dom === 'bin' ? drawTeks(k, t.tipe, 3) : drawGen(k, 'tka:' + t.id, () => t.gen(tkaGradeG(k)), UJI_LEN); } }; }
    if (v.src === 'ao') { const s = aoSub(v.t); if (!s) return null; return { key: 'ao:' + s.id, title: s.name, icon: s.icon, color: s.color, cards: s.cards, head: '🧠 Asah Otak', back: 'tabAsah', subj: 'asah', make: () => makeAoSession(s.id), uji: () => { const k = kid(); return drawGen(k, 'ao:' + s.id, () => s.gen(k.grade), UJI_LEN); } }; }
    const s = subj(v.s); const t = s && findTopic(v.s, v.g, v.t); if (!t) return null;
    return { key: t.id, title: t.title, icon: t.icon, color: s.color, cards: t.learn.map((c) => ({ t: c.t, b: c.b })), head: `${s.icon} ${s.name} · kelas ${v.g}`, back: 'topikToMateri', subj: v.s, g: v.g, lang: t.lang, make: () => makeTopicSession(v.s, v.g, v.t),
      uji: () => { const qs = []; const seen = new Set(); let guard = 0; while (qs.length < UJI_LEN && guard++ < 120) { const q = t.gen.call(t); const key = q.q + '|' + q.answer + '|' + (q.visual || '').length; if (seen.has(key) && guard < 100) continue; seen.add(key); qs.push(q); } return qs; } };
  }
  const retOf = (v) => ({ src: v.src, s: v.s, g: v.g, t: v.t });
  function wbList(k, key) { return ((S.wbank[k.id] || {})[key]) || []; }
  const wbSig = (q) => plain(q.q) + '|' + plain(q.answer || '');
  function wbAdd(ss, q) {
    if (ss.packId || q.type === 'es') return; const key = q.tk || ss.key; if (!key || key.startsWith('tkaTry') || key === 'aotest') { if (!q.tk) return; }
    const k = kid(); const m = S.wbank[k.id] || (S.wbank[k.id] = {}); const arr = m[q.tk || key] || (m[q.tk || key] = []);
    if (arr.some((x) => wbSig(x) === wbSig(q))) return; arr.unshift(Object.assign({}, q)); arr.splice(10);
  }
  function wbDel(ss, q) { if (!ss.ulang) return; const k = kid(); const m = S.wbank[k.id] || {}; const key = q.tk || ss.key; if (m[key]) m[key] = m[key].filter((x) => wbSig(x) !== wbSig(q)); }
  function startTopik(mode, v) {
    const D = topicDesc(v); const k = kid(); if (!D) return; let ss;
    if (mode === 'latihan') ss = D.make();
    else if (mode === 'uji') ss = baseSession({ mode: 'latihan', uji: true, key: D.key, subj: D.subj, g: D.g, title: 'Uji topik · ' + D.title, icon: D.icon, lang: D.lang || 'id', qs: D.uji(), retry: { type: 'topik' } });
    else { const qs = wbList(k, D.key).map((q) => Object.assign({}, q)); if (!qs.length) return toast('Tidak ada soal yang salah 🎉'); ss = baseSession({ mode: 'latihan', ulang: true, key: D.key, subj: D.subj, g: D.g, title: 'Ulangi yang salah · ' + D.title, icon: D.icon, lang: D.lang || 'id', qs: shuffle(qs), retry: { type: 'topik' } }); }
    ss.ret = retOf(v); ss.tmode = mode; session = ss; go('quiz');
  }
  VIEWS.topik = () => {
    const k = kid(); if (!k) return VIEWS.who(); const D = topicDesc(view); if (!D) return VIEWS.materi();
    const p = k.progress[D.key] || {}; const seri = p.attempts || 0; const wrong = wbList(k, D.key); const best = Math.max(p.bestPct || 0, p.uji || 0);
    const logs = k.log.filter((l) => l.tid === D.key && l.mode === 'latihan').slice(0, 4); const ujiOpen = seri >= 3; const mastered = (p.uji || 0) >= 80;
    const dd = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    return `${topbar(esc(D.title), D.back === 'topikToMateri' ? 'topikToMateri' : D.back)}
    <div class="stack">
      <div class="small muted" style="font-weight:800">${D.head}</div>
      <div class="card row" style="background:#FFF1E2;box-shadow:none"><span style="font-size:30px">${mastered ? '🏅' : '⭐'}</span><div class="grow"><b>${seri ? `Terbaik ${best}% · ${seri} seri selesai` : 'Belum mulai latihan'}</b><div class="small muted">${mastered ? 'Topik ini sudah DIKUASAI! 🎉' : ujiOpen ? 'Uji topik sudah terbuka. Dapatkan ≥ 80% supaya "Dikuasai".' : `Selesaikan ${3 - seri} seri latihan lagi untuk membuka Uji topik.`}</div></div></div>
      <div class="row between"><h2 style="margin:0">📇 1. Baca materi</h2><span class="small muted">${D.cards.length} kartu</span></div>
      <div class="kc-row">${D.cards.map((c) => `<div class="kc" style="background:${D.color}"><b>${rt(c.t)}</b><div>${rt(String(c.b).slice(0, 80))}${String(c.b).length > 80 ? '…' : ''}</div></div>`).join('')}</div>
      <button class="btn secondary" data-act="topikLearn">Baca kartu materi</button>
      <div class="row between" style="margin-top:4px"><h2 style="margin:0">✏️ 2. Latihan soal</h2><span class="small muted">soal selalu baru</span></div>
      <div class="card stack">
        <button class="btn" data-act="topikGo" data-v="latihan">Latihan seri ${seri + 1} · ${D.subj === 'tka' && view.src === 'tka' && tkaTopic(view.t).dom === 'bin' ? '2 bacaan' : '10 soal'}</button>
        ${logs.length ? `<div>${logs.map((l, i) => `<div class="sr"><span class="grow"><b>Seri ${Math.max(1, seri - i)}</b> · ${dd(l.at)}</span><span>${l.score}/${l.total}</span><span class="stars">${starsTxt(l.stars || 0)}</span></div>`).join('')}</div>` : ''}
        ${wrong.length ? `<button class="btn secondary" data-act="topikGo" data-v="ulang">🔁 Ulangi ${wrong.length} soal yang salah</button>` : ''}
      </div>
      ${ujiOpen ? `<button class="list-item" data-act="topikGo" data-v="uji" style="background:#ECE8FF;box-shadow:none"><span class="ico" style="background:#fff">🏁</span><span class="meta"><h3>3. Uji topik · ${UJI_LEN} soal</h3><span class="small muted">${p.uji ? `Nilai uji terbaik ${p.uji}` : 'Tanpa tips. Dapat ≥ 80% → lencana Dikuasai'}</span></span>›</button>`
        : `<div class="list-item" style="background:#F1EFF8;box-shadow:none;opacity:.8"><span class="ico" style="background:#fff">🏁</span><span class="meta"><h3>3. Uji topik · ${UJI_LEN} soal</h3><span class="small muted">Terbuka setelah 3 seri latihan</span></span>🔒</div>`}
      ${footer()}
    </div>`;
  };

  // ----- beranda -----
  function weekSummary(k) {
    const since = Date.now() - 7 * 864e5; const ls = k.log.filter((l) => l.at >= since);
    const days = new Set(ls.map((l) => dstr(new Date(l.at)))).size; const tot = ls.reduce((a, l) => a + (l.total || 0), 0); const sc = ls.reduce((a, l) => a + (l.score || 0), 0);
    const left = tasksFor(k.id).filter((t) => taskDone(k, t) < t.target).length;
    let txt = days ? `Kamu belajar ${days} hari minggu ini${tot ? ` dengan ${Math.round(sc / tot * 100)}% jawaban benar` : ''}.` : 'Minggu ini belum ada latihan. Yuk mulai dari "Hari ini" di bawah!';
    if (left) txt += ` Tinggal ${left} tugas lagi, semangat!`; else if (days && tasksFor(k.id).length) txt += ' Semua tugas sudah beres, hebat! 🎉';
    return txt;
  }
  function rewardNudge(k) {
    const rs = rewardsFor(k).filter((r) => !rewardUsed(k, r)); if (!rs.length) return '';
    const av = xpAvail(k); const can = rs.filter((r) => r.cost <= av); const next = rs.filter((r) => r.cost > av).sort((a, b) => a.cost - b.cost)[0];
    if (can.length) { const top = can.sort((a, b) => b.cost - a.cost)[0]; return `<button class="nudge can" data-act="goHadiah"><span style="font-size:26px">🎁</span><span class="grow"><b>Bisa tukar ${can.length} hadiah!</b><span class="small">misalnya ${esc(top.emoji || '🎁')} ${esc(top.name)}</span></span><span class="pill" style="background:var(--ink);color:#fff">Tukar</span></button>`; }
    if (!next) return '';
    return `<button class="nudge" data-act="goHadiah"><span style="font-size:26px">${esc(next.emoji || '🎁')}</span><span class="grow"><b>Tinggal ${next.cost - av} XP lagi</b><span class="small">untuk ${esc(next.name)}</span><span class="bar"><i style="width:${Math.round(av / next.cost * 100)}%;background:#F7A8C4"></i></span></span><span class="pill">Lihat</span></button>`;
  }
  function todayCard(k) {
    const rows = []; const pack = kidPack(k);
    tasksFor(k.id).filter((t) => taskDone(k, t) < t.target).sort((a, b) => String(a.due || '9').localeCompare(String(b.due || '9'))).slice(0, 4).forEach((t) => { const dl = dueLabel(t.due); const ic = t.type === 'tka' ? '🎯' : t.type === 'asah' ? '🧠' : t.type === 'buku' ? '📘' : t.type === 'bebas' ? '📝' : '✏️';
      rows.push(`<div class="next-row"><span class="ico-sm" style="background:#DCE7FF">${ic}</span><div class="grow"><b>${esc(t.title)}</b><div class="small muted">${[t.by ? 'dari ' + esc(t.by) : 'tugas', t.target > 1 ? `${taskDone(k, t)}/${t.target}` : '', dl].filter(Boolean).join(' · ')}</div></div><button class="pill" data-act="doTask" data-id="${t.id}" style="background:var(--ink);color:#fff">${t.type === 'bebas' ? 'Selesai' : 'Kerjakan'}</button></div>`); });
    const ex = tkaExam(); if (k.grade >= 6 && ex && ex.start && daysTo(ex.start) >= 0 && daysTo(ex.start) <= 60) rows.push(`<div class="next-row"><span class="ico-sm" style="background:#FFF1E2">🎯</span><div class="grow"><b>TKA SD</b><div class="small muted">${fmtDate(ex.start)}</div></div><span class="hpill">H-${daysTo(ex.start)}</span></div>`);
    if (pack && pack.start && daysTo(pack.end || pack.start) >= 0 && daysTo(pack.start) <= 30) rows.push(`<div class="next-row"><span class="ico-sm" style="background:#E2F4EA">📦</span><div class="grow"><b>${esc(pack.title)}</b><div class="small muted">${daysTo(pack.start) > 0 ? fmtDate(pack.start) : 'sedang berlangsung'}</div></div><button class="pill" data-act="tab" data-v="ujian">Latih</button></div>`);
    const ner = nextExamRow(k); if (ner) rows.push(ner);
    const now = new Date(); if (S.cfg.aoMonthly !== false && now.getDate() <= 7 && !(k.ao || []).some((r) => new Date(r.at).getMonth() === now.getMonth() && new Date(r.at).getFullYear() === now.getFullYear())) rows.push(`<div class="next-row"><span class="ico-sm" style="background:#E2F4EA">🗓️</span><div class="grow"><b>Tes Asah Otak bulanan</b><div class="small muted">40 soal · 30 menit</div></div><button class="pill" data-act="aoTest">Mulai</button></div>`);
    const dn = k.daily === today();
    rows.push(`<div class="next-row"><span class="ico-sm" style="background:#ECE8FF">🧠</span><div class="grow"><b>Tantangan Asah Otak</b><div class="small muted">${dn ? 'Sudah selesai hari ini ✅' : '5 soal · bonus +20 XP'}</div></div>${dn ? '' : '<button class="pill" data-act="aoDaily">Mulai</button>'}</div>`);
    return `<div class="card stack today">${rows.join('')}</div>`;
  }
  function continueCard(k) {
    let v = null; let sub = '';
    for (const l of k.log) {
      if (l.mode !== 'latihan' || !l.tid) continue;
      if (l.tid.startsWith('tka:') && tkaTopic(l.tid.slice(4))) { v = { src: 'tka', t: l.tid.slice(4) }; break; }
      if (l.tid.startsWith('ao:') && aoSub(l.tid.slice(3))) { v = { src: 'ao', t: l.tid.slice(3) }; break; }
      if (!l.packId && l.subj && subj(l.subj) && l.g && findTopic(l.subj, l.g, l.tid)) { v = { src: 'c', s: l.subj, g: l.g, t: l.tid }; break; }
    }
    if (!v) { const s0 = C.SUBJECTS[0]; const t0 = topicsOf(s0.id, k.grade)[0]; if (!t0) return ''; v = { src: 'c', s: s0.id, g: k.grade, t: t0.id }; sub = 'Mulai dari sini'; }
    const D = topicDesc(v); if (!D) return ''; const p = k.progress[D.key] || {};
    if (!sub) sub = `Latihan seri ${(p.attempts || 0) + 1}${p.bestPct ? ` · terbaik ${Math.max(p.bestPct || 0, p.uji || 0)}%` : ''}`;
    return `<h2 class="sec">▶️ Lanjutkan belajar</h2><button class="list-item" data-act="openTopik" data-src="${v.src}" data-s="${v.s || ''}" data-g="${v.g || ''}" data-t="${v.t}"><span class="ico" style="background:${D.color}">${D.icon}</span><span class="meta"><h3>${esc(D.title)}</h3><span class="small muted">${esc(D.head.replace(/^\S+ /, ''))} · ${sub}</span></span>›</button>`;
  }
  function goGrid(k) {
    const T = [['materi', '📚 Materi', 'Pelajaran sekolah per kelas', '#DCE7FF']].concat(tkaFor(k) ? [['tka', '🎯 TKA', k.grade >= 6 ? 'Siap-siap tes kelas 6' : 'Pemanasan tes kelas 6', '#FFF1E2']] : [], [['asah', '🧠 Asah Otak', 'Teka-teki logika & trik hitung', '#ECE8FF'], ['main', '🎮 Main', 'Game & tukar hadiah', '#E2F4EA']]);
    return `<div class="grid2">${T.map(([v, n, d, c]) => `<button class="go-tile" data-act="tab" data-v="${v}" style="background:${c}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>`;
  }

  // ----- hadiah berkategori (kategori & info tambahan disimpan di S.cfg, ikut sinkron keluarga) -----
  const RCAT_DEF = [{ id: 'santai', emoji: '🛋️', name: 'Waktu santai' }, { id: 'keluarga', emoji: '👨‍👩‍👧‍👦', name: 'Keluarga' }, { id: 'jajan', emoji: '🍦', name: 'Jajan & barang' }, { id: 'spesial', emoji: '🌟', name: 'Spesial' }];
  const RCAT_COL = ['#E3D7FF', '#C9F2D9', '#FFE7C7', '#FFD6E0', '#DCE7FF', '#E2F4EA', '#FFF1E2', '#F1EFF8'];
  const REWARD_SEED = [['santai', '🎮', 'Main game 30 menit', 200], ['santai', '📺', 'Nonton kartun 1 episode', 150], ['santai', '🛌', 'Tidur 30 menit lebih malam (hari libur)', 300],
    ['keluarga', '🏖️', 'Liburan keluarga ke pantai', 3000], ['keluarga', '🍕', 'Makan malam di luar, pilih tempatnya', 1200], ['keluarga', '🎬', 'Nonton bioskop bareng', 1500], ['keluarga', '🚲', 'Bersepeda bareng Daddy', 400],
    ['jajan', '🍦', 'Es krim', 250], ['jajan', '📚', 'Buku cerita baru', 900], ['jajan', '✏️', 'Alat tulis lucu', 500],
    ['spesial', '🍳', 'Pilih menu sarapan hari Minggu', 350], ['spesial', '🎁', 'Kejutan spesial', 2000],
    ['hobi', '⚽', 'Sepatu bola baru', 4000], ['hobi', '🏊', 'Berenang Sabtu sore', 600]];
  const rmeta = (r) => (S.cfg.rmeta || {})[r.id] || {};
  function rewardCats() {
    const over = S.cfg.rcats || [];
    const list = RCAT_DEF.map((c) => Object.assign({}, c, over.find((o) => o.id === c.id) || {})).concat(over.filter((o) => !RCAT_DEF.some((c) => c.id === o.id))).filter((c) => !c.del);
    const ids = new Set(list.map((c) => c.id)); if (S.remote.rewards.some((r) => !ids.has(rmeta(r).cat))) list.push({ id: 'lain', emoji: '🎁', name: 'Lainnya' });
    list.forEach((c, i) => { c.color = RCAT_COL[i % RCAT_COL.length]; }); return list;
  }
  const catOf = (r, cats) => { const c = rmeta(r).cat; return (cats || rewardCats()).some((x) => x.id === c && x.id !== 'lain') ? c : 'lain'; };
  const rewardsFor = (k) => S.remote.rewards.filter((r) => r.active !== false && (!(rmeta(r).kids || []).length || rmeta(r).kids.includes(k.id)));
  const rewardUsed = (k, r) => !!rmeta(r).once && S.remote.redemptions.some((x) => x.kidId === k.id && x.rewardId === r.id && x.status !== 'ditolak');
  function seedRewards() {
    if (S.cfg.rSeeded || isKidPhone()) return; const have = new Set(S.remote.rewards.map((r) => String(r.name).toLowerCase())); const meta = Object.assign({}, S.cfg.rmeta || {});
    if (!(S.cfg.rcats || []).some((c) => c.id === 'hobi')) S.cfg.rcats = (S.cfg.rcats || []).concat([{ id: 'hobi', emoji: '⚽', name: 'Hobi' }]);
    REWARD_SEED.forEach(([cat, e, n, c]) => { if (have.has(n.toLowerCase())) return; const id = uid(); queueOp('saveReward', { id, name: n, emoji: e, cost: c, active: true }); meta[id] = { cat }; });
    S.cfg.rmeta = meta; S.cfg.rSeeded = true; pushCfg();
  }
  function kidRewards(k) {
    const av = xpAvail(k); const cats = rewardCats(); const rs = rewardsFor(k); const mine = S.remote.redemptions.filter((r) => r.kidId === k.id).sort((a, b) => b.at - a.at).slice(0, 4); const pend = mine.filter((r) => r.status === 'menunggu').length;
    if (!rs.length) return `<div class="card small muted">🎁 Belum ada hadiah. Nanti ${esc(caller())} bisa menambahkan hadiah yang bisa ditukar dengan XP.</div>`;
    const withItems = cats.map((c) => Object.assign({}, c, { items: rs.filter((r) => catOf(r, cats) === c.id) })).filter((c) => c.items.length);
    const open = withItems.find((c) => c.id === view.rc);
    return `<div class="card row" style="background:#FFF1E2;box-shadow:none"><span style="font-size:30px">⭐</span><div class="grow"><b style="font-size:17px">${av} XP bisa ditukar</b><div class="small muted">${pend ? `${pend} hadiah menunggu persetujuan ${esc(caller())}` : 'Kumpulkan XP dari latihan dan tugas'}</div></div></div>
      <h2 style="margin:0">Pilih kategori</h2>
      <div class="grid2">${withItems.map((c) => `<button class="rcat ${open && open.id === c.id ? 'on' : ''}" data-act="rcPick" data-v="${esc(c.id)}" style="background:${c.color}"><span style="font-size:26px">${esc(c.emoji)}</span><b>${esc(c.name)}</b><span class="small">${c.items.length} hadiah</span></button>`).join('')}</div>
      ${open ? `<div class="row between"><h2 style="margin:0">${esc(open.emoji)} ${esc(open.name)}</h2><button class="pill" data-act="rcPick" data-v="">Tutup</button></div>
        <div class="card stack">${open.items.slice().sort((a, b) => a.cost - b.cost).map((r) => { const used = rewardUsed(k, r); const can = av >= r.cost && !used; const conf = view.confirmR === r.id; return `<div class="row"><span style="font-size:26px">${esc(r.emoji || '🎁')}</span><div class="grow"><b>${esc(r.name)}</b><div class="small muted">${r.cost} XP${used ? ' · sudah ditukar' : can ? '' : ` · kurang ${r.cost - av} XP`}${rmeta(r).once && !used ? ' · sekali saja' : ''}</div></div><button class="pill" data-act="redeem" data-id="${r.id}" ${can ? 'style="background:var(--ink);color:#fff"' : 'disabled style="opacity:.45"'}>${used ? '✓' : conf ? 'Yakin?' : can ? 'Tukar' : 'Kumpulkan'}</button></div>`; }).join('')}</div>` : ''}
      ${mine.length ? `<div class="card stack small"><b>Riwayat tukar</b>${mine.map((r) => `<div>${r.status === 'menunggu' ? '⏳' : r.status === 'disetujui' ? '✅' : '↩️'} ${esc(r.rewardName)} — ${r.status === 'menunggu' ? `menunggu ${esc(caller())}` : r.status}</div>`).join('')}</div>` : ''}`;
  }
  function parentRewardCat(c) {
    const cats = rewardCats(); const items = S.remote.rewards.filter((r) => catOf(r, cats) === c.id).sort((a, b) => a.cost - b.cost);
    const rf = view.rf && view.rf.cat === c.id ? view.rf : (view.rf = { emoji: '🎁', name: '', cost: 500, once: false, kids: [], cat: c.id, editId: null });
    const custom = !RCAT_DEF.some((x) => x.id === c.id) && c.id !== 'lain';
    return `${c.id !== 'lain' ? `<div class="card stack"><label class="fl">Nama kategori<input id="rcName2" value="${esc(c.name)}" maxlength="30"></label><div class="row"><button class="btn secondary sm" data-act="rcRename" data-id="${esc(c.id)}">Simpan nama</button>${!items.length ? `<button class="btn ghost sm" data-act="rcDel" data-id="${esc(c.id)}">${view.confirmRc === c.id ? 'Yakin hapus?' : 'Hapus kategori'}</button>` : ''}</div></div>` : ''}
      <div class="card stack">${items.length ? items.map((r) => { const m = rmeta(r); const kn = (m.kids || []).map((id) => (S.kids.find((x) => x.id === id) || {}).name).filter(Boolean); return `<div class="row"><span style="font-size:26px">${esc(r.emoji || '🎁')}</span><div class="grow"><b>${esc(r.name)}</b><div class="small muted">${r.cost} XP · ${kn.length ? esc(kn.join(' & ')) : 'semua anak'}${m.once ? ' · sekali tukar' : ''}</div></div><button class="icon-btn" style="width:38px;height:38px" data-act="editReward" data-id="${r.id}" aria-label="Ubah">✏️</button><button class="icon-btn" style="width:38px;height:38px" data-act="delReward" data-id="${r.id}" aria-label="Hapus">${view.confirmRw === r.id ? '❓' : '🗑️'}</button></div>`; }).join('') : '<div class="small muted">Belum ada hadiah di kategori ini.</div>'}</div>
      <div class="card stack open-edit"><h3>${rf.editId ? '✏️ Ubah hadiah' : `+ Tambah hadiah di ${esc(c.name)}`}</h3>
        <div class="row" style="gap:8px;align-items:flex-end"><label class="fl" style="width:72px;flex:none">Ikon<input data-rf="emoji" value="${esc(rf.emoji)}" maxlength="4"></label><label class="fl grow">Nama hadiah<input data-rf="name" value="${esc(rf.name)}" placeholder="mis. Ke taman bermain" maxlength="40"></label></div>
        <div class="row" style="gap:8px;align-items:flex-end"><label class="fl grow">Harga (XP)<input type="number" min="10" step="10" data-rf="cost" value="${esc(rf.cost)}"></label><label class="fl grow">Bisa ditukar<select data-rf="once"><option value="0" ${rf.once ? '' : 'selected'}>Berkali-kali</option><option value="1" ${rf.once ? 'selected' : ''}>Sekali saja</option></select></label></div>
        <div class="fl">Untuk<div class="chips wrap">${S.kids.map((k) => `<label class="chip ${rf.kids.includes(k.id) ? 'on' : ''}"><input type="checkbox" data-rk="${k.id}" ${rf.kids.includes(k.id) ? 'checked' : ''} hidden> ${k.avatar} ${esc(k.name)}</label>`).join('')}</div><span class="small muted">Tidak dipilih = semua anak</span></div>
        ${rf.editId ? `<label class="fl">Kategori<select data-rf="cat">${cats.filter((x) => x.id !== 'lain').map((x) => `<option value="${esc(x.id)}" ${x.id === rf.cat ? 'selected' : ''}>${esc(x.emoji)} ${esc(x.name)}</option>`).join('')}</select></label>` : ''}
        <button class="btn" data-act="saveReward">${rf.editId ? 'Simpan perubahan' : 'Simpan hadiah'}</button>${rf.editId ? '<button class="btn ghost" data-act="cancelReward">Batal ubah</button>' : ''}</div>
      <div class="card small" style="background:#ECE8FF;box-shadow:none"><b>Tips harga:</b> 1 jawaban benar = 10 XP, jadi latihan 10 soal memberi sekitar 50–100 XP. Hadiah 200 XP kira-kira 3 latihan; 3.000 XP kira-kira sebulan rajin belajar.</div>`;
  }

  // ---------- MODE ORANG TUA ----------
  let parentAuthed = 0;
  const isAuthed = () => isParentPhone() || Date.now() - parentAuthed < 10 * 60 * 1000;
  VIEWS.pin = () => {
    const setting = !S.pin || view.change; const entry = view.entry || '';
    const title = setting ? (view.first ? 'Ulangi PIN baru' : 'Buat PIN orang tua (4 angka)') : 'Masukkan PIN orang tua';
    return `${topbar('👪 Mode Orang Tua', isKidPhone() ? 'home' : S.kids.length ? 'who' : 'welcome')}
    <div class="stack center" style="padding-top:4vh">
      <h2>${title}</h2>
      <p class="muted small">PIN ini menjaga agar anak tidak mengubah pengaturan.</p>
      <div class="pin-dots">${[0, 1, 2, 3].map((i) => `<i class="${i < entry.length ? 'on' : ''}"></i>`).join('')}</div>
      <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-act="pinKey" data-v="${n}">${n}</button>`).join('')}<button data-act="pinKey" data-v="clr">C</button><button data-act="pinKey" data-v="0">0</button><button data-act="pinKey" data-v="del">⌫</button></div>
      ${!setting ? '<p class="muted small">Lupa PIN? Hapus data situs aplikasi di pengaturan browser, lalu pulihkan dari cadangan.</p>' : ''}
    </div>`;
  };
  function pinKey(v) {
    let e = view.entry || '';
    if (v === 'clr') e = ''; else if (v === 'del') e = e.slice(0, -1); else if (e.length < 4) e += v;
    view.entry = e;
    if (e.length === 4) {
      const setting = !S.pin || view.change;
      if (setting) {
        if (!view.first) { view.first = e; view.entry = ''; }
        else if (view.first === e) { S.pin = pinHash(e); queueOp('saveSettings', { key: 'pin', value: S.pin }); parentAuthed = Date.now(); toast('PIN tersimpan'); go('parent'); return; }
        else { toast('PIN tidak sama, ulangi ya'); view.first = null; view.entry = ''; }
      } else if (pinHash(e) === S.pin) {
        parentAuthed = Date.now();
        if (view.next === 'wipe') { go('wipe'); return; }
        go('parent'); return;
      } else { toast('PIN salah'); view.entry = ''; }
    }
    render();
  }

  function weekStats(k) {
    const since = Date.now() - 7 * 864e5; const L = k.log.filter((l) => l.at >= since);
    const mins = Math.round(L.reduce((s, l) => s + l.secs, 0) / 60);
    const corr = L.reduce((s, l) => s + l.score, 0), tot = L.reduce((s, l) => s + l.total, 0);
    return { sessions: L.length, mins, acc: tot ? Math.round(corr / tot * 100) : null, days: new Set(L.map((l) => dstr(new Date(l.at)))).size };
  }
  function weakItems(k) {
    return Object.entries(k.progress).filter(([, p]) => p.total && p.correct / p.total < 0.6)
      .map(([id, p]) => ({ id, title: p.title || id, acc: Math.round(p.correct / p.total * 100), icon: p.icon ? p.icon : p.packId ? (() => { const pk = packById(p.packId); const s = pk && findPackSubj(pk, p.subj); return s ? s.icon : '📦'; })() : (subj(p.subj) || {}).icon || '' }));
  }
  function briefing(k) {
    const w = weekStats(k); const pack = kidPack(k);
    let txt = w.sessions ? `${k.name} belajar ${w.days} hari dalam 7 hari terakhir (${w.mins} menit, ${w.acc}% benar).` : `${k.name} belum belajar dalam 7 hari terakhir.`;
    if (pack) {
      const rows = pack.subjects.map((s) => [s, subjReady(k, s)]); const best = rows.slice().sort((a, b) => b[1] - a[1])[0]; const zero = rows.filter((r) => r[1] === 0).map((r) => r[0].name);
      if (best && best[1] > 0) txt += ` Paling siap: ${best[0].name} (${best[1]}%).`;
      if (zero.length) txt += ` Belum disentuh: ${zero.slice(0, 3).join(', ')}${zero.length > 3 ? ', …' : ''}.`;
      const dd = daysTo(pack.start); if (dd !== null && dd >= 0 && dd <= 7) txt += ` Ujian ${dd === 0 ? 'hari ini' : dd + ' hari lagi'}.`;
    }
    if (tkaFor(k)) txt += ` Kesiapan TKA: Matematika ${tkaReady(k, 'mat')}%, Bahasa Indonesia ${tkaReady(k, 'bin')}%.`;
    const la = lastAo(k); if (la) txt += ` Tes Asah Otak terakhir ${la.tot}/40.`;
    return txt;
  }
  const PTABS = [['home', '🏠', 'Beranda'], ['tugas', '📝', 'Tugas'], ['hadiah', '🎁', 'Hadiah'], ['materi', '📚', 'Materi'], ['aku', '👤', 'Aku']];
  VIEWS.parent = () => {
    if (view.tab === 'kids') { view.tab = 'aku'; view.sub = 'anak'; } else if (view.tab === 'settings') { view.tab = 'aku'; view.sub = 'sync'; } else if (view.tab === 'paket') view.tab = 'materi';
    const tab = view.tab || 'home';
    if (!view.kidId || !S.kids.find((k) => k.id === view.kidId)) view.kidId = (S.kids[0] || {}).id;
    const pend = S.remote.redemptions.filter((r) => r.status === 'menunggu').length;
    const syncBtn = connected() ? `<button class="icon-btn" data-act="syncNowBtn" aria-label="Sinkron sekarang" title="Sinkron">${S.sync.err ? '⚠️' : '🔄'}</button>` : '';
    const titles = { progress: '📈 Perkembangan', tugas: '📝 Tugas', hadiah: '🎁 Hadiah', materi: '📚 Materi anak', aku: '👤 Aku & pengaturan' };
    const secs = tab === 'aku' && view.sub ? settingSections()[view.sub] : null; const msub = tab === 'materi' && view.msub;
    const head = tab === 'home' ? parentHeader(syncBtn) : secs ? topbar(`${secs.icon} ${esc(secs.name)}`, 'pakuBack', syncBtn) : msub ? topbar(view.msub === 'jadwal' ? '📅 Jadwal Tes' : '📖 Isi materi', 'pmBack', syncBtn) : tab === 'hadiah' && view.rcat ? topbar((() => { const c = rewardCats().find((x) => x.id === view.rcat); return c ? `${esc(c.emoji)} ${esc(c.name)}` : '🎁 Hadiah'; })(), 'prcBack', syncBtn) : topbar(titles[tab] || '', tab === 'progress' ? 'phome' : '', syncBtn);
    const body = tab === 'home' ? parentHome() : tab === 'progress' ? parentProgress() : tab === 'tugas' ? parentTasks() : tab === 'hadiah' ? parentRewards() : tab === 'materi' ? parentMateri() : parentAku();
    return `${head}<div class="stack">${body}</div>${footer()}
      ${tab === 'home' && S.kids.length ? '<button class="fab" data-act="newTaskFor" data-id="" aria-label="Tugas baru">+</button>' : ''}
      <nav class="tabbar">${PTABS.map(([id, ic, n]) => `<button class="${id === tab || (tab === 'progress' && id === 'home') ? 'on' : ''}" data-act="ptab" data-v="${id}"><span>${ic}</span>${n}${id === 'hadiah' && pend ? `<i class="dot">${pend}</i>` : ''}</button>`).join('')}</nav>`;
  };
  function parentHeader(syncBtn) {
    const me = S.myCall || caller();
    const kidNames = S.kids.map((k) => k.name).join(' & ') || 'anak';
    return `<div class="top"><div class="who-chip"><span class="avatar" style="width:40px;height:40px;font-size:22px;box-shadow:none;background:#ECE8FF">${me === 'Daddy' ? '👨' : me === 'Mommy' ? '👩' : '👪'}</span><div><b>${esc(me)}</b><div class="small muted">${isParentPhone() ? 'HP Orang Tua' : 'Mode Orang Tua'}</div></div></div><div class="grow"></div>${syncBtn}${isParentPhone() ? '' : `<button class="icon-btn" data-act="${isKidPhone() ? 'home' : 'who'}" aria-label="Keluar dari Mode Orang Tua">✕</button>`}</div>
      <div class="info-banner">👀 Mode Orang Tua — memantau ${esc(kidNames)} · bisa memberi tugas & hadiah</div>`;
  }
  function parentHome() {
    const me = S.myCall || caller();
    const syncLine = connected() ? `🔄 Disinkron ${ago(S.sync.lastSync)} · <button class="linkbtn" data-act="syncNowBtn">Muat ulang</button>${S.sync.err ? ` · <span style="color:var(--bad-ink)">${esc(S.sync.err)}</span>` : ''}` : `☁️ Belum tersambung ke HP anak · <button class="linkbtn" data-act="goSync">Sambungkan</button>`;
    const hero = `<div class="hero"><div class="row between"><div><h1 style="font-size:28px">Halo, ${esc(me)}! 👋</h1><div style="font-weight:700">${esc(todayLong())}</div></div><div style="font-size:48px">👪</div></div>
      <div class="small" style="font-weight:800;margin-top:8px">${syncLine}</div>
      ${S.myCall ? '' : `<div class="row small" style="font-weight:800;margin-top:8px;flex-wrap:wrap">Saya: ${['Mommy', 'Daddy'].map((c) => `<button class="chip" data-act="setMyCall" data-v="${c}">${c}</button>`).join('')}</div>`}
      ${S.kids.length ? `<a class="pill" style="margin-top:10px;text-decoration:none;color:var(--ink)" href="${waLinkAll()}" target="_blank" rel="noopener">📤 Ringkasan mingguan</a>` : ''}</div>`;
    if (!S.kids.length) return hero + '<div class="kid-card stack"><h3>Belum ada profil anak</h3><p class="small muted" style="margin:0">Tambahkan Kenara dan Seira dulu.</p><button class="btn" data-act="addKid">+ Tambah anak</button></div>';
    return hero + S.kids.map((k) => {
      const ts = tasksFor(k.id).filter((t) => taskDone(k, t) < t.target).sort((a, b) => String(a.due || '9').localeCompare(String(b.due || '9')));
      const doneN = tasksFor(k.id).length - ts.length;
      const reds = S.remote.redemptions.filter((r) => r.kidId === k.id && r.status === 'menunggu');
      const rows = [examRow(k),
        nextExamRow(k), ...ts.slice(0, 2).map((t) => `<div class="next-row"><span class="ico-sm" style="background:#DCE7FF">${t.type === 'latihan' ? '✏️' : t.type === 'kartu' ? '📇' : t.type === 'simulasi' ? '⏱️' : t.type === 'buku' ? '📘' : t.type === 'tka' ? '🎯' : t.type === 'asah' ? '🧠' : '📝'}</span><div class="grow"><b>${esc(t.title)}</b><div class="small muted">${[t.by ? 'dari ' + esc(t.by) : '', t.target > 1 ? taskDone(k, t) + '/' + t.target : '', t.note ? esc(t.note) : ''].filter(Boolean).join(' · ') || 'tugas aktif'}</div></div>${t.due ? `<span class="hpill ${daysTo(t.due) < 0 ? 'late' : ''}">${hLabel(t.due)}</span>` : ''}</div>`),
        ...reds.map((r) => `<div class="next-row"><span class="ico-sm" style="background:#FFE7EF">🎁</span><div class="grow"><b>Minta ${esc(r.rewardName)}</b><div class="small muted">${r.cost} XP · ${ago(r.at)}</div></div><button class="pill" data-act="approveRed" data-id="${r.id}">✅</button><button class="pill" data-act="rejectRed" data-id="${r.id}">↩️</button></div>`)].filter(Boolean);
      return `<div class="kid-card">
        <div class="row"><span class="avatar lg" style="width:60px;height:60px;font-size:34px">${k.avatar}</span><div class="grow"><h2>${esc(k.name)}</h2><div class="small muted" style="font-weight:700">Kelas ${k.grade}${kidPack(k) ? ' · ' + esc(kidPack(k).title) : ''}</div>${connected() ? `<div class="small muted">☁️ Sinkron ${ago(k.stateAt)}</div>` : ''}</div><button class="pill" data-act="pdetail" data-id="${k.id}" style="background:#ECE8FF">Detail →</button></div>
        ${kidStatTiles(k)}
        ${rows.length ? rows.join('') : `<div class="small muted" style="font-weight:700">🌤️ Tidak ada tugas aktif${doneN ? ` · ${doneN} tugas sudah selesai ✅` : ''}</div>`}
        ${ts.length > 2 ? `<div class="small muted">+${ts.length - 2} tugas lainnya</div>` : ''}
        <div class="row"><button class="btn secondary sm" data-act="newTaskFor" data-id="${k.id}">+ Tugas</button><button class="btn secondary sm" data-act="ptab" data-v="hadiah">🎁 Hadiah</button></div>
      </div>`;
    }).join('');
  }
  function waLinkAll() {
    const parts = S.kids.map((k) => decodeURIComponent(waLink(k).split('?text=')[1]).replace('\n— dari PintarKu', ''));
    return 'https://wa.me/?text=' + encodeURIComponent(parts.join('\n\n') + '\n— dari PintarKu');
  }
  function parentProgress() {
    if (!S.kids.length) return '<div class="card">Belum ada profil anak.</div>';
    const k = S.kids.find((x) => x.id === view.kidId); const w = weekStats(k); const weak = weakItems(k); const pack = kidPack(k);
    return `<div class="chips">${S.kids.map((x) => `<button class="chip ${x.id === k.id ? 'on' : ''}" data-act="pkid" data-v="${x.id}">${x.avatar} ${esc(x.name)}</button>`).join('')}</div>
      ${connected() ? `<div class="small muted" style="font-weight:700">☁️ Data ${esc(k.name)} terakhir dari HP-nya: ${fmtTime(k.stateAt)} · sinkron ${fmtTime(S.sync.lastSync)}${S.sync.err ? ` · <span style="color:var(--bad-ink)">${esc(S.sync.err)}</span>` : ''}</div>` : ''}
      <div class="hero"><div class="small" style="font-weight:800;color:#6B4A8C">RINGKASAN MINGGU INI</div><div style="font-weight:800;line-height:1.45;margin-top:4px">${esc(briefing(k))}</div></div>
      <div class="kpi"><div><b>${w.sessions}</b><span class="small muted">latihan / 7 hari</span></div><div><b>${w.mins}</b><span class="small muted">menit / 7 hari</span></div><div><b>${w.acc === null ? '–' : w.acc + '%'}</b><span class="small muted">benar</span></div></div>
      ${tkaFor(k) ? `<div class="card stack"><div class="row between"><h3>🎯 Kesiapan TKA</h3><button class="pill" data-act="ptab" data-v="materi">Detail</button></div>${[['mat', '🔢 Matematika'], ['bin', '📖 Bahasa Indonesia']].map(([w, n]) => { const v = tkaReady(k, w); return `<div><div class="row between small"><span>${n}</span><b>${v}%</b></div><div class="bar"><i style="width:${v}%;background:${v >= 60 ? '#7FD8A8' : v >= 30 ? '#8EA8FF' : '#F7A8C4'}"></i></div></div>`; }).join('')}</div>` : ''}
      ${lastAo(k) ? `<div class="card stack"><h3>🧠 Tes Asah Otak terakhir: ${lastAo(k).tot}/40</h3>${aoProfile(lastAo(k), (k.ao || [])[1])}</div>` : ''}
      ${pack ? `<div class="card stack"><h3>Kesiapan ${esc(pack.title)}</h3>${pack.subjects.map((s) => { const v = subjReady(k, s); return `<div><div class="row between small"><span>${s.icon} ${esc(s.name)}</span><b>${v}%</b></div><div class="bar"><i style="width:${v}%;background:${v >= 60 ? '#7FD8A8' : v >= 30 ? '#8EA8FF' : '#F7A8C4'}"></i></div></div>`; }).join('')}</div>` : ''}
      <div class="card stack"><h3>Per kelas ${k.grade}</h3>${C.SUBJECTS.map((s) => { const v = Math.round(subjProgress(k, s.id, k.grade) * 100); return `<div><div class="row between small"><span>${s.icon} ${s.name}</span><b>${v}%</b></div><div class="bar"><i style="width:${v}%;background:${s.color};filter:saturate(1.6)"></i></div></div>`; }).join('')}</div>
      ${(() => { const ts = tasksFor(k.id); if (!ts.length) return ''; return `<div class="card stack"><div class="row between"><h3>📝 Tugas</h3><button class="pill" data-act="ptab" data-v="tugas">Kelola</button></div>${ts.slice(0, 5).map((t) => `<div class="small">${taskDone(k, t) >= t.target ? '✅' : '⬜'} ${esc(t.title)} <span class="muted">${taskDone(k, t)}/${t.target}${t.due ? ' · ' + dueLabel(t.due) : ''}</span></div>`).join('')}</div>`; })()}
      <div class="card stack"><h3>⚠️ Perlu latihan lagi</h3>${weak.length ? weak.slice(0, 6).map((x) => `<div class="small">• ${x.icon} ${esc(x.title)} — ${x.acc}% benar</div>`).join('') : '<div class="small muted">Belum ada topik yang lemah. 👍</div>'}</div>
      ${bookParentCard(k)}
      <div class="card stack"><h3>Aktivitas terakhir</h3>${k.log.length ? k.log.slice(0, 8).map((l) => `<div class="small">• ${new Date(l.at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} — ${subjLabel(l)} ${esc(l.title)}: ${l.score}/${l.total}${l.mode === 'ujian' ? ' (simulasi)' : ' ' + '★'.repeat(l.stars)}</div>`).join('') : '<div class="small muted">Belum ada latihan.</div>'}</div>
      <a class="btn secondary" href="${waLink(k)}" target="_blank" rel="noopener" style="text-decoration:none">📤 Kirim ringkasan ke WhatsApp</a>`;
  }
  function parentPacks() {
    const packs = allPacks(); const books = allBooks();
    return `<div class="card stack"><h3>📦 Paket sekolah & buku latihan</h3>
      ${packs.length ? packs.map((p) => `<div class="row" style="border-top:1px solid var(--line);padding-top:10px"><div class="grow"><b>${esc(p.title)}</b><div class="small muted">Level ${p.level} · ${p.subjects.length} mapel · ${p.subjects.reduce((a, s) => a + s.babs.reduce((x, b) => x + babCount(b), 0), 0)} soal</div>${p.subjects.filter((s) => s.review).map((s) => `<label class="row small" style="font-weight:700"><input type="checkbox" data-review="${esc(p.id + ':' + s.id)}" ${S.reviewed[p.id + ':' + s.id] ? 'checked' : ''}> ${s.icon} ${esc(s.name)} sudah dicek</label>`).join('')}</div>${S.packs.some((x) => x.id === p.id) ? `<button class="pill" data-act="dropImport" data-id="${esc(p.id)}">${view.confirmDrop === p.id ? 'Yakin hapus?' : 'Hapus'}</button>` : ''}</div>`).join('') : '<div class="small muted">Belum ada paket sekolah. Materi ASAS sudah dihapus.</div>'}
      ${books.length ? `<div class="small" style="font-weight:800">📘 Buku latihan: ${books.map((b) => esc(b.title) + ' (kelas ' + b.grade + ')').join(', ')}</div>` : ''}
      <p class="small muted" style="margin:0">Impor file .json dari Claude (kisi-kisi sekolah atau buku latihan). ${connected() ? 'Otomatis terkirim ke HP anak lewat sinkron keluarga.' : 'Belum tersambung sinkron keluarga, jadi impor hanya berlaku di HP ini.'}</p>
      <label class="btn secondary" style="cursor:pointer">⬆️ Impor paket / buku (.json)<input type="file" id="importPack" accept=".json,application/json" hidden></label>
      <p class="small muted" style="margin:0">Tanggal ujian paket diatur di Jadwal Tes.</p></div>`;
  }
  function parentKids() {
    return `${S.kids.map((k) => { const p = kidPack(k); return `<button class="list-item" data-act="editKid" data-id="${k.id}"><span class="avatar">${k.avatar}</span><span class="meta"><h3>${esc(k.name)}</h3><span class="muted small">Kelas ${k.grade} · ${k.xp} XP · ${p ? esc(p.title) : 'tanpa paket'}</span></span>✏️</button>`; }).join('')}
      <button class="btn" data-act="addKid">+ Tambah anak</button>
      <p class="small muted">Naik kelas? Ubah kelas di profil anak. Progres sebelumnya tetap tersimpan.</p>`;
  }
  function syncCard() {
    if (!connected()) return `<div class="card stack" style="background:#EEF2FF"><h3>☁️ Sinkron keluarga (Google Sheet)</h3><p class="small" style="margin:0">Sambungkan supaya HP Mama/Ayah bisa melihat progres anak dan memberi tugas, sementara anak mengerjakan di HP-nya sendiri.</p><button class="btn" data-act="syncSetup">Sambungkan</button></div>`;
    const roleTxt = S.sync.role === 'parent' ? '📱 HP Orang Tua' : S.sync.role === 'kid' ? `🧒 HP ${esc((S.kids.find((k) => k.id === S.sync.kidId) || {}).name || 'Anak')}` : 'belum dipilih';
    return `<div class="card stack" style="background:#EEF2FF"><h3>☁️ Sinkron keluarga</h3>
      <div class="small"><b>HP ini:</b> ${roleTxt}<br><b>Sinkron terakhir:</b> ${fmtTime(S.sync.lastSync)}${S.outbox.length ? ` · ${S.outbox.length} perubahan menunggu` : ''}${S.sync.err ? `<br><span style="color:var(--bad-ink);font-weight:800">⚠️ ${esc(S.sync.err)}</span>` : ''}</div>
      <button class="btn" data-act="syncNowBtn">🔄 Sinkron sekarang</button>
      <div class="small" style="font-weight:800">Sambungkan HP lain</div>
      <p class="small muted" style="margin:0">Kirim kode ini ke HP suami/anak. Di HP itu: buka PintarKu → "Punya kode sambung keluarga?" → tempel kode.</p>
      <div class="code" id="joinCode">${esc(joinCode())}</div>
      <div class="row"><button class="btn secondary sm" data-act="copyCode">📋 Salin kode</button><a class="btn secondary sm" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Kode sambung PintarKu keluarga:\n' + joinCode() + '\n\nBuka aplikasi PintarKu → "Punya kode sambung keluarga?" → tempel kode di atas. Atau buka link ini lalu pasang ke layar utama:\n' + joinLink())}">📤 Kirim via WA</a></div>
      <button class="btn secondary" data-act="changeRole">Ganti peran HP ini</button>
      <button class="btn ghost" data-act="disconnect">${view.confirmDisc ? 'Ketuk lagi untuk memutuskan' : 'Putuskan sinkron di HP ini'}</button></div>`;
  }
  function settingSections() {
    const custom = !CALLS.includes(S.callName) && S.callName !== 'Orang Tua';
    return {
      sync: { icon: '🔗', name: 'Keluarga & sinkron' + (connected() && !S.sync.err ? ' ✅' : ''), body: () => syncCard() },
      anak: { icon: '🧒', name: 'Profil anak', body: () => parentKids() },
      call: { icon: '🙋', name: 'Panggilan: ' + caller() + (S.myCall ? ' · saya ' + S.myCall : ''), body: () => `<div class="card stack"><h3>🙋 Panggilan orang tua</h3><p class="small muted" style="margin:0">Panggilan bersama, misalnya "${esc(caller())} bangga!" dan "Tugas dari ${esc(caller())}". Berlaku di semua HP.</p>
        <div class="chips wrap">${['Orang Tua', ...CALLS].map((c) => `<button class="chip ${S.callName === c ? 'on' : ''}" data-act="setCall" data-v="${c}">${c}</button>`).join('')}</div>
        <div class="row"><div class="field grow"><input id="callCustom" placeholder="Atau ketik sendiri" value="${custom ? esc(S.callName) : ''}" maxlength="20"></div><button class="btn secondary sm" data-act="setCallCustom" style="width:auto">Simpan</button></div>
        ${S.sync.role === 'kid' ? '' : `<div class="small" style="font-weight:800;margin-top:6px">Saya di HP ini</div><p class="small muted" style="margin:0">Dipakai sebagai pemberi tugas, misalnya "dari Mommy".</p>
        <div class="chips wrap">${['Mommy', 'Daddy'].map((c) => `<button class="chip ${S.myCall === c ? 'on' : ''}" data-act="setMyCall" data-v="${c}">${c}</button>`).join('')}</div>`}</div>` },
      pin: { icon: '🔒', name: S.pin ? 'Ganti PIN 4 digit' : 'Pasang PIN 4 digit', act: 'changePin' },
      wa: { icon: '📤', name: 'Ringkasan mingguan (kirim ke WhatsApp)', href: () => waLinkAll() },
      backup: { icon: '💾', name: 'Backup data (simpan file)', act: 'backup' },
      restore: { icon: '📥', name: 'Pulihkan dari backup', file: true },
      invite: { icon: '🎟️', name: 'Ganti kode undangan', body: () => `<div class="card stack"><h3>🎟️ Ganti kode undangan</h3><p class="small muted" style="margin:0">Ketik kode baru, lalu salin baris di bawah ke file <b>config.js</b> di GitHub (ganti baris INVITE_HASH).</p>
        <div class="field"><input id="newInvite" placeholder="Kode baru, mis. KELUARGAKU" autocapitalize="characters"></div>
        <button class="btn secondary" data-act="makeHash">Buat baris config</button><div id="hashOut"></div></div>` },
      sound: { icon: S.sound ? '🔊' : '🔈', name: 'Suara efek: ' + (S.sound ? 'nyala' : 'mati'), act: 'toggleSound' },
      install: { icon: '📲', name: 'Cara pasang di HP', body: () => `<div class="card stack"><h3>📲 Pasang di HP</h3><p class="small" style="margin:0"><b>iPhone:</b> buka di Safari → tombol Bagikan → "Tambah ke Layar Utama".<br><b>Android:</b> buka di Chrome → menu ⋮ → "Instal aplikasi".</p></div>` },
      wipe: { icon: '🗑️', name: 'Hapus semua data di HP ini', act: 'wipeStart', danger: true }
    };
  }
  function parentAku() {
    const secs = settingSections();
    if (view.sub && secs[view.sub] && secs[view.sub].body) return secs[view.sub].body();
    const me = S.myCall || caller();
    const row = (key, x) => {
      const inner = `<span class="mi-ico">${x.icon}</span><span class="grow" style="${x.danger ? 'color:var(--bad-ink)' : ''}">${esc(x.name)}</span><span class="muted">›</span>`;
      if (x.href) return `<a class="menu-item" href="${x.href()}" target="_blank" rel="noopener">${inner}</a>`;
      if (x.file) return `<label class="menu-item">${inner}<input type="file" id="restore" accept=".json,application/json" hidden></label>`;
      return `<button class="menu-item" data-act="${x.act || 'psub'}" data-v="${key}">${inner}</button>`;
    };
    return `<div class="hero center stack"><div class="avatar lg" style="margin:0 auto;background:#fff">${me === 'Daddy' ? '👨' : me === 'Mommy' ? '👩' : '👪'}</div><h2>${esc(me)}</h2><div class="small" style="font-weight:700">${isParentPhone() ? 'HP Orang Tua' : connected() ? 'HP ' + esc((S.kids.find((k) => k.id === S.sync.kidId) || {}).name || '') : 'Belum tersambung'} · ${S.kids.map((k) => k.avatar + ' ' + esc(k.name)).join(' · ')}</div>
        <div class="chips" style="justify-content:center">${['Mommy', 'Daddy'].map((c) => `<button class="chip ${S.myCall === c ? 'on' : ''}" data-act="setMyCall" data-v="${c}">${c}</button>`).join('')}</div></div>
      <div class="card"><h3 style="margin-bottom:6px">⚙️ Pengaturan</h3>${Object.entries(secs).map(([k, x]) => row(k, x)).join('')}</div>`;
  }
  function parentSettings() { return parentAku(); }
  function readTaskForm() {
    const tf = view.tf; if (!tf) return;
    app.querySelectorAll('[data-tf]').forEach((el) => { tf[el.dataset.tf] = el.type === 'number' ? Number(el.value) : el.value; });
    tf.target = Math.max(1, Math.min(10, Number(tf.target) || 1));
  }
  function parentTasks() {
    if (!S.kids.length) return '<div class="card">Belum ada profil anak.</div>';
    if (!view.kidId || !S.kids.find((k) => k.id === view.kidId)) view.kidId = S.kids[0].id;
    const k = S.kids.find((x) => x.id === view.kidId); const pack = kidPack(k);
    const tf = view.tf || (view.tf = { type: tkaFor(k) ? 'tka' : 'asah', subj: tkaFor(k) ? 'try-mat' : 'ao-verbal', babId: '', target: 1, due: '', note: '', title: '', editId: null });
    const PACKT = ['latihan', 'kartu', 'simulasi'];
    if (tf.type === 'tka' && !tkaFor(k)) tf.type = 'asah';
    if (tf.type === 'tka' && !(String(tf.subj).startsWith('try-') || tkaTopic(tf.subj))) tf.subj = 'try-mat';
    if (tf.type === 'asah' && !(['test', 'daily'].includes(tf.subj) || aoSub(tf.subj))) tf.subj = 'test';
    if (PACKT.includes(tf.type) && !pack) { tf.type = tkaFor(k) ? 'tka' : 'asah'; tf.subj = tkaFor(k) ? 'try-mat' : 'test'; }
    const kb = allBooks().filter((b) => b.grade === k.grade).concat(allBooks().filter((b) => b.grade !== k.grade));
    if (tf.type === 'buku') { if (!bookById(tf.subj)) tf.subj = kb.length ? kb[0].id : ''; }
    else if (PACKT.includes(tf.type) && pack && tf.subj !== 'all' && !findPackSubj(pack, tf.subj)) { tf.subj = pack.subjects[0].id; tf.babId = ''; }
    const s = PACKT.includes(tf.type) && pack && tf.subj && tf.subj !== 'all' ? findPackSubj(pack, tf.subj) : null;
    if (s && !s.babs.some((b) => b.id === tf.babId)) tf.babId = s.babs[0].id;
    const types = [['tka', '🎯 Latihan TKA'], ['asah', '🧠 Asah Otak'], ['latihan', '✏️ Latihan bab paket'], ['kartu', '📇 Baca kartu materi paket'], ['simulasi', '⏱️ Simulasi paket'], ['buku', '📘 Halaman buku latihan'], ['bebas', '📝 Tugas bebas']].filter(([v]) => (v === 'tka' ? tkaFor(k) : v === 'asah' || v === 'bebas' ? true : v === 'buku' ? kb.length : pack));
    const ts = tasksFor(k.id).slice().sort((a, b) => (taskDone(k, a) >= a.target) - (taskDone(k, b) >= b.target) || b.createdAt - a.createdAt);
    return `<div class="chips">${S.kids.map((x) => `<button class="chip ${x.id === k.id ? 'on' : ''}" data-act="pkid" data-v="${x.id}">${x.avatar} ${esc(x.name)}</button>`).join('')}</div>
      <div class="card stack"><h3>${tf.editId ? '✏️ Ubah tugas' : `Beri tugas untuk ${esc(k.name)}`}</h3>
        <div class="field"><label>Jenis</label><select data-tf="type">${types.map(([v, n]) => `<option value="${v}" ${tf.type === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        ${tf.type === 'buku' ? `<div class="field"><label>Buku</label><select data-tf="subj">${kb.map((b) => `<option value="${esc(b.id)}" ${tf.subj === b.id ? 'selected' : ''}>${b.icon || '📘'} ${esc(b.title)} · kelas ${b.grade}</option>`).join('')}</select></div>` : ''}
        ${tf.type === 'tka' ? `<div class="field"><label>Materi TKA</label><select data-tf="subj"><option value="try-mat" ${tf.subj === 'try-mat' ? 'selected' : ''}>⏱️ Tryout Matematika (25 soal)</option><option value="try-bin" ${tf.subj === 'try-bin' ? 'selected' : ''}>⏱️ Tryout Bahasa Indonesia (25 soal)</option>${['bil', 'geo', 'data', 'bin'].map((dom) => `<optgroup label="${LT.DOMS[dom][1]}">${tkaList(k, true).filter((t) => t.dom === dom).map((t) => `<option value="${t.id}" ${tf.subj === t.id ? 'selected' : ''}>${t.icon} ${esc(t.title)}</option>`).join('')}</optgroup>`).join('')}</select></div>` : ''}
        ${tf.type === 'asah' ? `<div class="field"><label>Jenis</label><select data-tf="subj"><option value="test" ${tf.subj === 'test' ? 'selected' : ''}>📝 Tes Asah Otak lengkap (40 soal)</option><option value="daily" ${tf.subj === 'daily' ? 'selected' : ''}>🌟 Tantangan harian (5 soal)</option>${AO_ALL.map((x) => `<option value="${x.id}" ${tf.subj === x.id ? 'selected' : ''}>${x.icon} ${esc(x.name)} (10 soal)</option>`).join('')}</select></div>` : ''}
        ${PACKT.includes(tf.type) && pack ? `<div class="field"><label>Mapel</label><select data-tf="subj">${tf.type === 'simulasi' ? `<option value="all" ${tf.subj === 'all' ? 'selected' : ''}>🎯 Campuran semua mapel</option>` : ''}${pack.subjects.map((x) => `<option value="${x.id}" ${tf.subj === x.id ? 'selected' : ''}>${x.icon} ${esc(x.name)}</option>`).join('')}</select></div>` : ''}
        ${(tf.type === 'latihan' || tf.type === 'kartu') && s ? `<div class="field"><label>Bab</label><select data-tf="babId">${s.babs.map((b) => `<option value="${b.id}" ${tf.babId === b.id ? 'selected' : ''}>${esc(b.title)}</option>`).join('')}</select></div>` : ''}
        ${tf.type === 'bebas' ? `<div class="field"><label>Tugas</label><input data-tf="title" value="${esc(tf.title)}" placeholder="mis. Hafalkan Asmaul Husna 1–10" maxlength="80"></div>` : ''}
        <div class="row" style="gap:8px">${tf.type === 'kartu' || tf.type === 'bebas' ? '' : `<div class="field grow"><label>${tf.type === 'buku' ? 'Berapa halaman' : 'Berapa kali'}</label><select data-tf="target">${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${Number(tf.target) === n ? 'selected' : ''}>${n}x</option>`).join('')}</select></div>`}<div class="field grow"><label>Tenggat</label><input type="date" data-tf="due" value="${esc(tf.due)}"></div></div>
        <div class="field"><label>Catatan (opsional)</label><input data-tf="note" value="${esc(tf.note)}" placeholder="mis. Sebelum main HP ya" maxlength="80"></div>
        <button class="btn" data-act="saveTask">${tf.editId ? 'Simpan perubahan' : 'Kirim tugas'}</button>
        ${tf.editId ? '<button class="btn ghost" data-act="cancelTask">Batal ubah</button>' : ''}</div>
      <div class="card stack"><h3>Tugas ${esc(k.name)}</h3>${ts.length ? ts.map((t) => { const dn = taskDone(k, t); return `<div class="task-row ${dn >= t.target ? 'done' : ''}"><span class="tick">${dn >= t.target ? '✅' : '⬜'}</span><div class="grow"><div class="t">${esc(t.title)}</div><div class="small muted">${t.by ? `dari ${esc(t.by)} · ` : ''}${dn}/${t.target}${t.due ? ' · ' + dueLabel(t.due) : ''}${t.note ? ' · ' + esc(t.note) : ''}</div></div><button class="icon-btn" style="width:38px;height:38px" data-act="editTask" data-id="${t.id}" aria-label="Ubah">✏️</button><button class="icon-btn" style="width:38px;height:38px" data-act="delTask" data-id="${t.id}" aria-label="Hapus">${view.confirmT === t.id ? '❓' : '🗑️'}</button></div>`; }).join('') : '<div class="small muted">Belum ada tugas.</div>'}</div>
      ${connected() ? '' : '<p class="small muted">Tugas muncul di HP ini. Supaya muncul di HP anak, sambungkan sinkron keluarga di Pengaturan.</p>'}`;
  }
  function parentRewards() {
    const pend = S.remote.redemptions.filter((r) => r.status === 'menunggu');
    const hist = S.remote.redemptions.filter((r) => r.status !== 'menunggu').sort((a, b) => b.at - a.at).slice(0, 8);
    const kn = (id) => { const k = S.kids.find((x) => x.id === id); return k ? `${k.avatar} ${esc(k.name)}` : 'Anak'; };
    const pendCard = pend.length ? `<div class="card stack" style="background:#FFF3DF;border:2px solid #F7A8C4"><h3>⏳ Menunggu persetujuan (${pend.length})</h3>${pend.map((r) => `<div class="row"><div class="grow"><b>${kn(r.kidId)}</b> ingin <b>${esc(r.rewardName)}</b><div class="small muted">${r.cost} XP · ${fmtTime(r.at)}</div></div><button class="pill" data-act="approveRed" data-id="${r.id}">✅ Setujui</button><button class="pill" data-act="rejectRed" data-id="${r.id}">↩️ Tolak</button></div>`).join('')}<p class="small muted" style="margin:0">Jika ditolak, XP dikembalikan ke anak.</p></div>` : '';
    const cats = rewardCats();
    if (view.rcat) { const c = cats.find((x) => x.id === view.rcat); if (c) return pendCard + parentRewardCat(c); view.rcat = null; }
    return `${pendCard}
      <div class="row between"><h2 style="margin:0">Kategori hadiah</h2><span class="small muted">ketuk untuk mengatur isinya</span></div>
      ${cats.map((c) => { const it = S.remote.rewards.filter((r) => catOf(r, cats) === c.id); const cs = it.map((r) => r.cost); return `<button class="list-item" data-act="prc" data-v="${esc(c.id)}"><span class="ico" style="background:${c.color}">${esc(c.emoji)}</span><span class="meta"><h3>${esc(c.name)}</h3><span class="small muted">${it.length ? `${it.length} hadiah · ${Math.min(...cs)}–${Math.max(...cs)} XP` : 'belum ada hadiah'}</span></span>›</button>`; }).join('')}
      ${view.rcAdd ? `<div class="card stack open-edit"><b>Kategori baru</b><div class="chips wrap">${['📚', '🎨', '🕌', '🧸', '🏆', '🎵', '🌳', '💡'].map((e) => `<button class="chip ${view.rcEmoji === e ? 'on' : ''}" data-act="rcEmoji" data-v="${e}">${e}</button>`).join('')}</div><label class="fl">Nama kategori<input id="rcName" value="${esc(view.rcNameV || '')}" placeholder="mis. Ibadah & kebaikan" maxlength="30"></label><div class="row"><button class="btn sm" data-act="rcSave">Simpan</button><button class="btn secondary sm" data-act="rcAdd">Batal</button></div></div>`
        : `<button class="list-item dashed" data-act="rcAdd"><span class="ico" style="background:#F1EFF8">＋</span><span class="meta"><h3>Buat kategori sendiri</h3><span class="small muted">mis. Hobi, Ibadah & kebaikan</span></span></button>`}
      ${hist.length ? `<div class="card stack"><h3>Riwayat</h3>${hist.map((r) => `<div class="small">${r.status === 'disetujui' ? '✅' : '↩️'} ${kn(r.kidId)} — ${esc(r.rewardName)} (${r.cost} XP) · ${fmtTime(r.at)}</div>`).join('')}</div>` : ''}`;
  }
  VIEWS.syncSetup = () => `${topbar('🔗 Sinkron keluarga', S.unlocked ? (S.kids.length ? 'parent' : 'welcome') : 'gateBack')}
    <div class="stack">
      <div class="card stack"><h3>HP kedua dan seterusnya</h3><p class="small muted" style="margin:0">Tempel kode sambung yang dikirim dari HP Orang Tua.</p>
        <div class="field"><textarea id="joinIn" rows="3" placeholder="PK1-…">${esc(view.code || '')}</textarea></div>
        <button class="btn" data-act="connectCode">Sambungkan dengan kode</button></div>
      <div class="card stack"><h3>HP pertama (sekali saja)</h3><p class="small muted" style="margin:0">Pasang Google Sheet + Apps Script sesuai panduan, lalu tempel URL Aplikasi web dan token keluarga.</p>
        <div class="field"><label for="syncUrl">URL Aplikasi web</label><input id="syncUrl" placeholder="https://script.google.com/macros/s/…/exec" autocomplete="off"></div>
        <div class="field"><label for="syncTok">Token keluarga</label><input id="syncTok" placeholder="PK-…" autocomplete="off" autocapitalize="characters"></div>
        <button class="btn secondary" data-act="connectUrl">Sambungkan</button></div>
    </div>`;
  VIEWS.syncRole = () => {
    const d = S.lastPull || { kids: [] };
    const names = new Map(); (d.kids || []).filter((r) => r.deleted !== '1' && r.name).forEach((r) => names.set(r.name.trim().toLowerCase(), { id: r.id, name: r.name, avatar: r.avatar, grade: r.grade }));
    if (!names.size) S.kids.forEach((k) => { const key = k.name.trim().toLowerCase(); if (!names.has(key)) names.set(key, { id: k.id, name: k.name, avatar: k.avatar, grade: k.grade }); });
    const list = [...names.values()];
    return `${topbar('Siapa pemakai HP ini?', '')}
    <div class="stack">
      <p class="muted" style="margin:0">Tersambung ke keluarga ✓. Di HP anak, pilih nama anaknya. Profil yang pernah dibuat sendiri di HP ini akan digabung, jadi tidak ada profil ganda.</p>
      <button class="list-item" data-act="pickRole" data-v="parent"><span class="ico" style="background:#E7DEFF">👪</span><span class="meta"><h3>HP Orang Tua</h3><span class="small muted">Lihat progres semua anak, beri tugas & hadiah</span></span>›</button>
      ${list.map((k) => `<button class="list-item" data-act="pickRole" data-v="kid" data-id="${esc(k.id)}"><span class="avatar">${esc(k.avatar || '🧒')}</span><span class="meta"><h3>HP ${esc(k.name)}</h3><span class="small muted">Kelas ${esc(k.grade)} · belajar & mengerjakan tugas</span></span>›</button>`).join('')}
      ${list.length ? '' : '<div class="card small">Belum ada profil anak di Google Sheet. Pilih "HP Orang Tua" lalu tambahkan profil Kenara dan Seira di tab Profil.</div>'}
      <button class="btn ghost" data-act="disconnectNow">Batal</button>
    </div>`;
  };
  VIEWS.wipe = () => `${topbar('Hapus data', 'parent')}
    <div class="card stack" style="background:#FCEDED"><h3 style="color:#8C2F39">Langkah 2 dari 2</h3><p class="small" style="margin:0;color:#6B2A32">PIN sudah benar. Semua profil anak, progres, dan paket impor di HP ini akan dihapus. Ketik <b>HAPUS</b> untuk melanjutkan.</p>
    <div class="field"><input id="wipeTxt" placeholder="HAPUS" autocapitalize="characters"></div><button class="btn danger" data-act="wipeDo">Hapus sekarang</button><button class="btn ghost" data-act="parent">Batal</button></div>`;
  function waLink(k) {
    const w = weekStats(k); const weak = weakItems(k); const pack = kidPack(k);
    const lines = [`📚 *Ringkasan belajar ${k.name}* (kelas ${k.grade})`, briefing(k), `Level ${level(k.xp)} · ${k.xp} XP · 🔥 ${k.streak} hari beruntun`, `7 hari terakhir: ${w.sessions} latihan, ${w.mins} menit, ${w.acc === null ? '–' : w.acc + '%'} benar`];
    if (pack) { lines.push(`*Kesiapan ${pack.title}:*`); pack.subjects.forEach((s) => lines.push(`${s.icon} ${s.name}: ${subjReady(k, s)}%`)); }
    lines.push(weak.length ? `Perlu latihan: ${weak.slice(0, 3).map((x) => x.title).join(', ')}` : 'Belum ada topik yang lemah 👍', '— dari PintarKu');
    return 'https://wa.me/?text=' + encodeURIComponent(lines.join('\n'));
  }

  // ---------- event ----------
  app.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]'); if (!el) return;
    const a = el.dataset.act; const d = el.dataset;
    const H = {
      checkInvite() { const v = document.getElementById('inv').value; if (inviteHash(v) === CFG.INVITE_HASH) { S.unlocked = true; save(); go(S.kids.length ? 'who' : 'welcome'); } else toast('Kode undangan salah'); },
      welcome() { go('welcome'); }, back() { go(kid() ? 'home' : 'who'); },
      addKid() { go('kidForm', { draft: null }); },
      editKid() { go('kidForm', { id: d.id }); },
      pickAvatar() { keepDraft(); view.draft.avatar = d.v; render(); },
      pickGrade() { keepDraft(); view.draft.grade = Number(d.v); render(); },
      saveKid() {
        keepDraft(); const f = view.draft; const name = f.name.trim(); if (!name) return toast('Nama belum diisi');
        if (view.id) { queueOp('saveProfile', { id: view.id, name, grade: f.grade, avatar: f.avatar, packId: f.packId || '', profileAt: Date.now() }); toast('Profil diperbarui'); go('parent', { tab: 'kids' }); }
        else { const k = newKid(name, f.grade, f.avatar); k.packId = f.packId || null; S.kids.push(k); queueOp('saveProfile', { id: k.id, name, grade: f.grade, avatar: f.avatar, packId: f.packId || '', profileAt: k.profileAt }); k.synced = connected(); if (S.kids.length === 1 && !isAuthed()) { S.currentKid = k.id; save(); go('home'); } else { toast('Profil ditambahkan'); go(isAuthed() ? 'parent' : 'who', { tab: 'kids' }); } }
      },
      delKid() { if (!view.confirmDel) { view.confirmDel = true; return render(); } queueOp('deleteKid', { id: view.id }); if (S.currentKid === view.id) S.currentKid = null; save(); toast('Profil dihapus'); go(S.kids.length ? 'parent' : 'welcome', { tab: 'kids' }); },
      chooseKid() { S.currentKid = d.id; save(); go('home'); },
      who() { if (isKidPhone()) return; go('who'); }, home() { go('home'); },
      tab() { go(d.v); }, tabMateri() { go('materi'); }, tabMain() { go('main'); },
      browseGrade() { view.grade = Number(d.v); render(); },
      subject() { go('subject', { id: d.id, g: Number(d.g) }); },
      topic() { go('topik', { src: 'c', s: d.s, g: Number(d.g), t: d.t }); },
      openTopik() { go('topik', { src: d.src, s: d.s || undefined, g: d.g ? Number(d.g) : undefined, t: d.t }); },
      topikGo() { startTopik(d.v, retOf(view)); }, topikLearn() { go('learn', { kind: 'topik', ret: retOf(view), i: 0 }); },
      topikToMateri() { go('materi', { grade: view.g, sj: view.s }); }, learnRet() { go('topik', view.ret); }, learnRetGo() { startTopik('latihan', view.ret); },
      pickSj() { view.sj = d.v; render(); }, mainTab() { view.mt = d.v; render(); }, goHadiah() { go('main', { mt: 'hadiah' }); },
      rcPick() { view.rc = d.v || null; view.confirmR = null; render(); },
      prc() { view.rcat = d.v; view.rf = null; render(); window.scrollTo(0, 0); }, prcBack() { view.rcat = null; view.rf = null; render(); },
      rcAdd() { view.rcAdd = !view.rcAdd; view.rcEmoji = view.rcEmoji || '📚'; view.rcNameV = ''; render(); },
      rcEmoji() { const el = document.getElementById('rcName'); view.rcNameV = el ? el.value : ''; view.rcEmoji = d.v; render(); },
      rcSave() { const n = ((document.getElementById('rcName') || {}).value || '').trim(); if (!n) return toast('Nama kategori belum diisi'); S.cfg.rcats = (S.cfg.rcats || []).concat([{ id: 'c' + uid().replace(/[^a-z0-9]/gi, '').slice(0, 8), emoji: view.rcEmoji || '🎁', name: n }]); pushCfg(); view.rcAdd = false; toast('Kategori ditambahkan'); render(); },
      rcRename() { const n = ((document.getElementById('rcName2') || {}).value || '').trim(); if (!n) return toast('Nama kategori belum diisi'); const over = (S.cfg.rcats || []).slice(); const i = over.findIndex((o) => o.id === d.id); const c = rewardCats().find((x) => x.id === d.id) || {}; const rec = Object.assign({}, i >= 0 ? over[i] : { id: d.id, emoji: c.emoji }, { name: n }); if (i >= 0) over[i] = rec; else over.push(rec); S.cfg.rcats = over; pushCfg(); toast('Nama disimpan'); render(); },
      rcDel() { if (view.confirmRc !== d.id) { view.confirmRc = d.id; return render(); } const over = (S.cfg.rcats || []).slice(); const i = over.findIndex((o) => o.id === d.id); if (i >= 0) over[i] = Object.assign({}, over[i], { del: true }); else over.push({ id: d.id, del: true }); S.cfg.rcats = over; pushCfg(); view.rcat = null; view.confirmRc = null; toast('Kategori dihapus'); render(); },
      packSubj() { const pack = kidPack(kid()); if (pack) go('packSubj', { s: d.s }); },
      packLearn() { go('learn', { kind: 'pack', s: d.s, b: d.b, i: 0 }); },
      packQuiz() { session = makePackSession(d.s, d.b); go('quiz'); },
      dropImport() { if (view.confirmDrop !== d.id) { view.confirmDrop = d.id; return render(); } S.packs = S.packs.filter((x) => x.id !== d.id); pushPack(d.id); view.confirmDrop = null; save(); syncSoon(300); toast('Tambahan impor dihapus'); render(); },
      packQuizFromLearn() { session = makePackSession(view.s, view.b); go('quiz'); },
      backPackSubj() { go('packSubj', { s: view.s }); },
      nextLearn() { view.i++; render(); window.scrollTo(0, 0); }, prevLearn() { view.i--; render(); },
      speakLearn() { const L = learnSource(); const c = L.cards[view.i || 0]; speak(c.t + '. ' + c.b, L.lang); },
      startQuiz() { session = makeTopicSession(view.s, view.g, view.t); go('quiz'); },
      backSubject() { go('subject', { id: view.s, g: view.g }); },
      examStart() { const pack = kidPack(kid()); if (!pack) return; session = makeExamSession(d.s); session.left = session.secs; go('quiz'); },
      quitQuiz() { if (session.mode === 'ujian' && !view.confirmQuit) { view.confirmQuit = true; toast('Ketuk ← sekali lagi untuk keluar dari simulasi'); return; } clearInterval(examTimer); examTimer = null; backFromSession(); },
      speakQ() { const q = session.qs[session.i]; speak(q.type === 'es' || q.optHtml ? q.q : q.kind === 'pgk' ? q.q + '. ' + q.items.map((x) => x.t).join(', ') : q.kind === 'bs' ? q.q + '. ' + q.rows.map((x) => x.t).join('. ') : q.q + '. ' + q.options.join(', '), session.lang); },
      esShow() { esShow(); },
      esGrade() { esGrade(Number(d.v)); },
      answer() { answer(Number(d.j)); }, nextQ() { nextQ(); },
      retry() { if (session.ret) { startTopik(session.tmode || 'latihan', session.ret); return; } const r = session.retry; if (r.type === 'topic') session = makeTopicSession(r.sid, r.g, r.tid); else if (r.type === 'pack') session = makePackSession(r.sid, r.bid); else if (r.type === 'tka') session = makeTkaSession(r.tid); else if (r.type === 'tkaTry') { session = makeTkaTryout(r.which); session.left = session.secs; } else if (r.type === 'ao') session = makeAoSession(r.sid); else if (r.type === 'aoTest') { session = makeAoTest(); session.left = session.secs; } else if (r.type === 'daily') session = makeDaily(); else { session = makeExamSession(r.sid); session.left = session.secs; } go('quiz'); },
      tabTka() { go('tka'); }, tabAsah() { go('asah'); }, sec() { view.sec = d.v; render(); }, secPel() { go('materi', { sec: 'pel' }); },
      tkaLearn() { go('learn', { kind: 'tka', t: d.t, i: 0 }); }, tkaGo() { session = makeTkaSession(d.t); go('quiz'); }, tkaGoFromLearn() { session = makeTkaSession(view.t); go('quiz'); },
      tkaTry() { session = makeTkaTryout(d.v); session.left = session.secs; go('quiz'); },
      aoLearn() { go('learn', { kind: 'ao', t: d.t, i: 0 }); }, aoGo() { session = makeAoSession(d.t); go('quiz'); }, aoGoFromLearn() { session = makeAoSession(view.t); go('quiz'); },
      aoTest() { session = makeAoTest(); session.left = session.secs; go('quiz'); }, aoDaily() { session = makeDaily(); go('quiz'); },
      mToggle() { const ss = session; if (ss.picked !== null) return; ss.sel = ss.sel || {}; ss.sel[d.j] = !ss.sel[d.j]; render(); },
      mBS() { const ss = session; if (ss.picked !== null) return; ss.sel = ss.sel || {}; ss.sel[d.j] = d.v === '1'; render(); },
      mCheck() { checkMulti(); },
      kbMode() { gameState.mode = d.v; render(); }, kbMax() { gameState.max = Number(d.v); render(); }, kbGo() { kbStart(); }, kbIntro() { gameState.phase = 'intro'; render(); }, kbKey() { kbKey(d.v); },
      pmTopic() { view.msub = 'topic'; view.mt = d.id; view.ptt = 'kartu'; view.samples = null; render(); window.scrollTo(0, 0); },
      pmJadwal() { view.msub = 'jadwal'; view.jedit = null; render(); window.scrollTo(0, 0); },
      pmBack() { view.msub = null; render(); window.scrollTo(0, 0); },
      pmTab() { view.ptt = d.v; render(); }, pmSamples() { view.samples = null; render(); },
      pmHide() { const k = S.kids.find((x) => x.id === view.kidId) || S.kids[0]; const h = Object.assign({}, S.cfg.hidden || {}); const arr = (h[k.id] || []).slice(); const i = arr.indexOf(view.mt); if (i >= 0) arr.splice(i, 1); else arr.push(view.mt); h[k.id] = arr; S.cfg.hidden = h; pushCfg(); toast(i >= 0 ? 'Ditampilkan lagi' : 'Disembunyikan dari HP ' + k.name); render(); },
      pmTask() { const id = view.mt; view.tab = 'tugas'; view.msub = null; view.tf = { type: id.startsWith('ao-') ? 'asah' : 'tka', subj: id, babId: '', target: 1, due: '', note: '', title: '', editId: null }; render(); window.scrollTo(0, 0); },
      jEdit() { view.jedit = d.id; view.confirmJ = null; render(); }, jCancel() { view.jedit = null; render(); },
      jSave() {
        const st = (document.getElementById('jStart') || {}).value || ''; let en = (document.getElementById('jEnd') || {}).value || ''; if (en && st && en < st) return toast('Hari terakhir sebelum hari pertama');
        const exams = (S.cfg.exams || []).slice();
        if (d.id === 'tka') { const e = exams.find((x) => x.kind === 'tka'); if (e) Object.assign(e, { start: st, end: en }); else exams.push({ id: 'tka', kind: 'tka', title: 'TKA SD', start: st, end: en }); }
        else { const title = ((document.getElementById('jTitle') || {}).value || '').trim(); if (!title) return toast('Nama tes belum diisi'); if (!st) return toast('Isi hari pertama'); const kids = [...app.querySelectorAll('[data-jk]')].filter((x) => x.checked).map((x) => x.dataset.jk);
          if (d.id === 'new') exams.push({ id: uid(), kind: 'custom', title, kids, start: st, end: en || st }); else { const e = exams.find((x) => x.id === d.id); if (e) Object.assign(e, { title, kids, start: st, end: en || st }); } }
        S.cfg.exams = exams; pushCfg(); view.jedit = null; toast('Jadwal disimpan'); render();
      },
      jDel() { if (view.confirmJ !== d.id) { view.confirmJ = d.id; return render(); } S.cfg.exams = (S.cfg.exams || []).filter((x) => x.id !== d.id); view.confirmJ = null; view.jedit = null; pushCfg(); toast('Jadwal dihapus'); render(); },
      jAo() { S.cfg.aoMonthly = S.cfg.aoMonthly === false; pushCfg(); render(); },
      resultBack() { backFromSession(); },
      game() { startGame(d.id); },
      kilatStart() { kilatStart(); },
      kilatAns() { const gs = gameState; if (gs.phase !== 'play') return; if (gs.q.options[Number(d.j)] === gs.q.answer) { gs.score++; beep(true); } else beep(false); gs.q = kilatQ(kid().grade); render(); },
      bsStart() { bsStart(d.v); },
      kuisGo() { mcStart('kuis', d.v); },
      kuisAgain() { gameState = { id: 'mc', kind: 'kuis', phase: 'intro' }; render(); window.scrollTo(0, 0); },
      mcAns() { mcAnswer(Number(d.j)); },
      mcClue() { const it = gameState.items[gameState.i]; if (it.shown < 3) { it.shown++; render(); } },
      mcNext() { mcNext(); },
      mcSpeak() { const it = gameState.items[gameState.i]; speak(it.speak, 'en'); },
      kalGo() { gameState = { id: 'kalimat', phase: 'play', left: 60, score: 0, n: 0, cur: kalItem(), fb: null }; render(); startTimerFinish('kalimat', 2); },
      kalTap() { kalTap(Number(d.j)); },
      lawanGo() { gameState = { id: 'lawan', phase: 'play', left: 60, score: 0, round: lawanRound(kid()) }; render(); startTimerFinish('lawan', 2); },
      lawanL() { lawanTap('L', Number(d.j)); }, lawanR() { lawanTap('R', Number(d.j)); },
      pizzaTap() { const gs = gameState; if (gs.fb) return; const it = gs.items[gs.i]; const j = Number(d.j); it.sel = it.sel.includes(j) ? it.sel.filter((x) => x !== j) : it.sel.concat([j]); render(); },
      pizzaCek() { const gs = gameState; const it = gs.items[gs.i]; const ok = it.sel.length * it.b === it.a * it.n; if (ok) gs.score++; beep(ok); gs.fb = { ok }; render(); },
      pizzaNext() { stepNext('pizza', 5); },
      tokoAdd() { const it = gameState.items[gameState.i]; if (!gameState.fb) { it.coins.push(Number(d.v)); render(); } },
      tokoUndo() { const it = gameState.items[gameState.i]; it.coins.pop(); render(); },
      tokoTotal() { gameState.items[gameState.i].showTotal = true; render(); },
      tokoCek() { const gs = gameState; const it = gs.items[gs.i]; const ok = it.coins.reduce((a, x) => a + x, 0) === it.change; if (ok) gs.score++; beep(ok); gs.fb = { ok }; render(); },
      tokoNext() { stepNext('toko', 5); },
      urutTap() { const gs = gameState; const it = gs.items[gs.i]; if (gs.fb) return; it.picked.push(Number(d.j)); if (it.picked.length === it.steps.length) { const ok = it.picked.every((pi, x) => it.steps[pi] === it.correct[x]); if (ok) gs.score++; beep(ok); gs.fb = { ok }; } render(); },
      urutUndo() { gameState.items[gameState.i].picked.pop(); render(); },
      urutNext() { stepNext('urut', 5); },
      kelPick() { const r = gameState.rounds[gameState.i]; r.sel = Number(d.j); r.items.forEach((x) => { x.shake = false; }); render(); },
      kelBox() { const gs = gameState; const r = gs.rounds[gs.i]; if (r.sel === null) { toast('Ketuk bendanya dulu'); return; } const x = r.items[r.sel]; const bi = Number(d.v);
        if (x.b === bi) { x.placed = true; if (!x.miss) gs.score++; beep(true); r.sel = null; } else { x.miss = true; x.shake = true; beep(false); } render(); },
      kelNext() { const gs = gameState; if (gs.i < gs.rounds.length - 1) { gs.i++; render(); window.scrollTo(0, 0); } else finishGame('kelompok', 2); },
      petaTap() { const gs = gameState; if (gs.fb) return; const it = gs.items[gs.i]; const ok = d.v === it.ans; if (ok) gs.score++; beep(ok); gs.fb = { ok, pick: d.v }; render(); const fb = app.querySelector('.feedback'); if (fb) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); },
      petaNext() { stepNext('peta', 5); },
      jamSet() { const it = gameState.items[gameState.i]; if (gameState.fb) return; if (d.v === 'h+') it.h = it.h % 12 + 1; if (d.v === 'h-') it.h = it.h === 1 ? 12 : it.h - 1; if (d.v === 'm+') it.m = (it.m + it.step) % 60; if (d.v === 'm-') it.m = (it.m - it.step + 60) % 60; render(); },
      jamCek() { const gs = gameState; const it = gs.items[gs.i]; const ok = it.h === it.th && it.m === it.tm; if (ok) gs.score++; beep(ok); gs.fb = { ok }; render(); },
      jamNext() { stepNext('jam', 5); },
      bsAns() { bsAnswer(d.v); },
      tebakTap() {
        const gs = gameState; const ch = d.v; if (gs.feedback || gs.guessed.includes(ch)) return; gs.guessed.push(ch);
        const L = lettersOf(gs.items[gs.i].word);
        if (L.includes(ch)) { beep(true); if (L.every((x) => gs.guessed.includes(x))) { gs.feedback = 'ok'; gs.score++; } }
        else { gs.lives--; beep(false); if (gs.lives <= 0) gs.feedback = 'no'; }
        render();
      },
      tebakHint() { const gs = gameState; if (gs.feedback || gs.lives <= 1) return; const L = lettersOf(gs.items[gs.i].word); const miss = L.filter((x) => !gs.guessed.includes(x)); if (!miss.length) return; gs.lives--; gs.guessed.push(pick(miss)); if (L.every((x) => gs.guessed.includes(x))) { gs.feedback = 'ok'; gs.score++; } render(); },
      tebakNext() { const gs = gameState; if (gs.i < gs.items.length - 1) { gs.i++; gs.guessed = []; gs.lives = 6; gs.feedback = null; render(); window.scrollTo(0, 0); } else finishWordGame('tebak', 6); },
      kataTap() { const gs = gameState; if (gs.feedback) return; gs.built.push(Number(d.j)); const L = lettersOf(gs.items[gs.i].word); if (gs.built.length === L.length) { const ok = gs.built.map((x) => gs.tiles[x]).join('') === L.join(''); gs.feedback = ok ? (gs.hinted ? 'hint' : 'ok') : 'no'; if (ok && !gs.hinted) gs.score++; beep(ok); } render(); },
      kataUndo() { gameState.built.pop(); render(); },
      kataHint() { const gs = gameState; const it = gs.items[gs.i]; const L = lettersOf(it.word); const need = L[gs.built.length]; const j = gs.tiles.findIndex((l, x) => l === need && !gs.built.includes(x)); gs.hinted = true; if (j >= 0) { gs.built.push(j); if (gs.built.length === L.length) gs.feedback = 'hint'; } speak(it.word.toLowerCase(), it.lang); render(); },
      kataNext() { const gs = gameState; if (gs.i < gs.items.length - 1) { gs.i++; gs.built = []; gs.hinted = false; gs.tiles = scramble(lettersOf(gs.items[gs.i].word)); gs.feedback = null; render(); window.scrollTo(0, 0); } else finishWordGame('kata', 5); },
      memTap() {
        const gs = gameState; const j = Number(d.j); const c = gs.cards[j]; if (gs.lock || c.done || gs.open.includes(j)) return;
        gs.open.push(j);
        if (gs.open.length === 2) {
          gs.moves++; const [x, y] = gs.open;
          if (gs.cards[x].pair === gs.cards[y].pair) { gs.cards[x].done = gs.cards[y].done = true; gs.open = []; beep(true);
            if (gs.cards.every((q) => q.done)) { const k = kid(); k.games.ingat = k.games.ingat ? Math.min(k.games.ingat, gs.moves) : gs.moves; k.xp += 20; touchStreak(k); checkBadges(k); touchKid(k); confetti(); } }
          else { gs.lock = true; setTimeout(() => { gs.open = []; gs.lock = false; render(); }, 900); }
        }
        render();
      },
      parent() { if (isAuthed() && (S.pin || isParentPhone())) go('parent'); else go('pin', { entry: '' }); },
      syncSetup() { go('syncSetup', { code: '' }); },
      footerTap() { if (!isKidPhone()) return; footerTaps++; clearTimeout(footerTimer); footerTimer = setTimeout(() => { footerTaps = 0; }, 2000); if (footerTaps >= 5) { footerTaps = 0; go('pin', { entry: '' }); } },
      gateBack() { go('gate'); },
      connectCode() { const j = parseJoin(document.getElementById('joinIn').value); if (!j) return toast('Kode sambung tidak valid'); connectWith(j.u, j.t); },
      connectUrl() { connectWith(document.getElementById('syncUrl').value, document.getElementById('syncTok').value); },
      pickRole() { chooseRole(d.v, d.id); },
      disconnectNow() { disconnect(); go(S.kids.length ? 'who' : 'welcome'); },
      syncNowBtn() { syncNow(true); },
      copyCode() { try { navigator.clipboard.writeText(joinCode()).then(() => toast('Kode disalin'), () => toast('Tekan lama kode untuk menyalin')); } catch (e) { toast('Tekan lama kode untuk menyalin'); } },
      changeRole() { S.lastPull = null; S.sync.role = 'pending'; save(); syncRoleRefresh(); },
      disconnect() { if (!view.confirmDisc) { view.confirmDisc = true; return render(); } disconnect(); toast('Sinkron diputuskan'); go('parent', { tab: 'settings' }); },
      doTask() {
        const k = kid(); const t = S.remote.tasks.find((x) => x.id === d.id); if (!k || !t) return; const pack = kidPack(k);
        if (t.type === 'buku') { const b = bookById(t.subj); if (!b) return toast('Buku untuk tugas ini tidak ditemukan'); bkStartPage(b.id, bookStats(k, b).next); return; }
        if (t.type === 'bebas') { k.taskDone[t.id] = t.target; touchKid(k); toast('✅ Tugas selesai!'); confetti(); render(); return; }
        if (t.type === 'tka') { if (String(t.subj).startsWith('try-')) { session = makeTkaTryout(t.subj.slice(4)); session.left = session.secs; } else if (tkaTopic(t.subj)) session = makeTkaSession(t.subj); else return toast('Materi tugas ini tidak ditemukan'); go('quiz'); return; }
        if (t.type === 'asah') { if (t.subj === 'test') { session = makeAoTest(); session.left = session.secs; } else if (t.subj === 'daily') session = makeDaily(); else if (aoSub(t.subj)) session = makeAoSession(t.subj); else return toast('Materi tugas ini tidak ditemukan'); go('quiz'); return; }
        if (!pack || (t.subj !== 'all' && !findPackSubj(pack, t.subj))) return toast('Paket untuk tugas ini tidak ditemukan');
        if (t.type === 'latihan') { session = makePackSession(t.subj, t.babId); go('quiz'); }
        else if (t.type === 'kartu') go('learn', { kind: 'pack', s: t.subj, b: t.babId, i: 0 });
        else { session = makeExamSession(t.subj); session.left = session.secs; go('quiz'); }
      },
      redeem() {
        const k = kid(); const r = S.remote.rewards.find((x) => x.id === d.id); if (!k || !r) return; if (rewardUsed(k, r)) return toast('Hadiah ini sudah ditukar');
        if (xpAvail(k) < r.cost) return toast('XP belum cukup');
        if (view.confirmR !== r.id) { view.confirmR = r.id; return render(); }
        view.confirmR = null; queueOp('redeem', { id: uid(), kidId: k.id, rewardId: r.id, rewardName: r.name, cost: r.cost, at: Date.now() });
        toast(`🎁 Permintaan dikirim ke ${caller()}`); render();
      },
      saveTask() {
        readTaskForm(); const tf = view.tf; const k = S.kids.find((x) => x.id === view.kidId); const pack = kidPack(k);
        if (tf.type === 'bebas' && !tf.title.trim()) return toast('Tulis tugasnya dulu');
        const target = tf.type === 'kartu' || tf.type === 'bebas' ? 1 : tf.target;
        const old = tf.editId ? S.remote.tasks.find((x) => x.id === tf.editId) : null;
        const task = { id: tf.editId || uid(), kidId: k.id, by: old ? (old.by || '') : (S.myCall || ''), type: tf.type, packId: pack ? pack.id : '', subj: tf.type === 'bebas' ? '' : tf.subj, babId: tf.type === 'latihan' || tf.type === 'kartu' ? tf.babId : '', target, due: tf.due || '', note: (tf.note || '').trim(), status: 'aktif', createdAt: old ? old.createdAt : Date.now() };
        task.title = tf.type === 'bebas' ? tf.title.trim() : taskTitle(Object.assign({}, tf, { target }), pack);
        queueOp('saveTask', task); toast(tf.editId ? 'Tugas diperbarui' : `Tugas dikirim ke ${k.name}`);
        view.tf = { type: tf.type, subj: tf.subj, babId: '', target: 1, due: '', note: '', title: '', editId: null }; render();
      },
      editTask() { const t = S.remote.tasks.find((x) => x.id === d.id); if (!t) return; view.kidId = t.kidId; view.tf = { type: t.type, subj: t.subj || 'all', babId: t.babId, target: t.target, due: t.due || '', note: t.note || '', title: t.type === 'bebas' ? t.title : '', editId: t.id }; render(); window.scrollTo(0, 0); },
      cancelTask() { view.tf = null; render(); },
      delTask() { if (view.confirmT !== d.id) { view.confirmT = d.id; return render(); } view.confirmT = null; queueOp('deleteTask', { id: d.id }); toast('Tugas dihapus'); render(); },
      quickReward() { view.rf = { emoji: d.e, name: d.n, cost: Number(d.c), editId: null }; render(); },
      saveReward() {
        const rf = view.rf; app.querySelectorAll('[data-rf]').forEach((el) => { rf[el.dataset.rf] = el.value; }); rf.kids = [...app.querySelectorAll('[data-rk]')].filter((x) => x.checked).map((x) => x.dataset.rk);
        if (!String(rf.name).trim()) return toast('Nama hadiah belum diisi'); const cost = Math.max(10, Number(rf.cost) || 0); const id = rf.editId || uid();
        queueOp('saveReward', { id, name: String(rf.name).trim(), emoji: String(rf.emoji || '🎁').trim() || '🎁', cost, active: true });
        const meta = Object.assign({}, S.cfg.rmeta || {}); meta[id] = { cat: rf.cat === 'lain' ? '' : rf.cat, kids: rf.kids, once: rf.once === '1' || rf.once === true }; S.cfg.rmeta = meta; pushCfg();
        toast(rf.editId ? 'Hadiah diperbarui' : 'Hadiah ditambahkan'); view.rf = null; render();
      },
      editReward() { const r = S.remote.rewards.find((x) => x.id === d.id); if (!r) return; const m = rmeta(r); view.rf = { emoji: r.emoji, name: r.name, cost: r.cost, once: !!m.once, kids: (m.kids || []).slice(), cat: catOf(r), editId: r.id }; render(); },
      cancelReward() { view.rf = null; render(); },
      delReward() { if (view.confirmRw !== d.id) { view.confirmRw = d.id; return render(); } view.confirmRw = null; queueOp('deleteReward', { id: d.id }); toast('Hadiah dihapus'); render(); },
      approveRed() { queueOp('setRedemption', { id: d.id, status: 'disetujui' }); toast('Disetujui ✓'); render(); },
      rejectRed() { queueOp('setRedemption', { id: d.id, status: 'ditolak' }); toast('Ditolak, XP dikembalikan'); render(); },
      pinKey() { pinKey(d.v); },
      ptab() { view.tab = d.v; view.sub = null; view.msub = null; view.rcat = null; view.rf = null; if (d.v === 'hadiah') seedRewards(); render(); window.scrollTo(0, 0); },
      pkid() { view.kidId = d.v; view.tf = null; render(); },
      goSync() { view.tab = 'aku'; view.sub = 'sync'; render(); window.scrollTo(0, 0); },
      psub() { view.sub = d.v; render(); window.scrollTo(0, 0); },
      pakuBack() { view.sub = null; render(); },
      phome() { view.tab = 'home'; render(); window.scrollTo(0, 0); },
      pdetail() { view.tab = 'progress'; view.kidId = d.id; render(); window.scrollTo(0, 0); },
      newTaskFor() { view.tab = 'tugas'; if (d.id) view.kidId = d.id; view.tf = null; render(); window.scrollTo(0, 0); },
      setMyCall() { S.myCall = d.v; save(); render(); toast('Disimpan: ' + d.v); },
      setCall() { queueOp('saveSettings', { key: 'callName', value: d.v }); render(); toast('Panggilan disimpan'); },
      setCallCustom() { const v = document.getElementById('callCustom').value.trim(); if (!v) return toast('Ketik panggilan dulu'); queueOp('saveSettings', { key: 'callName', value: v }); render(); toast('Panggilan disimpan'); },
      toggleSound() { S.sound = !S.sound; save(); render(); },
      changePin() { go('pin', { change: true, entry: '' }); },
      wipeStart() { go('pin', { entry: '', next: 'wipe' }); },
      wipeDo() { if (document.getElementById('wipeTxt').value.trim().toUpperCase() !== 'HAPUS') return toast('Ketik HAPUS untuk melanjutkan'); const unlocked = S.unlocked; try { localStorage.removeItem(KEY); } catch (e) { /* */ } S = load(); S.unlocked = unlocked; save(); clearInterval(autoSync); toast('Data dihapus'); go('welcome'); },
      backup() {
        const blob = new Blob([JSON.stringify({ app: 'PintarKu', version: VERSION, at: new Date().toISOString(), kids: S.kids, sound: S.sound, packs: S.packs, reviewed: S.reviewed, callName: S.callName, packDates: S.packDates, remote: S.remote, cfg: S.cfg }, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `PintarKu-cadangan-${today()}.json`; document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
      },
      makeHash() { const v = document.getElementById('newInvite').value.trim(); if (v.length < 4) return toast('Minimal 4 karakter'); document.getElementById('hashOut').innerHTML = `<div class="code">INVITE_HASH: '${inviteHash(v)}',</div><p class="small muted">Kode baru: <b>${esc(v.toUpperCase())}</b>. Bagikan hanya ke keluarga.</p>`; }
    };
    if (H[a]) H[a](); else if (BK_H[a]) BK_H[a](d);
  });
  function keepDraft() { if (!view.draft) return; const n = document.getElementById('kname'); if (n) view.draft.name = n.value; const p = document.getElementById('kpack'); if (p) view.draft.packId = p.value; }
  function backFromSession() {
    if (session.ret) { go('topik', session.ret); return; }
    const r = session.retry;
    if (r.type === 'topic') go('subject', { id: r.sid, g: r.g });
    else if (r.type === 'pack') go('packSubj', { s: r.sid });
    else if (r.type === 'tka' || r.type === 'tkaTry') go('tka');
    else if (r.type === 'ao' || r.type === 'aoTest' || r.type === 'daily') go('asah');
    else go('ujian');
  }
  function validPack(p) { return p && typeof p.id === 'string' && typeof p.title === 'string' && Array.isArray(p.subjects) && p.subjects.every((s) => s.id && Array.isArray(s.babs) && s.babs.every((b) => b.id && Array.isArray(b.cards) && Array.isArray(b.qs) && b.qs.every((q) => typeof q.q === 'string' && typeof q.a === 'string' && Array.isArray(q.d)) && (!b.es || (Array.isArray(b.es) && b.es.every((q) => typeof q.q === 'string' && typeof q.k === 'string'))))); }
  app.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.dataset.pdate) { const id = t.dataset.pdate; const dts = Object.assign({}, S.packDates); dts[id] = Object.assign({}, dts[id] || {}, { [t.dataset.k]: t.value || null }); queueOp('saveSettings', { key: 'packDates', value: dts }); toast('Tanggal disimpan'); return; }
    if (t.dataset.review) { const rv = Object.assign({}, S.reviewed, { [t.dataset.review]: t.checked }); queueOp('saveSettings', { key: 'reviewed', value: rv }); return; }
    if (t.dataset.tf) { readTaskForm(); if (t.tagName === 'SELECT') render(); return; }
    if (t.dataset.jk || t.dataset.rk) { t.parentElement.classList.toggle('on', t.checked); return; }
    if (t.id === 'importPack') {
      const f = t.files[0]; if (!f) return; const r = new FileReader();
      r.onload = () => { try { const p = JSON.parse(r.result);
          if (validBook(p)) { S.books = S.books.filter((x) => x.id !== p.id).concat([p]); pushPack('book:' + p.id); save(); syncSoon(300); toast(`Diimpor: buku ${p.title} kelas ${p.grade}, ${p.pages.length} halaman${connected() ? ' · dikirim ke HP anak' : ''}`); render(); return; }
          if (!validPack(p)) throw new Error('x'); const old = S.packs.find((x) => x.id === p.id); const nb = (p.subjects || []).reduce((a, x) => a + x.babs.length, 0);
          S.packs = S.packs.filter((x) => x.id !== p.id).concat([old && !p.replace ? mergePack(old, p) : p]); pushPack(p.id); save(); syncSoon(300); toast(`Diimpor: ${p.subjects.length} mapel, ${nb} bab → ${p.title}${connected() ? ' · dikirim ke HP anak' : ''}`); render(); } catch (e) { toast('File paket tidak valid'); } };
      r.readAsText(f); return;
    }
    if (t.id === 'restore') {
      const f = t.files[0]; if (!f) return; const r = new FileReader();
      r.onload = () => { try { const data = JSON.parse(r.result); if (data.app !== 'PintarKu' || !Array.isArray(data.kids)) throw new Error('x'); S.kids = data.kids; S.packs = data.packs || S.packs; S.reviewed = data.reviewed || S.reviewed; S.callName = data.callName || S.callName; S.packDates = data.packDates || S.packDates; S.remote = data.remote || S.remote; if (data.cfg) S.cfg = Object.assign({ exams: [], hidden: {}, aoMonthly: true }, data.cfg); S.kids.forEach((k) => { k.taskDone = k.taskDone || {}; k.stateAt = Date.now(); k.synced = false; }); S.currentKid = data.kids[0] ? data.kids[0].id : null; save(); toast('Cadangan dipulihkan'); go('parent'); } catch (e) { toast('File cadangan tidak valid'); } };
      r.readAsText(f);
    }
  });
  app.addEventListener('input', (ev) => { const t = ev.target; if (t.id === 'esAns' && session) session.esText = t.value; if (t.dataset.tf && view.tf && t.tagName === 'INPUT') view.tf[t.dataset.tf] = t.value; if (t.dataset.rf && view.rf) view.rf[t.dataset.rf] = t.value; });
  async function syncRoleRefresh() { try { const d = await apiGet(S.sync.url, S.sync.token); if (d.ok) S.lastPull = d; } catch (e) { /* */ } save(); go('syncRole'); }
  app.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.id === 'inv') { const b = app.querySelector('[data-act="checkInvite"]'); if (b) b.click(); } });

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !window.PK_PREVIEW) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
  }
  // tautan sambung: …/#join=PK1-…
  if (/^#join=/.test(location.hash)) { view = { name: 'syncSetup', code: location.hash.slice(6) }; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* */ } }
  render();
  if (connected() && S.sync.role !== 'pending') { startAutoSync(); syncSoon(600); }
})();
