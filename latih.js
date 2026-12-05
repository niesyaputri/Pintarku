/* PintarKu v1.8 — Persiapan TKA SD & Asah Otak.
   Semua soal ditulis sendiri. Matematika, numerik, figural, dan logika memakai generator
   (angka & gambar diacak), jadi soalnya praktis tidak habis. Bahasa Indonesia & verbal
   memakai bank soal yang tidak diulang sampai semuanya keluar.
   Acuan TKA: kisi-kisi TKA SD Pusmendik (Matematika: Bilangan, Geometri & Pengukuran, Data;
   Bahasa Indonesia: membaca teks informasi & fiksi; bentuk soal PG, PG kompleks, B/S). */
(function () {
  'use strict';
  const R = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; };
  const lcm = (a, b) => a / gcd(a, b) * b;
  const N = (n) => Number(n).toLocaleString('id-ID', { maximumFractionDigits: 3 });
  const RP = (n) => 'Rp' + Number(n).toLocaleString('id-ID');
  const F = (a, b) => `${a}/${b}`;
  const S = (a, b) => { const g = gcd(a, b); return F(a / g, b / g); };
  // pecahan → teks paling sederhana (bilangan bulat / pecahan campuran)
  const FS = (a, b) => { const g = gcd(a, b); a /= g; b /= g; if (b === 1) return String(a); if (a > b) return `${Math.floor(a / b)} ${a % b}/${b}`; return F(a, b); };
  const NAMES = ['Anin', 'Lui', 'Azil', 'Kun', 'Kenzo', 'Kenzi', 'Keisha', 'Dhifa', 'Jauza', 'Asma', 'Nada', 'Mufti', 'Ridwan', 'Prana', 'Akila', 'Algo', 'Ayas'];
  const nm = () => (Math.random() < 0.5 ? pick(['Ken', 'Seira']) : pick(NAMES));
  const nm2 = () => { const a = nm(); let b = nm(); let g = 0; while (b === a && g++ < 20) b = nm(); return [a, b]; };
  const nmN = (n) => { const out = []; let g = 0; while (out.length < n && g++ < 200) { const x = out.length < 2 && Math.random() < 0.5 ? pick(['Ken', 'Seira']) : pick(NAMES); if (!out.includes(x)) out.push(x); } return out; };

  // pilihan ganda: jawaban + pengecoh unik, selalu 4 pilihan
  function opts4(ans, dis, numeric) {
    const a = String(ans); const out = [a];
    dis.forEach((d) => { const s = String(d); if (s && s !== 'NaN' && s !== 'undefined' && !out.includes(s) && out.length < 4) out.push(s); });
    let g = 0; while (out.length < 4 && g++ < 200) { const v = variant(a, numeric, g); if (v && !out.includes(v)) out.push(v); }
    return shuffle(out);
  }
  // pengecoh tambahan yang mirip jawaban (angka di dalam teks digeser sedikit)
  function variant(a, numeric, tries) {
    const sgn = () => (Math.random() < 0.5 ? -1 : 1); const k = R(1, 3 + Math.floor(tries / 20));
    let m = a.match(/^(\d{2})\.(\d{2})$/); // jam 11.30
    if (m) { const t = Number(m[1]) * 60 + Number(m[2]) + sgn() * k * 15; if (t <= 0 || t >= 1440) return null; return `${String(Math.floor(t / 60)).padStart(2, '0')}.${String(t % 60).padStart(2, '0')}`; }
    m = a.match(/^(.*?)(\d+)\/(\d+)(.*)$/); // pecahan
    if (m) { let n = Number(m[2]), d = Number(m[3]); if (Math.random() < 0.6) n = Math.max(1, n + sgn() * k); else d = Math.max(2, d + sgn() * k); return `${m[1]}${n}/${d}${m[4]}`; }
    m = a.match(/^(\D*?)(\d[\d.]*(?:,\d+)?)(.*)$/); // bilangan (format Indonesia)
    if (m) { const v = Number(m[2].replace(/\./g, '').replace(',', '.')); if (Number.isNaN(v)) return null; const dec = m[2].includes(','); const step = dec ? 0.1 * k : Math.max(1, Math.round(Math.abs(v) * 0.08)) * k; const nv = Math.round((v + sgn() * step) * 1000) / 1000; if (nv <= 0) return null; return m[1] + N(nv) + m[3]; }
    if (numeric !== undefined) { const v = numeric + sgn() * k; return v > 0 ? N(v) : null; }
    return null;
  }
  const pg = (q, ans, dis, explain, extra) => Object.assign({ kind: 'pg', q, answer: String(ans), options: opts4(ans, dis, extra && extra.num), explain }, extra || {});
  const pgk = (q, items, explain, extra) => Object.assign({ kind: 'pgk', q, items: shuffle(items).map(([t, ok]) => ({ t: String(t), ok: !!ok })), explain }, extra || {});
  const bs = (q, rows, explain, extra) => Object.assign({ kind: 'bs', q, rows: rows.map(([t, ok]) => ({ t: String(t), ok: !!ok })), explain }, extra || {});
  const numDis = (ans, list) => list.filter((x) => x !== ans && x > 0).map(N);

  // ---------- gambar kecil (SVG) ----------
  const SV = (w, h, inner, label) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="max-width:100%;height:auto" role="img" aria-label="${label || 'gambar'}">${inner}</svg>`;
  function barChart(labels, vals, unit, title) {
    const w = 300, h = 190, max = Math.max(...vals); const top = Math.ceil(max / 5) * 5 || 5; const bw = Math.min(46, 220 / labels.length - 10);
    let s = `<text x="150" y="14" text-anchor="middle" font-size="12" font-weight="800" fill="#2E2A4F">${title}</text>`;
    for (let i = 0; i <= 5; i++) { const y = 160 - i * 26; s += `<line x1="34" x2="292" y1="${y}" y2="${y}" stroke="#E6E2F5"/><text x="28" y="${y + 4}" text-anchor="end" font-size="10" fill="#6E6A8E">${top / 5 * i}</text>`; }
    labels.forEach((l, i) => { const x = 44 + i * (248 / labels.length); const bh = vals[i] / top * 130; s += `<rect x="${x}" y="${160 - bh}" width="${bw}" height="${bh}" rx="4" fill="#8EA8FF"/><text x="${x + bw / 2}" y="176" text-anchor="middle" font-size="10" font-weight="700" fill="#2E2A4F">${l}</text>`; });
    return SV(w, h, s + `<text x="8" y="100" font-size="9" fill="#6E6A8E" transform="rotate(-90 8 100)" text-anchor="middle">${unit}</text>`, title);
  }
  const tableHtml = (head, rows) => `<table class="tka-table"><tr>${head.map((x) => `<th>${x}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
  function pictoHtml(labels, vals, icon, per) {
    return `<div class="picto">${labels.map((l, i) => { const full = Math.floor(vals[i] / per); const half = vals[i] % per ? 1 : 0; return `<div class="pr"><b>${l}</b><span>${icon.repeat(full)}${half ? `<i class="half">${icon}</i>` : ''}</span></div>`; }).join('')}<div class="pk">Keterangan: ${icon} = ${per} UNIT · setengah gambar = 1 UNIT</div></div>`;
  }
  // denah tumpukan kubus (angka = banyak kubus di petak itu)
  function topGrid(H) {
    const rows = H.length, cols = H[0].length, c = 40;
    let s = ''; H.forEach((row, r) => row.forEach((v, j) => { s += `<rect x="${10 + j * c}" y="${10 + r * c}" width="${c}" height="${c}" fill="${v ? '#DCE7FF' : '#fff'}" stroke="#8EA8FF" stroke-width="2"/>${v ? `<text x="${10 + j * c + c / 2}" y="${10 + r * c + c / 2 + 6}" text-anchor="middle" font-size="18" font-weight="900" fill="#2E2A4F">${v}</text>` : ''}`; }));
    s += `<text x="${10 + cols * c / 2}" y="${rows * c + 32}" text-anchor="middle" font-size="11" font-weight="800" fill="#6E6A8E">▲ DEPAN</text>`;
    return SV(cols * c + 20, rows * c + 40, s, 'denah tumpukan kubus dilihat dari atas');
  }
  // tampak depan / samping sebagai kolom kotak
  function viewSvg(cols) {
    const mh = Math.max(...cols); const c = Math.min(18, Math.floor(90 / mh)); let s = '';
    cols.forEach((h, j) => { for (let i = 0; i < h; i++) s += `<rect x="${4 + j * c}" y="${4 + (mh - 1 - i) * c}" width="${c}" height="${c}" fill="#FFE7C7" stroke="#C98A2E" stroke-width="1.5"/>`; });
    return SV(cols.length * c + 8, mh * c + 8, s, 'tampak ' + cols.join('-'));
  }
  // bangun L untuk keliling/luas gabungan
  function lShape(W, H, w2, h2) {
    const k = 150 / Math.max(W, H); const x0 = 30, y0 = 18; const P = (x, y) => `${x0 + x * k},${y0 + y * k}`;
    const pts = [P(0, 0), P(w2, 0), P(w2, H - h2), P(W, H - h2), P(W, H), P(0, H)].join(' ');
    const s = `<polygon points="${pts}" fill="#C9F2D9" stroke="#1F6B45" stroke-width="2"/>
      <text x="${x0 + w2 * k / 2}" y="${y0 - 4}" text-anchor="middle" font-size="11" font-weight="800">${w2} cm</text>
      <text x="${x0 - 4}" y="${y0 + H * k / 2}" text-anchor="end" font-size="11" font-weight="800">${H} cm</text>
      <text x="${x0 + W * k / 2}" y="${y0 + H * k + 14}" text-anchor="middle" font-size="11" font-weight="800">${W} cm</text>
      <text x="${x0 + W * k + 4}" y="${y0 + (H - h2 / 2) * k + 4}" font-size="11" font-weight="800">${h2} cm</text>`;
    return SV(240, 200, s, 'bangun gabungan berbentuk huruf L');
  }

  // =====================================================================
  // TKA MATEMATIKA
  // =====================================================================
  const M = [];
  const T = (o) => { M.push(o); return o; };

  // ----- BILANGAN -----
  T({ id: 'tk-pecsen', dom: 'bil', title: 'Pecahan senilai & sederhana', icon: '🍰', min: 4,
    cards: [{ t: 'Pecahan senilai', b: 'Pecahan senilai nilainya sama walau angkanya berbeda. Kalikan (atau bagi) pembilang dan penyebut dengan angka yang SAMA. Contoh: 2/3 = 4/6 = 6/9.' },
      { t: 'Menyederhanakan', b: 'Bagi pembilang dan penyebut dengan FPB keduanya. Contoh: 12/18 → FPB 6 → 2/3. Pecahan paling sederhana tidak bisa dibagi lagi dengan angka yang sama.' }],
    gen(g) {
      const b = R(3, g >= 6 ? 12 : 9); let a = R(1, b - 1); while (gcd(a, b) !== 1) a = R(1, b - 1);
      const t = R(0, 3); const k = R(2, g >= 5 ? 9 : 6);
      if (t === 0) return pg(`Pecahan yang senilai dengan ${F(a, b)} adalah ...`, F(a * k, b * k), [F(a + k, b + k), F(a * k, b + k), F(a * k + 1, b * k), F(a, b * k)], `Pembilang dan penyebut dikali bilangan yang sama: ${a} × ${k} = ${a * k}, ${b} × ${k} = ${b * k}.`);
      if (t === 1) return pg(`Bentuk paling sederhana dari ${F(a * k, b * k)} adalah ...`, F(a, b), [F(a * k / 1, b), F(a + 1, b + 1), F(a, b + 1), (a * k) % 2 === 0 && (b * k) % 2 === 0 ? S(a * k / 2, b * k / 2) === F(a, b) ? F(a * 2, b * 2) : F(a * k / 2, b * k / 2) : F(a * 2, b * 2)], `FPB dari ${a * k} dan ${b * k} adalah ${gcd(a * k, b * k)}. Bagi keduanya: ${F(a, b)}.`);
      if (t === 2) { const k2 = k + R(1, 3); return pg(`${F(a, b)} = □/${b * k2}. Bilangan yang tepat untuk □ adalah ...`, a * k2, numDis(a * k2, [a * k2 + 1, a * k2 - 1, a + k2, b * k2 - a, a * k]), `Penyebut ${b} dikali ${k2} menjadi ${b * k2}, jadi pembilang ${a} juga dikali ${k2} = ${a * k2}.`, { num: a * k2 }); }
      const k1 = R(2, 4), k2 = R(5, 8); const w1 = F(a * k1 + 1, b * k1), w2 = F(a * k2, b * k2 + 1);
      return pgk(`Pilih SEMUA pecahan yang senilai dengan ${F(a, b)}.`, [[F(a * k1, b * k1), 1], [F(a * k2, b * k2), 1], [w1, 0], [w2, 0]], `${F(a * k1, b * k1)} dan ${F(a * k2, b * k2)} didapat dengan mengalikan pembilang dan penyebut ${F(a, b)} dengan angka yang sama.`);
    } });

  T({ id: 'tk-urutpec', dom: 'bil', title: 'Membandingkan & mengurutkan pecahan', icon: '📏', min: 4,
    cards: [{ t: 'Penyebut sama', b: 'Kalau penyebutnya sama, bandingkan pembilangnya. 5/8 > 3/8.' },
      { t: 'Penyebut berbeda', b: 'Samakan penyebut dulu (pakai KPK), atau ubah ke desimal. 2/3 dan 3/4 → 8/12 dan 9/12, jadi 3/4 lebih besar.' },
      { t: 'Campur desimal & persen', b: 'Ubah semuanya ke bentuk yang sama, misalnya desimal: 3/5 = 0,6 dan 55% = 0,55.' }],
    gen(g) {
      const t = R(0, g >= 6 ? 3 : 2);
      const make = (n) => { const out = []; const vals = new Set(); let gd = 0; while (out.length < n && gd++ < 400) { const b = R(2, g >= 5 ? 12 : 10); const a = R(1, b - 1); const v = a / b; const key = v.toFixed(5); if (vals.has(key) || gcd(a, b) !== 1) continue; vals.add(key); out.push([a, b, v]); } return out; };
      if (t === 0) { const fs = make(4); const mx = fs.reduce((m, x) => (x[2] > m[2] ? x : m)); const big = Math.random() < 0.5; const ans = big ? mx : fs.reduce((m, x) => (x[2] < m[2] ? x : m));
        return pg(`Di antara ${fs.map((x) => F(x[0], x[1])).join(', ')}, pecahan yang ${big ? 'TERBESAR' : 'TERKECIL'} adalah ...`, F(ans[0], ans[1]), fs.filter((x) => x !== ans).map((x) => F(x[0], x[1])), `Ubah ke desimal: ${fs.map((x) => F(x[0], x[1]) + ' ≈ ' + N(Math.round(x[2] * 100) / 100)).join('; ')}.`); }
      if (t === 1) { const fs = make(3); const asc = fs.slice().sort((x, y) => x[2] - y[2]); const s = (arr) => arr.map((x) => F(x[0], x[1])).join(' ; ');
        const perms = [[0, 2, 1], [1, 0, 2], [2, 1, 0], [1, 2, 0], [2, 0, 1]].map((p) => s(p.map((i) => asc[i])));
        return pg(`Urutan dari yang TERKECIL: ${shuffle(fs).map((x) => F(x[0], x[1])).join(', ')} adalah ...`, s(asc), shuffle(perms), `Nilai desimalnya: ${asc.map((x) => F(x[0], x[1]) + ' ≈ ' + N(Math.round(x[2] * 100) / 100)).join(', ')}.`); }
      if (t === 2) { const rows = make(6); const st = []; for (let i = 0; i < 3; i++) { const [p, q] = [rows[i * 2], rows[i * 2 + 1]]; const truth = Math.random() < 0.5; const sym = (p[2] > q[2]) === truth ? '>' : '<'; st.push([`${F(p[0], p[1])} ${sym} ${F(q[0], q[1])}`, (sym === '>') === (p[2] > q[2])]); }
        return bs('Tentukan Benar atau Salah setiap pernyataan.', st, 'Samakan penyebut atau ubah ke desimal, lalu bandingkan.'); }
      // campuran pecahan, desimal, persen (kelas 6)
      const pool = shuffle([[F(1, 2), 0.5], [F(3, 4), 0.75], [F(2, 5), 0.4], [F(3, 5), 0.6], [F(1, 4), 0.25], [F(4, 5), 0.8], [F(7, 10), 0.7], [F(9, 20), 0.45]]).slice(0, 2);
      const d = shuffle([0.35, 0.55, 0.65, 0.3, 0.85, 0.15].filter((x) => !pool.some((p) => p[1] === x)))[0];
      const pc = shuffle([15, 32, 52, 66, 72, 90].filter((x) => !pool.some((p) => p[1] * 100 === x) && x !== d * 100))[0];
      const items = [[pool[0][0], pool[0][1]], [pool[1][0], pool[1][1]], [N(d), d], [pc + '%', pc / 100]];
      const big = items.reduce((m, x) => (x[1] > m[1] ? x : m));
      return pg(`Bilangan TERBESAR di antara ${shuffle(items).map((x) => x[0]).join('; ')} adalah ...`, big[0], items.filter((x) => x !== big).map((x) => x[0]), `Ubah ke desimal: ${items.map((x) => x[0] + ' = ' + N(x[1])).join('; ')}.`);
    } });

  T({ id: 'tk-pdp', dom: 'bil', title: 'Pecahan, desimal & persen', icon: '💯', min: 4,
    cards: [{ t: 'Pecahan ↔ desimal', b: 'Ubah penyebut menjadi 10, 100, atau 1.000. 3/4 = 75/100 = 0,75. Satu angka di belakang koma = persepuluhan.' },
      { t: 'Persen', b: 'Persen artinya per seratus. 35% = 35/100 = 0,35. Untuk mengubah pecahan ke persen, kalikan dengan 100%.' },
      { t: 'Persen dari suatu bilangan', b: '20% dari 50.000 = 20/100 × 50.000 = 10.000. Diskon 20% berarti harga turun 10.000, jadi bayar 40.000.' }],
    gen(g) {
      const t = g <= 4 ? R(0, 1) : R(0, 4);
      if (t === 0) { const b = pick([10, 100]); let a = R(1, b - 1); if (b === 100 && a % 10 === 0) a += 3; const dv = a / b;
        return Math.random() < 0.5 ? pg(`${F(a, b)} jika ditulis dalam bentuk desimal adalah ...`, N(dv), [N(dv * 10), N(dv / 10), N(a / (b === 10 ? 100 : 10)), N(a + 0.0)].filter((x) => x !== N(dv)), `${F(a, b)} dibaca ${a} per${b === 10 ? 'sepuluh' : 'seratus'}, jadi ${N(dv)}.`)
          : pg(`Bilangan desimal ${N(dv)} sama dengan pecahan ...`, F(a, b), [F(a, b === 10 ? 100 : 10), F(a, b * 10), F(b, a), F(a + 1, b)], `${N(dv)} = ${F(a, b)}.`); }
      if (t === 1) { const set = shuffle([[1, 2, 5, 10], [1, 4, 25, 100], [3, 4, 75, 100], [1, 5, 2, 10], [2, 5, 4, 10], [3, 5, 6, 10], [4, 5, 8, 10], [7, 20, 35, 100], [9, 25, 36, 100], [3, 20, 15, 100], [11, 50, 22, 100], [13, 25, 52, 100]])[0];
        const [a, b, c, d] = set; return pg(`${F(a, b)} = ${F('□', d)}. Bilangan untuk □ adalah ...`, c, numDis(c, [a * 10, c + d / 10, c * 2, b * a]), `Penyebut ${b} dikali ${d / b} menjadi ${d}, maka pembilang ${a} × ${d / b} = ${c}.`, { num: c }); }
      if (t === 2) { const set = pick([[1, 4, 25], [3, 4, 75], [1, 5, 20], [2, 5, 40], [3, 5, 60], [4, 5, 80], [1, 2, 50], [7, 10, 70], [3, 20, 15], [9, 20, 45], [7, 25, 28], [13, 50, 26], [1, 8, 12.5], [3, 8, 37.5]]);
        const [a, b, p] = set; return Math.random() < 0.5 ? pg(`${F(a, b)} = ... %`, N(p), [N(p / 10), N(a * 10), N(100 - p), N(a + b)].filter((x) => x !== N(p)), `${F(a, b)} × 100% = ${N(p)}%.`) : pg(`${N(p)}% jika ditulis sebagai pecahan paling sederhana adalah ...`, F(a, b), [F(p, 10), F(b, a), F(a, b * 10), F(Math.round(p), 1000)], `${N(p)}% = ${N(p)}/100 = ${F(a, b)}.`); }
      if (t === 3) { const pc = pick([10, 15, 20, 25, 30, 40, 50]); const price = R(4, 30) * 5000; const disc = price * pc / 100; const n = nm(); const after = Math.random() < 0.5;
        return pg(`${n} membeli tas seharga ${RP(price)} dengan diskon ${pc}%. ${after ? 'Uang yang harus dibayar' : 'Besar potongan harganya'} adalah ...`, RP(after ? price - disc : disc), [RP(after ? disc : price - disc), RP(price - pc * 100), RP(after ? price - disc + 5000 : disc + 5000), RP(price - pc * 1000)], `Potongan = ${pc}% × ${RP(price)} = ${RP(disc)}.${after ? ` Bayar = ${RP(price)} − ${RP(disc)} = ${RP(price - disc)}.` : ''}`); }
      const pair = pick([[1, 4], [1, 2], [3, 4], [1, 5], [2, 5], [3, 5], [1, 10]]); const [a, b] = pair; const pc = a / b * 100; const k2 = pick([2, 3, 4]);
      const wrong = [...new Set(shuffle([N(a / b + 0.1), (pc + 5) + '%', F(a * k2 + 1, b * k2), N(b / 10), (pc * 2) + '%']).filter((x) => x !== N(a / b) && x !== pc + '%'))].slice(0, 2);
      return pgk(`Pilih SEMUA bilangan yang nilainya sama dengan ${F(a, b)}.`, [[N(a / b), 1], [pc + '%', 1], [F(a * k2, b * k2), 1], [wrong[0], 0], [wrong[1], 0]], `${F(a, b)} = ${N(a / b)} = ${pc}% = ${F(a * k2, b * k2)}.`);
    } });

  T({ id: 'tk-hitung', dom: 'bil', title: 'Operasi hitung & soal cerita', icon: '🧮', min: 4,
    cards: [{ t: 'Urutan operasi', b: 'Kerjakan yang di dalam kurung dulu, lalu kali dan bagi (dari kiri), terakhir tambah dan kurang (dari kiri). 20 + 4 × 5 = 20 + 20 = 40.' },
      { t: 'Nilai tempat', b: 'Pada 47.352: 4 puluh ribuan (40.000), 7 ribuan (7.000), 3 ratusan, 5 puluhan, 2 satuan.' },
      { t: 'Soal cerita', b: 'Baca pelan-pelan, tulis yang diketahui dan ditanya, lalu pilih operasinya. "Dibagi rata" = bagi, "setiap ... ada" = kali.' }],
    gen(g) {
      const t = R(0, 4);
      if (t === 0) { const a = R(10, g >= 6 ? 200 : 60), b = R(2, 12), c = R(2, 12), d = R(1, 30); const ans = a + b * c - d;
        return pg(`Hasil dari ${a} + ${b} × ${c} − ${d} adalah ...`, ans, numDis(ans, [(a + b) * c - d, a + b * (c - d), a + b + c - d, ans + 10]), `Kali dulu: ${b} × ${c} = ${b * c}. Lalu ${a} + ${b * c} − ${d} = ${ans}.`, { num: ans }); }
      if (t === 1) { const c = R(2, 9), q = R(3, 15), b = c * q, a = R(5, 40), m = R(2, 9); const ans = (a + b / c) * m;
        return pg(`Hasil dari (${a} + ${b} : ${c}) × ${m} adalah ...`, ans, numDis(ans, [((a + b) / c) * m, a + (b / c) * m, (a + b / c) + m, ans - m]).filter((x) => Number.isInteger(Number(String(x).replace(/\./g, '')))), `Di dalam kurung, bagi dulu: ${b} : ${c} = ${q}, lalu ${a} + ${q} = ${a + q}. Kemudian × ${m} = ${ans}.`, { num: ans }); }
      if (t === 2) { const n = R(10000, 99999); const s = String(n); const pos = R(0, 4); const dgt = s[pos]; if (dgt === '0') return this.gen(g); const names = ['puluh ribuan', 'ribuan', 'ratusan', 'puluhan', 'satuan']; const val = Number(dgt) * 10 ** (4 - pos);
        return Math.random() < 0.5 ? pg(`Nilai angka ${dgt} pada bilangan ${N(n)} adalah ...`, N(val), [N(Number(dgt) * 10 ** ((5 - pos) % 5)), N(Number(dgt) * 10 ** Math.max(0, 3 - pos)), dgt, N(val * 10)].filter((x) => x !== N(val)), `Angka ${dgt} menempati ${names[pos]}, nilainya ${N(val)}.`)
          : pg(`Angka ${dgt} pada bilangan ${N(n)} menempati tempat ...`, names[pos], names.filter((x) => x !== names[pos]), `Dari kiri: puluh ribuan, ribuan, ratusan, puluhan, satuan. Angka ${dgt} ada di ${names[pos]}.`); }
      if (t === 3) { const n = nm(); const box = R(6, 24), per = R(12, 36), kls = pick([2, 3, 4, 6, 8]); let total = box * per; if (total % kls) { return this.gen(g); } const ans = total / kls;
        const item = pick([['kotak pensil', 'pensil'], ['pak buku', 'buku'], ['dus air mineral', 'botol'], ['bungkus permen', 'permen'], ['kantong kelereng', 'kelereng']]);
        return pg(`${n} membeli ${box} ${item[0]}. Setiap ${item[0].split(' ')[0]} berisi ${per} ${item[1]}. Semua ${item[1]} dibagikan sama banyak kepada ${kls} kelompok. Setiap kelompok mendapat ... ${item[1]}.`, ans, numDis(ans, [total, box * kls, ans + per, per * kls / 2, ans - kls]), `Banyak ${item[1]} = ${box} × ${per} = ${N(total)}. Dibagi ${kls}: ${N(total)} : ${kls} = ${ans}.`, { num: ans }); }
      const [a1, b1] = nm2(); const x = R(20, 90) * 5, y = R(10, 60) * 5, z = R(5, 40);
      const ans = x + y - z;
      return pg(`${a1} mengumpulkan ${x} tutup botol. ${b1} mengumpulkan ${y} tutup botol. Lalu ${z} tutup botol diberikan kepada adik. Sisa tutup botol mereka berdua adalah ...`, ans, numDis(ans, [x + y + z, x - y + z, x + y, ans - 10]), `${x} + ${y} = ${x + y}, lalu ${x + y} − ${z} = ${ans}.`, { num: ans });
    } });

  T({ id: 'tk-oppec', dom: 'bil', title: 'Operasi hitung pecahan', icon: '➗', min: 4,
    cards: [{ t: 'Tambah & kurang', b: 'Penyebut sama: jumlahkan pembilangnya saja. 2/7 + 3/7 = 5/7. Penyebut beda: samakan dulu. 1/2 + 1/3 = 3/6 + 2/6 = 5/6.' },
      { t: 'Kali dengan bilangan asli', b: 'Kalikan pembilangnya. 3/8 × 4 = 12/8 = 1 1/2.' },
      { t: 'Bagi dengan bilangan asli', b: 'Kalikan penyebutnya. 3/4 : 2 = 3/8. Artinya 3/4 dibagi menjadi 2 bagian sama.' }],
    gen(g) {
      const t = g <= 4 ? R(0, 1) : g === 5 ? R(0, 3) : R(0, 4);
      if (t <= 1 && g <= 4) { const b = R(4, 12); const a = R(1, b - 2), c = R(1, b - a - 1); const plus = t === 0 || a <= c; const [p, q] = plus ? [a, c] : [Math.max(a, c), Math.min(a, c)]; const res = plus ? p + q : p - q;
        return pg(`${F(p, b)} ${plus ? '+' : '−'} ${F(q, b)} = ...`, FS(res, b), [F(res, b * 2), FS(plus ? p + q + 1 : p - q + 1, b), F(res, b + b), F(p * q, b)], `Penyebut sama (${b}), jadi ${plus ? 'jumlahkan' : 'kurangkan'} pembilangnya: ${p} ${plus ? '+' : '−'} ${q} = ${res}. Hasil: ${FS(res, b)}.`); }
      if (t <= 1) { const b = R(2, 6), d = R(2, 6); if (b === d) return this.gen(g); const a = R(1, b - 1), c = R(1, d - 1); const L = lcm(b, d); const plus = t === 0 || a / b <= c / d ? t === 0 : false; const x = a * L / b, y = c * L / d;
        if (plus) return pg(`${F(a, b)} + ${F(c, d)} = ...`, FS(x + y, L), [F(a + c, b + d), FS(x + y + 1, L), F(a * c, b * d), FS(x + y, L * 2)], `Samakan penyebut jadi ${L}: ${F(x, L)} + ${F(y, L)} = ${F(x + y, L)}${FS(x + y, L) !== F(x + y, L) ? ' = ' + FS(x + y, L) : ''}.`);
        const [P, Q, PL, QL] = x >= y ? [F(a, b), F(c, d), x, y] : [F(c, d), F(a, b), y, x]; if (PL === QL) return this.gen(g);
        return pg(`${P} − ${Q} = ...`, FS(PL - QL, L), [F(Math.abs(a - c) || 1, Math.abs(b - d) || 1), FS(PL - QL + 1, L), FS(PL + QL, L), F(PL - QL, L * 2)], `Samakan penyebut jadi ${L}: ${F(PL, L)} − ${F(QL, L)} = ${F(PL - QL, L)}${FS(PL - QL, L) !== F(PL - QL, L) ? ' = ' + FS(PL - QL, L) : ''}.`); }
      if (t === 2) { const b = R(3, 10), a = R(1, b - 1), m = R(2, 9); return pg(`${F(a, b)} × ${m} = ...`, FS(a * m, b), [F(a * m, b * m), F(a, b * m), FS(a * m + 1, b), F(a + m, b)], `Kalikan pembilang: ${a} × ${m} = ${a * m}, jadi ${F(a * m, b)}${FS(a * m, b) !== F(a * m, b) ? ' = ' + FS(a * m, b) : ''}.`); }
      if (t === 3) { const n = nm(); const b = pick([2, 3, 4, 5, 8]); const a = R(1, b - 1); const c = R(1, 3); const liter = Math.random() < 0.5; const tot = F(c * b + a, b); const used = F(1, b * 2);
        const rem = c * b + a; const rem2 = rem * 2 - 1; // sisa dalam per (2b)
        return pg(`${n} punya ${FS(c * b + a, b)} ${liter ? 'liter jus' : 'kg tepung'}. Sebanyak ${used} ${liter ? 'liter' : 'kg'} dipakai. Sisanya ... ${liter ? 'liter' : 'kg'}.`, FS(rem2, b * 2), [FS(rem - 1, b), FS(rem2 + 2, b * 2), FS(rem + 1, b * 2), F(rem, b * 2)], `${FS(c * b + a, b)} = ${tot} = ${F(rem * 2, b * 2)}. Dikurangi ${used}: ${F(rem2, b * 2)} = ${FS(rem2, b * 2)}.`); }
      const b = R(2, 9), a = R(1, b - 1), m = R(2, 6); return pg(`${F(a, b)} : ${m} = ...`, S(a, b * m), [S(a * m, b), F(a, b + m), S(a, b * m * 2), F(m, a * b)], `Membagi dengan ${m} sama dengan mengalikan penyebut: ${F(a, b + ' × ' + m)} = ${F(a, b * m)}${S(a, b * m) !== F(a, b * m) ? ' = ' + S(a, b * m) : ''}.`);
    } });

  T({ id: 'tk-kpkfpb', dom: 'bil', title: 'Kelipatan, faktor, KPK & FPB', icon: '🔗', min: 4,
    cards: [{ t: 'Kelipatan & faktor', b: 'Kelipatan 6: 6, 12, 18, 24, … (dikali). Faktor 12: 1, 2, 3, 4, 6, 12 (bilangan yang membagi habis).' },
      { t: 'KPK', b: 'Kelipatan Persekutuan terKecil. Dipakai untuk "kapan bersamaan lagi". Contoh: berenang tiap 4 hari dan 6 hari → bersama lagi tiap KPK(4,6) = 12 hari.' },
      { t: 'FPB', b: 'Faktor Persekutuan terBesar. Dipakai untuk "dibagi sama banyak, paling banyak berapa kelompok". 24 apel & 36 jeruk → FPB = 12 kantong.' }],
    gen(g) {
      const t = g <= 4 ? R(0, 2) : R(0, 5);
      if (t === 0) { const n = pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 54, 60]); const fs = []; for (let i = 1; i <= n; i++) if (n % i === 0) fs.push(i); const non = []; for (let i = 2; i < n && non.length < 6; i++) if (n % i) non.push(i);
        const yes = shuffle(fs.filter((x) => x > 1 && x < n)).slice(0, 2); const no = shuffle(non).slice(0, 2);
        return pgk(`Pilih SEMUA bilangan yang merupakan faktor dari ${n}.`, [...yes.map((x) => [x, 1]), ...no.map((x) => [x, 0])], `Faktor ${n}: ${fs.join(', ')}.`); }
      if (t === 1) { const k = R(3, 12), lim = k * R(5, 9) + R(1, k - 1); const cnt = Math.floor((lim - 1) / k);
        return pg(`Banyak kelipatan ${k} yang kurang dari ${lim} adalah ...`, cnt, numDis(cnt, [cnt + 1, cnt - 1, Math.floor(lim / 10), cnt + 2]), `Kelipatan ${k}: ${Array.from({ length: cnt }, (_, i) => k * (i + 1)).join(', ')} → ada ${cnt}.`, { num: cnt }); }
      if (t === 2) { const a = R(2, 9), b = R(2, 9); if (a === b) return this.gen(g); const L = lcm(a, b); const ks = [];
        for (let i = 1; ks.length < 3; i++) if ((a * i) % b === 0) ks.push(a * i);
        return pg(`Kelipatan persekutuan dari ${a} dan ${b} yang pertama adalah ...`, L, numDis(L, [a * b === L ? L + a : a * b, a + b, L * 2, Math.max(a, b)]), `Kelipatan ${a}: ${[1, 2, 3, 4, 5, 6].map((i) => a * i).join(', ')}, … Kelipatan ${b}: ${[1, 2, 3, 4, 5, 6].map((i) => b * i).join(', ')}, … Yang sama pertama: ${L}.`, { num: L }); }
      if (t === 3) { const f = R(2, 8); const a = f * R(2, 7), b = f * R(2, 7); if (a === b) return this.gen(g); const G = gcd(a, b), L = lcm(a, b); const fp = Math.random() < 0.5;
        return fp ? pg(`FPB dari ${a} dan ${b} adalah ...`, G, numDis(G, [L, G * 2, Math.min(a, b), G === 1 ? 2 : G / 2 === Math.floor(G / 2) ? G / 2 : G + 1]), `Faktor yang sama paling besar dari ${a} dan ${b} adalah ${G}.`, { num: G })
          : pg(`KPK dari ${a} dan ${b} adalah ...`, L, numDis(L, [G, a * b === L ? L * 2 : a * b, L + Math.min(a, b), Math.max(a, b)]), `Kelipatan sama terkecil dari ${a} dan ${b} adalah ${L}.`, { num: L }); }
      if (t === 4) { const [a1, b1] = nm2(); const x = pick([3, 4, 5, 6, 8, 9, 10, 12]); let y = pick([4, 6, 8, 9, 10, 12, 15]); if (x === y) y = x + 2; const L = lcm(x, y); const day = R(1, 10); const mon = pick(['Juli', 'Agustus', 'Oktober', 'Januari', 'Maret']);
        const ans = day + L; if (ans > 30) return pg(`${a1} les berenang setiap ${x} hari, ${b1} setiap ${y} hari. Hari ini mereka berenang bersama. Mereka akan berenang bersama lagi setelah ... hari.`, L, numDis(L, [x * y === L ? L + x : x * y, x + y, Math.max(x, y), L + Math.min(x, y)]), `Bersama lagi setiap KPK(${x}, ${y}) = ${L} hari.`, { num: L });
        return pg(`${a1} les berenang setiap ${x} hari, ${b1} setiap ${y} hari. Mereka berenang bersama pada ${day} ${mon}. Mereka akan berenang bersama lagi pada tanggal ... ${mon}.`, ans, numDis(ans, [day + x * y === ans ? ans + x : day + x * y, day + x + y, day + Math.max(x, y), ans + day]), `Bersama lagi setiap KPK(${x}, ${y}) = ${L} hari. ${day} + ${L} = ${ans} ${mon}.`, { num: ans }); }
      const f = pick([4, 6, 8, 9, 12]); const a = f * R(2, 6), b = f * R(2, 6); if (a === b) return this.gen(g); const G = gcd(a, b); const it = pick([['apel', 'jeruk'], ['pensil', 'buku tulis'], ['roti', 'susu kotak'], ['kelereng merah', 'kelereng biru']]);
      return pg(`Bu guru punya ${a} ${it[0]} dan ${b} ${it[1]}. Semuanya dimasukkan ke kantong dengan isi sama banyak dan tidak bersisa. Paling banyak ada ... kantong.`, G, numDis(G, [lcm(a, b), a + b, G / 2 === Math.floor(G / 2) ? G / 2 : G + 2, b - a > 0 ? b - a : a - b]), `Banyak kantong terbanyak = FPB(${a}, ${b}) = ${G}. Tiap kantong berisi ${a / G} ${it[0]} dan ${b / G} ${it[1]}.`, { num: G });
    } });

  // ----- GEOMETRI & PENGUKURAN -----
  const SHAPES = [
    ['persegi', '4 sisi sama panjang dan 4 sudut siku-siku', 4], ['persegi panjang', 'sisi berhadapan sama panjang dan 4 sudut siku-siku, tetapi tidak semua sisi sama panjang', 2],
    ['segitiga sama sisi', '3 sisi sama panjang dan 3 sudut sama besar (60°)', 3], ['segitiga siku-siku', 'satu sudut 90°', 0], ['jajargenjang', 'sisi berhadapan sejajar dan sama panjang, sudut berhadapan sama besar, tetapi tidak ada sudut siku-siku', 0],
    ['belah ketupat', '4 sisi sama panjang dan diagonalnya berpotongan tegak lurus, tetapi sudutnya tidak siku-siku', 2], ['layang-layang', 'dua pasang sisi berdekatan sama panjang', 1], ['trapesium', 'tepat satu pasang sisi sejajar', 0]];
  T({ id: 'tk-datar', dom: 'geo', title: 'Sifat bangun datar', icon: '🔷', min: 4,
    cards: [{ t: 'Segi empat', b: 'Persegi: 4 sisi sama, 4 siku-siku. Persegi panjang: sisi berhadapan sama, 4 siku-siku. Jajargenjang: sisi berhadapan sejajar. Trapesium: hanya sepasang sisi sejajar.' },
      { t: 'Belah ketupat & layang-layang', b: 'Belah ketupat: 4 sisi sama, diagonal tegak lurus. Layang-layang: dua pasang sisi berdekatan sama panjang, punya 1 sumbu simetri.' },
      { t: 'Simetri lipat', b: 'Persegi 4, persegi panjang 2, segitiga sama sisi 3, belah ketupat 2, layang-layang 1, jajargenjang 0, lingkaran tak terhingga.' }],
    gen() {
      const t = R(0, 3);
      if (t === 0) { const s = pick(SHAPES); return pg(`Bangun datar yang memiliki ciri: ${s[1]} adalah ...`, s[0], shuffle(SHAPES.filter((x) => x !== s)).map((x) => x[0]), `Ciri tersebut milik ${s[0]}.`); }
      if (t === 1) { const s = pick(SHAPES.filter((x) => x[0] !== 'segitiga siku-siku' && x[0] !== 'trapesium')); return pg(`Banyak sumbu simetri lipat pada ${s[0]} adalah ...`, s[2], numDis(s[2], [s[2] + 1, s[2] + 2, s[2] === 0 ? 1 : s[2] - 1, 4, 3, 2, 1]).concat(s[2] !== 0 ? ['0'] : []), `${s[0][0].toUpperCase() + s[0].slice(1)} punya ${s[2]} sumbu simetri lipat.`); }
      if (t === 2) { const st = shuffle([['Semua persegi adalah persegi panjang.', 1], ['Semua persegi panjang adalah persegi.', 0], ['Belah ketupat memiliki 4 sisi sama panjang.', 1], ['Jajargenjang selalu memiliki sudut siku-siku.', 0], ['Trapesium memiliki tepat sepasang sisi sejajar.', 1], ['Layang-layang memiliki 4 sumbu simetri.', 0], ['Segitiga sama sisi memiliki 3 sudut 60°.', 1], ['Jumlah sudut segitiga adalah 360°.', 0], ['Jumlah sudut segi empat adalah 360°.', 1], ['Persegi panjang memiliki 2 sumbu simetri lipat.', 1], ['Lingkaran tidak memiliki sumbu simetri.', 0], ['Segi lima memiliki 5 titik sudut.', 1]]).slice(0, 4);
        return bs('Tentukan Benar atau Salah setiap pernyataan tentang bangun datar.', st, 'Ingat ciri tiap bangun: sisi, sudut, sisi sejajar, dan sumbu simetrinya.'); }
      const poly = pick([['segi lima', 5], ['segi enam', 6], ['segi delapan', 8], ['segi tujuh', 7], ['segi sepuluh', 10]]); const ask = pick(['sisi', 'titik sudut']);
      return pg(`Bangun ${poly[0]} memiliki ... ${ask}.`, poly[1], numDis(poly[1], [poly[1] - 1, poly[1] + 1, poly[1] * 2, poly[1] + 2]), `Nama "${poly[0]}" menunjukkan banyak sisinya: ${poly[1]}. Banyak titik sudutnya juga ${poly[1]}.`, { num: poly[1] });
    } });

  T({ id: 'tk-kelluas', dom: 'geo', title: 'Keliling & luas bangun datar', icon: '📐', min: 4,
    cards: [{ t: 'Persegi & persegi panjang', b: 'Persegi: K = 4 × s, L = s × s. Persegi panjang: K = 2 × (p + l), L = p × l.' },
      { t: 'Segitiga & jajargenjang', b: 'Segitiga: L = alas × tinggi : 2. Jajargenjang: L = alas × tinggi.' },
      { t: 'Trapesium & layang-layang', b: 'Trapesium: L = (a + b) × t : 2 (a, b sisi sejajar). Layang-layang dan belah ketupat: L = d1 × d2 : 2.' },
      { t: 'Bangun gabungan', b: 'Pecah menjadi bangun-bangun sederhana, hitung luas tiap bagian, lalu jumlahkan. Untuk keliling, jumlahkan semua sisi luarnya.' }],
    gen(g) {
      const t = g <= 4 ? R(0, 2) : g === 5 ? R(0, 5) : R(0, 6);
      if (t === 0) { const s = R(3, 25); const kel = Math.random() < 0.5; const ans = kel ? 4 * s : s * s;
        return pg(`Sebuah persegi memiliki sisi ${s} cm. ${kel ? 'Kelilingnya' : 'Luasnya'} adalah ...`, `${ans} ${kel ? 'cm' : 'cm²'}`, kel ? [`${s * s} cm`, `${2 * s} cm`, `${4 * s + 4} cm`] : [`${4 * s} cm²`, `${2 * s} cm²`, `${s * s + s} cm²`], kel ? `K = 4 × ${s} = ${ans} cm.` : `L = ${s} × ${s} = ${ans} cm².`); }
      if (t === 1) { const p = R(6, 30), l = R(3, p - 1); const n = nm(); const mode = R(0, 2);
        if (mode === 0) return pg(`Kebun ${n} berbentuk persegi panjang ${p} m × ${l} m. Kebun itu akan dipagari keliling. Panjang pagar yang dibutuhkan ... m.`, 2 * (p + l), numDis(2 * (p + l), [p * l, p + l, 2 * p + l, 4 * p]), `K = 2 × (${p} + ${l}) = ${2 * (p + l)} m.`, { num: 2 * (p + l) });
        if (mode === 1) return pg(`Lantai kamar berbentuk persegi panjang ${p} m × ${l} m. Luas lantai itu ... m².`, p * l, numDis(p * l, [2 * (p + l), p + l, p * l + p, (p - 1) * l]), `L = ${p} × ${l} = ${p * l} m².`, { num: p * l });
        return pg(`Luas persegi panjang ${p * l} cm² dan panjangnya ${p} cm. Lebarnya ... cm.`, l, numDis(l, [p * l - p, l + 2, p - l, Math.round(p * l / 2)]), `Lebar = luas : panjang = ${p * l} : ${p} = ${l} cm.`, { num: l }); }
      if (t === 2) { const W = R(8, 16), H = R(8, 16), w2 = R(3, W - 3), h2 = R(3, H - 3); const area = W * H - (W - w2) * (H - h2); const kel = 2 * (W + H); const ask = Math.random() < 0.5;
        return pg(`Perhatikan bangun berbentuk L di atas. ${ask ? 'Luasnya' : 'Kelilingnya'} adalah ...`, ask ? `${area} cm²` : `${kel} cm`, ask ? [`${W * H} cm²`, `${w2 * H + W * h2} cm²`, `${area + w2} cm²`] : [`${kel - 2 * (W - w2)} cm`, `${W + H + w2 + h2} cm`, `${kel + 2 * h2} cm`],
          ask ? `Bagi menjadi dua persegi panjang: ${w2} × ${H - h2} = ${w2 * (H - h2)} dan ${W} × ${h2} = ${W * h2}. Jumlah = ${area} cm².` : `Keliling bangun L sama dengan keliling persegi panjang ${W} × ${H}: 2 × (${W} + ${H}) = ${kel} cm.`, { visual: lShape(W, H, w2, h2) }); }
      if (t === 3) { const a = R(4, 24) * 2, tt = R(3, 20); const ans = a * tt / 2; return pg(`Segitiga dengan alas ${a} cm dan tinggi ${tt} cm memiliki luas ...`, `${ans} cm²`, [`${a * tt} cm²`, `${a + tt} cm²`, `${ans + tt} cm²`], `L = ${a} × ${tt} : 2 = ${ans} cm².`); }
      if (t === 4) { const a = R(5, 20), tt = R(3, 15); return pg(`Jajargenjang dengan alas ${a} cm dan tinggi ${tt} cm memiliki luas ...`, `${a * tt} cm²`, [`${a * tt / 2} cm²`, `${2 * (a + tt)} cm²`, `${a * tt + a} cm²`], `L = alas × tinggi = ${a} × ${tt} = ${a * tt} cm².`); }
      if (t === 5) { const a = R(4, 14), b = a + R(2, 10), tt = R(2, 8) * 2; const ans = (a + b) * tt / 2; return pg(`Trapesium dengan sisi sejajar ${a} cm dan ${b} cm, serta tinggi ${tt} cm, luasnya ...`, `${ans} cm²`, [`${(a + b) * tt} cm²`, `${a * b * tt / 2} cm²`, `${a + b + tt} cm²`], `L = (${a} + ${b}) × ${tt} : 2 = ${ans} cm².`); }
      const d1 = R(3, 12) * 2, d2 = R(4, 15); const ans = d1 * d2 / 2; const sh = pick(['layang-layang', 'belah ketupat']);
      return pg(`Sebuah ${sh} memiliki diagonal ${d1} cm dan ${d2} cm. Luasnya ...`, `${ans} cm²`, [`${d1 * d2} cm²`, `${d1 + d2} cm²`, `${2 * (d1 + d2)} cm²`], `L = d1 × d2 : 2 = ${d1} × ${d2} : 2 = ${ans} cm².`);
    } });

  T({ id: 'tk-volume', dom: 'geo', title: 'Volume kubus & balok', icon: '🧊', min: 4,
    cards: [{ t: 'Kubus satuan', b: 'Volume = banyak kubus satuan yang mengisi bangun. Balok 4 × 3 × 2 tersusun dari 24 kubus satuan.' },
      { t: 'Rumus', b: 'Kubus: V = s × s × s. Balok: V = p × l × t.' },
      { t: 'Ke liter', b: '1 liter = 1 dm³ = 1.000 cm³. Jadi 60.000 cm³ = 60 liter.' }],
    gen(g) {
      const t = g <= 4 ? R(0, 2) : R(1, g >= 6 ? 5 : 4);
      if (t === 0) { const p = R(2, 6), l = R(2, 5), tt = R(2, 4); return pg(`Sebuah balok disusun dari kubus-kubus satuan: ${p} kubus memanjang, ${l} kubus melebar, dan ${tt} lapis ke atas. Banyak kubus satuan seluruhnya ...`, p * l * tt, numDis(p * l * tt, [p + l + tt, p * l, p * l * tt + p, 2 * (p * l + l * tt + p * tt)]), `${p} × ${l} = ${p * l} kubus per lapis, × ${tt} lapis = ${p * l * tt} kubus.`, { num: p * l * tt }); }
      if (t === 1) { const s = R(2, 15); return pg(`Volume kubus dengan rusuk ${s} cm adalah ...`, `${N(s ** 3)} cm³`, [`${N(s * s)} cm³`, `${N(s * 6)} cm³`, `${N(s * 12)} cm³`, `${N(s ** 3 + s)} cm³`], `V = ${s} × ${s} × ${s} = ${N(s ** 3)} cm³.`); }
      if (t === 2) { const p = R(5, 25), l = R(3, 15), tt = R(2, 12); return pg(`Balok berukuran ${p} cm × ${l} cm × ${tt} cm memiliki volume ...`, `${N(p * l * tt)} cm³`, [`${N(p * l + tt)} cm³`, `${N(2 * (p * l + p * tt + l * tt))} cm³`, `${N(p * l * tt + p * l)} cm³`], `V = ${p} × ${l} × ${tt} = ${N(p * l * tt)} cm³.`); }
      if (t === 3) { const p = R(3, 10) * 10, l = R(2, 6) * 10, tt = R(2, 6) * 10; const v = p * l * tt; const n = nm();
        return pg(`Akuarium ${n} berukuran ${p} cm × ${l} cm × ${tt} cm diisi air sampai penuh. Air yang dibutuhkan ... liter.`, N(v / 1000), [N(v / 100), N(v / 10000), N(v), N(v / 1000 + 10)].filter((x) => x !== N(v / 1000)), `V = ${p} × ${l} × ${tt} = ${N(v)} cm³ = ${N(v / 1000)} liter (1 liter = 1.000 cm³).`); }
      if (t === 4) { const p = R(4, 20), l = R(3, 12), tt = R(2, 10); const v = p * l * tt; return pg(`Volume balok ${N(v)} cm³. Panjangnya ${p} cm dan lebarnya ${l} cm. Tingginya ... cm.`, tt, numDis(tt, [tt + 2, Math.round(v / p), tt * 2, l]), `t = V : (p × l) = ${N(v)} : ${p * l} = ${tt} cm.`, { num: tt }); }
      const s = R(2, 12); return pg(`Sebuah kubus memiliki volume ${N(s ** 3)} cm³. Panjang rusuknya ... cm.`, s, numDis(s, [s + 1, s - 1, s * 3, Math.round(s ** 3 / 6)]), `Cari bilangan yang dikali 3 kali hasilnya ${N(s ** 3)}: ${s} × ${s} × ${s} = ${N(s ** 3)}. Jadi rusuknya ${s} cm.`, { num: s });
    } });

  T({ id: 'tk-satuan', dom: 'geo', title: 'Satuan ukuran & konversi', icon: '⚖️', min: 4,
    cards: [{ t: 'Panjang', b: 'km – hm – dam – m – dm – cm – mm. Turun 1 tangga dikali 10, naik 1 tangga dibagi 10. 1 km = 1.000 m, 1 m = 100 cm.' },
      { t: 'Massa', b: 'kg – hg – dag – g: tiap tangga 10. 1 kg = 1.000 g. 1 ton = 10 kuintal = 1.000 kg. 1 kuintal = 100 kg.' },
      { t: 'Waktu & volume', b: '1 jam = 60 menit, 1 menit = 60 detik, 1 minggu = 7 hari. 1 liter = 1.000 mL = 1 dm³.' }],
    gen(g) {
      const t = R(0, 4);
      if (t === 0) { const L = [['km', 1000], ['hm', 100], ['dam', 10], ['m', 1], ['dm', 0.1], ['cm', 0.01], ['mm', 0.001]]; const i = R(0, 4), j = R(i + 1, Math.min(6, i + 3)); const v = R(2, 40); const ans = v * Math.round(L[i][1] / L[j][1]);
        return pg(`${v} ${L[i][0]} = ... ${L[j][0]}`, N(ans), [N(ans / 10), N(ans * 10), N(v * (j - i)), N(ans + v)].filter((x) => x !== N(ans)), `Dari ${L[i][0]} ke ${L[j][0]} turun ${j - i} tangga, jadi dikali ${N(Math.round(L[i][1] / L[j][1]))}: ${v} × ${N(Math.round(L[i][1] / L[j][1]))} = ${N(ans)}.`); }
      if (t === 1) { const kg = R(1, 9), g2 = R(1, 9) * 100; const pick2 = Math.random() < 0.5;
        if (pick2) return pg(`${kg} kg + ${g2} g = ... g`, N(kg * 1000 + g2), [N(kg + g2), N(kg * 100 + g2), N(kg * 10000 + g2)], `${kg} kg = ${N(kg * 1000)} g. Lalu ${N(kg * 1000)} + ${g2} = ${N(kg * 1000 + g2)} g.`);
        const ton = R(1, 5), kw = R(1, 9); return pg(`${ton} ton + ${kw} kuintal = ... kg`, N(ton * 1000 + kw * 100), [N(ton * 100 + kw * 10), N(ton * 1000 + kw * 10), N(ton * 10 + kw)], `1 ton = 1.000 kg, 1 kuintal = 100 kg. ${N(ton * 1000)} + ${kw * 100} = ${N(ton * 1000 + kw * 100)} kg.`); }
      if (t === 2) { const j = R(1, 4), m = R(5, 55); const ans = j * 60 + m; const s = Math.random() < 0.5;
        if (s) return pg(`${j} jam ${m} menit = ... menit`, ans, numDis(ans, [j * 100 + m, j + m, j * 60, ans + 60]), `${j} jam = ${j * 60} menit, ditambah ${m} = ${ans} menit.`, { num: ans });
        const mm = R(2, 9); return pg(`${mm} menit ${m} detik = ... detik`, mm * 60 + m, numDis(mm * 60 + m, [mm * 100 + m, mm + m, mm * 60, mm * 60 + m + 60]), `${mm} × 60 = ${mm * 60} detik, + ${m} = ${mm * 60 + m} detik.`, { num: mm * 60 + m }); }
      if (t === 3) { const l = R(1, 6), ml = R(1, 9) * 100; const n = nm(); const gl = R(2, 5) * 50; const tot = l * 1000 + ml; if (tot % gl) return this.gen(g);
        return pg(`${n} punya ${l} liter ${ml} mL sirup. Sirup dituang ke gelas, masing-masing ${gl} mL. Banyak gelas yang terisi ...`, tot / gl, numDis(tot / gl, [Math.round((l + ml) / gl * 10), tot / gl + 2, Math.round(tot / 100), tot / gl - 1]), `${l} liter ${ml} mL = ${N(tot)} mL. ${N(tot)} : ${gl} = ${tot / gl} gelas.`, { num: tot / gl }); }
      const a = R(2, 9), b = R(1, 9); const n = nm(); const km = a * 1000; const m2 = b * 100;
      return pg(`${n} berjalan ${a} km lalu bersepeda ${m2} m. Jarak seluruhnya ... m.`, N(km + m2), [N(a + m2), N(a * 100 + m2), N(km + m2 * 10)], `${a} km = ${N(km)} m. ${N(km)} + ${m2} = ${N(km + m2)} m.`);
    } });

  T({ id: 'tk-waktu', dom: 'geo', title: 'Waktu, jarak & kecepatan', icon: '🚲', min: 4,
    cards: [{ t: 'Lama waktu', b: 'Berangkat 07.15, tiba 09.40 → hitung jam dulu (07.15 → 09.15 = 2 jam), lalu menit (09.15 → 09.40 = 25 menit). Lama = 2 jam 25 menit.' },
      { t: 'Rumus kecepatan', b: 'Jarak = kecepatan × waktu. Kecepatan = jarak : waktu. Waktu = jarak : kecepatan.' },
      { t: 'Satuan', b: 'km/jam artinya km yang ditempuh setiap 1 jam. 30 menit = 1/2 jam, 15 menit = 1/4 jam.' }],
    gen(g) {
      const t = g <= 4 ? R(0, 1) : R(0, 4); const hh = (h, m) => `${String(h).padStart(2, '0')}.${String(m).padStart(2, '0')}`;
      if (t === 0) { const h1 = R(6, 13), m1 = R(0, 11) * 5, dur = R(30, 200); const end = h1 * 60 + m1 + dur; const h2 = Math.floor(end / 60), m2 = end % 60; const n = nm();
        const lbl = (x) => `${Math.floor(x / 60) ? Math.floor(x / 60) + ' jam ' : ''}${x % 60 ? x % 60 + ' menit' : ''}`.trim();
        return pg(`${n} berangkat pukul ${hh(h1, m1)} dan tiba pukul ${hh(h2, m2)}. Lama perjalanannya ...`, lbl(dur), [lbl(dur + 60), lbl(Math.abs(dur - 40) || 5), lbl(dur + 20), lbl((h2 - h1) * 60 + Math.abs(m2 - m1))].filter((x) => x !== lbl(dur)), `Dari ${hh(h1, m1)} sampai ${hh(h2, m2)} = ${lbl(dur)}.`); }
      if (t === 1) { const h1 = R(6, 15), m1 = R(0, 11) * 5, dur = R(20, 170); const end = h1 * 60 + m1 + dur; const n = nm(); const act = pick(['les piano', 'mengerjakan PR', 'bermain di taman', 'belajar mengaji', 'membantu ibu memasak']);
        const ans = hh(Math.floor(end / 60), end % 60);
        return pg(`${n} mulai ${act} pukul ${hh(h1, m1)} selama ${Math.floor(dur / 60) ? Math.floor(dur / 60) + ' jam ' : ''}${dur % 60} menit. Selesai pukul ...`, ans, [hh(Math.floor((end + 10) / 60), (end + 10) % 60), hh(Math.floor((end - 15) / 60), (end - 15) % 60), hh(Math.floor((end + 60) / 60), (end + 60) % 60)], `${hh(h1, m1)} + ${dur} menit = ${ans}.`); }
      if (t === 2) { const v = R(4, 18) * 5, w = pick([1, 2, 3, 4, 1.5, 2.5]); const d = v * w; const n = nm(); const kend = pick(['mobil', 'motor', 'bus']);
        return pg(`${kend[0].toUpperCase() + kend.slice(1)} ${n === 'Ken' || n === 'Seira' ? 'keluarga ' + n : n} melaju dengan kecepatan ${v} km/jam selama ${N(w)} jam. Jarak yang ditempuh ... km.`, N(d), [N(v + w), N(v * w + v), N(v / w), N(d * 2)].filter((x) => x !== N(d)), `Jarak = ${v} × ${N(w)} = ${N(d)} km.`); }
      if (t === 3) { const v = R(3, 16) * 5, w = R(2, 5); const d = v * w; return pg(`Jarak kota A ke kota B ${d} km ditempuh dalam ${w} jam. Kecepatan rata-ratanya ... km/jam.`, v, numDis(v, [d * w, d - w, v + 5, d / 2]), `Kecepatan = ${d} : ${w} = ${v} km/jam.`, { num: v }); }
      const v = R(4, 12) * 10, w = pick([1, 2, 3, 1.5, 2.5]); const d = v * w; const h1 = R(6, 10), m1 = pick([0, 15, 30]); const end = h1 * 60 + m1 + w * 60; const n = nm();
      return pg(`Bus yang ditumpangi ${n} berangkat pukul ${hh(h1, m1)} menempuh jarak ${N(d)} km dengan kecepatan ${v} km/jam. Bus tiba pukul ...`, hh(Math.floor(end / 60), end % 60), [hh(Math.floor(end / 60) + 1, end % 60), hh(Math.floor((end - 30) / 60), (end - 30) % 60), hh(h1 + Math.round(w), m1 + (m1 < 30 ? 30 : 0))], `Waktu = ${N(d)} : ${v} = ${N(w)} jam = ${w * 60} menit. ${hh(h1, m1)} + ${w * 60} menit = ${hh(Math.floor(end / 60), end % 60)}.`);
    } });

  T({ id: 'tk-sudut', dom: 'geo', title: 'Sudut', icon: '📐', min: 4,
    cards: [{ t: 'Jenis sudut', b: 'Lancip: kurang dari 90°. Siku-siku: 90°. Tumpul: antara 90° dan 180°. Lurus: 180°.' },
      { t: 'Sudut jarum jam', b: 'Satu putaran = 360°. Jarak antar angka jam = 360° : 12 = 30°. Pukul 03.00 sudutnya 3 × 30° = 90°.' },
      { t: 'Sudut segitiga', b: 'Jumlah sudut segitiga 180°. Jika dua sudut 50° dan 70°, sudut ketiga = 180° − 120° = 60°.' }],
    gen(g) {
      const t = R(0, 4);
      if (t === 0) { const d = pick([R(10, 85), 90, R(95, 175), 180]); const jen = d < 90 ? 'lancip' : d === 90 ? 'siku-siku' : d < 180 ? 'tumpul' : 'lurus';
        return pg(`Sudut sebesar ${d}° termasuk sudut ...`, jen, ['lancip', 'siku-siku', 'tumpul', 'lurus', 'refleks'].filter((x) => x !== jen), `Lancip < 90°, siku-siku = 90°, tumpul antara 90° dan 180°, lurus = 180°. Jadi ${d}° adalah sudut ${jen}.`); }
      if (t === 1) { const h = R(1, 6); const ans = h * 30; return pg(`Sudut terkecil yang dibentuk jarum jam pada pukul ${String(h).padStart(2, '0')}.00 adalah ...`, ans + '°', [(ans + 30) + '°', (h * 15) + '°', (360 - ans) + '°', (h * 60) + '°'], `Jarum panjang di 12, jarum pendek di ${h}. Jaraknya ${h} angka × 30° = ${ans}°.`); }
      if (t === 2) { const a = R(25, 90), b = R(20, 150 - a); const c = 180 - a - b; return pg(`Dua sudut sebuah segitiga besarnya ${a}° dan ${b}°. Besar sudut ketiga adalah ...`, c + '°', [(360 - a - b) + '°', (a + b) + '°', (c + 10) + '°', (90 - Math.min(a, b)) + '°'], `180° − (${a}° + ${b}°) = ${c}°.`); }
      if (t === 3) { const a = R(20, 160); return pg(`Dua sudut saling berpelurus (jumlahnya 180°). Jika satu sudut ${a}°, sudut lainnya ...`, (180 - a) + '°', [(90 - a > 0 ? 90 - a : a + 10) + '°', (360 - a) + '°', a + '°', (180 - a + 10) + '°'], `180° − ${a}° = ${180 - a}°.`); }
      const fr = pick([[1, 4, 90], [1, 2, 180], [3, 4, 270], [1, 3, 120], [1, 6, 60], [1, 8, 45]]); return pg(`Besar sudut ${F(fr[0], fr[1])} putaran adalah ...`, fr[2] + '°', [(fr[2] / 2) + '°', (fr[2] + 90) + '°', (fr[2] * 2 > 360 ? fr[2] - 30 : fr[2] * 2) + '°'], `1 putaran = 360°. ${F(fr[0], fr[1])} × 360° = ${fr[2]}°.`);
    } });

  T({ id: 'tk-ruang', dom: 'geo', title: 'Bangun ruang & tampak', icon: '🧱', min: 4,
    cards: [{ t: 'Unsur bangun ruang', b: 'Kubus & balok: 6 sisi, 12 rusuk, 8 titik sudut. Prisma segitiga: 5 sisi, 9 rusuk, 6 titik sudut. Limas segi empat: 5 sisi, 8 rusuk, 5 titik sudut.' },
      { t: 'Tabung, kerucut, bola', b: 'Tabung: 3 sisi (alas, tutup, selimut), 2 rusuk lengkung. Kerucut: 2 sisi, 1 rusuk, 1 titik puncak. Bola: 1 sisi lengkung.' },
      { t: 'Denah tumpukan kubus', b: 'Angka di petak = banyak kubus yang ditumpuk di situ. Tampak depan: lihat kolom dari depan, ambil tumpukan TERTINGGI di setiap kolom.' }],
    gen(g) {
      const t = R(0, 3);
      const SOL = [['kubus', 6, 12, 8], ['balok', 6, 12, 8], ['prisma segitiga', 5, 9, 6], ['limas segi empat', 5, 8, 5], ['limas segitiga', 4, 6, 4], ['prisma segi lima', 7, 15, 10], ['prisma segi enam', 8, 18, 12]];
      if (t === 0) { const s = pick(SOL); const k = R(1, 3); const nmk = ['', 'sisi', 'rusuk', 'titik sudut'][k];
        return pg(`Banyak ${nmk} pada ${s[0]} adalah ...`, s[k], numDis(s[k], [s[1], s[2], s[3], s[k] + 2, s[k] - 1]), `${s[0][0].toUpperCase() + s[0].slice(1)}: ${s[1]} sisi, ${s[2]} rusuk, ${s[3]} titik sudut.`, { num: s[k] }); }
      const rows = g >= 6 ? 3 : 2, cols = 3; const H = Array.from({ length: rows }, () => Array.from({ length: cols }, () => R(g >= 5 ? 0 : 1, g >= 6 ? 4 : 3)));
      if (H.flat().every((x) => !x)) H[0][0] = 2;
      const tot = H.flat().reduce((a, x) => a + x, 0);
      if (t === 1) return pg('Denah berikut menunjukkan tumpukan kubus dilihat dari atas (angka = banyak kubus di petak itu). Banyak kubus seluruhnya ...', tot, numDis(tot, [tot + 1, tot - 1, rows * cols, Math.max(...H.flat()) * rows * cols, tot + 3]), `Jumlahkan semua angka: ${H.flat().join(' + ')} = ${tot}.`, { num: tot, visual: topGrid(H) });
      const front = Array.from({ length: cols }, (_, j) => Math.max(...H.map((r) => r[j]))); const side = H.map((r) => Math.max(...r)).reverse();
      const wrong1 = Array.from({ length: cols }, (_, j) => H.reduce((a, r) => a + r[j], 0)); const wrong2 = H[H.length - 1].slice(); const wrong3 = front.slice().reverse();
      const key = (c) => c.join('-'); const tweak = []; front.forEach((x, i) => { tweak.push(front.map((y, j) => (j === i ? y + 1 : y))); if (x > 1) tweak.push(front.map((y, j) => (j === i ? y - 1 : y))); });
      const cand = [front, wrong1, wrong2, wrong3].concat(shuffle(tweak)).filter((c, i, a) => a.findIndex((z) => key(z) === key(c)) === i && c.some((x) => x));
      if (cand.length < 3 || key(cand[0]) !== key(front)) return pg('Denah berikut menunjukkan tumpukan kubus dilihat dari atas. Banyak kubus seluruhnya ...', tot, numDis(tot, [tot + 1, tot - 1, rows * cols, tot + 2]), `Jumlahkan semua angka: ${H.flat().join(' + ')} = ${tot}.`, { num: tot, visual: topGrid(H) });
      const opts = cand.slice(0, 4).map(viewSvg);
      return { kind: 'pg', optHtml: true, q: 'Denah berikut menunjukkan tumpukan kubus dilihat dari atas. Gambar yang menunjukkan TAMPAK DEPAN adalah ...', visual: topGrid(H), answer: opts[0], options: shuffle(opts), explain: `Dari depan, setiap kolom terlihat setinggi tumpukan tertingginya: ${front.join(', ')} kubus.` + (side ? '' : '') };
    } });

  T({ id: 'tk-taksir', dom: 'geo', title: 'Pembulatan & penaksiran', icon: '🎯', min: 4,
    cards: [{ t: 'Membulatkan', b: 'Lihat angka di kanan tempat pembulatan. 5 ke atas → naik, kurang dari 5 → tetap. 3.462 dibulatkan ke ratusan terdekat = 3.500.' },
      { t: 'Menaksir', b: 'Bulatkan dulu, lalu hitung. Rp4.950 + Rp2.980 ≈ Rp5.000 + Rp3.000 = Rp8.000.' },
      { t: 'Ukuran sehari-hari', b: 'Tinggi pintu sekitar 2 m. Panjang pensil sekitar 15–18 cm. Massa sebutir telur sekitar 60 g. Isi botol air mineral kecil sekitar 600 mL.' }],
    gen() {
      const t = R(0, 2);
      if (t === 0) { const n = R(1001, 98999); const place = pick([[10, 'puluhan'], [100, 'ratusan'], [1000, 'ribuan']]); const ans = Math.round(n / place[0]) * place[0];
        return pg(`${N(n)} dibulatkan ke ${place[1]} terdekat menjadi ...`, N(ans), [N(Math.floor(n / place[0]) * place[0] === ans ? ans + place[0] : Math.floor(n / place[0]) * place[0]), N(Math.round(n / (place[0] * 10)) * place[0] * 10), N(ans - place[0])].filter((x) => x !== N(ans)), `Lihat angka di kanan ${place[1]}. ${N(n)} lebih dekat ke ${N(ans)}.`); }
      if (t === 1) { const a = R(2, 12) * 1000 - pick([50, 20, 100, 30]), b = R(2, 9) * 1000 - pick([50, 10, 20]), c = R(1, 6) * 1000 + pick([50, 20, 0]); const ans = Math.round(a / 1000) * 1000 + Math.round(b / 1000) * 1000 + Math.round(c / 1000) * 1000; const n = nm();
        return pg(`${n} membeli buku ${RP(a)}, pulpen ${RP(b)}, dan penghapus ${RP(c)}. Taksiran harga semuanya (bulatkan ke ribuan terdekat) adalah ...`, RP(ans), [RP(ans + 1000), RP(ans - 2000), RP(a + b + c + 3000)], `Bulatkan: ${RP(Math.round(a / 1000) * 1000)} + ${RP(Math.round(b / 1000) * 1000)} + ${RP(Math.round(c / 1000) * 1000)} = ${RP(ans)}.`); }
      const it = pick([['Tinggi pintu kelas', 'sekitar 2 m', ['sekitar 20 cm', 'sekitar 20 m', 'sekitar 2 km']], ['Panjang pensil baru', 'sekitar 18 cm', ['sekitar 18 m', 'sekitar 18 mm', 'sekitar 1,8 m']], ['Massa sebutir telur ayam', 'sekitar 60 g', ['sekitar 6 kg', 'sekitar 600 g', 'sekitar 6 g']], ['Isi satu gelas air', 'sekitar 250 mL', ['sekitar 25 liter', 'sekitar 2,5 mL', 'sekitar 2.500 mL']], ['Massa anak kelas 5', 'sekitar 35 kg', ['sekitar 350 kg', 'sekitar 3,5 kg', 'sekitar 35 g']], ['Panjang lapangan sepak bola', 'sekitar 100 m', ['sekitar 100 cm', 'sekitar 10 km', 'sekitar 10 m']], ['Lama waktu sekali makan siang', 'sekitar 20 menit', ['sekitar 20 detik', 'sekitar 20 jam', 'sekitar 2 hari']], ['Tebal buku tulis', 'sekitar 5 mm', ['sekitar 5 m', 'sekitar 50 cm', 'sekitar 5 dm']]]);
      return pg(`${it[0]} yang paling masuk akal adalah ...`, it[1], it[2], `${it[0]} ${it[1]}.`);
    } });

  // ----- DATA -----
  const DATASETS = [
    ['Buah kesukaan siswa', 'siswa', ['Apel', 'Jeruk', 'Mangga', 'Pisang', 'Melon']], ['Hobi siswa kelas', 'siswa', ['Membaca', 'Melukis', 'Futsal', 'Berenang', 'Menyanyi']],
    ['Kendaraan ke sekolah', 'siswa', ['Jalan', 'Sepeda', 'Motor', 'Mobil', 'Bus']], ['Buku dipinjam di perpustakaan', 'buku', ['Sen', 'Sel', 'Rab', 'Kam', 'Jum']],
    ['Sampah plastik terkumpul', 'kg', ['Kls 1', 'Kls 2', 'Kls 3', 'Kls 4', 'Kls 5']], ['Penjualan kue di bazar', 'kotak', ['Bolu', 'Brownies', 'Donat', 'Pukis', 'Risol']],
    ['Pengunjung taman baca', 'orang', ['Sen', 'Sel', 'Rab', 'Kam', 'Jum']], ['Tabungan sampah per bulan', 'kg', ['Jan', 'Feb', 'Mar', 'Apr', 'Mei']]];
  const mkData = (n, max) => { const vals = []; let gd = 0; while (vals.length < n && gd++ < 200) { const v = R(2, max); if (vals.filter((x) => x === v).length < 2) vals.push(v); } return vals; };
  function dataQs(labels, vals, unit, g, ctx) {
    const mx = Math.max(...vals), mn = Math.min(...vals); const uniqMax = vals.filter((x) => x === mx).length === 1, uniqMin = vals.filter((x) => x === mn).length === 1; const tot = vals.reduce((a, x) => a + x, 0);
    const i = R(0, labels.length - 1); let j = R(0, labels.length - 1); if (j === i) j = (i + 1) % labels.length;
    const t = R(0, g >= 5 ? 4 : 3);
    if (t === 0 && uniqMax) return pg(`Berdasarkan ${ctx}, yang paling banyak adalah ...`, labels[vals.indexOf(mx)], labels.filter((_, x) => vals[x] !== mx), `Nilai terbesar ${mx} ${unit}, yaitu ${labels[vals.indexOf(mx)]}.`);
    if (t === 0 && uniqMin) return pg(`Berdasarkan ${ctx}, yang paling sedikit adalah ...`, labels[vals.indexOf(mn)], labels.filter((_, x) => vals[x] !== mn), `Nilai terkecil ${mn} ${unit}, yaitu ${labels[vals.indexOf(mn)]}.`);
    if (t <= 1) return pg(`Selisih ${labels[i]} dan ${labels[j]} adalah ... ${unit}.`, Math.abs(vals[i] - vals[j]) || 0, numDis(Math.abs(vals[i] - vals[j]), [vals[i] + vals[j], Math.abs(vals[i] - vals[j]) + 2, vals[i], vals[j], Math.abs(vals[i] - vals[j]) + 1]).concat(Math.abs(vals[i] - vals[j]) ? ['0'] : ['1', '2', '3']), `${labels[i]} = ${vals[i]}, ${labels[j]} = ${vals[j]}. Selisih = ${Math.abs(vals[i] - vals[j])}.`);
    if (t === 2) return pg(`Jumlah seluruhnya adalah ... ${unit}.`, tot, numDis(tot, [tot + 2, tot - 3, tot + vals[0], mx * labels.length]), `${vals.join(' + ')} = ${tot}.`, { num: tot });
    if (t === 3) { const rows = shuffle([[`${labels[i]} lebih banyak daripada ${labels[j]}.`, vals[i] > vals[j]], [`Jumlah ${labels[0]} dan ${labels[1]} adalah ${vals[0] + vals[1] + (Math.random() < 0.5 ? 0 : 2)} ${unit}.`, null], [`Total seluruhnya ${tot} ${unit}.`, true], [`${labels[vals.indexOf(mx)]} paling banyak.`, uniqMax], [`Selisih terbanyak dan tersedikit adalah ${mx - mn + (Math.random() < 0.5 ? 0 : 1)} ${unit}.`, null]]).slice(0, 4)
        .map(([s, v]) => { if (v === null) { const m = s.match(/(\d+) /g); const num = Number(m[m.length - 1]); v = s.startsWith('Jumlah') ? num === vals[0] + vals[1] : num === mx - mn; } return [s, v]; });
      return bs('Tentukan Benar atau Salah setiap pernyataan berdasarkan data.', rows, `Data: ${labels.map((l, x) => l + ' ' + vals[x]).join(', ')}. Total ${tot}.`); }
    // rata-rata (kelas 5–6): sesuaikan supaya hasilnya bulat
    const adj = vals.slice(); const rem = tot % adj.length; adj[adj.length - 1] += rem ? adj.length - rem : 0; const tot2 = adj.reduce((a, x) => a + x, 0); const mean = tot2 / adj.length;
    return { __adj: adj, mean };
  }
  T({ id: 'tk-tabel', dom: 'data', title: 'Tabel & piktogram', icon: '🗒️', min: 4,
    cards: [{ t: 'Tabel frekuensi', b: 'Tabel mencatat banyaknya (frekuensi) setiap kategori. Baca baris yang ditanya, lalu hitung.' },
      { t: 'Piktogram', b: 'Piktogram memakai gambar. Lihat keterangannya dulu: jika 1 gambar = 2 orang, maka 3 gambar = 6 orang, dan setengah gambar = 1 orang.' }],
    gen(g) {
      const ds = pick(DATASETS); const n = g <= 4 ? 4 : 5; const labels = ds[2].slice(0, n); const picto = Math.random() < 0.45;
      if (picto) { const per = 2; const vals = labels.map(() => R(1, 9) * 1 + (Math.random() < 0.3 ? 0 : 0)).map((v) => v * 1); const v2 = vals.map((v) => Math.max(1, v)); const icon = pick(['🙂', '⭐', '🍎', '📘']);
        const q = dataQs(labels, v2, ds[1], Math.min(g, 4), 'piktogram'); return Object.assign(q, { visual: `<div class="small" style="font-weight:800;text-align:center">${ds[0]}</div>` + pictoHtml(labels, v2, icon, per).replace(/UNIT/g, ds[1]) }); }
      const vals = mkData(n, g >= 6 ? 40 : 25); let q = dataQs(labels, vals, ds[1], g, 'tabel');
      if (q.__adj) { const adj = q.__adj; const vis = tableHtml(['Kategori', 'Banyak (' + ds[1] + ')'], labels.map((l, i) => [l, adj[i]]));
        return pg(`Rata-rata data pada tabel ${ds[0].toLowerCase()} adalah ...`, q.mean, numDis(q.mean, [q.mean + 2, q.mean - 1, Math.max(...adj), adj.reduce((a, x) => a + x, 0)]), `Rata-rata = jumlah : banyak data = ${adj.reduce((a, x) => a + x, 0)} : ${adj.length} = ${q.mean}.`, { num: q.mean, visual: `<div class="small" style="font-weight:800;text-align:center">${ds[0]}</div>` + vis }); }
      return Object.assign(q, { visual: `<div class="small" style="font-weight:800;text-align:center">${ds[0]}</div>` + tableHtml(['Kategori', 'Banyak (' + ds[1] + ')'], labels.map((l, i) => [l, vals[i]])) });
    } });
  T({ id: 'tk-diagram', dom: 'data', title: 'Diagram batang & rata-rata', icon: '📊', min: 4,
    cards: [{ t: 'Membaca diagram batang', b: 'Lihat tinggi batang, lalu tarik garis ke angka di sumbu tegak. Batang tertinggi = paling banyak.' },
      { t: 'Rata-rata, modus', b: 'Rata-rata = jumlah semua data : banyak data. Modus = data yang paling sering muncul.' }],
    gen(g) {
      const ds = pick(DATASETS); const n = 5; const labels = ds[2].slice(0, n); const vals = mkData(n, g >= 6 ? 30 : 20);
      let q = dataQs(labels, vals, ds[1], g, 'diagram');
      if (q.__adj) { const adj = q.__adj; if (Math.max(...adj) > 35) return this.gen(g);
        return pg(`Rata-rata data pada diagram ${ds[0].toLowerCase()} adalah ...`, q.mean, numDis(q.mean, [q.mean + 2, q.mean - 1, Math.max(...adj), Math.round(adj.reduce((a, x) => a + x, 0) / 4)]), `Rata-rata = (${adj.join(' + ')}) : ${adj.length} = ${adj.reduce((a, x) => a + x, 0)} : ${adj.length} = ${q.mean}.`, { num: q.mean, visual: barChart(labels, adj, ds[1], ds[0]) }); }
      if (g >= 5 && Math.random() < 0.2) { const scores = shuffle([7, 8, 8, 9, 6, 8, 7, 9, 10, 8].map((x) => x + pick([0, 0, -1]))); const cnt = {}; scores.forEach((x) => { cnt[x] = (cnt[x] || 0) + 1; }); const best = Object.entries(cnt).sort((a, b) => b[1] - a[1]); if (best[1] && best[0][1] === best[1][1]) return this.gen(g);
        return pg(`Nilai ulangan 10 siswa: ${scores.join(', ')}. Modus data tersebut adalah ...`, best[0][0], Object.keys(cnt).filter((x) => x !== best[0][0]).concat([String(Math.max(...scores)), String(scores.length)]), `Nilai ${best[0][0]} muncul paling sering (${best[0][1]} kali).`); }
      return Object.assign(q, { visual: barChart(labels, vals, ds[1], ds[0]) });
    } });

  // =====================================================================
  // TKA BAHASA INDONESIA — teks bacaan (ditulis sendiri)
  // tipe: info = teks informasi, fiksi = cerita/puisi. lv: 4 = cocok kelas 4 ke atas, 5 = kelas 5–6.
  // soal: [jenis, pertanyaan, jawaban/opsi...]
  //   ['pg', soal, jawaban, [3 pengecoh], penjelasan]
  //   ['pgk', soal, [[pilihan, benar?] x4–5], penjelasan]
  //   ['bs', soal, [[pernyataan, benar?] x3–4], penjelasan]
  // =====================================================================
  const TEKS = [];
  const TX = (o) => TEKS.push(o);

  // ---------- TEKS INFORMASI ----------
  TX({ id: 'bi-komodo', tipe: 'info', lv: 4, judul: 'Komodo, Kadal Raksasa dari Nusa Tenggara Timur',
    teks: 'Komodo adalah kadal terbesar di dunia. Panjang tubuhnya bisa mencapai sekitar 3 meter. Hewan ini hanya hidup di beberapa pulau di Nusa Tenggara Timur, antara lain Pulau Komodo dan Pulau Rinca.\n\nKomodo memakan daging. Mangsanya antara lain rusa dan babi hutan. Komodo mencium bau mangsa dengan lidahnya yang bercabang. Meskipun tubuhnya besar, komodo dapat berlari cepat dalam jarak pendek.\n\nKomodo berkembang biak dengan bertelur. Anak komodo yang baru menetas biasanya memanjat pohon supaya aman dari pemangsa.\n\nKarena jumlahnya terbatas, komodo dilindungi. Pemerintah mendirikan Taman Nasional Komodo pada tahun 1980. Kita juga bisa ikut menjaga komodo dengan tidak merusak tempat hidupnya.',
    qs: [['pg', 'Ide pokok paragraf kedua adalah ...', 'makanan dan cara komodo mencari mangsa', ['tempat tinggal komodo', 'cara komodo berkembang biak', 'usaha melindungi komodo'], 'Paragraf kedua membahas komodo memakan daging, mangsanya, dan cara mencium bau mangsa.'],
      ['pg', 'Mengapa anak komodo memanjat pohon?', 'supaya aman dari pemangsa', ['untuk mencari buah', 'karena tidak bisa berjalan', 'untuk melihat induknya'], 'Kalimat di teks: anak komodo memanjat pohon supaya aman dari pemangsa.'],
      ['pgk', 'Pilih SEMUA informasi yang sesuai dengan teks.', [['Komodo mencium bau dengan lidahnya.', 1], ['Komodo berkembang biak dengan bertelur.', 1], ['Komodo hidup di seluruh pulau Indonesia.', 0], ['Taman Nasional Komodo didirikan tahun 1980.', 1], ['Komodo hanya memakan tumbuhan.', 0]], 'Komodo hanya hidup di beberapa pulau di NTT dan memakan daging.'],
      ['pg', 'Kata "terbatas" pada kalimat "Karena jumlahnya terbatas" artinya ...', 'sedikit dan tidak banyak', ['sangat banyak', 'tidak diketahui', 'terus bertambah'], 'Terbatas berarti jumlahnya sedikit, karena itu komodo perlu dilindungi.'],
      ['bs', 'Tentukan Benar atau Salah berdasarkan teks.', [['Komodo tidak bisa berlari.', 0], ['Pulau Rinca adalah tempat hidup komodo.', 1], ['Kita dapat menjaga komodo dengan tidak merusak tempat hidupnya.', 1]], 'Komodo dapat berlari cepat dalam jarak pendek.']] });
  TX({ id: 'bi-mangrove', tipe: 'info', lv: 4, judul: 'Hutan Mangrove, Pelindung Pantai',
    teks: 'Hutan mangrove atau hutan bakau tumbuh di pantai yang berlumpur. Pohon mangrove memiliki akar yang mencuat dari lumpur. Akar ini membantu pohon bernapas dan berdiri kokoh walaupun terkena air laut.\n\nHutan mangrove sangat berguna. Akarnya yang rapat menahan ombak sehingga pantai tidak mudah terkikis. Pengikisan pantai oleh air laut disebut abrasi. Di sela-sela akar mangrove, ikan kecil, udang, dan kepiting bertelur dan bersembunyi.\n\nSayangnya, banyak hutan mangrove ditebang untuk dijadikan tambak atau bangunan. Akibatnya, pantai menjadi rusak. Kini banyak sekolah dan warga menanam kembali bibit mangrove. Kegiatan ini membantu memulihkan pantai.',
    qs: [['pg', 'Apa yang dimaksud dengan abrasi menurut teks?', 'pengikisan pantai oleh air laut', ['penanaman bibit mangrove', 'akar yang mencuat dari lumpur', 'tempat ikan bertelur'], 'Teks menjelaskan: pengikisan pantai oleh air laut disebut abrasi.'],
      ['pg', 'Hewan yang bersembunyi di sela akar mangrove menurut teks adalah ...', 'ikan kecil, udang, dan kepiting', ['rusa, babi, dan ayam', 'burung, ular, dan katak', 'lumba-lumba dan paus'], 'Teks menyebut ikan kecil, udang, dan kepiting.'],
      ['pg', 'Akibat hutan mangrove ditebang adalah ...', 'pantai menjadi rusak', ['ikan bertambah banyak', 'ombak menjadi kecil', 'akar mangrove tumbuh lebih rapat'], 'Paragraf ketiga: akibatnya, pantai menjadi rusak.'],
      ['pgk', 'Pilih SEMUA manfaat hutan mangrove yang disebutkan dalam teks.', [['menahan ombak', 1], ['mencegah pantai terkikis', 1], ['tempat hewan bertelur', 1], ['menghasilkan buah untuk dijual', 0], ['menjadi tempat wisata', 0]], 'Manfaat yang ditulis: menahan ombak, mencegah abrasi, dan tempat hewan bertelur dan bersembunyi.'],
      ['pg', 'Kesimpulan teks tersebut adalah ...', 'hutan mangrove penting bagi pantai dan perlu dijaga', ['hutan mangrove sebaiknya dijadikan tambak', 'pohon mangrove tidak bisa hidup di air laut', 'hanya sekolah yang boleh menanam mangrove'], 'Teks menjelaskan manfaat mangrove, akibat jika ditebang, dan usaha menanam kembali.']] });
  TX({ id: 'bi-banksampah', tipe: 'info', lv: 4, judul: 'Bank Sampah di Sekolah',
    teks: 'Bank sampah adalah tempat mengumpulkan sampah yang masih bisa didaur ulang. Sampah yang biasa ditabung antara lain botol plastik, kardus, kertas bekas, dan kaleng. Sampah makanan tidak ditabung di bank sampah.\n\nCara menabung di bank sampah cukup mudah. Pertama, pisahkan sampah menurut jenisnya. Kedua, bersihkan sampah dari sisa makanan atau minuman. Ketiga, bawa sampah ke bank sampah untuk ditimbang. Petugas mencatat berat sampah di buku tabungan. Berat sampah itu diubah menjadi uang sesuai harga tiap jenis sampah.\n\nDengan bank sampah, lingkungan sekolah menjadi lebih bersih. Siswa juga belajar menabung dan menghargai barang bekas.',
    qs: [['pg', 'Langkah KEDUA menabung di bank sampah adalah ...', 'membersihkan sampah dari sisa makanan atau minuman', ['memisahkan sampah menurut jenisnya', 'membawa sampah untuk ditimbang', 'mencatat berat sampah di buku'], 'Urutannya: pisahkan, bersihkan, lalu bawa untuk ditimbang.'],
      ['pgk', 'Pilih SEMUA sampah yang bisa ditabung menurut teks.', [['botol plastik', 1], ['kardus', 1], ['kaleng', 1], ['sisa nasi', 0], ['kulit pisang', 0]], 'Sampah makanan tidak ditabung di bank sampah.'],
      ['pg', 'Siapa yang mencatat berat sampah di buku tabungan?', 'petugas bank sampah', ['kepala sekolah', 'orang tua siswa', 'siswa yang menabung'], 'Teks: petugas mencatat berat sampah di buku tabungan.'],
      ['bs', 'Tentukan Benar atau Salah berdasarkan teks.', [['Berat sampah diubah menjadi uang.', 1], ['Semua jenis sampah dihargai sama.', 0], ['Siswa belajar menghargai barang bekas.', 1]], 'Harga ditentukan menurut jenis sampah, jadi tidak semuanya sama.'],
      ['pg', 'Teks tersebut termasuk teks ...', 'informasi yang menjelaskan cara dan manfaat', ['cerita fantasi', 'puisi', 'surat undangan'], 'Teks memberi informasi tentang pengertian, cara, dan manfaat bank sampah.']] });
  TX({ id: 'bi-gerhana', tipe: 'info', lv: 5, judul: 'Mengapa Terjadi Gerhana Bulan?',
    teks: 'Bulan tidak memancarkan cahaya sendiri. Bulan terlihat terang karena memantulkan cahaya Matahari. Gerhana bulan terjadi ketika Bumi berada di antara Matahari dan Bulan dalam satu garis lurus. Saat itu, bayangan Bumi menutupi Bulan sehingga Bulan tampak gelap atau kemerahan.\n\nGerhana bulan hanya dapat terjadi pada saat bulan purnama. Namun, tidak setiap bulan purnama terjadi gerhana. Hal ini karena jalur Bulan mengelilingi Bumi agak miring.\n\nBerbeda dengan gerhana matahari, gerhana bulan aman dilihat langsung dengan mata. Kita tidak memerlukan kacamata khusus. Gerhana bulan juga dapat dilihat dari banyak tempat sekaligus, yaitu dari bagian Bumi yang sedang mengalami malam hari.',
    qs: [['pg', 'Posisi benda langit saat gerhana bulan adalah ...', 'Bumi berada di antara Matahari dan Bulan', ['Bulan berada di antara Matahari dan Bumi', 'Matahari berada di antara Bumi dan Bulan', 'Bumi, Bulan, dan Matahari tidak segaris'], 'Teks: gerhana bulan terjadi ketika Bumi berada di antara Matahari dan Bulan.'],
      ['pg', 'Mengapa tidak setiap bulan purnama terjadi gerhana bulan?', 'karena jalur Bulan mengelilingi Bumi agak miring', ['karena Bulan memancarkan cahaya sendiri', 'karena Matahari terlalu jauh', 'karena langit selalu mendung'], 'Alasannya ada di paragraf kedua.'],
      ['bs', 'Tentukan Benar atau Salah berdasarkan teks.', [['Bulan memancarkan cahaya sendiri.', 0], ['Gerhana bulan aman dilihat tanpa kacamata khusus.', 1], ['Gerhana bulan hanya terjadi saat bulan purnama.', 1], ['Gerhana bulan hanya bisa dilihat dari satu kota.', 0]], 'Bulan memantulkan cahaya Matahari, dan gerhana bulan terlihat dari bagian Bumi yang sedang malam.'],
      ['pg', 'Kata "memantulkan" pada teks paling dekat maknanya dengan ...', 'mengembalikan cahaya yang datang', ['menyimpan cahaya', 'menghasilkan cahaya sendiri', 'menghalangi cahaya'], 'Bulan mengembalikan (memantulkan) cahaya Matahari sehingga tampak terang.'],
      ['pgk', 'Pilih SEMUA perbedaan gerhana bulan dengan gerhana matahari yang disebut dalam teks.', [['Gerhana bulan aman dilihat langsung.', 1], ['Gerhana bulan dapat dilihat dari banyak tempat sekaligus.', 1], ['Gerhana bulan terjadi pada siang hari.', 0], ['Gerhana bulan membutuhkan teleskop.', 0]], 'Paragraf ketiga menyebut gerhana bulan aman dilihat langsung dan terlihat dari banyak tempat yang sedang malam.']] });
  TX({ id: 'bi-lebah', tipe: 'info', lv: 5, judul: 'Lebah, Si Kecil yang Berjasa',
    teks: 'Lebah sering ditakuti karena sengatnya. Padahal, lebah sangat berjasa bagi manusia. Ketika hinggap untuk mengisap nektar, serbuk sari bunga menempel di tubuh lebah. Saat lebah pindah ke bunga lain, serbuk sari itu ikut berpindah. Peristiwa ini membantu penyerbukan sehingga bunga dapat menjadi buah.\n\nBanyak tanaman pangan bergantung pada penyerbukan oleh serangga seperti lebah. Contohnya mentimun, semangka, dan berbagai buah lainnya. Tanpa lebah, hasil panen bisa berkurang.\n\nJumlah lebah dapat menurun karena penggunaan obat pembasmi serangga yang berlebihan dan hilangnya tanaman berbunga. Menurut saya, setiap rumah sebaiknya menanam bunga di halaman agar lebah tetap punya makanan.',
    qs: [['pg', 'Bagaimana lebah membantu penyerbukan?', 'serbuk sari menempel di tubuhnya lalu terbawa ke bunga lain', ['lebah memakan seluruh serbuk sari', 'lebah menyiram bunga dengan nektar', 'lebah menyengat bunga agar berbuah'], 'Proses ini dijelaskan di paragraf pertama.'],
      ['pg', 'Kalimat yang merupakan OPINI adalah ...', 'Setiap rumah sebaiknya menanam bunga di halaman.', ['Lebah mengisap nektar bunga.', 'Serbuk sari menempel di tubuh lebah.', 'Tanpa lebah, hasil panen bisa berkurang.'], 'Kalimat "Menurut saya, ... sebaiknya ..." adalah pendapat penulis, bukan fakta.'],
      ['pgk', 'Pilih SEMUA penyebab menurunnya jumlah lebah menurut teks.', [['obat pembasmi serangga berlebihan', 1], ['hilangnya tanaman berbunga', 1], ['terlalu banyak bunga', 0], ['cuaca terlalu dingin', 0]], 'Dua penyebab disebut di paragraf ketiga.'],
      ['pg', 'Makna kata "berjasa" pada teks adalah ...', 'memberi banyak manfaat', ['menimbulkan bahaya', 'sangat ditakuti', 'hidup berkelompok'], 'Berjasa = berbuat baik/memberi manfaat.'],
      ['pg', 'Hubungan isi paragraf kedua dengan paragraf pertama adalah ...', 'memberi contoh pentingnya penyerbukan oleh lebah', ['menolak isi paragraf pertama', 'menceritakan hal yang tidak berhubungan', 'menjelaskan bahaya sengat lebah'], 'Paragraf kedua memberi contoh tanaman yang bergantung pada penyerbukan.']] });
  TX({ id: 'bi-batik', tipe: 'info', lv: 4, judul: 'Batik, Warisan Budaya Indonesia',
    teks: 'Batik adalah kain bergambar yang dibuat dengan cara khusus. Pembatik menggambar motif di atas kain memakai lilin panas yang disebut malam. Alat untuk menorehkan malam itu dinamakan canting. Bagian kain yang tertutup malam tidak terkena warna saat kain dicelup ke pewarna.\n\nSetiap daerah memiliki motif batik yang berbeda. Ada motif parang, kawung, mega mendung, dan masih banyak lagi. Warna dan gambar motif sering berkaitan dengan alam dan kehidupan masyarakat setempat.\n\nPada 2 Oktober 2009, UNESCO mengakui batik Indonesia sebagai warisan budaya takbenda. Sejak itu, tanggal 2 Oktober diperingati sebagai Hari Batik Nasional.',
    qs: [['pg', 'Alat untuk menorehkan malam pada kain disebut ...', 'canting', ['malam', 'motif', 'kawung'], 'Teks: alat untuk menorehkan malam dinamakan canting.'],
      ['pg', 'Mengapa bagian kain yang tertutup malam tidak berwarna?', 'karena malam menghalangi pewarna', ['karena kain itu tidak dicelup', 'karena warnanya dihapus dengan canting', 'karena malam berwarna putih'], 'Bagian yang tertutup malam tidak terkena warna saat dicelup.'],
      ['bs', 'Tentukan Benar atau Salah berdasarkan teks.', [['Hari Batik Nasional diperingati setiap 2 Oktober.', 1], ['Semua daerah memiliki motif batik yang sama.', 0], ['Mega mendung adalah salah satu motif batik.', 1]], 'Setiap daerah memiliki motif yang berbeda.'],
      ['pg', 'Informasi pada paragraf ketiga adalah tentang ...', 'pengakuan batik oleh UNESCO dan Hari Batik Nasional', ['cara membuat batik', 'nama-nama motif batik', 'alat membatik'], 'Paragraf ketiga menyebut pengakuan UNESCO 2009 dan Hari Batik Nasional.'],
      ['pg', '"Malam" pada teks ini berarti ...', 'lilin panas untuk membatik', ['waktu setelah matahari terbenam', 'kain berwarna gelap', 'nama motif batik'], 'Dalam membatik, malam adalah lilin.']] });
  TX({ id: 'bi-airhemat', tipe: 'info', lv: 4, judul: 'Hemat Air Mulai dari Rumah',
    teks: 'Air bersih sangat penting untuk minum, memasak, mandi, dan mencuci. Walaupun sebagian besar permukaan Bumi tertutup air, air tawar yang bisa langsung kita gunakan jumlahnya sedikit. Karena itu, kita perlu menghemat air.\n\nAda banyak cara sederhana untuk menghemat air. Matikan keran saat menggosok gigi. Gunakan gayung atau pancuran secukupnya ketika mandi. Air bekas mencuci sayur dapat dipakai untuk menyiram tanaman. Segera laporkan kepada orang tua jika ada keran yang bocor.\n\nJika setiap anggota keluarga melakukan kebiasaan kecil ini, banyak air yang dapat dihemat setiap hari.',
    qs: [['pgk', 'Pilih SEMUA cara menghemat air yang disebutkan dalam teks.', [['mematikan keran saat menggosok gigi', 1], ['memakai air bekas cuci sayur untuk menyiram tanaman', 1], ['melaporkan keran bocor', 1], ['mandi dua kali lebih lama', 0], ['membiarkan keran menyala saat bermain', 0]], 'Tiga cara itu ditulis di paragraf kedua.'],
      ['pg', 'Mengapa kita perlu menghemat air?', 'karena air tawar yang bisa langsung digunakan jumlahnya sedikit', ['karena air laut terlalu banyak', 'karena air tidak dipakai untuk memasak', 'karena keran sering bocor'], 'Alasan ada di paragraf pertama.'],
      ['pg', 'Ide pokok paragraf kedua adalah ...', 'cara-cara sederhana menghemat air', ['pentingnya air bersih', 'jumlah air di Bumi', 'manfaat menyiram tanaman'], 'Kalimat utama paragraf kedua: ada banyak cara sederhana untuk menghemat air.'],
      ['pg', 'Sikap yang sesuai dengan isi teks adalah ...', 'menutup keran rapat setelah selesai memakai air', ['mencuci sepeda dengan selang terus menyala', 'bermain air di kamar mandi', 'membuang air bekas cuci sayur ke selokan'], 'Menutup keran rapat termasuk menghemat air.'],
      ['bs', 'Tentukan Benar atau Salah berdasarkan teks.', [['Air bekas mencuci sayur boleh dipakai menyiram tanaman.', 1], ['Air tawar di Bumi jumlahnya sangat banyak dan tidak perlu dihemat.', 0], ['Kebiasaan kecil dapat menghemat banyak air.', 1]], 'Teks justru menyebut air tawar yang bisa dipakai jumlahnya sedikit.']] });
  TX({ id: 'bi-gunungapi', tipe: 'info', lv: 5, judul: 'Indonesia, Negeri Seribu Gunung Api',
    teks: 'Indonesia memiliki banyak gunung api aktif. Hal ini karena wilayah Indonesia berada di jalur pertemuan lempeng-lempeng bumi yang dikenal sebagai Cincin Api Pasifik. Gunung Merapi, Semeru, dan Sinabung adalah beberapa contohnya.\n\nGunung api membawa manfaat sekaligus bahaya. Abu letusan yang lama-kelamaan menjadi tanah membuat tanah di sekitarnya subur, sehingga cocok untuk pertanian. Pemandangan gunung juga menarik wisatawan. Namun, letusan dapat mengeluarkan awan panas, lahar, dan abu yang membahayakan warga.\n\nOleh karena itu, warga di sekitar gunung api perlu mengetahui jalur evakuasi dan selalu memperhatikan informasi dari petugas.',
    qs: [['pg', 'Mengapa Indonesia memiliki banyak gunung api?', 'karena berada di jalur pertemuan lempeng bumi (Cincin Api Pasifik)', ['karena Indonesia negara kepulauan', 'karena banyak hutan hujan', 'karena dekat dengan Kutub Selatan'], 'Alasannya ada di paragraf pertama.'],
      ['pgk', 'Pilih SEMUA manfaat gunung api yang disebutkan teks.', [['tanah menjadi subur', 1], ['menarik wisatawan', 1], ['menghasilkan awan panas', 0], ['mengurangi hujan', 0]], 'Awan panas termasuk bahaya, bukan manfaat.'],
      ['pg', 'Kalimat utama paragraf kedua adalah ...', 'Gunung api membawa manfaat sekaligus bahaya.', ['Pemandangan gunung juga menarik wisatawan.', 'Tanah di sekitarnya subur.', 'Letusan dapat mengeluarkan awan panas.'], 'Kalimat lain di paragraf kedua menjelaskan manfaat dan bahaya tersebut.'],
      ['pg', 'Saran penulis bagi warga di sekitar gunung api adalah ...', 'mengetahui jalur evakuasi dan memperhatikan informasi petugas', ['pindah ke luar negeri', 'mendaki gunung saat letusan', 'menanam pohon di kawah'], 'Saran ada di paragraf terakhir.'],
      ['bs', 'Tentukan Benar atau Salah berdasarkan teks.', [['Semeru adalah contoh gunung api di Indonesia.', 1], ['Abu letusan tidak bermanfaat sama sekali.', 0], ['Lahar termasuk bahaya letusan gunung api.', 1]], 'Abu letusan lama-lama menyuburkan tanah.']] });
  TX({ id: 'bi-tidur', tipe: 'info', lv: 4, judul: 'Tidur Cukup, Badan Sehat',
    teks: 'Anak usia sekolah dasar membutuhkan tidur sekitar 9 sampai 12 jam setiap malam. Saat tidur, tubuh beristirahat dan otak menyimpan hal-hal yang dipelajari pada siang hari. Anak yang cukup tidur biasanya lebih mudah berkonsentrasi di kelas.\n\nAgar tidur nyenyak, ada beberapa kebiasaan baik. Tidurlah pada jam yang sama setiap hari. Jauhkan gawai setidaknya satu jam sebelum tidur karena cahaya layar dapat membuat kita sulit mengantuk. Hindari makan terlalu kenyang menjelang tidur.\n\nKurang tidur dapat membuat badan lemas, mudah marah, dan sulit memahami pelajaran.',
    qs: [['pg', 'Berapa lama anak SD sebaiknya tidur setiap malam menurut teks?', 'sekitar 9 sampai 12 jam', ['sekitar 5 sampai 6 jam', 'sekitar 13 sampai 15 jam', 'sekitar 7 jam saja'], 'Ada di kalimat pertama teks.'],
      ['pg', 'Mengapa gawai perlu dijauhkan sebelum tidur?', 'cahaya layar dapat membuat sulit mengantuk', ['gawai bisa rusak di malam hari', 'gawai harus diisi daya', 'agar tidak ada yang menelepon'], 'Alasannya ada di paragraf kedua.'],
      ['pgk', 'Pilih SEMUA akibat kurang tidur menurut teks.', [['badan lemas', 1], ['mudah marah', 1], ['sulit memahami pelajaran', 1], ['badan bertambah tinggi', 0]], 'Akibat kurang tidur disebut di paragraf terakhir.'],
      ['pg', 'Kata "berkonsentrasi" berarti ...', 'memusatkan perhatian', ['bermain bersama', 'tertidur di kelas', 'berbicara dengan teman'], 'Berkonsentrasi = memusatkan pikiran/perhatian.'],
      ['pg', 'Kebiasaan yang SESUAI dengan teks adalah ...', 'Seira tidur pukul 20.30 setiap malam', ['Ken bermain gawai sampai larut malam', 'Anin makan sangat kenyang sebelum tidur', 'Lui tidur pada jam yang berbeda-beda'], 'Tidur pada jam yang sama setiap hari adalah kebiasaan baik dalam teks.']] });
  TX({ id: 'bi-rempah', tipe: 'info', lv: 5, judul: 'Rempah Nusantara yang Mendunia',
    teks: 'Sejak ratusan tahun lalu, kepulauan Nusantara terkenal sebagai penghasil rempah. Cengkih dan pala berasal dari Kepulauan Maluku. Lada banyak ditanam di Sumatra dan Kalimantan. Rempah-rempah dipakai untuk memberi rasa pada makanan, membuat obat, dan mengawetkan bahan makanan.\n\nPada masa itu, harga rempah di Eropa sangat mahal. Pedagang dari berbagai bangsa berlayar jauh untuk mendapatkannya. Kedatangan bangsa Eropa yang mencari rempah kemudian berlanjut menjadi penjajahan di Nusantara.\n\nKini rempah tetap menjadi kekayaan Indonesia. Banyak masakan khas daerah, seperti rendang dan soto, memakai rempah sebagai bumbu utama.',
    qs: [['pg', 'Daerah asal cengkih dan pala menurut teks adalah ...', 'Kepulauan Maluku', ['Pulau Jawa', 'Sumatra', 'Kalimantan'], 'Kalimat kedua teks.'],
      ['pgk', 'Pilih SEMUA kegunaan rempah yang disebutkan teks.', [['memberi rasa pada makanan', 1], ['membuat obat', 1], ['mengawetkan bahan makanan', 1], ['bahan bakar kapal', 0]], 'Tiga kegunaan disebut di paragraf pertama.'],
      ['pg', 'Mengapa pedagang dari berbagai bangsa berlayar ke Nusantara?', 'untuk mendapatkan rempah yang mahal di Eropa', ['untuk berwisata ke pantai', 'untuk belajar bahasa daerah', 'untuk menjual rendang'], 'Paragraf kedua menjelaskan harga rempah sangat mahal di Eropa.'],
      ['pg', 'Peristiwa yang terjadi setelah bangsa Eropa datang mencari rempah adalah ...', 'penjajahan di Nusantara', ['penemuan cengkih', 'berdirinya kerajaan rempah di Eropa', 'hilangnya semua rempah'], 'Kedatangan itu berlanjut menjadi penjajahan.'],
      ['bs', 'Tentukan Benar atau Salah berdasarkan teks.', [['Lada banyak ditanam di Sumatra.', 1], ['Rendang tidak memakai rempah.', 0], ['Rempah masih menjadi kekayaan Indonesia sampai sekarang.', 1]], 'Teks menyebut rendang dan soto memakai rempah sebagai bumbu utama.']] });

  // ---------- TEKS FIKSI ----------
  TX({ id: 'bf-layang', tipe: 'fiksi', lv: 4, judul: 'Layang-Layang Ken',
    teks: 'Sore itu aku dan Seira membuat layang-layang di teras rumah. Aku memotong bambu, sedangkan Seira menempelkan kertas minyak berwarna biru. "Kak, ekornya pakai pita merah, ya!" kata Seira bersemangat.\n\nKami menerbangkannya di lapangan dekat rumah. Baru beberapa menit di udara, benangnya putus! Layang-layang kami tersangkut di pohon jambu milik Pak Darto. Aku hampir menangis karena kami membuatnya seharian.\n\nSeira menarik tanganku. "Ayo minta izin Pak Darto," katanya. Pak Darto tersenyum dan mengambilkan layang-layang itu dengan galah panjang. Hari itu aku belajar bahwa masalah lebih ringan jika dihadapi bersama dan dengan sopan.',
    qs: [['pg', 'Siapa tokoh "aku" dalam cerita?', 'Ken', ['Seira', 'Pak Darto', 'ayah Ken'], 'Judulnya "Layang-Layang Ken", dan "aku" membuat layang-layang bersama Seira.'],
      ['pg', 'Di mana layang-layang tersangkut?', 'di pohon jambu milik Pak Darto', ['di atap rumah Ken', 'di tiang listrik', 'di teras rumah'], 'Ada di paragraf kedua.'],
      ['pg', 'Sifat Seira yang tampak dalam cerita adalah ...', 'bersemangat dan berani meminta izin dengan sopan', ['pemalu dan mudah menyerah', 'sombong dan suka marah', 'malas dan tidak peduli'], 'Seira bersemangat menghias dan mengajak meminta izin kepada Pak Darto.'],
      ['pg', 'Amanat cerita tersebut adalah ...', 'masalah lebih ringan jika dihadapi bersama dan dengan sopan', ['layang-layang harus berwarna biru', 'jangan bermain di lapangan', 'pohon jambu sebaiknya ditebang'], 'Amanat ditulis di kalimat terakhir.'],
      ['bs', 'Tentukan Benar atau Salah berdasarkan cerita.', [['Ken memotong bambu untuk layang-layang.', 1], ['Pak Darto marah kepada Ken dan Seira.', 0], ['Layang-layang diambil dengan galah panjang.', 1]], 'Pak Darto tersenyum dan membantu mengambilkan layang-layang.']] });
  TX({ id: 'bf-tomat', tipe: 'fiksi', lv: 4, judul: 'Tomat Pertamaku',
    teks: 'Aku menanam biji tomat di pot kecil. Setiap pagi aku menyiraminya, lalu memeriksa apakah sudah tumbuh. Tiga hari berlalu, tanahnya masih kosong. "Bu, kenapa tomatku tidak tumbuh?" tanyaku kecewa.\n\nIbu tersenyum. "Tanaman butuh waktu, Seira. Teruslah merawatnya."\n\nAku pun bersabar. Seminggu kemudian, dua daun kecil muncul dari tanah. Aku melompat kegirangan! Aku memindahkan pot ke dekat jendela agar terkena sinar matahari. Dua bulan kemudian, tomat merah pertama muncul. Rasanya manis sekali, mungkin karena aku menunggunya dengan sabar.',
    qs: [['pg', 'Bagaimana perasaan Seira ketika tomatnya belum tumbuh setelah tiga hari?', 'kecewa', ['gembira', 'takut', 'marah kepada ibu'], 'Seira bertanya dengan kecewa.'],
      ['pg', 'Perubahan sikap Seira dalam cerita adalah ...', 'dari tidak sabar menjadi sabar', ['dari rajin menjadi malas', 'dari sabar menjadi pemarah', 'dari berani menjadi penakut'], 'Awalnya Seira ingin cepat tumbuh, lalu ia belajar bersabar.'],
      ['pg', 'Mengapa pot dipindahkan ke dekat jendela?', 'agar terkena sinar matahari', ['agar tidak disiram', 'agar dilihat tetangga', 'agar tidak dimakan kucing'], 'Alasannya tertulis di paragraf ketiga.'],
      ['pgk', 'Pilih SEMUA urutan kejadian yang BENAR menurut cerita.', [['Daun kecil muncul seminggu kemudian.', 1], ['Tomat merah muncul dua bulan kemudian.', 1], ['Tomat langsung berbuah pada hari ketiga.', 0], ['Seira menanam biji tomat di pot kecil.', 1]], 'Biji ditanam, daun muncul seminggu kemudian, buah muncul dua bulan kemudian.'],
      ['pg', 'Latar tempat cerita tersebut adalah ...', 'rumah Seira', ['sekolah', 'pasar', 'kebun binatang'], 'Seira merawat pot di rumah bersama ibunya.']] });
  TX({ id: 'bf-kurakura', tipe: 'fiksi', lv: 4, judul: 'Kura-Kura dan Burung Pipit',
    teks: 'Di tepi sebuah danau, hiduplah Kura-Kura yang lambat dan Burung Pipit yang lincah. Pipit sering menertawakan Kura-Kura. "Jalanmu lambat sekali! Kapan sampainya?" ejeknya.\n\nSuatu hari, angin kencang bertiup. Sarang Pipit jatuh ke danau, dan anak-anaknya terapung di atas sebatang ranting. Pipit panik karena sayapnya basah dan tidak bisa terbang jauh.\n\nKura-Kura segera berenang. Dengan tenang, ia membawa ranting itu ke tepi di atas punggungnya yang keras. Anak-anak Pipit selamat. Pipit menunduk malu. "Maafkan aku, Kura-Kura. Ternyata setiap makhluk punya kelebihan masing-masing."',
    qs: [['pg', 'Watak Burung Pipit pada awal cerita adalah ...', 'suka mengejek', ['penyabar', 'penolong', 'pemalu'], 'Pipit menertawakan dan mengejek Kura-Kura.'],
      ['pg', 'Masalah yang dialami Pipit adalah ...', 'sarangnya jatuh dan anak-anaknya terapung di danau', ['ia tersesat di hutan', 'ia kalah lomba lari', 'makanannya habis'], 'Ada di paragraf kedua.'],
      ['pg', 'Bagaimana Kura-Kura menolong anak-anak Pipit?', 'membawa ranting ke tepi di atas punggungnya', ['terbang membawa sarang', 'memanggil burung lain', 'menunggu angin berhenti'], 'Paragraf ketiga.'],
      ['pg', 'Amanat cerita tersebut adalah ...', 'jangan meremehkan orang lain karena setiap makhluk punya kelebihan', ['berjalan pelan itu buruk', 'jangan membuat sarang di dekat danau', 'burung lebih hebat daripada kura-kura'], 'Pipit menyadari bahwa setiap makhluk punya kelebihan.'],
      ['bs', 'Tentukan Benar atau Salah berdasarkan cerita.', [['Cerita ini termasuk cerita fantasi karena hewannya dapat berbicara.', 1], ['Kura-Kura membalas ejekan Pipit.', 0], ['Pada akhir cerita Pipit meminta maaf.', 1]], 'Kura-Kura tetap menolong dengan tenang, tidak membalas.']] });
  TX({ id: 'bf-lomba', tipe: 'fiksi', lv: 4, judul: 'Lomba Lari Anin',
    teks: 'Anin adalah pelari tercepat di kelasnya. Pada lomba lari antarkelas, ia memimpin sejak awal. Menjelang garis akhir, Anin melihat Dhifa terjatuh dan memegangi lututnya.\n\nAnin ragu sejenak. Jika berhenti, ia pasti kalah. Namun, ia teringat pesan ibunya: menolong teman lebih penting daripada piala. Anin berhenti dan membantu Dhifa berdiri. Mereka berjalan bersama menuju garis akhir.\n\nAnin tidak mendapat juara. Akan tetapi, seluruh penonton bertepuk tangan. Kepala sekolah memberinya penghargaan sebagai siswa paling sportif. Anin tersenyum. Hatinya terasa lebih senang daripada saat menang lomba.',
    qs: [['pg', 'Apa yang membuat Anin ragu?', 'ia pasti kalah jika berhenti menolong', ['ia lupa arah garis akhir', 'ia takut kepada Dhifa', 'kakinya juga sakit'], 'Paragraf kedua: jika berhenti, ia pasti kalah.'],
      ['pg', 'Penghargaan yang diterima Anin adalah ...', 'siswa paling sportif', ['juara pertama lomba lari', 'siswa paling rajin', 'pelari tercepat sekolah'], 'Kepala sekolah memberinya penghargaan sebagai siswa paling sportif.'],
      ['pgk', 'Pilih SEMUA sifat Anin yang tampak dalam cerita.', [['peduli kepada teman', 1], ['sportif', 1], ['mementingkan diri sendiri', 0], ['mudah putus asa', 0]], 'Anin berhenti menolong Dhifa walaupun akhirnya kalah.'],
      ['pg', 'Kalimat yang menunjukkan perasaan Anin di akhir cerita adalah ...', 'Hatinya terasa lebih senang daripada saat menang lomba.', ['Anin adalah pelari tercepat di kelasnya.', 'Anin ragu sejenak.', 'Mereka berjalan bersama menuju garis akhir.'], 'Kalimat itu menggambarkan perasaan Anin.'],
      ['pg', 'Tanggapan yang tepat terhadap tindakan Anin adalah ...', 'Tindakan Anin patut dicontoh karena ia lebih mementingkan teman yang butuh bantuan.', ['Anin seharusnya terus berlari agar menang.', 'Anin tidak perlu menolong karena itu bukan urusannya.', 'Tindakan Anin membuat lomba menjadi kacau.'], 'Menolong teman adalah perbuatan terpuji.']] });
  TX({ id: 'bf-kihajar', tipe: 'fiksi', lv: 5, judul: 'Ki Hajar Dewantara, Bapak Pendidikan',
    teks: 'Ki Hajar Dewantara lahir di Yogyakarta pada 2 Mei 1889. Nama kecilnya Raden Mas Soewardi Soerjaningrat. Pada masa penjajahan, ia sedih melihat banyak anak Indonesia tidak bisa bersekolah. Ia juga berani menulis kritik terhadap penjajah sehingga pernah diasingkan ke Belanda.\n\nSetelah kembali ke tanah air, ia mendirikan Perguruan Taman Siswa pada tahun 1922. Sekolah ini terbuka bagi anak-anak pribumi. Ki Hajar Dewantara terkenal dengan semboyan "Tut wuri handayani", yang artinya dari belakang guru memberi dorongan.\n\nUntuk mengenang jasanya, tanggal lahirnya, 2 Mei, diperingati sebagai Hari Pendidikan Nasional.',
    qs: [['pg', 'Mengapa Ki Hajar Dewantara pernah diasingkan ke Belanda?', 'karena berani menulis kritik terhadap penjajah', ['karena ingin belajar di sana', 'karena mendirikan Taman Siswa', 'karena lahir di Yogyakarta'], 'Paragraf pertama.'],
      ['pg', 'Hari Pendidikan Nasional diperingati setiap tanggal ...', '2 Mei', ['17 Agustus', '28 Oktober', '21 April'], 'Tanggal lahir Ki Hajar Dewantara, 2 Mei, menjadi Hari Pendidikan Nasional.'],
      ['pg', 'Makna semboyan "Tut wuri handayani" menurut teks adalah ...', 'dari belakang guru memberi dorongan', ['guru harus selalu di depan', 'murid harus diam di belakang', 'belajar sambil bermain'], 'Artinya dijelaskan di paragraf kedua.'],
      ['bs', 'Tentukan Benar atau Salah berdasarkan teks.', [['Taman Siswa didirikan pada tahun 1922.', 1], ['Nama kecil Ki Hajar Dewantara adalah Soewardi Soerjaningrat.', 1], ['Taman Siswa hanya untuk anak-anak Belanda.', 0]], 'Taman Siswa terbuka bagi anak-anak pribumi.'],
      ['pg', 'Nilai yang dapat diteladani dari Ki Hajar Dewantara adalah ...', 'berani memperjuangkan pendidikan bagi semua anak', ['senang bepergian ke luar negeri', 'tidak peduli kepada orang lain', 'takut menyampaikan pendapat'], 'Ia mendirikan sekolah agar anak pribumi bisa belajar.']] });
  TX({ id: 'bf-dompet', tipe: 'fiksi', lv: 5, judul: 'Dompet di Bawah Bangku',
    teks: 'Sepulang mengaji, aku menemukan dompet cokelat di bawah bangku masjid. Isinya beberapa lembar uang dan kartu identitas atas nama Pak Mufti. Uang itu cukup untuk membeli buku cerita yang lama kuinginkan.\n\nSejenak aku tergoda. Namun, aku membayangkan Pak Mufti yang mungkin sedang kebingungan mencari dompetnya. Aku segera menyerahkan dompet itu kepada pengurus masjid.\n\nMalamnya, Pak Mufti datang ke rumah. "Terima kasih, Nak. Di dalam dompet itu ada uang untuk berobat anakku," katanya dengan mata berkaca-kaca. Aku lega sekali. Kejujuran ternyata membuat hatiku tenang.',
    qs: [['pg', 'Di mana tokoh "aku" menemukan dompet?', 'di bawah bangku masjid', ['di jalan menuju sekolah', 'di dalam tas', 'di depan rumah Pak Mufti'], 'Kalimat pertama cerita.'],
      ['pg', 'Konflik batin tokoh "aku" adalah ...', 'tergoda memakai uang untuk membeli buku', ['takut pulang terlambat', 'lupa jalan pulang', 'dimarahi pengurus masjid'], 'Tokoh "aku" sempat tergoda karena uangnya cukup untuk membeli buku cerita.'],
      ['pg', 'Mengapa Pak Mufti matanya berkaca-kaca?', 'karena uang di dompet itu untuk berobat anaknya', ['karena kartunya hilang', 'karena dompetnya rusak', 'karena tokoh aku terlambat'], 'Pak Mufti menjelaskan alasannya di paragraf ketiga.'],
      ['pgk', 'Pilih SEMUA pernyataan yang sesuai dengan cerita.', [['Tokoh aku menyerahkan dompet kepada pengurus masjid.', 1], ['Pak Mufti datang ke rumah tokoh aku.', 1], ['Tokoh aku membeli buku cerita dengan uang itu.', 0], ['Di dalam dompet ada kartu identitas.', 1]], 'Tokoh aku tidak memakai uang itu.'],
      ['pg', 'Amanat cerita tersebut adalah ...', 'kejujuran membuat hati tenang', ['jangan pergi mengaji', 'simpanlah barang temuan', 'uang lebih penting daripada teman'], 'Amanat ada di kalimat terakhir.']] });
  TX({ id: 'bf-pindah', tipe: 'fiksi', lv: 5, judul: 'Hari Pertama di Sekolah Baru',
    teks: 'Aku pindah sekolah karena ayah bekerja di kota lain. Pada hari pertama, aku hanya duduk diam di pojok kelas. Aku takut tidak punya teman. Saat istirahat, aku makan bekal sendirian sambil menatap lapangan.\n\nTiba-tiba seorang anak menghampiriku. "Namaku Keisha. Kamu suka menggambar? Aku lihat buku gambarmu tadi," katanya. Aku mengangguk malu. Keisha mengajakku bergabung dengan klub menggambar.\n\nSebulan kemudian, aku sudah punya banyak teman. Aku bahkan berani mengajak murid baru lain untuk bermain bersama. Aku ingat betapa senangnya ketika dulu Keisha menyapaku lebih dulu.',
    qs: [['pg', 'Mengapa tokoh "aku" pindah sekolah?', 'karena ayah bekerja di kota lain', ['karena tidak punya teman', 'karena ingin masuk klub menggambar', 'karena sekolah lamanya ditutup'], 'Kalimat pertama cerita.'],
      ['pg', 'Perubahan tokoh "aku" dari awal sampai akhir cerita adalah ...', 'dari pemalu dan takut menjadi berani menyapa teman baru', ['dari ramah menjadi pemarah', 'dari rajin menjadi malas', 'dari berani menjadi takut'], 'Awalnya duduk diam dan takut, akhirnya berani mengajak murid baru bermain.'],
      ['pg', 'Apa yang dilakukan Keisha?', 'menyapa dan mengajak tokoh aku ke klub menggambar', ['meminjam bekal tokoh aku', 'menertawakan buku gambar', 'memindahkan tempat duduk'], 'Paragraf kedua.'],
      ['pg', 'Latar waktu pada paragraf pertama adalah ...', 'hari pertama di sekolah baru', ['sebulan kemudian', 'malam hari', 'hari libur'], 'Paragraf pertama menceritakan hari pertama.'],
      ['bs', 'Tentukan Benar atau Salah berdasarkan cerita.', [['Tokoh aku makan bekal sendirian pada hari pertama.', 1], ['Keisha melihat buku gambar tokoh aku.', 1], ['Sebulan kemudian tokoh aku masih belum punya teman.', 0]], 'Sebulan kemudian tokoh aku sudah punya banyak teman.']] });
  TX({ id: 'bf-robot', tipe: 'fiksi', lv: 5, judul: 'Robot Penjaga Perpustakaan',
    teks: 'Di perpustakaan sekolah kami ada robot kecil bernama Bibo. Setiap malam, saat semua orang pulang, Bibo mengembalikan buku-buku ke rak. Bibo selalu bekerja sendirian dan merasa kesepian.\n\nSuatu malam, Bibo mendengar suara kecil dari balik rak. Ternyata seekor tikus terjebak di antara buku tebal. Bibo menggeser buku itu perlahan. "Terima kasih," cicit si tikus. Sejak malam itu, tikus kecil menemani Bibo bekerja. Ia menunjukkan buku yang terselip di bawah meja, dan Bibo membawanya ke rak.\n\nPekerjaan menjadi lebih cepat selesai. Bibo tidak kesepian lagi. Ia sadar, teman bisa datang dari tempat yang tidak terduga.',
    qs: [['pg', 'Mengapa cerita ini termasuk cerita fantasi?', 'karena ada robot dan tikus yang dapat berbicara dan berteman', ['karena terjadi di perpustakaan', 'karena tokohnya siswa sekolah', 'karena terjadi pada malam hari'], 'Tokoh robot dan tikus yang berbicara tidak ada di kehidupan nyata.'],
      ['pg', 'Bagaimana perasaan Bibo di awal cerita?', 'kesepian', ['gembira', 'marah', 'takut gelap'], 'Bibo selalu bekerja sendirian dan merasa kesepian.'],
      ['pg', 'Bantuan tikus kepada Bibo adalah ...', 'menunjukkan buku yang terselip di bawah meja', ['mengangkat buku tebal', 'menyalakan lampu perpustakaan', 'membersihkan rak'], 'Paragraf kedua.'],
      ['pgk', 'Pilih SEMUA pernyataan yang sesuai dengan cerita.', [['Bibo menolong tikus yang terjebak.', 1], ['Setelah berteman, pekerjaan lebih cepat selesai.', 1], ['Bibo bekerja pada siang hari saat ramai.', 0], ['Tikus kecil menemani Bibo bekerja.', 1]], 'Bibo bekerja pada malam hari saat semua orang pulang.'],
      ['pg', 'Amanat cerita tersebut adalah ...', 'teman bisa datang dari tempat yang tidak terduga', ['robot tidak perlu teman', 'tikus harus diusir dari perpustakaan', 'buku tebal sebaiknya dibuang'], 'Ada di kalimat terakhir.']] });
  TX({ id: 'bf-puisihujan', tipe: 'fiksi', lv: 4, judul: 'Puisi: Hujan Pagi',
    teks: 'Rintik turun di genting tua,\nmengetuk pelan seperti tamu,\ndaun pisang menari gembira,\nmenyambut pagi yang abu-abu.\n\nKatak bernyanyi di parit kecil,\npayung warna-warni berjalan cepat,\nkakiku basah, hatiku tak kesal,\nhujan pagi membawa berkat.',
    qs: [['pg', 'Puisi tersebut menggambarkan suasana ...', 'pagi hari ketika hujan turun', ['malam hari yang cerah', 'siang hari yang panas', 'sore hari di pantai'], 'Judul dan isi puisi menceritakan hujan pagi.'],
      ['pg', 'Larik "mengetuk pelan seperti tamu" menggambarkan ...', 'bunyi rintik hujan di genting', ['tamu yang datang ke rumah', 'pintu yang rusak', 'suara katak'], 'Rintik hujan diibaratkan tamu yang mengetuk.'],
      ['pg', 'Perasaan penyair dalam puisi adalah ...', 'senang dan bersyukur', ['sedih dan kesal', 'takut', 'marah'], 'Larik "hatiku tak kesal" dan "hujan pagi membawa berkat".'],
      ['pgk', 'Pilih SEMUA benda atau hewan yang disebut dalam puisi.', [['daun pisang', 1], ['katak', 1], ['payung', 1], ['kucing', 0], ['pelangi', 0]], 'Kucing dan pelangi tidak disebut.'],
      ['pg', 'Kata "berkat" pada larik terakhir bermakna ...', 'karunia atau kebaikan', ['bencana', 'kebisingan', 'kotoran'], 'Berkat berarti karunia yang membawa kebaikan.']] });
  TX({ id: 'bf-puisipohon', tipe: 'fiksi', lv: 5, judul: 'Puisi: Pohon di Halaman Sekolah',
    teks: 'Kau berdiri sejak ayahku kecil,\nakarmu kuat mencengkeram bumi,\ndi bawah rindangmu kami belajar,\nbertukar cerita, berbagi mimpi.\n\nSaat terik, kau beri teduh,\nsaat angin, kau tetap teguh,\nwahai pohon tua yang setia,\nkami berjanji menjagamu selalu.',
    qs: [['pg', 'Larik "Kau berdiri sejak ayahku kecil" menunjukkan bahwa pohon itu ...', 'sudah sangat lama tumbuh', ['baru saja ditanam', 'milik ayah penyair', 'akan segera ditebang'], 'Pohon sudah ada sejak ayah penyair masih kecil.'],
      ['pg', '"Kau" dalam puisi ditujukan kepada ...', 'pohon di halaman sekolah', ['ayah', 'guru', 'teman sekelas'], 'Judul dan isi puisi berbicara kepada pohon.'],
      ['pg', 'Makna larik "saat angin, kau tetap teguh" adalah ...', 'pohon tetap berdiri kokoh walau diterpa angin', ['pohon tumbang karena angin', 'angin tidak pernah bertiup', 'pohon menjadi kering'], 'Teguh berarti kokoh, tidak goyah.'],
      ['pgk', 'Pilih SEMUA manfaat pohon yang tergambar dalam puisi.', [['memberi teduh saat terik', 1], ['tempat belajar dan bercerita', 1], ['menghasilkan buah', 0], ['tempat bermain layang-layang', 0]], 'Buah dan layang-layang tidak disebut.'],
      ['pg', 'Amanat puisi tersebut adalah ...', 'kita harus menjaga pohon yang memberi banyak manfaat', ['pohon tua sebaiknya diganti', 'jangan belajar di luar kelas', 'angin berbahaya bagi sekolah'], 'Larik terakhir: kami berjanji menjagamu selalu.']] });

  // =====================================================================
  // ASAH OTAK (gaya TPA / tes IQ) — verbal, numerik, figural, logika + trik hitung cepat
  // =====================================================================
  // ----- VERBAL -----
  const SINONIM = [['pintar', 'cerdas', 'pandai'], ['rajin', 'tekun', 'giat'], ['senang', 'gembira', 'riang'], ['sedih', 'pilu', 'duka'], ['cepat', 'lekas', 'segera'], ['indah', 'elok', 'permai'], ['marah', 'murka', 'berang'], ['takut', 'gentar', 'ngeri'],
    ['awal', 'mula', 'permulaan'], ['hadiah', 'kado', 'bingkisan'], ['kuat', 'kokoh', 'tangguh'], ['lemah', 'lesu', 'loyo'], ['bohong', 'dusta'], ['rumah', 'kediaman'], ['sahabat', 'kawan', 'karib'], ['hening', 'sunyi', 'senyap'], ['ramai', 'riuh', 'gaduh'],
    ['kaya', 'hartawan'], ['miskin', 'melarat', 'papa'], ['cantik', 'jelita', 'ayu'], ['hemat', 'irit'], ['mudah', 'gampang'], ['sulit', 'sukar', 'susah'], ['benar', 'betul'], ['salah', 'keliru'], ['sering', 'kerap', 'acap'], ['lelah', 'letih', 'capek'],
    ['tenang', 'tenteram', 'damai'], ['luas', 'lapang'], ['tujuan', 'maksud', 'sasaran'], ['bertemu', 'berjumpa'], ['melihat', 'memandang'], ['berbicara', 'bertutur'], ['membantu', 'menolong'], ['membangun', 'mendirikan'], ['pergi', 'berangkat'], ['tiba', 'sampai'],
    ['ibu', 'bunda'], ['matahari', 'mentari', 'surya'], ['bulan', 'rembulan'], ['langit', 'angkasa', 'cakrawala'], ['hutan', 'rimba'], ['laut', 'samudra'], ['teliti', 'cermat', 'saksama'], ['sombong', 'angkuh', 'congkak'], ['pendapat', 'opini', 'gagasan'], ['menang', 'unggul'],
    ['kotor', 'jorok', 'dekil'], ['bersih', 'resik'], ['cita-cita', 'harapan', 'impian'], ['menyimak', 'mendengarkan'], ['peristiwa', 'kejadian'], ['upaya', 'usaha', 'ikhtiar'], ['pakaian', 'busana'], ['wajah', 'muka', 'paras'], ['contoh', 'teladan'], ['aman', 'selamat'], ['jelas', 'terang', 'gamblang']];
  const ANTONIM = [['besar', 'kecil'], ['tinggi', 'rendah'], ['panjang', 'pendek'], ['cepat', 'lambat'], ['panas', 'dingin'], ['terang', 'gelap'], ['siang', 'malam'], ['kaya', 'miskin'], ['rajin', 'malas'], ['jujur', 'curang'], ['senang', 'sedih'], ['berani', 'takut'], ['kuat', 'lemah'],
    ['mudah', 'sulit'], ['maju', 'mundur'], ['naik', 'turun'], ['masuk', 'keluar'], ['buka', 'tutup'], ['datang', 'pergi'], ['awal', 'akhir'], ['hidup', 'mati'], ['tua', 'muda'], ['baru', 'usang'], ['basah', 'kering'], ['bersih', 'kotor'], ['berat', 'ringan'], ['kasar', 'halus'],
    ['keras', 'lunak'], ['tebal', 'tipis'], ['lebar', 'sempit'], ['dalam', 'dangkal'], ['jauh', 'dekat'], ['ramai', 'sepi'], ['menang', 'kalah'], ['untung', 'rugi'], ['benar', 'salah'], ['pandai', 'bodoh'], ['hemat', 'boros'], ['rapi', 'berantakan'], ['sombong', 'rendah hati'],
    ['membeli', 'menjual'], ['memberi', 'menerima'], ['ingat', 'lupa'], ['tajam', 'tumpul'], ['kenyang', 'lapar'], ['sehat', 'sakit'], ['tenang', 'gelisah'], ['lurus', 'bengkok'], ['mahal', 'murah'], ['penuh', 'kosong'], ['pasang', 'surut'], ['utara', 'selatan'], ['timur', 'barat'],
    ['atas', 'bawah'], ['depan', 'belakang'], ['setuju', 'menolak'], ['ramah', 'ketus'], ['langka', 'melimpah'], ['pemberani', 'penakut'], ['manis', 'pahit'], ['tegang', 'santai'], ['murung', 'ceria'], ['teratur', 'acak'], ['khusus', 'umum'], ['mewah', 'sederhana']];
  const ANALOGI = [['haus', 'minum', 'lapar', 'makan', ['tidur', 'lari', 'mandi']], ['dokter', 'rumah sakit', 'guru', 'sekolah', ['pasar', 'kantor polisi', 'bengkel']], ['pena', 'menulis', 'gunting', 'memotong', ['menggambar', 'menjahit', 'mengukur']],
    ['ikan', 'air', 'burung', 'udara', ['sarang', 'pohon', 'tanah']], ['kaki', 'sepatu', 'tangan', 'sarung tangan', ['cincin', 'gelang', 'jam']], ['mata', 'melihat', 'telinga', 'mendengar', ['mencium', 'berbicara', 'mengecap']], ['sawah', 'petani', 'laut', 'nelayan', ['pilot', 'pedagang', 'tukang kayu']],
    ['kucing', 'mengeong', 'anjing', 'menggonggong', ['berkokok', 'mengembik', 'melenguh']], ['ayam', 'berkokok', 'kambing', 'mengembik', ['menggonggong', 'mengaum', 'mendesis']], ['pilot', 'pesawat', 'nakhoda', 'kapal', ['kereta', 'bus', 'sepeda']], ['masinis', 'kereta', 'sopir', 'bus', ['pesawat', 'kapal', 'perahu']],
    ['buku', 'perpustakaan', 'obat', 'apotek', ['dapur', 'kebun', 'kelas']], ['termometer', 'suhu', 'timbangan', 'berat', ['panjang', 'waktu', 'jarak']], ['jam', 'waktu', 'penggaris', 'panjang', ['berat', 'suhu', 'isi']], ['ulat', 'kupu-kupu', 'kecebong', 'katak', ['ikan', 'cicak', 'ular']],
    ['daun', 'pohon', 'bulu', 'burung', ['sarang', 'telur', 'paruh']], ['roda', 'mobil', 'sayap', 'pesawat', ['bandara', 'pilot', 'bensin']], ['jarum', 'menjahit', 'cangkul', 'mencangkul', ['menyapu', 'menulis', 'memasak']], ['api', 'panas', 'es', 'dingin', ['air', 'cair', 'beku']],
    ['gula', 'manis', 'garam', 'asin', ['pahit', 'pedas', 'asam']], ['cabai', 'pedas', 'jeruk nipis', 'asam', ['manis', 'asin', 'gurih']], ['Jakarta', 'Indonesia', 'Tokyo', 'Jepang', ['Korea Selatan', 'Thailand', 'Cina']], ['Kuala Lumpur', 'Malaysia', 'Bangkok', 'Thailand', ['Vietnam', 'Filipina', 'Laos']],
    ['Bandung', 'Jawa Barat', 'Semarang', 'Jawa Tengah', ['Jawa Timur', 'Banten', 'Yogyakarta']], ['Medan', 'Sumatra Utara', 'Makassar', 'Sulawesi Selatan', ['Sulawesi Utara', 'Kalimantan Timur', 'Bali']], ['Senin', 'Selasa', 'Januari', 'Februari', ['Maret', 'Desember', 'Minggu']],
    ['minggu', 'hari', 'tahun', 'bulan', ['detik', 'jam', 'abad']], ['meter', 'panjang', 'kilogram', 'berat', ['liter', 'waktu', 'suhu']], ['liter', 'volume', 'meter', 'panjang', ['massa', 'suhu', 'luas']], ['biji', 'pohon', 'telur', 'anak ayam', ['sarang', 'cangkang', 'induk']],
    ['penulis', 'buku', 'pelukis', 'lukisan', ['kuas', 'kanvas', 'galeri']], ['petani', 'cangkul', 'tukang kayu', 'gergaji', ['kayu', 'lemari', 'paku']], ['siang', 'terang', 'malam', 'gelap', ['bulan', 'bintang', 'tidur']], ['pagi', 'sarapan', 'siang', 'makan siang', ['tidur siang', 'makan malam', 'camilan']],
    ['segitiga', 'tiga', 'segi enam', 'enam', ['lima', 'delapan', 'empat']], ['air', 'haus', 'makanan', 'lapar', ['kenyang', 'mengantuk', 'lelah']], ['sapu', 'lantai', 'lap', 'meja', ['ember', 'sabun', 'kursi']], ['sepatu', 'tali', 'kemeja', 'kancing', ['kerah', 'saku', 'lengan']],
    ['lebah', 'sarang', 'semut', 'sarang semut', ['gua', 'kandang', 'kolam']], ['kambing', 'rumput', 'kucing', 'ikan', ['susu', 'daun', 'biji']], ['dingin', 'jaket', 'hujan', 'payung', ['topi', 'kacamata', 'sepatu']], ['guru', 'mengajar', 'murid', 'belajar', ['bermain', 'mengajar', 'bertanya']]];
  const KATEGORI = {
    'bunga': ['mawar', 'melati', 'anggrek', 'kenanga', 'tulip', 'kamboja', 'teratai', 'matahari (bunga)'],
    'buah': ['apel', 'jeruk', 'mangga', 'pisang', 'durian', 'rambutan', 'semangka', 'salak', 'jambu'],
    'sayuran': ['bayam', 'kangkung', 'wortel', 'kubis', 'buncis', 'sawi', 'kacang panjang', 'brokoli'],
    'hewan menyusui': ['kucing', 'sapi', 'kambing', 'kuda', 'harimau', 'kelinci', 'gajah', 'kerbau'],
    'burung': ['merpati', 'elang', 'kakatua', 'pipit', 'jalak', 'beo', 'merak', 'bangau'],
    'ikan': ['lele', 'nila', 'gurami', 'mujair', 'kakap', 'tongkol', 'bandeng', 'patin'],
    'alat tulis': ['pensil', 'pulpen', 'penghapus', 'penggaris', 'spidol', 'krayon', 'rautan'],
    'alat musik': ['gitar', 'piano', 'seruling', 'angklung', 'gendang', 'biola', 'kolintang', 'gamelan'],
    'kendaraan darat': ['mobil', 'bus', 'sepeda', 'motor', 'truk', 'kereta api', 'becak', 'bajaj'],
    'kendaraan air': ['kapal', 'perahu', 'rakit', 'sampan', 'kapal selam', 'jetski'],
    'warna': ['merah', 'kuning', 'hijau', 'biru', 'ungu', 'jingga', 'cokelat', 'merah muda'],
    'planet': ['Merkurius', 'Venus', 'Mars', 'Jupiter', 'Saturnus', 'Uranus', 'Neptunus'],
    'profesi': ['dokter', 'guru', 'polisi', 'petani', 'nelayan', 'pilot', 'perawat', 'arsitek'],
    'anggota tubuh': ['tangan', 'kaki', 'kepala', 'bahu', 'lutut', 'siku', 'jari', 'leher'],
    'bangun datar': ['persegi', 'segitiga', 'lingkaran', 'trapesium', 'jajargenjang', 'belah ketupat', 'layang-layang'],
    'bangun ruang': ['kubus', 'balok', 'tabung', 'kerucut', 'bola', 'limas', 'prisma'],
    'pakaian': ['kemeja', 'celana', 'rok', 'kaus', 'jaket', 'sarung', 'gamis'],
    'perabot rumah': ['meja', 'kursi', 'lemari', 'rak', 'tempat tidur', 'sofa'],
    'cuaca': ['hujan', 'cerah', 'berawan', 'mendung', 'gerimis', 'berangin'],
    'satuan panjang': ['meter', 'sentimeter', 'kilometer', 'milimeter', 'desimeter'],
    'satuan massa': ['kilogram', 'gram', 'ons', 'ton', 'kuintal'] };
  // kategori yang isinya mirip, jangan dicampur
  const NOCLASH = [['hewan menyusui', 'burung', 'ikan'], ['kendaraan darat', 'kendaraan air'], ['bangun datar', 'bangun ruang'], ['satuan panjang', 'satuan massa'], ['buah', 'sayuran']];
  function verbalQ(g) {
    const t = R(0, g >= 4 ? 4 : 3);
    if (t === 0) { const grp = pick(SINONIM); const [w, s] = shuffle(grp).slice(0, 2); const others = shuffle(SINONIM.filter((x) => x !== grp)).slice(0, 3).map((x) => pick(x));
      return Object.assign(pg(`Sinonim (persamaan kata) dari "${w.toUpperCase()}" adalah ...`, s, others, `${w} = ${grp.filter((x) => x !== w).join(' = ')}.`), { tp: 'sinonim' }); }
    if (t === 1) { const pr = pick(ANTONIM); const [w, a] = Math.random() < 0.5 ? pr : [pr[1], pr[0]]; const syn = SINONIM.find((x) => x.includes(w)); const dis = shuffle(ANTONIM.filter((x) => x !== pr).flat()).slice(0, 3); if (syn) dis[0] = pick(syn.filter((x) => x !== w));
      return Object.assign(pg(`Lawan kata (antonim) dari "${w.toUpperCase()}" adalah ...`, a, dis, `Lawan kata ${w} adalah ${a}.`), { tp: 'antonim' }); }
    if (t === 2) { const it = pick(ANALOGI); const flip = Math.random() < 0.5; const [a, b, c, d] = flip ? [it[2], it[3], it[0], it[1]] : it.slice(0, 4); const dis = flip ? it[4].map((x) => x).filter((x) => x !== d).concat([it[3]]).slice(0, 3) : it[4];
      return Object.assign(pg(`${a.toUpperCase()} : ${b.toUpperCase()} = ${c.toUpperCase()} : ...`, d, dis, `Hubungan ${a} dengan ${b} sama seperti ${c} dengan ${d}.`), { tp: 'analogi' }); }
    if (t === 3) { const cats = Object.keys(KATEGORI); const ca = pick(cats); const clash = (NOCLASH.find((x) => x.includes(ca)) || []); const cb = pick(cats.filter((x) => x !== ca && !clash.includes(x))); const four = shuffle(KATEGORI[ca]).slice(0, 3); const odd = pick(KATEGORI[cb]);
      return Object.assign(pg(`Kata yang TIDAK termasuk kelompoknya adalah ...`, odd, four, `${four.join(', ')} termasuk ${ca}. ${odd[0].toUpperCase() + odd.slice(1)} termasuk ${cb}.`), { tp: 'kelompok' }); }
    // padanan antonim: pilih pasangan yang hubungannya sama
    const p1 = pick(ANTONIM); const right = pick(ANTONIM.filter((x) => x !== p1)); const wrongs = shuffle(SINONIM.filter((x) => x.length >= 2)).slice(0, 3).map((x) => x[0] + ' – ' + x[1]);
    return Object.assign(pg(`${p1[0].toUpperCase()} – ${p1[1].toUpperCase()} memiliki hubungan yang sama dengan ...`, right[0] + ' – ' + right[1], wrongs, `${p1[0]} dan ${p1[1]} berlawanan arti, sama seperti ${right[0]} dan ${right[1]}. Pilihan lain adalah persamaan kata.`), { tp: 'hubungan kata' });
  }

  // ----- NUMERIK -----
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function numerikQ(g) {
    const t = R(0, g >= 4 ? 4 : 2); const hard = g >= 5;
    if (t <= 1) { // deret angka
      const kind = R(0, hard ? 7 : 4); let seq = []; let rule = '';
      if (kind === 0) { const a = R(1, 30), d = R(2, hard ? 15 : 9); seq = [0, 1, 2, 3, 4, 5].map((i) => a + i * d); rule = `selalu ditambah ${d}`; }
      else if (kind === 1) { const a = R(60, 140), d = R(3, 12); seq = [0, 1, 2, 3, 4, 5].map((i) => a - i * d); rule = `selalu dikurangi ${d}`; }
      else if (kind === 2) { const a = R(1, 5), k = R(2, 3); seq = [0, 1, 2, 3, 4, 5].map((i) => a * k ** i); rule = `selalu dikali ${k}`; }
      else if (kind === 3) { const a = R(1, 10), d0 = R(1, 3); let v = a; seq = [v]; for (let i = 0; i < 5; i++) { v += d0 + i; seq.push(v); } rule = `ditambah ${d0}, ${d0 + 1}, ${d0 + 2}, … (tambahannya naik 1)`; }
      else if (kind === 4) { const a = R(1, 9), b = R(20, 40), d1 = R(2, 5), d2 = R(2, 5); seq = [a, b, a + d1, b + d2, a + 2 * d1, b + 2 * d2]; rule = `dua deret bergantian: ${a}, ${a + d1}, ${a + 2 * d1} (+${d1}) dan ${b}, ${b + d2}, ${b + 2 * d2} (+${d2})`; }
      else if (kind === 5) { const s = R(1, 4); seq = [0, 1, 2, 3, 4, 5].map((i) => (s + i) ** 2); rule = `bilangan kuadrat: ${s}², ${s + 1}², ${s + 2}², …`; }
      else if (kind === 6) { const a = R(1, 4), b = R(1, 5); seq = [a, b]; for (let i = 0; i < 4; i++) seq.push(seq[seq.length - 1] + seq[seq.length - 2]); rule = 'setiap bilangan = jumlah dua bilangan sebelumnya'; }
      else { const a = R(1, 6), m = 2, p = R(1, 3); let v = a; seq = [v]; for (let i = 0; i < 5; i++) { v = v * m + p; seq.push(v); } rule = `dikali 2 lalu ditambah ${p}`; }
      const ans = seq[5]; const shown = seq.slice(0, 5);
      return Object.assign(pg(`Bilangan berikutnya dari deret ${shown.join(', ')}, ... adalah ...`, ans, numDis(ans, [ans + 1, ans - 1, ans + (seq[4] - seq[3]), seq[4] + (seq[1] - seq[0]), ans + 2]), `Polanya ${rule}. Jadi bilangan berikutnya ${ans}.`, { num: ans }), { tp: 'deret angka' }); }
    if (t === 2) { // deret huruf
      const kind = R(0, hard ? 2 : 1); let idx = [];
      if (kind === 0) { const s = R(0, 8), d = R(1, 3); idx = [0, 1, 2, 3, 4].map((i) => s + i * d); }
      else if (kind === 1) { const s = R(0, 5), d1 = R(1, 2); idx = [s]; let step = d1; for (let i = 0; i < 4; i++) { idx.push(idx[idx.length - 1] + step); step++; } }
      else { const s = R(0, 6), d = R(2, 3); idx = [s, 25 - s, s + d, 25 - s - d, s + 2 * d]; }
      if (Math.max(...idx) > 25 || Math.min(...idx) < 0) return numerikQ(g);
      const ans = ABC[idx[4]]; const shown = idx.slice(0, 4).map((i) => ABC[i]);
      const dis = [idx[4] + 1, idx[4] - 1, idx[4] + 2, idx[3] + 1].filter((i) => i >= 0 && i <= 25 && i !== idx[4]).map((i) => ABC[i]);
      return Object.assign(pg(`Huruf berikutnya dari deret ${shown.join(', ')}, ... adalah ...`, ans, dis, `Urutan huruf: ${idx.slice(0, 5).map((i) => ABC[i] + '(' + (i + 1) + ')').join(', ')}. ${kind === 2 ? 'Dua deret bergantian: dari depan alfabet dan dari belakang.' : 'Lihat lompatan angkanya.'}`), { tp: 'deret huruf' }); }
    if (t === 3) { // logika angka
      const k = R(0, 3);
      if (k === 0) { const x = R(3, 20), a = R(2, 15); const m = R(2, 4); return Object.assign(pg(`Jika □ + ${a} = ${x + a}, maka □ × ${m} = ...`, x * m, numDis(x * m, [(x + a) * m, x + m, x * m + a, (x - 1) * m]), `□ = ${x + a} − ${a} = ${x}. Lalu ${x} × ${m} = ${x * m}.`, { num: x * m }), { tp: 'logika angka' }); }
      if (k === 1) { const [a, b] = nm2(); const y = R(4, 15), k2 = R(2, 4); return Object.assign(pg(`Kelereng ${a} ${k2} kali kelereng ${b}. Kelereng ${b} ada ${y}. Jumlah kelereng mereka berdua ...`, y * k2 + y, numDis(y * (k2 + 1), [y * k2, y + k2, y * k2 + k2, y * (k2 + 2)]), `${a} = ${k2} × ${y} = ${y * k2}. Jumlah = ${y * k2} + ${y} = ${y * (k2 + 1)}.`, { num: y * (k2 + 1) }), { tp: 'logika angka' }); }
      if (k === 2) { const [a, b] = nm2(); const ua = R(8, 12), d = R(2, 5); const th = R(2, 6); return Object.assign(pg(`Umur ${a} sekarang ${ua} tahun. ${b} ${d} tahun lebih tua daripada ${a}. Umur ${b} ${th} tahun lagi adalah ...`, ua + d + th, numDis(ua + d + th, [ua + th, ua + d, ua + d - th, ua + d + th + 1]), `${b} sekarang ${ua} + ${d} = ${ua + d} tahun. ${th} tahun lagi: ${ua + d} + ${th} = ${ua + d + th}.`, { num: ua + d + th }), { tp: 'logika angka' }); }
      const p = R(2, 9) * 1000, n = R(2, 6), uang = Math.ceil(p * n / 10000) * 10000 + pick([0, 10000]); const sisa = uang - p * n; const who = nm();
      return Object.assign(pg(`${who} membawa ${RP(uang)}. Ia membeli ${n} buku seharga ${RP(p)} per buku. Sisa uangnya ...`, RP(sisa), [RP(sisa + p), RP(uang - p), RP(Math.abs(sisa - 1000) || 1000), RP(p * n)], `Harga semua buku = ${n} × ${RP(p)} = ${RP(p * n)}. Sisa = ${RP(uang)} − ${RP(p * n)} = ${RP(sisa)}.`), { tp: 'logika angka' });
    }
    // hitung cepat dengan bentuk unik
    const k = R(0, 2);
    if (k === 0) { const p = pick([10, 20, 25, 50, 75]), b = pick([40, 60, 80, 120, 200, 360]); const ans = p * b / 100; return Object.assign(pg(`${p}% dari ${b} = ...`, N(ans), numDis(ans, [ans + 10, ans * 2, b - ans, ans / 2]), `${p}% × ${b} = ${p}/100 × ${b} = ${N(ans)}.`, { num: ans }), { tp: 'hitung cepat' }); }
    if (k === 1) { const a = R(2, 9), b = R(2, 9), c = R(2, 9), d = R(1, 9); const v1 = a * b + c * d; const opts = [[`${a} × ${b} + ${c} × ${d}`, v1], [`${a} × ${b + 1} + ${c} × ${d - 1 >= 0 ? d - 1 : 0}`, a * (b + 1) + c * Math.max(0, d - 1)], [`${a + 1} × ${b} + ${c} × ${d}`, (a + 1) * b + c * d], [`${a} × ${b} + ${c + 1} × ${d}`, a * b + (c + 1) * d]];
      const big = opts.reduce((m, x) => (x[1] > m[1] ? x : m)); if (opts.filter((x) => x[1] === big[1]).length > 1) return numerikQ(g);
      return Object.assign(pg('Bentuk yang hasilnya PALING BESAR adalah ...', big[0], opts.filter((x) => x !== big).map((x) => x[0]), opts.map((x) => `${x[0]} = ${x[1]}`).join('; ') + '.'), { tp: 'hitung cepat' }); }
    const x = R(11, 49), y = R(11, 49); return Object.assign(pg(`${x} + ${y} − ${x} = ...`, y, numDis(y, [x + y, x, y + 1, 2 * x]), `${x} − ${x} = 0, jadi hasilnya ${y}. Lihat polanya dulu sebelum menghitung!`, { num: y }), { tp: 'hitung cepat' });
  }

  // ----- FIGURAL (gambar dibuat otomatis) -----
  const COLS = ['#8EA8FF', '#F7A8C4', '#E8A24A', '#7FD8A8'];
  const SHP = {
    lingkaran: (x, y, s, c) => `<circle cx="${x}" cy="${y}" r="${s * 0.42}" fill="${c}"/>`,
    persegi: (x, y, s, c) => `<rect x="${x - s * 0.4}" y="${y - s * 0.4}" width="${s * 0.8}" height="${s * 0.8}" rx="3" fill="${c}"/>`,
    segitiga: (x, y, s, c) => `<path d="M${x} ${y - s * 0.42} L${x + s * 0.44} ${y + s * 0.38} L${x - s * 0.44} ${y + s * 0.38} Z" fill="${c}"/>`,
    bintang: (x, y, s, c) => { let d = ''; for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.2 : s * 0.46; const a = Math.PI / 5 * i - Math.PI / 2; d += (i ? 'L' : 'M') + (x + r * Math.cos(a)).toFixed(1) + ' ' + (y + r * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${c}"/>`; },
    belah: (x, y, s, c) => `<path d="M${x} ${y - s * 0.45} L${x + s * 0.4} ${y} L${x} ${y + s * 0.45} L${x - s * 0.4} ${y} Z" fill="${c}"/>`
  };
  const SHN = Object.keys(SHP);
  // satu sel: n bentuk (1–3) di kotak 70×70
  function cell(shape, n, color, size) {
    const s = size || 20; const pos = n === 1 ? [[35, 35]] : n === 2 ? [[22, 35], [48, 35]] : n === 3 ? [[17, 35], [35, 35], [53, 35]] : [[22, 22], [48, 22], [22, 48], [48, 48]];
    return pos.map(([x, y]) => SHP[shape](x, y, n >= 3 ? 17 : s, color)).join('');
  }
  const box = (inner, label) => SV(70, 70, `<rect x="1" y="1" width="68" height="68" rx="10" fill="#F6F4FF"/>${inner}`, label || 'gambar');
  const qbox = () => SV(70, 70, '<rect x="2" y="2" width="66" height="66" rx="10" fill="#fff" stroke="#C9C3EA" stroke-width="3" stroke-dasharray="6 5"/><text x="35" y="45" text-anchor="middle" font-size="28" font-weight="900" fill="#6E6A8E">?</text>', 'kotak yang dicari');
  const grid3 = (cells) => `<div class="fig-grid">${cells.join('')}</div>`;
  // pola kotak 3×3 (untuk cermin, putar, dan jaring)
  const gpat = (cells, color, label) => { let s = '<rect x="1" y="1" width="68" height="68" rx="10" fill="#F6F4FF"/>'; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) s += `<rect x="${8 + c * 18}" y="${8 + r * 18}" width="17" height="17" rx="2" fill="${cells.includes(r * 3 + c) ? color : '#fff'}" stroke="#D9D5F2"/>`; return SV(70, 70, s, label || 'pola kotak'); };
  const rot = (cells) => cells.map((i) => { const r = Math.floor(i / 3), c = i % 3; return c * 3 + (2 - r); }).sort();
  const mir = (cells) => cells.map((i) => { const r = Math.floor(i / 3), c = i % 3; return r * 3 + (2 - c); }).sort();
  const flipV = (cells) => cells.map((i) => { const r = Math.floor(i / 3), c = i % 3; return (2 - r) * 3 + c; }).sort();
  const key = (c) => c.slice().sort().join(',');
  function chiralPattern() { // pola acak yang tidak simetris
    for (let g = 0; g < 200; g++) { const n = R(4, 5); const cells = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, n).sort(); const rots = [cells, rot(cells), rot(rot(cells)), rot(rot(rot(cells)))].map(key); if (new Set(rots).size === 4 && !rots.includes(key(mir(cells)))) return cells; }
    return [0, 1, 3, 4, 5];
  }
  // jaring-jaring kubus: gulingkan kubus di atas jaring; sah jika keenam sisi berbeda
  function foldsToCube(cells) { // cells: [[x,y],...]
    const has = (x, y) => cells.some((c) => c[0] === x && c[1] === y); const seen = new Map(); const q = [[cells[0][0], cells[0][1], { B: 0, T: 1, N: 2, S: 3, E: 4, W: 5 }]]; seen.set(cells[0].join(), 0);
    while (q.length) { const [x, y, o] = q.shift(); const moves = [[1, 0, (o2) => ({ B: o2.E, E: o2.T, T: o2.W, W: o2.B, N: o2.N, S: o2.S })], [-1, 0, (o2) => ({ B: o2.W, W: o2.T, T: o2.E, E: o2.B, N: o2.N, S: o2.S })], [0, -1, (o2) => ({ B: o2.N, N: o2.T, T: o2.S, S: o2.B, E: o2.E, W: o2.W })], [0, 1, (o2) => ({ B: o2.S, S: o2.T, T: o2.N, N: o2.B, E: o2.E, W: o2.W })]];
      for (const [dx, dy, f] of moves) { const nx = x + dx, ny = y + dy; if (!has(nx, ny) || seen.has(nx + ',' + ny)) continue; const no = f(o); seen.set(nx + ',' + ny, no.B); q.push([nx, ny, no]); } }
    return seen.size === 6 && new Set(seen.values()).size === 6;
  }
  function randomHexomino() {
    for (let g = 0; g < 500; g++) { const cells = [[0, 0]]; while (cells.length < 6) { const [x, y] = pick(cells); const [dx, dy] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]); const nx = x + dx, ny = y + dy; if (cells.some((c) => c[0] === nx && c[1] === ny)) continue; cells.push([nx, ny]); }
      const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1])); const norm = cells.map((c) => [c[0] - mx, c[1] - my]);
      if (Math.max(...norm.map((c) => c[0])) <= 4 && Math.max(...norm.map((c) => c[1])) <= 3) return norm; }
    return [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]];
  }
  const netKey = (cells) => cells.map((c) => c.join(':')).sort().join('|');
  function netSvg(cells) { const s = 15; let h = ''; cells.forEach(([x, y]) => { h += `<rect x="${4 + x * s}" y="${4 + y * s}" width="${s}" height="${s}" fill="#FFE7C7" stroke="#C98A2E" stroke-width="1.5"/>`; }); return SV(5 * s + 8, 4 * s + 8, h, 'rangkaian 6 persegi'); }
  function figuralQ(g) {
    const t = R(0, g >= 4 ? 4 : 2);
    if (t === 0) { // matriks 3×3
      const v = R(0, 2); const shapes = shuffle(SHN).slice(0, 3); const cols = shuffle(COLS).slice(0, 3); let cellAt, rule;
      if (v === 0) { cellAt = (r, c) => [shapes[r], c + 1, cols[r]]; rule = 'Setiap baris memakai satu bentuk yang sama, dan jumlahnya 1, 2, 3 dari kiri ke kanan.'; }
      else if (v === 1) { cellAt = (r, c) => [shapes[(r + c) % 3], 1, cols[(r * 2 + c) % 3]]; rule = 'Setiap baris dan kolom memuat ketiga bentuk dan ketiga warna tepat satu kali.'; }
      else { cellAt = (r, c) => [shapes[c], r + 1, cols[c]]; rule = 'Setiap kolom memakai satu bentuk, dan jumlahnya bertambah dari atas ke bawah.'; }
      const cells = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push(r === 2 && c === 2 ? qbox() : box(cell(...cellAt(r, c)), 'sel'));
      const [as, an, ac] = cellAt(2, 2); const ansSvg = box(cell(as, an, ac), 'jawaban');
      const wrong = [[as, an === 3 ? 2 : an + 1, ac], [shapes.find((x) => x !== as), an, ac], [as, an, cols.find((x) => x !== ac)], [as, an === 1 ? 2 : an - 1, ac]].map((x) => box(cell(...x), 'pilihan'));
      const uniq = [ansSvg]; wrong.forEach((w) => { if (!uniq.includes(w) && uniq.length < 4) uniq.push(w); });
      return { kind: 'pg', optHtml: true, tp: 'matriks gambar', q: 'Gambar apa yang tepat untuk kotak tanda tanya?', visual: grid3(cells), answer: ansSvg, options: shuffle(uniq), explain: rule };
    }
    if (t === 1) { // seri putaran panah
      const step = pick([45, 90, -90, 135]); const start = pick([0, 45, 90, 180, 270]); const col = pick(COLS);
      const arrow = (deg) => SV(70, 70, `<rect x="1" y="1" width="68" height="68" rx="10" fill="#F6F4FF"/><g transform="rotate(${deg} 35 35)"><path d="M35 12 L50 32 L41 32 L41 58 L29 58 L29 32 L20 32 Z" fill="${col}"/></g>`, `panah ${((deg % 360) + 360) % 360} derajat`);
      const seq = [0, 1, 2, 3].map((i) => start + i * step); const ans = start + 4 * step; const norm = (d) => ((d % 360) + 360) % 360;
      const wrongDeg = [ans + 45, ans + 180, ans - step, ans + 90].map(norm).filter((d, i, a) => d !== norm(ans) && a.indexOf(d) === i).slice(0, 3);
      const opts = [arrow(norm(ans))].concat(wrongDeg.map(arrow));
      return { kind: 'pg', optHtml: true, tp: 'seri gambar', q: 'Gambar berikutnya dari seri ini adalah ...', visual: `<div class="fig-row">${seq.map((d) => arrow(norm(d))).join('')}${qbox()}</div>`, answer: opts[0], options: shuffle(opts), explain: `Panah berputar ${Math.abs(step)}° ${step > 0 ? 'searah' : 'berlawanan arah'} jarum jam setiap langkah.` };
    }
    if (t === 2) { // bayangan cermin
      const cells = chiralPattern(); const col = pick(COLS); const ans = gpat(mir(cells), col, 'pilihan'); const opts = [ans, gpat(cells, col, 'pilihan'), gpat(flipV(cells), col, 'pilihan'), gpat(rot(rot(cells)), col, 'pilihan')];
      if (new Set(opts).size < 4) return figuralQ(g);
      return { kind: 'pg', optHtml: true, tp: 'cermin', q: 'Jika gambar ini dicerminkan pada cermin tegak di sebelah kanannya, hasilnya adalah ...', visual: `<div class="fig-row">${gpat(cells, col, 'gambar asli')}<span class="mirror-bar"></span></div>`, answer: ans, options: shuffle(opts), explain: 'Pada cermin tegak, kiri dan kanan tertukar, sedangkan atas dan bawah tetap.' };
    }
    if (t === 3) { // satu yang berbeda (diputar vs dicerminkan)
      const cells = chiralPattern(); const col = pick(COLS); const rots = [cells, rot(cells), rot(rot(cells)), rot(rot(rot(cells)))]; const three = shuffle(rots).slice(0, 3).map((c) => gpat(c, col, 'pilihan')); const odd = gpat(rot(mir(cells)), col, 'pilihan');
      return { kind: 'pg', optHtml: true, tp: 'beda sendiri', q: 'Tiga gambar adalah gambar yang SAMA tetapi diputar. Gambar mana yang BERBEDA (bukan hasil putaran)?', answer: odd, options: shuffle(three.concat([odd])), explain: 'Gambar yang berbeda adalah bayangan cermin. Bayangan cermin tidak bisa didapat hanya dengan memutar.' };
    }
    // jaring-jaring kubus
    const want = Math.random() < 0.6; const good = []; const bad = []; const seen = new Set(); let gd = 0;
    while ((good.length < 3 || bad.length < 3) && gd++ < 4000) { const h = randomHexomino(); const kk = netKey(h); if (seen.has(kk)) continue; seen.add(kk); (foldsToCube(h) ? good : bad).push(h); }
    if (good.length < 3 || bad.length < 3) return figuralQ(g);
    const ansN = want ? good[0] : bad[0]; const others = want ? bad.slice(0, 3) : good.slice(0, 3); const ans = netSvg(ansN);
    return { kind: 'pg', optHtml: true, tp: 'jaring kubus', q: want ? 'Rangkaian persegi mana yang merupakan jaring-jaring KUBUS?' : 'Rangkaian persegi mana yang BUKAN jaring-jaring kubus?', answer: ans, options: shuffle([ans].concat(others.map(netSvg))), explain: want ? 'Bayangkan melipatnya: jaring-jaring kubus menutup keenam sisi tanpa ada yang menumpuk.' : 'Saat dilipat, ada dua persegi yang menumpuk di sisi yang sama, sehingga ada sisi kubus yang terbuka.' };
  }

  // ----- LOGIKA -----
  const GRUP = [['siswa kelas 6B', 'memakai topi biru saat upacara'], ['anggota klub catur', 'datang setiap hari Kamis'], ['kucing di rumah Lui', 'berbulu putih'], ['buku di rak merah', 'bersampul tebal'], ['peserta lomba lari', 'memakai nomor dada'],
    ['anggota pramuka Siaga', 'membawa tongkat'], ['tanaman di kebun sekolah', 'disiram setiap pagi'], ['murid kelas tahfiz', 'menghafal juz 30'], ['pemain tim futsal', 'berlatih hari Sabtu'], ['sepeda di parkiran', 'memiliki bel']];
  const KON = [['hujan turun', 'lapangan basah'], ['lampu merah menyala', 'kendaraan berhenti'], ['bel berbunyi', 'siswa masuk kelas'], ['air dipanaskan sampai 100°C', 'air mendidih'], ['Ken menyelesaikan PR', 'Ken boleh bermain'], ['toko buka', 'lampu toko menyala'], ['Seira rajin berlatih', 'Seira lancar membaca Al-Qur\'an']];
  const neg = (s) => s.replace(/^(\w+) /, (m, w) => w + ' tidak ').replace('tidak tidak', '');
  function logikaQ(g) {
    const t = R(0, g >= 4 ? 5 : 3);
    if (t === 0) { const [grp, sifat] = pick(GRUP); const who = nm(); const notIn = Math.random() < 0.3;
      if (!notIn) return Object.assign(pg(`Semua ${grp} ${sifat}. ${who} adalah salah satu ${grp}. Kesimpulan yang tepat adalah ...`, `${who} ${sifat}.`, [`${who} tidak ${sifat}.`, `Semua yang ${sifat} adalah ${grp}.`, 'Tidak dapat disimpulkan.'], `Jika SEMUA ${grp} ${sifat}, dan ${who} termasuk di dalamnya, pasti ${who} ${sifat}.`), { tp: 'silogisme' });
      return Object.assign(pg(`Semua ${grp} ${sifat}. ${who} ${sifat}. Kesimpulan yang tepat adalah ...`, `Belum tentu ${who} termasuk ${grp}.`, [`${who} pasti termasuk ${grp}.`, `${who} bukan ${grp}.`, `Semua yang ${sifat} adalah ${grp}.`], `Yang ${sifat} bisa saja bukan ${grp}. Jadi belum pasti ${who} termasuk ${grp}.`), { tp: 'silogisme' }); }
    if (t === 1) { const [p, q] = pick(KON); const k = R(0, 2);
      if (k === 0) return Object.assign(pg(`Jika ${p}, maka ${q}. Ternyata ${p}. Kesimpulannya ...`, q[0].toUpperCase() + q.slice(1) + '.', [neg(q)[0].toUpperCase() + neg(q).slice(1) + '.', 'Tidak dapat disimpulkan.', neg(p)[0].toUpperCase() + neg(p).slice(1) + '.'], `Syaratnya terpenuhi (${p}), maka hasilnya pasti terjadi: ${q}.`), { tp: 'jika–maka' });
      if (k === 1) return Object.assign(pg(`Jika ${p}, maka ${q}. Ternyata ${neg(q)}. Kesimpulannya ...`, neg(p)[0].toUpperCase() + neg(p).slice(1) + '.', [p[0].toUpperCase() + p.slice(1) + '.', 'Tidak dapat disimpulkan.', q[0].toUpperCase() + q.slice(1) + '.'], `Kalau ${p}, pasti ${q}. Karena ${neg(q)}, berarti ${neg(p)}.`), { tp: 'jika–maka' });
      return Object.assign(pg(`Jika ${p}, maka ${q}. Ternyata ${q}. Kesimpulannya ...`, `Belum tentu ${p}.`, [p[0].toUpperCase() + p.slice(1) + ' pasti terjadi.', neg(p)[0].toUpperCase() + neg(p).slice(1) + '.', neg(q)[0].toUpperCase() + neg(q).slice(1) + '.'], `${q[0].toUpperCase() + q.slice(1)} bisa terjadi karena sebab lain, jadi belum tentu ${p}.`), { tp: 'jika–maka' }); }
    if (t === 2) { // urutan
      const n = g >= 5 ? 5 : 4; const names = nmN(n); const ord = shuffle(names); // ord[0] paling ...
      const at = pick([['tinggi', 'lebih tinggi daripada', 'lebih pendek daripada', 'paling tinggi', 'paling pendek'], ['tua', 'lebih tua daripada', 'lebih muda daripada', 'paling tua', 'paling muda'], ['cepat larinya', 'lebih cepat daripada', 'lebih lambat daripada', 'paling cepat', 'paling lambat'], ['berat', 'lebih berat daripada', 'lebih ringan daripada', 'paling berat', 'paling ringan']]);
      const clues = []; for (let i = 0; i < n - 1; i++) clues.push(Math.random() < 0.5 ? `${ord[i]} ${at[1]} ${ord[i + 1]}.` : `${ord[i + 1]} ${at[2]} ${ord[i]}.`);
      const ask = R(0, 2); const qtxt = ask === 0 ? `Siapa yang ${at[3]}?` : ask === 1 ? `Siapa yang ${at[4]}?` : `Siapa yang berada di urutan KEDUA ${at[3]}?`; const ans = ask === 0 ? ord[0] : ask === 1 ? ord[n - 1] : ord[1];
      return Object.assign(pg(`${shuffle(clues).join(' ')} ${qtxt}`, ans, names.filter((x) => x !== ans), `Urutan dari yang ${at[3]}: ${ord.join(' → ')}.`), { tp: 'urutan' }); }
    if (t === 3) { // hari
      const H = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']; const i = R(0, 6); const k = R(0, 2);
      if (k === 0) { const d = R(3, 30); const ans = H[(i + d) % 7]; return Object.assign(pg(`Hari ini hari ${H[i]}. ${d} hari lagi adalah hari ...`, ans, H.filter((x) => x !== ans), `${d} hari = ${Math.floor(d / 7)} minggu lebih ${d % 7} hari. ${H[i]} + ${d % 7} hari = ${ans}.`), { tp: 'hari' }); }
      if (k === 1) { const ans = H[(i - 3 + 7) % 7]; return Object.assign(pg(`Jika lusa adalah hari ${H[i]}, maka kemarin adalah hari ...`, ans, H.filter((x) => x !== ans), `Lusa = 2 hari lagi, jadi hari ini ${H[(i - 2 + 7) % 7]}. Kemarin = ${ans}.`), { tp: 'hari' }); }
      const ans = H[(i + 2) % 7]; return Object.assign(pg(`Jika kemarin adalah hari ${H[i]}, maka besok adalah hari ...`, ans, H.filter((x) => x !== ans), `Kemarin ${H[i]}, hari ini ${H[(i + 1) % 7]}, besok ${ans}.`), { tp: 'hari' }); }
    if (t === 4) { // sudoku mini 4×4
      const base = [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]]; const perm = shuffle([1, 2, 3, 4]); const rows = shuffle([0, 1]).concat(shuffle([2, 3])); const G = rows.map((r) => base[r].map((v) => perm[v - 1]));
      const tr = R(0, 3), tc = R(0, 3); const holes = new Set([tr * 4 + tc]); while (holes.size < 6) { const h = R(0, 15); if (Math.floor(h / 4) !== tr) holes.add(h); }
      const html = `<table class="sudoku">${G.map((row, r) => `<tr>${row.map((v, c) => { const id = r * 4 + c; return `<td class="${c === 1 ? 'br' : ''} ${r === 1 ? 'bb' : ''} ${id === tr * 4 + tc ? 'ask' : ''}">${id === tr * 4 + tc ? '?' : holes.has(id) ? '' : v}</td>`; }).join('')}</tr>`).join('')}</table>`;
      const ans = G[tr][tc];
      return Object.assign(pg('Isi kotak 4×4 dengan angka 1–4. Setiap baris, kolom, dan kotak 2×2 berisi angka 1, 2, 3, 4 tepat satu kali. Angka untuk kotak "?" adalah ...', ans, [1, 2, 3, 4].filter((x) => x !== ans), `Di baris kotak "?" sudah ada ${G[tr].filter((_, c) => c !== tc).join(', ')}, jadi yang belum ada adalah ${ans}.`, { visual: html }), { tp: 'sudoku mini' }); }
    // kode rahasia
    const WORDS = ['BUKU', 'MEJA', 'KAKI', 'BOLA', 'SAPI', 'RODA', 'TOPI', 'PENA', 'LAUT', 'BUAH', 'ROTI', 'GIGI', 'MATA', 'PINTU', 'KURSI', 'LAMPU', 'SEPATU', 'KUDA', 'IKAN', 'DAUN'];
    const [w1, w2] = shuffle(WORDS).slice(0, 2); const k = R(0, 2);
    if (k === 0) { const s = pick([1, 2, -1]); const enc = (w) => w.split('').map((c) => ABC[(ABC.indexOf(c) + s + 26) % 26]).join(''); const ans = enc(w2);
      const dis = [w2.split('').map((c) => ABC[(ABC.indexOf(c) - s + 26) % 26]).join(''), w2.split('').reverse().join(''), w2.split('').map((c) => ABC[(ABC.indexOf(c) + s + 1 + 26) % 26]).join('')];
      return Object.assign(pg(`Jika ${w1} ditulis dengan kode ${enc(w1)}, maka ${w2} ditulis ...`, ans, dis, `Setiap huruf digeser ${Math.abs(s)} langkah ${s > 0 ? 'maju' : 'mundur'} dalam alfabet.`), { tp: 'kode rahasia' }); }
    if (k === 1) { const enc = (w) => w.split('').reverse().join(''); const ans = enc(w2); const sw = (w, i) => { const a = w.split(''); [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a.join(''); }; return Object.assign(pg(`Jika ${w1} ditulis ${enc(w1)}, maka ${w2} ditulis ...`, ans, [...new Set([w2.split('').sort().join(''), w2.slice(1) + w2[0], w2[w2.length - 1] + w2.slice(0, -1), sw(ans, 0), sw(ans, 1), sw(ans, ans.length - 2), w2])].filter((x) => x !== ans), 'Hurufnya dibaca dari belakang.'), { tp: 'kode rahasia' }); }
    const enc = (w) => w.split('').map((c) => ABC.indexOf(c) + 1).join('-'); const ans = enc(w2);
    return Object.assign(pg(`Jika A = 1, B = 2, C = 3, dan seterusnya, kode ${w1} adalah ${enc(w1)}. Kode ${w2} adalah ...`, ans, [w2.split('').map((c) => ABC.indexOf(c) + 2).join('-'), w2.split('').map((c) => ABC.indexOf(c)).join('-'), w2.split('').reverse().map((c) => ABC.indexOf(c) + 1).join('-')], 'Setiap huruf diganti nomor urutnya di alfabet.'), { tp: 'kode rahasia' });
  }

  // ----- TRIK HITUNG CEPAT -----
  const TRIK_CARDS = [
    { t: '1. Kuadrat berakhiran 5', b: 'Kalikan angka depannya dengan angka sesudahnya, lalu tulis 25 di belakang.\n25 × 25 → 2 × 3 = 6 → 625\n35 × 35 → 3 × 4 = 12 → 1.225' },
    { t: '2. Puluhan sama, satuan berjumlah 10', b: 'Kalikan puluhannya dengan angka sesudahnya, lalu tulis hasil kali satuannya (2 angka).\n23 × 27 → 2 × 3 = 6 dan 3 × 7 = 21 → 621\n41 × 49 → 4 × 5 = 20 dan 1 × 9 = 09 → 2.009' },
    { t: '3. Kali 11', b: 'Jumlahkan kedua angkanya, taruh di tengah.\n23 × 11 → 2 (2+3) 3 → 253\nJika jumlahnya 10 atau lebih, angka depan +1:\n78 × 11 → 7 (15) 8 → 858' },
    { t: '4. Kali 5 & bagi 5', b: 'Kali 5 = kali 10 lalu bagi 2: 48 × 5 = 480 : 2 = 240.\nBagi 5 = kali 2 lalu bagi 10: 135 : 5 = 270 : 10 = 27.' },
    { t: '5. Kali 9', b: 'Kali 10, lalu kurangi angka itu sendiri.\n7 × 9 = 70 − 7 = 63\n13 × 9 = 130 − 13 = 117' },
    { t: '6. Kali 25 & kali 4', b: 'Kali 25 = bagi 4 lalu kali 100: 36 × 25 = 9 × 100 = 900.\nKali 4 = gandakan dua kali: 17 × 4 → 34 → 68.' },
    { t: '7. Dekat 100', b: 'Hitung kurangnya dari 100. 98 × 97 → kurangnya 2 dan 3.\n98 − 3 = 95 (dua angka depan), 2 × 3 = 06 (dua angka belakang) → 9.506' },
    { t: '8. Tukar persen', b: 'a% dari b = b% dari a.\n8% dari 50 = 50% dari 8 = 4\n4% dari 75 = 75% dari 4 = 3' },
    { t: '9. Cek habis dibagi', b: '3 atau 9: jumlah angkanya habis dibagi 3 atau 9 (2.457 → 18 → habis dibagi 9).\n4: dua angka terakhir habis dibagi 4 (3.716 → 16).\n6: genap DAN habis dibagi 3.' }];
  function trikQ() {
    const t = R(0, 8);
    if (t === 0) { const a = R(1, 9); const n = a * 10 + 5; const ans = n * n; return Object.assign(pg(`${n} × ${n} = ...`, N(ans), [N(a * a * 100 + 25), N(a * (a + 1) * 10 + 25), N(ans + 100)], `Trik kuadrat berakhiran 5: ${a} × ${a + 1} = ${a * (a + 1)}, lalu tulis 25 → ${N(ans)}.`), { tp: 'trik ×5²' }); }
    if (t === 1) { const p = R(1, 9), s = R(1, 9); const n1 = p * 10 + s, n2 = p * 10 + (10 - s); if (s === 5) return trikQ(); const ans = n1 * n2; return Object.assign(pg(`${n1} × ${n2} = ...`, N(ans), [N(p * p * 100 + s * (10 - s)), N(ans + 10), N(p * (p + 1) * 10 + s * (10 - s))], `Puluhan sama (${p}), satuan ${s} + ${10 - s} = 10. ${p} × ${p + 1} = ${p * (p + 1)}, ${s} × ${10 - s} = ${String(s * (10 - s)).padStart(2, '0')} → ${N(ans)}.`), { tp: 'trik satuan 10' }); }
    if (t === 2) { const n = R(12, 99); const a = Math.floor(n / 10), b = n % 10; const ans = n * 11; return Object.assign(pg(`${n} × 11 = ...`, N(ans), [N(a * 100 + ((a + b) % 10) * 10 + b), N(ans + 10), N(n * 10 + 1)].filter((x) => x !== N(ans)), `Trik kali 11: ${a} (${a} + ${b} = ${a + b}) ${b}${a + b >= 10 ? ', karena ' + (a + b) + ' ≥ 10, angka depan jadi ' + (a + 1) : ''} → ${N(ans)}.`, { num: ans }), { tp: 'trik ×11' }); }
    if (t === 3) { if (Math.random() < 0.5) { const n = R(12, 98) * 2; return Object.assign(pg(`${n} × 5 = ...`, N(n * 5), [N(n * 50), N(n * 5 + 10), N(n / 2)], `Kali 10 lalu bagi 2: ${n} × 10 = ${N(n * 10)}, : 2 = ${N(n * 5)}.`, { num: n * 5 }), { tp: 'trik ×5' }); }
      const q = R(11, 99); const n = q * 5; return Object.assign(pg(`${n} : 5 = ...`, q, numDis(q, [q * 2, q + 10, n / 10]), `Kali 2 lalu bagi 10: ${n} × 2 = ${n * 2}, : 10 = ${q}.`, { num: q }), { tp: 'trik :5' }); }
    if (t === 4) { const n = R(6, 99); return Object.assign(pg(`${n} × 9 = ...`, N(n * 9), [N(n * 10 + n), N(n * 9 + 9), N(n * 9 - 10)], `Kali 10 lalu kurangi: ${n * 10} − ${n} = ${N(n * 9)}.`, { num: n * 9 }), { tp: 'trik ×9' }); }
    if (t === 5) { if (Math.random() < 0.5) { const q = R(3, 30); const n = q * 4; return Object.assign(pg(`${n} × 25 = ...`, N(q * 100), [N(n * 20), N(q * 100 + 25), N(n * 250)], `Bagi 4 lalu kali 100: ${n} : 4 = ${q}, × 100 = ${N(q * 100)}.`, { num: q * 100 }), { tp: 'trik ×25' }); }
      const n = R(13, 99); return Object.assign(pg(`${n} × 4 = ...`, N(n * 4), [N(n * 2), N(n * 4 + 4), N(n * 4 - 10)], `Gandakan dua kali: ${n} → ${n * 2} → ${n * 4}.`, { num: n * 4 }), { tp: 'trik ×4' }); }
    if (t === 6) { const a = R(91, 99), b = R(91, 99); const da = 100 - a, db = 100 - b; const ans = a * b; return Object.assign(pg(`${a} × ${b} = ...`, N(ans), [N((a - db) * 100 + da + db), N(ans + 100), N((a - db) * 10 + da * db)], `Kurangnya dari 100: ${da} dan ${db}. ${a} − ${db} = ${a - db}, ${da} × ${db} = ${String(da * db).padStart(2, '0')} → ${N(ans)}.`, { num: ans }), { tp: 'trik dekat 100' }); }
    if (t === 7) { const pr = pick([[8, 50], [4, 75], [12, 50], [16, 25], [6, 50], [18, 50], [24, 25], [3, 200], [7, 200], [44, 25]]); const [p, b] = pr; const ans = p * b / 100; return Object.assign(pg(`${p}% dari ${b} = ...`, N(ans), numDis(ans, [ans * 2, ans + 1, p, b / 10]), `Tukar: ${p}% dari ${b} = ${b}% dari ${p} = ${N(ans)}.`, { num: ans }), { tp: 'trik persen' }); }
    const d = pick([3, 4, 6, 9]); const nums = []; let gd = 0; while (nums.length < 4 && gd++ < 200) { const v = R(100, 9999); if (!nums.includes(v)) nums.push(v); } if (!nums.some((v) => v % d === 0)) nums[0] = Math.ceil(nums[0] / d) * d; if (nums.every((v) => v % d === 0)) nums[3] += 1;
    const why = (v) => (d === 4 ? `dua angka terakhir ${String(v % 100).padStart(2, '0')}` : `jumlah angka ${String(v).split('').reduce((a, x) => a + Number(x), 0)}`);
    return Object.assign(pgk(`Pilih SEMUA bilangan yang habis dibagi ${d}.`, nums.map((v) => [N(v), v % d === 0]), nums.map((v) => `${N(v)}: ${d === 6 ? (v % 2 ? 'ganjil' : 'genap') + ', ' : ''}${why(v)} → ${v % d === 0 ? 'habis' : 'tidak habis'}`).join('; ') + '.'), { tp: 'trik habis dibagi' });
  }

  const AO = [
    { id: 'ao-verbal', name: 'Verbal', icon: '🔤', color: '#E3D7FF', desc: 'Sinonim, antonim, analogi, kelompok kata', gen: verbalQ,
      cards: [{ t: 'Sinonim & antonim', b: 'Sinonim = persamaan kata (pintar = cerdas). Antonim = lawan kata (tinggi >< rendah).' }, { t: 'Analogi', b: 'Cari hubungan pasangan pertama dulu, lalu cari pasangan kedua yang hubungannya sama. HAUS : MINUM = LAPAR : MAKAN (kebutuhan → yang dilakukan).' }, { t: 'Kelompok kata', b: 'Cari kategori yang sama untuk sebagian besar kata. Yang tidak cocok dengan kategori itu adalah jawabannya.' }] },
    { id: 'ao-numerik', name: 'Numerik', icon: '🔢', color: '#C9F2D9', desc: 'Deret angka & huruf, logika angka', gen: numerikQ,
      cards: [{ t: 'Deret angka', b: 'Tulis selisih antar-bilangan. Selisih tetap → ditambah. Selisih naik → tambahannya bertambah. Kalau melonjak, coba dikali. Kalau loncat-loncat, mungkin ada dua deret bergantian.' }, { t: 'Deret huruf', b: 'Ubah huruf jadi nomor urut: A=1, B=2, … Z=26. Lalu cari polanya seperti deret angka.' }, { t: 'Logika angka', b: 'Tulis yang diketahui, cari yang belum diketahui satu per satu. Sebelum menghitung, lihat apakah ada yang bisa saling menghapus.' }] },
    { id: 'ao-figural', name: 'Figural', icon: '🔷', color: '#FFE7C7', desc: 'Pola gambar, matriks, cermin, jaring kubus', gen: figuralQ,
      cards: [{ t: 'Matriks gambar', b: 'Lihat baris demi baris, lalu kolom demi kolom. Apa yang tetap? Apa yang berubah: bentuk, jumlah, atau warna?' }, { t: 'Cermin & putaran', b: 'Cermin tegak menukar kiri-kanan. Putaran tidak mengubah bentuk, hanya arahnya. Bayangan cermin tidak bisa didapat dengan memutar.' }, { t: 'Jaring-jaring kubus', b: 'Jaring kubus punya 6 persegi. Tidak boleh ada 4 persegi membentuk kotak 2×2, dan tidak boleh lebih dari 4 persegi berjajar lurus.' }] },
    { id: 'ao-logika', name: 'Logika', icon: '🧩', color: '#FFD6E0', desc: 'Silogisme, jika–maka, urutan, sudoku, kode', gen: logikaQ,
      cards: [{ t: 'Semua … adalah …', b: 'Semua A adalah B, dan X adalah A → X pasti B. Tetapi kalau X adalah B, belum tentu X adalah A.' }, { t: 'Jika … maka …', b: 'Jika P maka Q. P terjadi → Q pasti terjadi. Q tidak terjadi → P pasti tidak terjadi. Q terjadi → belum tentu P.' }, { t: 'Urutan & sudoku', b: 'Gambar garis urutan di kertas dan tulis nama satu per satu. Untuk sudoku, cari baris atau kolom yang tinggal satu kotak kosong.' }] }];
  const TRIK = { id: 'ao-trik', name: 'Trik Hitung Cepat', icon: '⚡', color: '#FFF1E2', desc: '9 trik: kuadrat 5, kali 11, kali 9, dekat 100, persen…', gen: trikQ, cards: TRIK_CARDS };

  // bacaan → soal siap pakai
  function teksQs(tx) {
    return tx.qs.map((s, i) => {
      const base = { teks: tx.id, judul: tx.judul, bacaan: tx.teks, qi: i };
      if (s[0] === 'pg') return Object.assign(pg(s[1], s[2], s[3], s[4]), base);
      if (s[0] === 'pgk') return Object.assign(pgk(s[1], s[2], s[3]), base);
      return Object.assign(bs(s[1], s[2], s[3]), base);
    });
  }
  const BIN = [
    { id: 'tk-binfo', dom: 'bin', title: 'Teks informasi', icon: '📰', min: 4, tipe: 'info',
      cards: [{ t: 'Informasi tersurat', b: 'Jawabannya tertulis langsung di teks. Cari kata kunci dari soal di dalam bacaan.' }, { t: 'Ide pokok & simpulan', b: 'Ide pokok = gagasan utama satu paragraf, biasanya di kalimat pertama atau terakhir. Simpulan = inti seluruh teks.' }, { t: 'Fakta & opini', b: 'Fakta bisa dibuktikan. Opini adalah pendapat, sering memakai kata "menurut saya", "sebaiknya", "seharusnya".' }] },
    { id: 'tk-bfiksi', dom: 'bin', title: 'Teks fiksi & puisi', icon: '📕', min: 4, tipe: 'fiksi',
      cards: [{ t: 'Unsur cerita', b: 'Tokoh (siapa), watak (sifatnya), latar (di mana, kapan, suasana), alur (urutan kejadian), dan amanat (pesan).' }, { t: 'Perubahan tokoh', b: 'Bandingkan sikap tokoh di awal dan di akhir cerita. Contoh: dari pemalu menjadi berani.' }, { t: 'Puisi', b: 'Puisi terdiri atas larik dan bait. Cari perasaan penyair dan makna kiasannya, misalnya hujan "mengetuk seperti tamu".' }] }];

  window.PK_LATIH = { MAT: M, BIN, TEKS, teksQs, AO, TRIK, DOMS: { bil: ['🔢', 'Bilangan'], geo: ['📐', 'Geometri & Pengukuran'], data: ['📊', 'Data'], bin: ['📖', 'Bahasa Indonesia (membaca)'] }, foldsToCube };
})();
