/* PintarKu v1.1 — aplikasi belajar kelas 1–6 + Paket ASAS dari kisi-kisi sekolah
   Created by CreanovativeCo. Data tersimpan di perangkat (offline). */
(function () {
  'use strict';
  const C = window.PK_CONTENT;
  const CFG = window.PK_CONFIG || {};
  const BUILTIN_PACKS = window.PK_PACKS || [];
  const VERSION = '1.3.1';
  const KEY = 'pintarku.v1';
  const AVATARS = ['🦊', '🐼', '🐯', '🐰', '🦄', '🐸', '🐧', '🦁', '🐨', '🐙', '🦋', '🐬'];
  const CALLS = ['Mommy & Daddy', 'Mommy', 'Daddy', 'Mama', 'Ayah', 'Umi', 'Abi'];
  const QUIZ_LEN = 10;
  const EXAM_LEN = 20;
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
    return d;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { memStore = S; } }
  let S = load();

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
  function allPacks() {
    const map = new Map(); BUILTIN_PACKS.forEach((p) => map.set(p.id, p)); S.packs.forEach((p) => map.set(p.id, p));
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
  const SAFE_VIEWS = ['home', 'who', 'materi', 'ujian', 'main', 'parent', 'packSubj', 'subject', 'syncRole'];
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
      case 'saveSettings': if (['callName', 'pin'].includes(d.key)) S[d.key] = d.value; else if (['reviewed', 'packDates'].includes(d.key)) S[d.key] = d.value; break;
      default: break;
    }
  }
  function queueOp(action, data) { applyLocal({ action, data }); if (connected()) S.outbox.push({ action, data }); save(); syncSoon(300); }
  function kidState(k) { return { xp: k.xp, streak: k.streak, lastDay: k.lastDay, progress: k.progress, log: k.log.slice(0, 80), games: k.games, badges: k.badges, taskDone: k.taskDone || {} }; }
  function applyState(k, st, at) { Object.assign(k, { xp: st.xp || 0, streak: st.streak || 0, lastDay: st.lastDay || null, progress: st.progress || {}, log: st.log || [], games: st.games || {}, badges: st.badges || [], taskDone: st.taskDone || {} }); k.stateAt = at; }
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
    { id: 'gamer', icon: '🎮', name: 'Jago Main', test: (k) => Object.keys(k.games || {}).length >= 3 }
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
  const subjLabel = (l) => { if (l.packId) { const p = packById(l.packId); const s = p && findPackSubj(p, l.subj); return s ? s.icon + ' ' + s.name : '📦'; } const s = subj(l.subj); return s ? s.icon : ''; };

  // ---------- router ----------
  let view = { name: 'boot' }; let session = null; let gameState = null; let timerId = null; let examTimer = null;
  function go(name, params = {}) { clearInterval(timerId); timerId = null; if (name !== 'quiz') { clearInterval(examTimer); examTimer = null; } try { speechSynthesis.cancel(); } catch (e) { /* */ } view = { name, ...params }; render(); window.scrollTo(0, 0); }
  function topbar(title, back, right = '') {
    return `<div class="top">${back ? `<button class="icon-btn" data-act="${back}" aria-label="Kembali">←</button>` : ''}<div class="title">${title}</div>${right}</div>`;
  }
  const footer = () => `<div class="footer" data-act="footerTap">PintarKu v${VERSION} · ${esc(CFG.CREDIT || 'Created by CreanovativeCo')}</div>`;
  let footerTaps = 0; let footerTimer = null;
  const TABS = [['home', '🏠', 'Beranda'], ['materi', '📚', 'Materi'], ['ujian', '⏱️', 'Ujian'], ['main', '🎮', 'Main']];
  const tabbar = (on) => `<nav class="tabbar">${TABS.map(([id, ic, n]) => `<button class="${id === on ? 'on' : ''}" data-act="tab" data-v="${id}"><span>${ic}</span>${n}</button>`).join('')}</nav>`;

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
      <p class="center muted">Belajar sesuai kisi-kisi sekolah, plus Matematika, Bahasa Indonesia, IPAS, dan English untuk kelas 1–6. Bisa dipakai tanpa internet.</p>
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
    return `<div class="tiles3"><div class="t3" style="background:#FDE8EF"><b>🔥 ${k.streak}</b><span>hari beruntun</span></div><div class="t3" style="background:#FFF1E2"><b>⭐ ${xpAvail(k)}</b><span>XP · Level ${level(k.xp)}</span></div><div class="t3" style="background:#ECE8FF"><b>${ready === null ? '🏅 ' + k.badges.length : '📚 ' + ready + '%'}</b><span>${ready === null ? 'lencana' : 'siap ujian'}</span></div></div>`;
  }
  VIEWS.who = () => {
    const kids = S.kids.filter((k) => !isKidPhone() || k.id === S.sync.kidId);
    return `<div class="stack" style="padding-top:calc(16px + env(safe-area-inset-top))">
      <div class="hero"><div class="row between"><div><h1 style="font-size:28px">Halo! 👋</h1><div class="muted" style="font-weight:700">${esc(todayLong())}</div></div><div class="result-big" style="font-size:46px">🦉</div></div>
        <div style="font-weight:800;margin-top:8px">Siapa yang mau belajar hari ini?</div></div>
      ${kids.map((k) => { const ts = tasksFor(k.id).filter((t) => taskDone(k, t) < t.target); return `<div class="kid-card">
        <div class="row"><span class="avatar lg" style="width:64px;height:64px;font-size:38px">${k.avatar}</span><div class="grow"><h2>${esc(k.name)}</h2><div class="small muted" style="font-weight:700">Kelas ${k.grade}${kidPack(k) ? ' · ' + esc(kidPack(k).title) : ''}</div></div></div>
        ${kidStatTiles(k)}
        ${examRow(k)}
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
    const pack = kidPack(k); const lv = level(k.xp), into = k.xp % 100; const doneToday = k.lastDay === today();
    let banner = '';
    if (pack) {
      const dd = daysTo(pack.start); const de = daysTo(pack.end);
      const msg = dd === null ? 'Tanggal ujian belum diatur' : dd > 1 ? `Mulai ${fmtDate(pack.start)} · ${dd} hari lagi` : dd === 1 ? 'Mulai BESOK — semangat!' : (de !== null && de >= 0) ? 'Sedang berlangsung — semangat! 💪' : 'Sudah selesai — hebat!';
      banner = `<div class="hero" style="display:flex;gap:12px;align-items:center"><div style="font-size:42px">📅</div><div class="grow"><div class="small" style="font-weight:800;color:#6B4A8C">${esc(pack.title.toUpperCase())}</div><div style="font-size:18px;font-weight:900;line-height:1.25">${esc(msg)}</div><div class="small muted">Pertama: ${pack.subjects.slice(0, 3).map((s) => esc(s.name)).join(' → ')} …</div></div><button class="pill" data-act="tab" data-v="ujian" style="background:var(--ink);color:#fff">Latih</button></div>`;
    }
    return `${topbar(`Halo, ${esc(k.name)}! 👋`, '', `<button class="avatar" data-act="who" aria-label="Ganti anak">${k.avatar}</button>`)}
    <div class="stack">
      ${connected() ? '' : `<button class="list-item" data-act="syncSetup" style="background:#EEF2FF"><span class="ico" style="background:#fff">🔗</span><span class="meta"><h3>Sambungkan ke keluarga</h3><span class="small muted">Tempel kode keluarga dari HP Mommy supaya tugas & progres tersambung</span></span>›</button>`}
      ${banner}
      ${kidTasksCard(k)}
      <div class="row" style="gap:8px">
        <div class="statbox"><b>🔥 ${k.streak}</b><span>hari beruntun</span></div>
        <div class="statbox"><b>⭐ ${k.xp}</b><span>XP · Level ${lv}</span><div class="xpbar"><i style="width:${into}%"></i></div></div>
        <div class="statbox"><b>🏅 ${k.badges.length}</b><span>lencana</span></div>
      </div>
      <div class="card small" style="font-weight:700">${doneToday ? `🎉 Kamu sudah belajar hari ini. ${esc(caller())} bangga!` : '🌤️ Yuk, belajar 10 menit hari ini. Pilih satu mapel di bawah!'}</div>
      ${pack ? `<div class="row between"><h2>Mapel ujian</h2><span class="muted small">urut sesuai jadwal</span></div>
      <div class="grid4">${pack.subjects.map((s) => `<button class="mini" style="background:${s.color}" data-act="packSubj" data-s="${s.id}"><span class="ico">${s.icon}</span><span class="nm">${esc(s.name)}</span><span class="pc">${subjReady(k, s)}%</span></button>`).join('')}</div>` : ''}
      <div class="row between"><h2>Belajar per kelas</h2><button class="pill" data-act="tab" data-v="materi">Lihat semua</button></div>
      <div class="grid2">${C.SUBJECTS.map((s) => `
        <button class="tile" style="background:${s.color}" data-act="subject" data-id="${s.id}" data-g="${k.grade}">
          <span class="ico">${s.icon}</span><span class="name">${s.name}</span><span class="small">Kelas ${k.grade} · ${topicsOf(s.id, k.grade).length} topik</span>
          <span class="prog"><i style="width:${Math.round(subjProgress(k, s.id, k.grade) * 100)}%"></i></span>
        </button>`).join('')}</div>
      ${footer()}
    </div>${tabbar('home')}`;
  };

  // --- MATERI
  VIEWS.materi = () => {
    const k = kid(); const pack = kidPack(k); const g = view.grade || k.grade;
    return `${topbar('📚 Materi', '', `<button class="avatar" data-act="who" aria-label="Ganti anak">${k.avatar}</button>`)}
    <div class="stack">
      ${pack ? `<h2>📦 ${esc(pack.title)}</h2><p class="muted small" style="margin:0">Sesuai kisi-kisi sekolah. Baca kartu materi, lalu latihan per bab.</p>
      <div class="stack">${pack.subjects.map((s) => `<button class="list-item" data-act="packSubj" data-s="${s.id}"><span class="ico" style="background:${s.color}">${s.icon}</span><span class="meta"><h3>${esc(s.name)}</h3><span class="muted small">${s.babs.length} bab · ${s.babs.reduce((a, b) => a + b.qs.length, 0)} soal · siap ${subjReady(k, s)}%</span></span>${isReviewed(pack, s) ? '›' : '<span class="chk">menunggu dicek</span>'}</button>`).join('')}</div>` : ''}
      <h2 style="margin-top:8px">🧩 Latihan per kelas</h2>
      <div class="chips">${[1, 2, 3, 4, 5, 6].map((x) => `<button class="chip ${x === g ? 'on' : ''}" data-act="browseGrade" data-v="${x}">Kelas ${x}</button>`).join('')}</div>
      <div class="grid2">${C.SUBJECTS.map((s) => `
        <button class="tile" style="background:${s.color}" data-act="subject" data-id="${s.id}" data-g="${g}">
          <span class="ico">${s.icon}</span><span class="name">${s.name}</span><span class="small">${topicsOf(s.id, g).length} topik</span>
          <span class="prog"><i style="width:${Math.round(subjProgress(k, s.id, g) * 100)}%"></i></span>
        </button>`).join('')}</div>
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
        <div class="row"><span class="ico-sm" style="background:${s.color}">${b.icon}</span><div class="grow"><h3>${esc(b.title)}</h3><span class="small muted">${b.cards.length} kartu · ${b.qs.length} soal${p.total ? ` · terbaik ${p.bestPct}%` : ''}</span></div></div>
        <div class="row"><button class="btn secondary sm" data-act="packLearn" data-s="${s.id}" data-b="${b.id}">📇 Kartu materi</button><button class="btn sm" data-act="packQuiz" data-s="${s.id}" data-b="${b.id}">✏️ Latihan</button></div></div>`; }).join('')}
      <button class="btn pink" data-act="examStart" data-s="${s.id}">⏱️ Simulasi ${esc(s.name)} (${Math.min(EXAM_LEN, s.babs.reduce((a, b) => a + b.qs.length, 0))} soal)</button>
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
        <h2>${rt(card.t)}</h2><p class="learn-body">${rt(card.b)}</p>
        <div><button class="pill speak" data-act="speakLearn">🔊 Dengarkan</button></div>
      </div>
      <div class="dots">${L.cards.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="row">${i > 0 ? '<button class="btn secondary" data-act="prevLearn">← Sebelumnya</button>' : ''}<button class="btn" data-act="${last ? L.startAct : 'nextLearn'}">${last ? 'Mulai latihan ✏️' : 'Lanjut →'}</button></div>
      ${!last ? `<button class="btn ghost" data-act="${L.startAct}">Langsung latihan ✏️</button>` : ''}
    </div>`;
  };

  // --- latihan & simulasi (jawab langsung + penjelasan)
  function packQ(q) { return { q: q.q, visual: '', answer: q.a, options: shuffle([q.a, ...q.d]), explain: q.e }; }
  function makeTopicSession(sid, g, tid) {
    const t = findTopic(sid, g, tid); const qs = []; const seen = new Set(); let guard = 0;
    while (qs.length < QUIZ_LEN && guard++ < 80) { const q = t.gen.call(t); const key = q.q + '|' + q.answer + '|' + q.visual.length; if (seen.has(key) && guard < 60) continue; seen.add(key); q.explain = q.explain + (q.hint ? ` Tips: ${q.hint}` : ''); qs.push(q); }
    return baseSession({ mode: 'latihan', key: tid, subj: sid, g, title: t.title, icon: t.icon, lang: t.lang, qs, retry: { type: 'topic', sid, g, tid } });
  }
  function makePackSession(sid, bid) {
    const pack = kidPack(kid()); const s = findPackSubj(pack, sid); const b = findBab(pack, sid, bid);
    return baseSession({ mode: 'latihan', key: b.id, subj: s.id, packId: pack.id, title: b.title, icon: b.icon, lang: s.id.startsWith('eng') ? 'en' : 'id', qs: shuffle(b.qs).map(packQ), retry: { type: 'pack', sid, bid } });
  }
  function makeExamSession(sid) {
    const pack = kidPack(kid()); let pool = [];
    const subs = sid === 'all' ? pack.subjects : [findPackSubj(pack, sid)];
    subs.forEach((s) => s.babs.forEach((b) => b.qs.forEach((q) => pool.push(q))));
    const qs = shuffle(pool).slice(0, EXAM_LEN).map(packQ);
    const s0 = subs[0];
    return baseSession({ mode: 'ujian', key: 'exam:' + pack.id + ':' + sid, subj: sid === 'all' ? 'all' : s0.id, packId: pack.id, title: sid === 'all' ? 'Simulasi campuran' : 'Simulasi ' + s0.name, icon: sid === 'all' ? '🎯' : s0.icon, lang: sid.startsWith('eng') ? 'en' : 'id', qs, secs: qs.length * 90, retry: { type: 'exam', sid } });
  }
  function baseSession(o) { return Object.assign({ i: 0, score: 0, xp: 0, picked: null, mistakes: [], start: Date.now() }, o); }

  VIEWS.quiz = () => {
    const ss = session; const q = ss.qs[ss.i]; const two = q.options.length === 2; const done = ss.picked !== null;
    const right = done && q.options[ss.picked] === q.answer;
    const timer = ss.mode === 'ujian' ? `<span class="pill timer-pill" id="examTimer">⏱️ ${fmtSecs(ss.left)}</span>` : '';
    return `${topbar(`<div class="row"><div class="qbar"><i style="width:${(ss.i + (done ? 1 : 0)) / ss.qs.length * 100}%"></i></div><span class="small">${ss.i + 1}/${ss.qs.length}</span></div>`, 'quitQuiz', timer)}
    <div class="stack">
      <div class="card stack">
        <div class="row between"><span class="muted small">${ss.icon} ${esc(ss.title)}${ss.mode === 'ujian' ? ` · skor ${ss.score}` : ''}</span><button class="pill speak" data-act="speakQ" aria-label="Bacakan soal">🔊</button></div>
        <div class="question">${rt(q.q)}</div>
        ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
      </div>
      <div class="opts ${two ? 'two' : ''}">${q.options.map((o, j) => {
        let cls = ''; if (done && o === q.answer) cls = 'correct'; else if (done && j === ss.picked) cls = 'wrong';
        return `<button class="opt ${cls}" data-act="answer" data-j="${j}" ${done ? 'disabled' : ''}><span class="letter-k">${'ABCD'[j]}</span><span class="grow">${rt(o)}</span>${cls === 'correct' ? '✅' : cls === 'wrong' ? '❌' : ''}</button>`;
      }).join('')}</div>
      ${done ? `<div class="feedback ${right ? 'ok' : 'no'}"><div class="fb-head">${right ? pick(['🎉 Benar!', '👏 Hebat, benar!', '✅ Tepat sekali!']) : '❌ Belum tepat'}</div>${right ? '' : `<div>Jawaban yang benar: <b>${rt(q.answer)}</b></div>`}<div class="fb-ex">💡 ${rt(q.explain)}</div></div>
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
    ss.picked = j;
    if (q.options[j] === q.answer) { ss.score++; ss.xp += 10; beep(true); } else { ss.mistakes.push({ q, picked: q.options[j] }); beep(false); }
    render();
    const fb = app.querySelector('.feedback'); if (fb) fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function nextQ() {
    const ss = session;
    if (ss.i < ss.qs.length - 1) { ss.i++; ss.picked = null; render(); window.scrollTo(0, 0); return; }
    finishQuiz();
  }
  function finishQuiz() {
    clearInterval(examTimer); examTimer = null;
    const ss = session; const k = kid(); const answered = ss.i + (ss.picked !== null ? 1 : 0); const total = ss.qs.length;
    const pct = Math.round(ss.score / total * 100); const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;
    if (ss.mode === 'latihan') {
      const p = k.progress[ss.key] || (k.progress[ss.key] = { best: 0, attempts: 0, correct: 0, total: 0 });
      ss.newBest = stars > p.best; p.best = Math.max(p.best, stars); p.bestPct = Math.max(p.bestPct || 0, pct); p.attempts++; p.correct += ss.score; p.total += total; p.lastAt = Date.now(); p.subj = ss.subj; if (ss.g) p.grade = ss.g; if (ss.packId) p.packId = ss.packId; p.title = ss.title;
      if (stars === 3) ss.xp += 20;
    } else { ss.xp += pct >= 80 ? 30 : 10; }
    k.xp += ss.xp; touchStreak(k);
    if (ss.mode === 'latihan' && ss.packId) bumpTasks(k, 'latihan', (t) => t.babId === ss.key);
    if (ss.mode === 'ujian') bumpTasks(k, 'simulasi', (t) => t.subj === ss.subj);
    k.log.unshift({ at: Date.now(), mode: ss.mode, subj: ss.subj, packId: ss.packId, g: ss.g, tid: ss.key, title: ss.title, score: ss.score, total, answered, stars, secs: Math.round((Date.now() - ss.start) / 1000) });
    k.log = k.log.slice(0, 300);
    ss.newBadges = checkBadges(k); ss.stars = stars; ss.pct = pct; touchKid(k);
    go('result');
    if (pct >= 70) confetti();
  }
  VIEWS.result = () => {
    const ss = session; const exam = ss.mode === 'ujian';
    const msg = ss.pct >= 90 ? 'Luar biasa! 🏆' : ss.pct >= 70 ? 'Keren sekali! 😄' : ss.pct >= 50 ? 'Bagus, terus berlatih! 🙂' : 'Tidak apa-apa, ayo coba lagi! 💪';
    return `${topbar(exam ? 'Hasil simulasi' : 'Hasil latihan', '')}
    <div class="stack center">
      <div class="card stack">
        ${exam ? `<div class="small muted">NILAI</div><div class="score-big">${ss.pct}</div>` : `<div class="result-stars">${starsTxt(ss.stars)}</div>`}
        <h2>${msg}</h2>
        <p class="muted" style="margin:0">Benar <b>${ss.score}</b> dari ${ss.qs.length} soal · +${ss.xp} XP</p>
        ${ss.newBadges.length ? `<div class="row wrap" style="justify-content:center">${ss.newBadges.map((b) => `<span class="pill">${b.icon} Lencana baru: ${b.name}</span>`).join('')}</div>` : ''}
      </div>
      ${ss.mistakes.length ? `<div class="card stack" style="text-align:left"><h3>📌 Ulang baca yang salah</h3>${ss.mistakes.map((m) => `<div class="small"><b>${rt(m.q.q)}</b><br>Jawabanmu: ${rt(m.picked)} · Benar: <b>${rt(m.q.answer)}</b><br><span class="muted">${rt(m.q.explain)}</span></div>`).join('')}</div>` : ''}
      <button class="btn" data-act="retry">🔁 Ulangi</button>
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
      <button class="btn pink" data-act="examStart" data-s="all">🎯 Simulasi campuran semua mapel (${EXAM_LEN} soal)</button>
      <div class="stack">${pack.subjects.map((s) => { const best = Math.max(0, ...k.log.filter((l) => l.mode === 'ujian' && l.subj === s.id && l.packId === pack.id).map((l) => Math.round(l.score / l.total * 100))); return `<button class="list-item" data-act="examStart" data-s="${s.id}"><span class="ico" style="background:${s.color}">${s.icon}</span><span class="meta"><h3>${esc(s.name)}</h3><span class="muted small">${Math.min(EXAM_LEN, s.babs.reduce((a, b) => a + b.qs.length, 0))} soal${best ? ` · nilai terbaik ${best}` : ''}</span></span>›</button>`; }).join('')}</div>`
      : `<div class="card center stack"><div class="result-big">📦</div><p>Belum ada paket ujian untuk kelas ${k.grade}. Minta ${esc(caller())} menambahkan paket di Mode Orang Tua.</p></div>`}
      ${exams.length ? `<h2>Riwayat simulasi</h2><div class="card stack">${exams.map((l) => `<div class="row between small"><span>${subjLabel(l)} ${esc(l.title)}</span><b>${Math.round(l.score / l.total * 100)}</b></div>`).join('')}</div>` : ''}
      ${footer()}
    </div>${tabbar('ujian')}`;
  };

  // --- MAIN tab (permainan + lencana)
  VIEWS.main = () => {
    const k = kid();
    return `${topbar('🎮 Main', '', `<button class="avatar" data-act="who" aria-label="Ganti anak">${k.avatar}</button>`)}
    <div class="stack">
      <button class="list-item" data-act="game" data-id="kilat"><span class="ico" style="background:var(--game)">⚡</span><span class="meta"><h3>Hitung Kilat</h3><span class="muted small">Jawab sebanyak-banyaknya dalam 60 detik${k.games.kilat ? ` · rekor ${k.games.kilat}` : ''}</span></span>›</button>
      <button class="list-item" data-act="game" data-id="kata"><span class="ico" style="background:var(--game)">🔤</span><span class="meta"><h3>Susun Kata</h3><span class="muted small">Susun huruf acak jadi kata${k.games.kata ? ` · rekor ${k.games.kata}/5` : ''}</span></span>›</button>
      <button class="list-item" data-act="game" data-id="ingat"><span class="ico" style="background:var(--game)">🃏</span><span class="meta"><h3>Kartu Ingatan</h3><span class="muted small">Cari pasangan kartu${k.games.ingat ? ` · rekor ${k.games.ingat} langkah` : ''}</span></span>›</button>
      ${rewardsCard(k)}
      <h2>Lencanaku</h2>
      <div class="card"><div class="row wrap">${BADGES.map((b) => `<span class="pill" style="${k.badges.includes(b.id) ? '' : 'opacity:.35'}">${b.icon} ${b.name}</span>`).join('')}</div></div>
      ${footer()}
    </div>${tabbar('main')}`;
  };

  // ---------- permainan (sama dengan v1.0) ----------
  VIEWS.game = () => {
    const k = kid(); const gs = gameState;
    if (gs.id === 'kilat') {
      if (gs.phase === 'intro') return `${topbar('⚡ Hitung Kilat', 'tabMain')}<div class="stack center"><div class="card stack"><div class="result-big">⚡</div><h2>60 detik, sebanyak-banyaknya!</h2><p class="muted">Soal menyesuaikan kelas ${k.grade}. Salah tidak mengurangi skor.</p></div><button class="btn" data-act="kilatStart">Mulai!</button></div>`;
      if (gs.phase === 'end') return `${topbar('⚡ Hitung Kilat', 'tabMain')}<div class="stack center"><div class="card stack"><div class="result-big">🏁</div><h2>Skor kamu: ${gs.score}</h2><p class="muted">${gs.record ? '🎉 Rekor baru!' : `Rekor: ${k.games.kilat || 0}`} · +${gs.score * 2} XP</p></div><button class="btn" data-act="kilatStart">Main lagi</button><button class="btn ghost" data-act="tabMain">Kembali</button></div>`;
      const q = gs.q;
      return `${topbar('⚡ Hitung Kilat', 'tabMain', `<span class="pill">✅ ${gs.score}</span>`)}<div class="stack center"><div class="timer" id="timer">${gs.left}</div><div class="card"><div class="question" style="font-size:34px">${q.q} = ?</div></div><div class="opts two">${q.options.map((o, j) => `<button class="opt" data-act="kilatAns" data-j="${j}">${o}</button>`).join('')}</div></div>`;
    }
    if (gs.id === 'kata') {
      if (gs.phase === 'end') return `${topbar('🔤 Susun Kata', 'tabMain')}<div class="stack center"><div class="card stack"><div class="result-big">🏁</div><h2>Benar ${gs.score} dari ${gs.words.length}</h2><p class="muted">+${gs.score * 5} XP</p></div><button class="btn" data-act="game" data-id="kata">Main lagi</button><button class="btn ghost" data-act="tabMain">Kembali</button></div>`;
      const w = gs.words[gs.i];
      return `${topbar(`🔤 Susun Kata ${gs.i + 1}/${gs.words.length}`, 'tabMain', `<span class="pill">${gs.lang === 'en' ? '🌍 English' : '📖 Indonesia'}</span>`)}
      <div class="stack center">
        <p class="muted">Ketuk huruf sesuai urutan untuk membentuk kata ${gs.lang === 'en' ? 'bahasa Inggris' : 'bahasa Indonesia'}.</p>
        <div class="word-slots">${w.split('').map((_, j) => `<span class="slot">${gs.built[j] !== undefined ? gs.tiles[gs.built[j]] : ''}</span>`).join('')}</div>
        <div class="word-slots">${gs.tiles.map((l, j) => `<button class="letter ${gs.built.includes(j) ? 'used' : ''}" data-act="kataTap" data-j="${j}" ${gs.built.includes(j) || gs.feedback ? 'disabled' : ''}>${l}</button>`).join('')}</div>
        ${gs.feedback ? `<div class="feedback ${gs.feedback === 'ok' ? 'ok' : 'no'}">${gs.feedback === 'ok' ? '🎉 Benar!' : `Kata yang benar: <b>${w}</b>`}</div><button class="btn" data-act="kataNext">Lanjut →</button>`
          : `<div class="row"><button class="btn secondary" data-act="kataUndo">⌫ Hapus</button><button class="btn secondary" data-act="kataHint">💡 Petunjuk</button></div>`}
      </div>`;
    }
    const done = gs.cards.every((c) => c.done);
    return `${topbar('🃏 Kartu Ingatan', 'tabMain', `<span class="pill">👣 ${gs.moves}</span>`)}
    <div class="stack">
      <p class="muted center">Buka dua kartu. Cari pasangan yang cocok${gs.level === 'low' ? ' (gambar ↔ kata Inggris)' : gs.level === 'mid' ? ' (perkalian ↔ hasil)' : ' (pecahan/desimal ↔ persen)'}.</p>
      <div class="mem-grid">${gs.cards.map((c, j) => `<button class="mem ${c.done ? 'done' : gs.open.includes(j) ? 'open' : ''}" data-act="memTap" data-j="${j}"><span class="face">${c.face}</span></button>`).join('')}</div>
      ${done ? `<div class="feedback ok center">🎉 Selesai dalam ${gs.moves} langkah! +20 XP</div><button class="btn" data-act="game" data-id="ingat">Main lagi</button>` : ''}
    </div>`;
  };
  function startGame(id) {
    const k = kid();
    if (id === 'kilat') gameState = { id, phase: 'intro' };
    if (id === 'kata') {
      const lang = k.grade >= 3 && Math.random() < 0.5 ? 'en' : (k.grade <= 2 ? pick(['id', 'id', 'en']) : 'id');
      const pool = C.WORDS[lang][k.grade]; const words = shuffle(pool).slice(0, Math.min(5, pool.length));
      gameState = { id, lang, words, i: 0, score: 0, built: [], tiles: scramble(words[0]), feedback: null };
    }
    if (id === 'ingat') {
      const levelKey = k.grade <= 2 ? 'low' : k.grade <= 4 ? 'mid' : 'high';
      const pairs = shuffle(C.MEMORY_SETS[levelKey]).slice(0, 6);
      const cards = shuffle(pairs.flatMap((p, i) => [{ face: p[0], pair: i, done: false }, { face: p[1], pair: i, done: false }]));
      gameState = { id, level: levelKey, cards, open: [], moves: 0, lock: false };
    }
    go('game');
  }
  function scramble(w) { let t; let n = 0; do { t = shuffle(w.split('')); } while (t.join('') === w && n++ < 10); return t; }
  function kilatStart() {
    const k = kid(); gameState = { id: 'kilat', phase: 'play', left: 60, score: 0, q: C.quickMath(k.grade) }; go('game');
    timerId = setInterval(() => {
      gameState.left--; const el = document.getElementById('timer'); if (el) el.textContent = gameState.left;
      if (gameState.left <= 0) {
        clearInterval(timerId); timerId = null; const kk = kid(); gameState.phase = 'end';
        gameState.record = gameState.score > (kk.games.kilat || 0); kk.games.kilat = Math.max(kk.games.kilat || 0, gameState.score);
        kk.xp += gameState.score * 2; touchStreak(kk); checkBadges(kk); touchKid(kk); render();
      }
    }, 1000);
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
      .map(([id, p]) => ({ id, title: p.title || id, acc: Math.round(p.correct / p.total * 100), icon: p.packId ? (() => { const pk = packById(p.packId); const s = pk && findPackSubj(pk, p.subj); return s ? s.icon : '📦'; })() : (subj(p.subj) || {}).icon || '' }));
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
    return txt;
  }
  const PTABS = [['home', '🏠', 'Beranda'], ['tugas', '📝', 'Tugas'], ['hadiah', '🎁', 'Hadiah'], ['paket', '📦', 'Paket'], ['aku', '👤', 'Aku']];
  VIEWS.parent = () => {
    if (view.tab === 'kids') { view.tab = 'aku'; view.sub = 'anak'; } else if (view.tab === 'settings') { view.tab = 'aku'; view.sub = 'sync'; }
    const tab = view.tab || 'home';
    if (!view.kidId || !S.kids.find((k) => k.id === view.kidId)) view.kidId = (S.kids[0] || {}).id;
    const pend = S.remote.redemptions.filter((r) => r.status === 'menunggu').length;
    const syncBtn = connected() ? `<button class="icon-btn" data-act="syncNowBtn" aria-label="Sinkron sekarang" title="Sinkron">${S.sync.err ? '⚠️' : '🔄'}</button>` : '';
    const titles = { progress: '📈 Perkembangan', tugas: '📝 Tugas', hadiah: '🎁 Hadiah', paket: '📦 Paket ujian', aku: '👤 Aku & pengaturan' };
    const secs = tab === 'aku' && view.sub ? settingSections()[view.sub] : null;
    const head = tab === 'home' ? parentHeader(syncBtn) : secs ? topbar(`${secs.icon} ${esc(secs.name)}`, 'pakuBack', syncBtn) : topbar(titles[tab] || '', tab === 'progress' ? 'phome' : '', syncBtn);
    const body = tab === 'home' ? parentHome() : tab === 'progress' ? parentProgress() : tab === 'tugas' ? parentTasks() : tab === 'hadiah' ? parentRewards() : tab === 'paket' ? parentPacks() : parentAku();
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
        ...ts.slice(0, 2).map((t) => `<div class="next-row"><span class="ico-sm" style="background:#DCE7FF">${t.type === 'latihan' ? '✏️' : t.type === 'kartu' ? '📇' : t.type === 'simulasi' ? '⏱️' : '📝'}</span><div class="grow"><b>${esc(t.title)}</b><div class="small muted">${[t.by ? 'dari ' + esc(t.by) : '', t.target > 1 ? taskDone(k, t) + '/' + t.target : '', t.note ? esc(t.note) : ''].filter(Boolean).join(' · ') || 'tugas aktif'}</div></div>${t.due ? `<span class="hpill ${daysTo(t.due) < 0 ? 'late' : ''}">${hLabel(t.due)}</span>` : ''}</div>`),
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
      ${pack ? `<div class="card stack"><h3>Kesiapan ${esc(pack.title)}</h3>${pack.subjects.map((s) => { const v = subjReady(k, s); return `<div><div class="row between small"><span>${s.icon} ${esc(s.name)}</span><b>${v}%</b></div><div class="bar"><i style="width:${v}%;background:${v >= 60 ? '#7FD8A8' : v >= 30 ? '#8EA8FF' : '#F7A8C4'}"></i></div></div>`; }).join('')}</div>` : ''}
      <div class="card stack"><h3>Per kelas ${k.grade}</h3>${C.SUBJECTS.map((s) => { const v = Math.round(subjProgress(k, s.id, k.grade) * 100); return `<div><div class="row between small"><span>${s.icon} ${s.name}</span><b>${v}%</b></div><div class="bar"><i style="width:${v}%;background:${s.color};filter:saturate(1.6)"></i></div></div>`; }).join('')}</div>
      ${(() => { const ts = tasksFor(k.id); if (!ts.length) return ''; return `<div class="card stack"><div class="row between"><h3>📝 Tugas</h3><button class="pill" data-act="ptab" data-v="tugas">Kelola</button></div>${ts.slice(0, 5).map((t) => `<div class="small">${taskDone(k, t) >= t.target ? '✅' : '⬜'} ${esc(t.title)} <span class="muted">${taskDone(k, t)}/${t.target}${t.due ? ' · ' + dueLabel(t.due) : ''}</span></div>`).join('')}</div>`; })()}
      <div class="card stack"><h3>⚠️ Perlu latihan lagi</h3>${weak.length ? weak.slice(0, 6).map((x) => `<div class="small">• ${x.icon} ${esc(x.title)} — ${x.acc}% benar</div>`).join('') : '<div class="small muted">Belum ada topik yang lemah. 👍</div>'}</div>
      <div class="card stack"><h3>Aktivitas terakhir</h3>${k.log.length ? k.log.slice(0, 8).map((l) => `<div class="small">• ${new Date(l.at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} — ${subjLabel(l)} ${esc(l.title)}: ${l.score}/${l.total}${l.mode === 'ujian' ? ' (simulasi)' : ' ' + '★'.repeat(l.stars)}</div>`).join('') : '<div class="small muted">Belum ada latihan.</div>'}</div>
      <a class="btn secondary" href="${waLink(k)}" target="_blank" rel="noopener" style="text-decoration:none">📤 Kirim ringkasan ke WhatsApp</a>`;
  }
  function parentPacks() {
    const packs = allPacks();
    return `<div class="card stack"><h3>Paket terpasang</h3>${packs.map((p) => `<div class="stack" style="border-top:1px solid var(--line);padding-top:10px"><div class="row"><div class="grow"><b>${esc(p.title)}</b><div class="small muted">Level ${p.level} · ${p.subjects.length} mapel · ${p.subjects.reduce((a, s) => a + s.babs.reduce((x, b) => x + b.qs.length, 0), 0)} soal${S.packs.some((x) => x.id === p.id) ? ' · diimpor' : ' · bawaan'}</div></div></div>
        <div class="row" style="gap:8px"><div class="field grow"><label class="small">Mulai ujian</label><input type="date" data-pdate="${esc(p.id)}" data-k="start" value="${esc(p.start || '')}"></div><div class="field grow"><label class="small">Selesai</label><input type="date" data-pdate="${esc(p.id)}" data-k="end" value="${esc(p.end || '')}"></div></div>
        ${p.subjects.filter((s) => s.review).map((s) => `<label class="row small" style="font-weight:700"><input type="checkbox" data-review="${esc(p.id + ':' + s.id)}" ${S.reviewed[p.id + ':' + s.id] ? 'checked' : ''}> ${s.icon} ${esc(s.name)} sudah dicek</label>`).join('')}</div>`).join('')}</div>
      <div class="card stack"><h3>⬆️ Impor paket baru</h3><p class="small muted" style="margin:0">Kirim kisi-kisi sekolah ke Claude, lalu impor file paket (.json) yang kamu terima.</p><label class="btn secondary" style="cursor:pointer">Pilih file paket (.json)<input type="file" id="importPack" accept=".json,application/json" hidden></label></div>
      <p class="small muted">Paket untuk tiap anak dipilih otomatis sesuai kelas, atau atur di tab Profil.</p>`;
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
    const tf = view.tf || (view.tf = { type: pack ? 'latihan' : 'bebas', subj: pack ? pack.subjects[0].id : '', babId: '', target: 1, due: '', note: '', title: '', editId: null });
    if (pack && tf.subj && tf.subj !== 'all' && !findPackSubj(pack, tf.subj)) { tf.subj = pack.subjects[0].id; tf.babId = ''; }
    const s = pack && tf.subj && tf.subj !== 'all' ? findPackSubj(pack, tf.subj) : null;
    if (s && !s.babs.some((b) => b.id === tf.babId)) tf.babId = s.babs[0].id;
    const types = [['latihan', '✏️ Latihan bab'], ['kartu', '📇 Baca kartu materi'], ['simulasi', '⏱️ Simulasi'], ['bebas', '📝 Tugas bebas']].filter(([v]) => pack || v === 'bebas');
    const ts = tasksFor(k.id).slice().sort((a, b) => (taskDone(k, a) >= a.target) - (taskDone(k, b) >= b.target) || b.createdAt - a.createdAt);
    return `<div class="chips">${S.kids.map((x) => `<button class="chip ${x.id === k.id ? 'on' : ''}" data-act="pkid" data-v="${x.id}">${x.avatar} ${esc(x.name)}</button>`).join('')}</div>
      <div class="card stack"><h3>${tf.editId ? '✏️ Ubah tugas' : `Beri tugas untuk ${esc(k.name)}`}</h3>
        <div class="field"><label>Jenis</label><select data-tf="type">${types.map(([v, n]) => `<option value="${v}" ${tf.type === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        ${tf.type !== 'bebas' && pack ? `<div class="field"><label>Mapel</label><select data-tf="subj">${tf.type === 'simulasi' ? `<option value="all" ${tf.subj === 'all' ? 'selected' : ''}>🎯 Campuran semua mapel</option>` : ''}${pack.subjects.map((x) => `<option value="${x.id}" ${tf.subj === x.id ? 'selected' : ''}>${x.icon} ${esc(x.name)}</option>`).join('')}</select></div>` : ''}
        ${(tf.type === 'latihan' || tf.type === 'kartu') && s ? `<div class="field"><label>Bab</label><select data-tf="babId">${s.babs.map((b) => `<option value="${b.id}" ${tf.babId === b.id ? 'selected' : ''}>${esc(b.title)}</option>`).join('')}</select></div>` : ''}
        ${tf.type === 'bebas' ? `<div class="field"><label>Tugas</label><input data-tf="title" value="${esc(tf.title)}" placeholder="mis. Hafalkan Asmaul Husna 1–10" maxlength="80"></div>` : ''}
        <div class="row" style="gap:8px">${tf.type === 'kartu' || tf.type === 'bebas' ? '' : `<div class="field grow"><label>Berapa kali</label><select data-tf="target">${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${Number(tf.target) === n ? 'selected' : ''}>${n}x</option>`).join('')}</select></div>`}<div class="field grow"><label>Tenggat</label><input type="date" data-tf="due" value="${esc(tf.due)}"></div></div>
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
    const rf = view.rf || (view.rf = { emoji: '🎁', name: '', cost: 500, editId: null });
    return `${pend.length ? `<div class="card stack" style="background:#FFF3DF"><h3>⏳ Menunggu persetujuan</h3>${pend.map((r) => `<div class="row"><div class="grow"><b>${kn(r.kidId)}</b> ingin <b>${esc(r.rewardName)}</b><div class="small muted">${r.cost} XP · ${fmtTime(r.at)}</div></div><button class="pill" data-act="approveRed" data-id="${r.id}">✅ Setujui</button><button class="pill" data-act="rejectRed" data-id="${r.id}">↩️ Tolak</button></div>`).join('')}<p class="small muted" style="margin:0">Jika ditolak, XP dikembalikan ke anak.</p></div>` : ''}
      <div class="card stack"><h3>🎁 Daftar hadiah</h3>${S.remote.rewards.length ? S.remote.rewards.map((r) => `<div class="row"><span style="font-size:26px">${esc(r.emoji || '🎁')}</span><div class="grow"><b>${esc(r.name)}</b><div class="small muted">${r.cost} XP</div></div><button class="icon-btn" style="width:38px;height:38px" data-act="editReward" data-id="${r.id}" aria-label="Ubah">✏️</button><button class="icon-btn" style="width:38px;height:38px" data-act="delReward" data-id="${r.id}" aria-label="Hapus">${view.confirmRw === r.id ? '❓' : '🗑️'}</button></div>`).join('') : '<div class="small muted">Belum ada hadiah.</div>'}</div>
      <div class="card stack"><h3>${rf.editId ? '✏️ Ubah hadiah' : '+ Tambah hadiah'}</h3>
        ${rf.editId ? '' : `<div class="chips wrap">${[['🍦', 'Es krim', 500], ['🎮', '30 menit main game', 800], ['📚', 'Buku cerita baru', 1500], ['🍕', 'Makan pizza', 2000]].map(([e, n, c]) => `<button class="chip" data-act="quickReward" data-e="${e}" data-n="${n}" data-c="${c}">${e} ${n}</button>`).join('')}</div>`}
        <div class="row" style="gap:8px"><div class="field" style="width:72px"><label>Ikon</label><input data-rf="emoji" value="${esc(rf.emoji)}" maxlength="4"></div><div class="field grow"><label>Nama hadiah</label><input data-rf="name" value="${esc(rf.name)}" placeholder="mis. Es krim" maxlength="40"></div></div>
        <div class="field"><label>Harga (XP)</label><input type="number" min="10" step="10" data-rf="cost" value="${esc(rf.cost)}"></div>
        <button class="btn" data-act="saveReward">${rf.editId ? 'Simpan perubahan' : 'Tambah hadiah'}</button>${rf.editId ? '<button class="btn ghost" data-act="cancelReward">Batal ubah</button>' : ''}</div>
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
      topic() { go('learn', { kind: 'topic', s: d.s, g: Number(d.g), t: d.t, i: 0 }); },
      packSubj() { const pack = kidPack(kid()); if (pack) go('packSubj', { s: d.s }); },
      packLearn() { go('learn', { kind: 'pack', s: d.s, b: d.b, i: 0 }); },
      packQuiz() { session = makePackSession(d.s, d.b); go('quiz'); },
      packQuizFromLearn() { session = makePackSession(view.s, view.b); go('quiz'); },
      backPackSubj() { go('packSubj', { s: view.s }); },
      nextLearn() { view.i++; render(); window.scrollTo(0, 0); }, prevLearn() { view.i--; render(); },
      speakLearn() { const L = learnSource(); const c = L.cards[view.i || 0]; speak(c.t + '. ' + c.b, L.lang); },
      startQuiz() { session = makeTopicSession(view.s, view.g, view.t); go('quiz'); },
      backSubject() { go('subject', { id: view.s, g: view.g }); },
      examStart() { const pack = kidPack(kid()); if (!pack) return; session = makeExamSession(d.s); session.left = session.secs; go('quiz'); },
      quitQuiz() { if (session.mode === 'ujian' && !view.confirmQuit) { view.confirmQuit = true; toast('Ketuk ← sekali lagi untuk keluar dari simulasi'); return; } clearInterval(examTimer); examTimer = null; backFromSession(); },
      speakQ() { const q = session.qs[session.i]; speak(q.q + '. ' + q.options.join(', '), session.lang); },
      answer() { answer(Number(d.j)); }, nextQ() { nextQ(); },
      retry() { const r = session.retry; if (r.type === 'topic') session = makeTopicSession(r.sid, r.g, r.tid); else if (r.type === 'pack') session = makePackSession(r.sid, r.bid); else { session = makeExamSession(r.sid); session.left = session.secs; } go('quiz'); },
      resultBack() { backFromSession(); },
      game() { startGame(d.id); },
      kilatStart() { kilatStart(); },
      kilatAns() { const gs = gameState; if (gs.q.options[Number(d.j)] === gs.q.answer) { gs.score++; beep(true); } else beep(false); gs.q = C.quickMath(kid().grade); render(); },
      kataTap() { const gs = gameState; gs.built.push(Number(d.j)); const w = gs.words[gs.i]; if (gs.built.length === w.length) { const ok = gs.built.map((x) => gs.tiles[x]).join('') === w; gs.feedback = ok ? 'ok' : 'no'; if (ok) gs.score++; beep(ok); } render(); },
      kataUndo() { gameState.built.pop(); render(); },
      kataHint() { const gs = gameState; const w = gs.words[gs.i]; const need = w[gs.built.length]; const j = gs.tiles.findIndex((l, x) => l === need && !gs.built.includes(x)); if (j >= 0) { gs.built.push(j); if (gs.built.length === w.length) gs.feedback = 'ok'; } speak(w, gs.lang); render(); },
      kataNext() { const gs = gameState; if (gs.i < gs.words.length - 1) { gs.i++; gs.built = []; gs.tiles = scramble(gs.words[gs.i]); gs.feedback = null; render(); } else { const k = kid(); gs.phase = 'end'; k.games.kata = Math.max(k.games.kata || 0, gs.score); k.xp += gs.score * 5; touchStreak(k); checkBadges(k); touchKid(k); render(); } },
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
        if (t.type === 'bebas') { k.taskDone[t.id] = t.target; touchKid(k); toast('✅ Tugas selesai!'); confetti(); render(); return; }
        if (!pack || (t.subj !== 'all' && !findPackSubj(pack, t.subj))) return toast('Paket untuk tugas ini tidak ditemukan');
        if (t.type === 'latihan') { session = makePackSession(t.subj, t.babId); go('quiz'); }
        else if (t.type === 'kartu') go('learn', { kind: 'pack', s: t.subj, b: t.babId, i: 0 });
        else { session = makeExamSession(t.subj); session.left = session.secs; go('quiz'); }
      },
      redeem() {
        const k = kid(); const r = S.remote.rewards.find((x) => x.id === d.id); if (!k || !r) return;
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
        const rf = view.rf; app.querySelectorAll('[data-rf]').forEach((el) => { rf[el.dataset.rf] = el.value; });
        if (!String(rf.name).trim()) return toast('Nama hadiah belum diisi'); const cost = Math.max(10, Number(rf.cost) || 0);
        queueOp('saveReward', { id: rf.editId || uid(), name: String(rf.name).trim(), emoji: String(rf.emoji || '🎁').trim() || '🎁', cost, active: true });
        toast(rf.editId ? 'Hadiah diperbarui' : 'Hadiah ditambahkan'); view.rf = null; render();
      },
      editReward() { const r = S.remote.rewards.find((x) => x.id === d.id); if (!r) return; view.rf = { emoji: r.emoji, name: r.name, cost: r.cost, editId: r.id }; render(); },
      cancelReward() { view.rf = null; render(); },
      delReward() { if (view.confirmRw !== d.id) { view.confirmRw = d.id; return render(); } view.confirmRw = null; queueOp('deleteReward', { id: d.id }); toast('Hadiah dihapus'); render(); },
      approveRed() { queueOp('setRedemption', { id: d.id, status: 'disetujui' }); toast('Disetujui ✓'); render(); },
      rejectRed() { queueOp('setRedemption', { id: d.id, status: 'ditolak' }); toast('Ditolak, XP dikembalikan'); render(); },
      pinKey() { pinKey(d.v); },
      ptab() { view.tab = d.v; view.sub = null; render(); window.scrollTo(0, 0); },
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
        const blob = new Blob([JSON.stringify({ app: 'PintarKu', version: VERSION, at: new Date().toISOString(), kids: S.kids, sound: S.sound, packs: S.packs, reviewed: S.reviewed, callName: S.callName, packDates: S.packDates, remote: S.remote }, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `PintarKu-cadangan-${today()}.json`; document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
      },
      makeHash() { const v = document.getElementById('newInvite').value.trim(); if (v.length < 4) return toast('Minimal 4 karakter'); document.getElementById('hashOut').innerHTML = `<div class="code">INVITE_HASH: '${inviteHash(v)}',</div><p class="small muted">Kode baru: <b>${esc(v.toUpperCase())}</b>. Bagikan hanya ke keluarga.</p>`; }
    };
    if (H[a]) H[a]();
  });
  function keepDraft() { if (!view.draft) return; const n = document.getElementById('kname'); if (n) view.draft.name = n.value; const p = document.getElementById('kpack'); if (p) view.draft.packId = p.value; }
  function backFromSession() {
    const r = session.retry;
    if (r.type === 'topic') go('subject', { id: r.sid, g: r.g });
    else if (r.type === 'pack') go('packSubj', { s: r.sid });
    else go('ujian');
  }
  function validPack(p) { return p && typeof p.id === 'string' && typeof p.title === 'string' && Array.isArray(p.subjects) && p.subjects.every((s) => s.id && s.name && Array.isArray(s.babs) && s.babs.every((b) => b.id && Array.isArray(b.cards) && Array.isArray(b.qs) && b.qs.every((q) => typeof q.q === 'string' && typeof q.a === 'string' && Array.isArray(q.d)))); }
  app.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.dataset.pdate) { const id = t.dataset.pdate; const dts = Object.assign({}, S.packDates); dts[id] = Object.assign({}, dts[id] || {}, { [t.dataset.k]: t.value || null }); queueOp('saveSettings', { key: 'packDates', value: dts }); toast('Tanggal disimpan'); return; }
    if (t.dataset.review) { const rv = Object.assign({}, S.reviewed, { [t.dataset.review]: t.checked }); queueOp('saveSettings', { key: 'reviewed', value: rv }); return; }
    if (t.dataset.tf) { readTaskForm(); if (t.tagName === 'SELECT') render(); return; }
    if (t.id === 'importPack') {
      const f = t.files[0]; if (!f) return; const r = new FileReader();
      r.onload = () => { try { const p = JSON.parse(r.result); if (!validPack(p)) throw new Error('x'); S.packs = S.packs.filter((x) => x.id !== p.id).concat([p]); save(); toast('Paket diimpor: ' + p.title); render(); } catch (e) { toast('File paket tidak valid'); } };
      r.readAsText(f); return;
    }
    if (t.id === 'restore') {
      const f = t.files[0]; if (!f) return; const r = new FileReader();
      r.onload = () => { try { const data = JSON.parse(r.result); if (data.app !== 'PintarKu' || !Array.isArray(data.kids)) throw new Error('x'); S.kids = data.kids; S.packs = data.packs || S.packs; S.reviewed = data.reviewed || S.reviewed; S.callName = data.callName || S.callName; S.packDates = data.packDates || S.packDates; S.remote = data.remote || S.remote; S.kids.forEach((k) => { k.taskDone = k.taskDone || {}; k.stateAt = Date.now(); k.synced = false; }); S.currentKid = data.kids[0] ? data.kids[0].id : null; save(); toast('Cadangan dipulihkan'); go('parent'); } catch (e) { toast('File cadangan tidak valid'); } };
      r.readAsText(f);
    }
  });
  app.addEventListener('input', (ev) => { const t = ev.target; if (t.dataset.tf && view.tf && t.tagName === 'INPUT') view.tf[t.dataset.tf] = t.value; if (t.dataset.rf && view.rf) view.rf[t.dataset.rf] = t.value; });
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
