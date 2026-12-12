/* PintarKu — materi & generator soal kelas 1–6
   Semua soal ditulis ulang sendiri (bukan salinan dari Kolibri/Oppia/GCompris).
   Matematika memakai generator, jadi soalnya tidak pernah habis. */
(function () {
  'use strict';

  // ---------- helper ----------
  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; };
  const lcm = (a, b) => a / gcd(a, b) * b;
  const fmt = (n) => (typeof n === 'number' ? n.toLocaleString('id-ID') : n);
  const frac = (a, b) => `${a}/${b}`;
  const simp = (a, b) => { const g = gcd(a, b); return [a / g, b / g]; };
  const neg = (n) => (n < 0 ? `(${n})` : `${n}`);
  // Nama karakter pilihan keluarga — Ken & Seira paling sering muncul
  const OTHER_NAMES = ['Anin', 'Lui', 'Azil', 'Kun', 'Kenzo', 'Kenzi', 'Keisha', 'Dhifa', 'Jauza', 'Asma', 'Nada', 'Mufti', 'Ridwan', 'Prana', 'Akila', 'Algo', 'Ayas'];
  const pickName = () => (Math.random() < 0.5 ? pick(['Ken', 'Seira']) : pick(OTHER_NAMES));
  const twoNames = () => { const a = pickName(); let b = pickName(); let g = 0; while (b === a && g++ < 10) b = pickName(); return [a, b]; };

  // Bangun pilihan jawaban unik (maks 4)
  function choices(answer, distractors, count = 4) {
    const ans = String(answer);
    const out = [ans];
    for (const d of distractors) {
      const s = String(d);
      if (s && !out.includes(s) && out.length < count) out.push(s);
    }
    return shuffle(out);
  }
  // Pengecoh angka di sekitar jawaban
  function nearNums(ans, spread = 3, allowNeg = false, count = 6) {
    const set = new Set();
    let guard = 0;
    while (set.size < count && guard++ < 200) {
      const d = ans + (rnd(1, spread) * (Math.random() < 0.5 ? -1 : 1));
      if (d !== ans && (allowNeg || d >= 0)) set.add(d);
    }
    return [...set];
  }
  const numQ = (q, ans, extra, hint, explain, visual, spread) => ({
    q, visual: visual || '', answer: fmt(ans),
    options: choices(fmt(ans), [...(extra || []), ...nearNums(ans, spread || Math.max(2, Math.round(Math.abs(ans) * 0.15)))].map(fmt)),
    hint, explain
  });

  // ---------- visual (SVG) ----------
  const emojiRow = (e, n) => `<div class="emoji-row">${Array.from({ length: n }, () => `<span>${e}</span>`).join('')}</div>`;

  function svgShape(type) {
    const c = 'var(--accent)';
    const s = {
      lingkaran: `<circle cx="60" cy="60" r="45" fill="${c}" />`,
      persegi: `<rect x="18" y="18" width="84" height="84" rx="4" fill="${c}" />`,
      segitiga: `<polygon points="60,12 108,104 12,104" fill="${c}" />`,
      'persegi panjang': `<rect x="6" y="32" width="108" height="56" rx="4" fill="${c}" />`
    }[type];
    return `<svg class="shape" viewBox="0 0 120 120" role="img" aria-label="bangun">${s}</svg>`;
  }

  function svgClock(h, m) {
    const ha = ((h % 12) + m / 60) * 30 * Math.PI / 180;
    const ma = m * 6 * Math.PI / 180;
    let ticks = '';
    for (let i = 1; i <= 12; i++) {
      const a = i * 30 * Math.PI / 180;
      ticks += `<text x="${60 + 40 * Math.sin(a)}" y="${64 + -40 * Math.cos(a)}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">${i}</text>`;
    }
    return `<svg class="clock" viewBox="0 0 120 120" role="img" aria-label="jam">
      <circle cx="60" cy="60" r="54" fill="var(--card)" stroke="var(--accent)" stroke-width="5"/>
      ${ticks}
      <line x1="60" y1="60" x2="${60 + 26 * Math.sin(ha)}" y2="${60 - 26 * Math.cos(ha)}" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>
      <line x1="60" y1="60" x2="${60 + 38 * Math.sin(ma)}" y2="${60 - 38 * Math.cos(ma)}" stroke="var(--accent-2)" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="60" cy="60" r="4" fill="var(--ink)"/></svg>`;
  }

  function svgFracBar(k, n) {
    const w = 220 / n;
    let r = '';
    for (let i = 0; i < n; i++) r += `<rect x="${10 + i * w}" y="10" width="${w}" height="44" fill="${i < k ? 'var(--accent)' : 'var(--card)'}" stroke="var(--ink)" stroke-width="2"/>`;
    return `<svg class="fracbar" viewBox="0 0 240 64" role="img" aria-label="pecahan">${r}</svg>`;
  }

  // ---------- MATEMATIKA ----------
  const MATH = {
    1: [
      { id: 'm1-tambah', title: 'Penjumlahan sampai 20', icon: '➕',
        learn: [
          { t: 'Menjumlah itu menggabungkan', b: 'Kalau kamu punya 3 apel lalu diberi 2 apel lagi, apelmu jadi 5. Itu ditulis 3 + 2 = 5.' },
          { t: 'Trik: mulai dari angka besar', b: 'Untuk 2 + 8, mulai dari 8 lalu hitung maju 2 kali: 9, 10. Jawabannya 10!' }
        ],
        gen() {
          const a = rnd(1, 10), b = rnd(1, Math.min(10, 20 - a)); const e = pick(['🍎', '⭐', '🐟', '🎈', '🍪']);
          return numQ(`${a} + ${b} = ...`, a + b, [], `Hitung semua ${e} yang ada.`, `${a} + ${b} = ${a + b}`, emojiRow(e, a) + '<b class="op">+</b>' + emojiRow(e, b), 3);
        } },
      { id: 'm1-kurang', title: 'Pengurangan sampai 20', icon: '➖',
        learn: [
          { t: 'Mengurangi itu mengambil', b: 'Ada 7 kue, dimakan 3. Sisa kuenya 4. Ditulis 7 − 3 = 4.' },
          { t: 'Trik: hitung mundur', b: 'Untuk 9 − 2, mulai dari 9 lalu hitung mundur 2 kali: 8, 7. Jawabannya 7.' }
        ],
        gen() {
          const a = rnd(3, 20), b = rnd(1, Math.min(a - 1, 10)); const e = pick(['🍩', '🍬', '🧸', '🌸']);
          const vis = a <= 12 ? emojiRow(e, a) : '';
          return numQ(`${a} − ${b} = ...`, a - b, [a + b], `Mulai dari ${a}, lalu hitung mundur ${b} kali.`, `${a} − ${b} = ${a - b}`, vis, 3);
        } },
      { id: 'm1-banding', title: 'Membandingkan bilangan', icon: '⚖️',
        learn: [{ t: 'Lebih besar atau lebih kecil?', b: 'Bandingkan puluhannya dulu. 42 dan 38: 4 puluhan lebih banyak dari 3 puluhan, jadi 42 lebih besar.' }],
        gen() {
          let a = rnd(1, 99), b = rnd(1, 99); while (b === a) b = rnd(1, 99);
          const big = Math.random() < 0.5;
          const ans = big ? Math.max(a, b) : Math.min(a, b);
          return { q: `Mana yang lebih ${big ? 'BESAR' : 'KECIL'}?`, visual: '', answer: String(ans), options: shuffle([String(a), String(b)]),
            hint: 'Lihat angka puluhan (angka depan) dulu.', explain: `${Math.max(a, b)} lebih besar dari ${Math.min(a, b)}.` };
        } },
      { id: 'm1-bangun', title: 'Mengenal bangun datar', icon: '🔺',
        learn: [{ t: 'Bentuk di sekitar kita', b: 'Roda berbentuk lingkaran. Ubin berbentuk persegi. Atap rumah sering berbentuk segitiga. Pintu berbentuk persegi panjang.' }],
        gen() {
          const types = ['lingkaran', 'persegi', 'segitiga', 'persegi panjang'];
          if (Math.random() < 0.7) {
            const t = pick(types);
            return { q: 'Bangun apa ini?', visual: svgShape(t), answer: t, options: shuffle(types), hint: 'Hitung sisi dan sudutnya.', explain: `Ini ${t}.` };
          }
          const sides = { segitiga: 3, persegi: 4, 'persegi panjang': 4 };
          const t = pick(Object.keys(sides));
          return numQ(`Berapa banyak sisi ${t}?`, sides[t], [0, 5, 6], 'Sisi adalah garis lurus di pinggir bangun.', `${t} punya ${sides[t]} sisi.`, svgShape(t), 2);
        } }
    ],
    2: [
      { id: 'm2-tambah', title: 'Penjumlahan sampai 100', icon: '➕',
        learn: [{ t: 'Jumlahkan satuan dulu', b: 'Untuk 27 + 15: satuan 7 + 5 = 12, tulis 2 simpan 1. Puluhan 2 + 1 + 1 = 4. Hasilnya 42.' }],
        gen() { const a = rnd(10, 80), b = rnd(5, 99 - a); return numQ(`${a} + ${b} = ...`, a + b, [a + b + 10, a + b - 10], 'Jumlahkan satuan dulu, lalu puluhan. Jangan lupa simpanan!', `${a} + ${b} = ${a + b}`); } },
      { id: 'm2-kurang', title: 'Pengurangan sampai 100', icon: '➖',
        learn: [{ t: 'Meminjam dari puluhan', b: 'Untuk 52 − 17: 2 tidak bisa dikurangi 7, jadi pinjam 1 puluhan. 12 − 7 = 5, lalu 4 − 1 = 3. Hasilnya 35.' }],
        gen() { const a = rnd(20, 99), b = rnd(5, a - 5); return numQ(`${a} − ${b} = ...`, a - b, [a - b + 10, a - b - 10], 'Kurangi satuan dulu. Kalau kurang, pinjam dari puluhan.', `${a} − ${b} = ${a - b}`); } },
      { id: 'm2-nilai', title: 'Nilai tempat', icon: '🔢',
        learn: [{ t: 'Ratusan, puluhan, satuan', b: 'Pada 347: angka 3 bernilai 300 (ratusan), angka 4 bernilai 40 (puluhan), angka 7 bernilai 7 (satuan).' }],
        gen() {
          const n = rnd(100, 999); const s = String(n); const pos = rnd(0, 2); const d = s[pos];
          if (d === '0') return this.gen();
          const val = Number(d) * [100, 10, 1][pos];
          return numQ(`Angka ${d} pada bilangan ${n} bernilai ...`, val, [Number(d), Number(d) * 10, Number(d) * 100].filter((x) => x !== val), 'Lihat posisinya: ratusan, puluhan, atau satuan?', `${d} ada di tempat ${['ratusan', 'puluhan', 'satuan'][pos]}, jadi nilainya ${val}.`);
        } },
      { id: 'm2-kali', title: 'Perkalian dasar', icon: '✖️',
        learn: [{ t: 'Perkalian = penjumlahan berulang', b: '3 × 4 artinya 4 ditambah 3 kali: 4 + 4 + 4 = 12.' }],
        gen() {
          const a = rnd(2, 5), b = rnd(1, 5); const e = pick(['🍓', '🐞', '🌼']);
          const vis = `<div class="groups">${Array.from({ length: a }, () => `<div class="grp">${emojiRow(e, b)}</div>`).join('')}</div>`;
          return numQ(`${a} × ${b} = ...`, a * b, [a + b], `Ada ${a} kelompok, tiap kelompok ${b}. Jumlahkan: ${Array(a).fill(b).join(' + ')}.`, `${Array(a).fill(b).join(' + ')} = ${a * b}`, vis, 3);
        } },
      { id: 'm2-jam', title: 'Membaca jam', icon: '🕒',
        learn: [{ t: 'Jarum pendek & jarum panjang', b: 'Jarum pendek menunjuk JAM. Jarum panjang menunjuk MENIT. Kalau jarum panjang di angka 12, artinya tepat (.00). Kalau di angka 6, artinya .30.' }],
        gen() {
          const h = rnd(1, 12), m = pick([0, 30]); const f = (hh, mm) => `${String(hh).padStart(2, '0')}.${mm ? '30' : '00'}`;
          const ans = f(h, m); const nh = h === 12 ? 1 : h + 1; const ph = h === 1 ? 12 : h - 1;
          return { q: 'Pukul berapa sekarang?', visual: svgClock(h, m), answer: ans, options: choices(ans, [f(h, m ? 0 : 30), f(nh, m), f(ph, m), f(nh, m ? 0 : 30)]),
            hint: 'Jarum pendek = jam. Jarum panjang di 12 = tepat, di 6 = lewat 30 menit.', explain: `Jarum pendek dekat angka ${h}, jarum panjang di angka ${m ? 6 : 12}. Jadi pukul ${ans}.` };
        } }
    ],
    3: [
      { id: 'm3-kali', title: 'Perkalian sampai 10 × 10', icon: '✖️',
        learn: [{ t: 'Hafal sambil paham', b: 'Perkalian bisa dibalik: 6 × 7 = 7 × 6 = 42. Kalau lupa 7 × 8, hitung 7 × 4 = 28 lalu kalikan 2 jadi 56.' }],
        gen() { const a = rnd(2, 10), b = rnd(2, 10); return numQ(`${a} × ${b} = ...`, a * b, [a * (b + 1), a * (b - 1), (a + 1) * b], `Ingat: ${a} × ${b} sama dengan ${b} ditambah ${a} kali.`, `${a} × ${b} = ${a * b}`); } },
      { id: 'm3-bagi', title: 'Pembagian', icon: '➗',
        learn: [{ t: 'Pembagian = membagi rata', b: '12 kue dibagi rata ke 3 anak, tiap anak dapat 4. 12 : 3 = 4, karena 3 × 4 = 12.' }],
        gen() { const b = rnd(2, 10), c = rnd(2, 10), a = b * c; return numQ(`${a} : ${b} = ...`, c, [c + 1, c - 1, b], `Cari angka yang kalau dikali ${b} hasilnya ${a}.`, `${b} × ${c} = ${a}, jadi ${a} : ${b} = ${c}.`); } },
      { id: 'm3-pecahan', title: 'Mengenal pecahan', icon: '🍕',
        learn: [{ t: 'Bagian dari keseluruhan', b: 'Pizza dipotong 4 sama besar, kamu makan 1 potong. Kamu makan 1/4 pizza. Angka bawah = jumlah semua bagian, angka atas = bagian yang diambil.' }],
        gen() {
          const n = rnd(2, 8), k = rnd(1, n - 1);
          return { q: 'Berapa bagian yang diwarnai?', visual: svgFracBar(k, n), answer: frac(k, n), options: choices(frac(k, n), [frac(n - k, n), frac(n, k), frac(k, n + 1), frac(k + 1, n)].filter((x) => x !== frac(k, n))),
            hint: 'Angka bawah: hitung SEMUA kotak. Angka atas: hitung kotak yang berwarna.', explain: `Ada ${n} kotak, ${k} berwarna, jadi ${frac(k, n)}.` };
        } },
      { id: 'm3-ribuan', title: 'Tambah & kurang sampai 1.000', icon: '🧮',
        learn: [{ t: 'Susun ke bawah', b: 'Tulis bilangan bersusun: ratusan di bawah ratusan, puluhan di bawah puluhan, satuan di bawah satuan. Hitung dari kanan.' }],
        gen() {
          if (Math.random() < 0.5) { const a = rnd(100, 700), b = rnd(50, 999 - a); return numQ(`${fmt(a)} + ${fmt(b)} = ...`, a + b, [a + b + 100, a + b - 10], 'Susun ke bawah dan hitung dari satuan.', `${a} + ${b} = ${a + b}`); }
          const a = rnd(200, 999), b = rnd(50, a - 50); return numQ(`${fmt(a)} − ${fmt(b)} = ...`, a - b, [a - b + 100, a - b + 10], 'Susun ke bawah. Kalau kurang, pinjam dari kiri.', `${a} − ${b} = ${a - b}`);
        } },
      { id: 'm3-keliling', title: 'Keliling bangun datar', icon: '📏',
        learn: [{ t: 'Keliling = jalan mengelilingi', b: 'Keliling adalah jumlah semua sisi. Persegi: 4 × sisi. Persegi panjang: 2 × (panjang + lebar).' }],
        gen() {
          if (Math.random() < 0.5) { const s = rnd(2, 15); return numQ(`Persegi dengan sisi ${s} cm. Berapa kelilingnya (cm)?`, 4 * s, [s * s, 2 * s, 3 * s], 'Persegi punya 4 sisi yang sama panjang.', `4 × ${s} = ${4 * s} cm`, svgShape('persegi')); }
          const p = rnd(4, 15), l = rnd(2, p - 1); return numQ(`Persegi panjang: panjang ${p} cm, lebar ${l} cm. Kelilingnya (cm)?`, 2 * (p + l), [p * l, p + l], 'Jumlahkan panjang + lebar, lalu kali 2.', `2 × (${p} + ${l}) = ${2 * (p + l)} cm`, svgShape('persegi panjang'));
        } }
    ],
    4: [
      { id: 'm4-senilai', title: 'Pecahan senilai', icon: '🟰',
        learn: [{ t: 'Beda angka, sama besar', b: '1/2 sama dengan 2/4 dan 3/6. Kalikan angka atas DAN bawah dengan angka yang sama, nilainya tetap.' }],
        gen() {
          const b = rnd(2, 6), a = rnd(1, b - 1), k = rnd(2, 5);
          return numQ(`${frac(a, b)} = .../${b * k}`, a * k, [a + k, a * k + 1, b * k - a], `${b} dikali berapa jadi ${b * k}? Kalikan juga angka atasnya.`, `${b} × ${k} = ${b * k}, jadi ${a} × ${k} = ${a * k}. ${frac(a, b)} = ${frac(a * k, b * k)}`, '', 2);
        } },
      { id: 'm4-banding', title: 'Membandingkan pecahan', icon: '⚖️',
        learn: [{ t: 'Samakan penyebutnya', b: 'Bandingkan 2/3 dan 3/4. Samakan penyebut jadi 12: 8/12 dan 9/12. Jadi 3/4 lebih besar.' }],
        gen() {
          let a, b, c, d; do { b = rnd(2, 9); d = rnd(2, 9); a = rnd(1, b - 1); c = rnd(1, d - 1); } while (a * d === c * b);
          const L = lcm(b, d); const x = a * L / b, y = c * L / d; const ans = x > y ? frac(a, b) : frac(c, d);
          return { q: 'Manakah pecahan yang lebih BESAR?', visual: '', answer: ans, options: shuffle([frac(a, b), frac(c, d)]),
            hint: b === d ? 'Penyebutnya sama. Bandingkan angka atasnya.' : `Ubah keduanya menjadi penyebut ${L}.`,
            explain: b === d ? `Penyebut sama (${b}), angka atas yang lebih besar menang. Jadi ${ans} lebih besar.` : `${frac(a, b)} = ${frac(x, L)}, ${frac(c, d)} = ${frac(y, L)}. Jadi ${ans} lebih besar.` };
        } },
      { id: 'm4-faktor', title: 'Faktor & kelipatan', icon: '🧩',
        learn: [{ t: 'Faktor vs kelipatan', b: 'Faktor 12 adalah bilangan yang membagi habis 12: 1, 2, 3, 4, 6, 12. Kelipatan 3 adalah 3, 6, 9, 12, ... (hasil 3 × 1, 3 × 2, dst).' }],
        gen() {
          if (Math.random() < 0.5) {
            const N = pick([12, 16, 18, 20, 24, 28, 30, 36, 40, 45]);
            const divs = []; const non = []; for (let i = 2; i < N; i++) (N % i === 0 ? divs : non).push(i);
            const f = pick(divs);
            return { q: `Manakah yang merupakan FAKTOR dari ${N}?`, visual: '', answer: String(f), options: choices(f, shuffle(non.filter((x) => x <= N / 2 + 3)).slice(0, 3)),
              hint: `Coba bagi ${N} dengan setiap pilihan. Mana yang tidak bersisa?`, explain: `${N} : ${f} = ${N / f}, tidak bersisa. Jadi ${f} faktor dari ${N}.` };
          }
          const k = rnd(3, 9), m = rnd(3, 9); const ans = k * m;
          return { q: `Manakah yang merupakan KELIPATAN ${k}?`, visual: '', answer: String(ans), options: choices(ans, [ans + 1, ans - 1, ans + 2, ans + k - 1].filter((x) => x % k !== 0)),
            hint: `Kelipatan ${k} adalah ${k}, ${2 * k}, ${3 * k}, ...`, explain: `${k} × ${m} = ${ans}.` };
        } },
      { id: 'm4-luas', title: 'Luas persegi & persegi panjang', icon: '⬛',
        learn: [{ t: 'Luas = isi permukaan', b: 'Luas persegi panjang = panjang × lebar. Luas persegi = sisi × sisi. Satuannya cm² (sentimeter persegi).' }],
        gen() {
          if (Math.random() < 0.4) { const s = rnd(2, 12); return numQ(`Persegi dengan sisi ${s} cm. Luasnya (cm²)?`, s * s, [4 * s, 2 * s], 'Luas persegi = sisi × sisi.', `${s} × ${s} = ${s * s} cm²`, svgShape('persegi')); }
          const p = rnd(3, 15), l = rnd(2, 12); return numQ(`Kebun ${pickName()} berbentuk persegi panjang ${p} m × ${l} m. Luasnya (m²)?`, p * l, [2 * (p + l), p + l], 'Luas = panjang × lebar (bukan dijumlah!).', `${p} × ${l} = ${p * l} m²`, svgShape('persegi panjang'));
        } },
      { id: 'm4-bulat', title: 'Pembulatan', icon: '🎯',
        learn: [{ t: 'Lihat angka di kanannya', b: 'Bulatkan 347 ke puluhan terdekat: lihat satuan 7. Karena 7 ≥ 5, bulatkan ke atas jadi 350. Kalau di bawah 5, bulatkan ke bawah.' }],
        gen() {
          const n = rnd(101, 9999); const to = n >= 1000 && Math.random() < 0.5 ? 100 : 10;
          const ans = Math.round(n / to) * to; const name = to === 10 ? 'puluhan' : 'ratusan';
          const other = Math.floor(n / to) * to === ans ? ans + to : ans - to;
          return { q: `Bulatkan ${fmt(n)} ke ${name} terdekat.`, visual: '', answer: fmt(ans),
            options: choices(fmt(ans), [other, ans + to * 2, other - to * 2 > 0 ? other - to * 2 : ans + to * 3, ans + to * 10].map(fmt)),
            hint: `Lihat angka ${to === 10 ? 'satuan' : 'puluhan'}. 5 ke atas → naik, di bawah 5 → turun.`, explain: `${fmt(n)} dibulatkan ke ${name} terdekat = ${fmt(ans)}.` };
        } }
    ],
    5: [
      { id: 'm5-pecahan', title: 'Jumlah pecahan beda penyebut', icon: '🍰',
        learn: [{ t: 'Samakan penyebut dulu', b: '1/2 + 1/3: samakan penyebut jadi 6 → 3/6 + 2/6 = 5/6. JANGAN jumlahkan penyebutnya!' }],
        gen() {
          let a, b, c, d; do { b = rnd(2, 6); d = rnd(2, 6); a = rnd(1, b - 1); c = rnd(1, d - 1); } while (b === d || a * d + c * b >= b * d);
          const L = lcm(b, d); const top = a * L / b + c * L / d; const [sn, sd] = simp(top, L); const ans = frac(sn, sd);
          return { q: `${frac(a, b)} + ${frac(c, d)} = ...`, visual: '', answer: ans,
            options: choices(ans, [frac(a + c, b + d), frac(a + c, L), frac(sn + 1, sd), frac(a + c, b * d), frac(sn, sd + 1)]),
            hint: `Samakan penyebut menjadi ${L}. Jangan jumlahkan angka bawahnya.`, explain: `${frac(a * L / b, L)} + ${frac(c * L / d, L)} = ${frac(top, L)}${frac(top, L) !== ans ? ' = ' + ans : ''}` };
        } },
      { id: 'm5-persen', title: 'Pecahan, desimal & persen', icon: '💯',
        learn: [{ t: 'Satu nilai, tiga bentuk', b: '1/4 = 0,25 = 25%. Persen artinya "per seratus". Untuk ubah ke persen, jadikan penyebutnya 100.' }],
        gen() {
          const T = [['1/2', '0,5', 50], ['1/4', '0,25', 25], ['3/4', '0,75', 75], ['1/5', '0,2', 20], ['2/5', '0,4', 40], ['3/5', '0,6', 60], ['4/5', '0,8', 80], ['1/10', '0,1', 10], ['3/10', '0,3', 30], ['7/10', '0,7', 70], ['9/10', '0,9', 90], ['1/20', '0,05', 5], ['1/25', '0,04', 4], ['3/20', '0,15', 15]];
          const r = pick(T); const others = shuffle(T.filter((x) => x !== r)).slice(0, 3); const kind = rnd(0, 2);
          if (kind === 0) return { q: `${r[0]} = ...%`, visual: '', answer: r[2] + '%', options: choices(r[2] + '%', others.map((x) => x[2] + '%')), hint: 'Ubah penyebut menjadi 100.', explain: `${r[0]} = ${r[2]}/100 = ${r[2]}%` };
          if (kind === 1) return { q: `${r[1]} = ...%`, visual: '', answer: r[2] + '%', options: choices(r[2] + '%', others.map((x) => x[2] + '%')), hint: 'Kalikan desimal dengan 100.', explain: `${r[1]} × 100 = ${r[2]}%` };
          return { q: `${r[2]}% dalam bentuk desimal adalah ...`, visual: '', answer: r[1], options: choices(r[1], others.map((x) => x[1])), hint: 'Bagi dengan 100: geser koma 2 langkah ke kiri.', explain: `${r[2]} : 100 = ${r[1]}` };
        } },
      { id: 'm5-kpk', title: 'KPK & FPB', icon: '🔗',
        learn: [
          { t: 'KPK = Kelipatan Persekutuan terKecil', b: 'KPK 4 dan 6: kelipatan 4 = 4, 8, 12, ...; kelipatan 6 = 6, 12, ... Yang sama dan terkecil: 12.' },
          { t: 'FPB = Faktor Persekutuan terBesar', b: 'FPB 12 dan 18: faktor 12 = 1, 2, 3, 4, 6, 12; faktor 18 = 1, 2, 3, 6, 9, 18. Yang sama dan terbesar: 6.' }
        ],
        gen() {
          const P = [[4, 6], [6, 8], [6, 9], [8, 12], [9, 12], [10, 15], [12, 18], [12, 16], [14, 21], [15, 20], [16, 24], [18, 24], [20, 30], [8, 10], [6, 10]];
          const [a, b] = pick(P); const K = lcm(a, b), F = gcd(a, b);
          if (Math.random() < 0.5) return numQ(`KPK dari ${a} dan ${b} adalah ...`, K, [a * b, F, K + a].filter((x) => x !== K), `Tulis kelipatan ${a} dan ${b}, cari yang sama paling kecil.`, `Kelipatan ${a}: ${[1, 2, 3, 4].map((i) => a * i).join(', ')}... → yang pertama sama dengan kelipatan ${b} adalah ${K}.`, '', 4);
          return numQ(`FPB dari ${a} dan ${b} adalah ...`, F, [K, 1, F * 2].filter((x) => x !== F), `Tulis faktor ${a} dan ${b}, cari yang sama paling besar.`, `${a} : ${F} = ${a / F} dan ${b} : ${F} = ${b / F}. Tidak ada faktor sama yang lebih besar dari ${F}.`, '', 2);
        } },
      { id: 'm5-volume', title: 'Volume kubus & balok', icon: '🧊',
        learn: [{ t: 'Volume = isi ruang', b: 'Volume kubus = sisi × sisi × sisi. Volume balok = panjang × lebar × tinggi. Satuannya cm³.' }],
        gen() {
          if (Math.random() < 0.5) { const s = rnd(2, 10); return numQ(`Kubus dengan rusuk ${s} cm. Volumenya (cm³)?`, s ** 3, [s * s, 3 * s, 6 * s * s], 'Volume kubus = s × s × s.', `${s} × ${s} × ${s} = ${s ** 3} cm³`); }
          const p = rnd(3, 12), l = rnd(2, 8), t = rnd(2, 10); return numQ(`Balok p = ${p} cm, l = ${l} cm, t = ${t} cm. Volumenya (cm³)?`, p * l * t, [p + l + t, p * l, 2 * (p * l + p * t + l * t)], 'Kalikan ketiganya: p × l × t.', `${p} × ${l} × ${t} = ${p * l * t} cm³`);
        } }
    ],
    6: [
      { id: 'm6-bulat', title: 'Bilangan bulat negatif', icon: '🌡️',
        learn: [
          { t: 'Garis bilangan', b: 'Bilangan negatif ada di kiri nol: ..., −3, −2, −1, 0, 1, 2, ... Suhu −5°C lebih dingin dari 0°C.' },
          { t: 'Aturan penting', b: 'Menambah bilangan negatif = mengurangi: 5 + (−3) = 2. Mengurangi bilangan negatif = menambah: 5 − (−3) = 8.' }
        ],
        gen() {
          if (Math.random() < 0.25) { const t = rnd(-8, 6), d = rnd(3, 12); return numQ(`Suhu pagi ${t}°C. Siang naik ${d}°C. Berapa suhu siang (°C)?`, t + d, [t - d, -(t + d)].filter((x) => x !== t + d), 'Naik berarti bergerak ke kanan pada garis bilangan.', `${neg(t)} + ${d} = ${t + d}`, '', 3); }
          const a = rnd(-15, 15), b = rnd(-15, 15); const plus = Math.random() < 0.5; const ans = plus ? a + b : a - b;
          return { q: `${a} ${plus ? '+' : '−'} ${neg(b)} = ...`, visual: '', answer: String(ans), options: choices(ans, [plus ? a - b : a + b, -ans, ...nearNums(ans, 3, true)].filter((x) => x !== ans)),
            hint: plus ? 'Tambah negatif = mundur ke kiri.' : 'Kurang negatif = maju ke kanan (jadi tambah).', explain: `${a} ${plus ? '+' : '−'} ${neg(b)} = ${ans}` };
        } },
      { id: 'm6-skala', title: 'Skala peta', icon: '🗺️',
        learn: [{ t: 'Skala 1 : 100.000', b: 'Artinya 1 cm di peta = 100.000 cm sebenarnya = 1 km. Jadi jarak sebenarnya = jarak di peta × skala.' }],
        gen() {
          const s = pick([100000, 200000, 250000, 500000, 1000000]); const cm = s === 250000 ? pick([2, 4, 6, 8, 12]) : rnd(2, 15); const km = cm * s / 100000;
          return numQ(`Skala peta 1 : ${fmt(s)}. Jarak di peta ${cm} cm. Jarak sebenarnya (km)?`, km, [km * 10, km / 10, cm].filter((x) => x !== km && Number.isInteger(x)), '100.000 cm = 1 km. Kalikan jarak peta dengan skala, lalu ubah ke km.', `${cm} × ${fmt(s)} = ${fmt(cm * s)} cm = ${fmt(km)} km`);
        } },
      { id: 'm6-banding', title: 'Perbandingan', icon: '🍬',
        learn: [{ t: 'Bagi sesuai perbandingan', b: 'Kelereng Andi : Budi = 2 : 3, jumlahnya 20. Total bagian = 5. Satu bagian = 20 : 5 = 4. Budi = 3 × 4 = 12.' }],
        gen() {
          const P = [[1, 2], [2, 3], [3, 4], [1, 3], [2, 5], [3, 5], [1, 4], [4, 5]]; const [a, b] = pick(P); const k = rnd(2, 10); const tot = (a + b) * k;
          const nm = twoNames(); const it = pick(['kelereng', 'permen', 'stiker', 'buku']);
          return numQ(`Perbandingan ${it} ${nm[0]} : ${nm[1]} = ${a} : ${b}. Jumlah ${it} mereka ${tot}. Berapa ${it} ${nm[1]}?`, b * k, [a * k, tot, b * k + k], `Total bagian = ${a} + ${b} = ${a + b}. Hitung dulu 1 bagian.`, `1 bagian = ${tot} : ${a + b} = ${k}. ${nm[1]} = ${b} × ${k} = ${b * k}`);
        } },
      { id: 'm6-lingkaran', title: 'Luas & keliling lingkaran', icon: '⭕',
        learn: [{ t: 'Rumus lingkaran (π = 22/7)', b: 'Keliling = 2 × π × r. Luas = π × r × r. r = jari-jari (dari titik tengah ke pinggir). Diameter = 2 × r.' }],
        gen() {
          const r = pick([7, 14, 21, 28, 35]); const K = 44 * r / 7, L = 22 * r * r / 7;
          if (Math.random() < 0.5) return numQ(`Lingkaran berjari-jari ${r} cm. Kelilingnya (cm)? (π = 22/7)`, K, [L, K / 2, 2 * K], 'Keliling = 2 × 22/7 × r.', `2 × 22/7 × ${r} = ${fmt(K)} cm`, svgShape('lingkaran'));
          return numQ(`Lingkaran berjari-jari ${r} cm. Luasnya (cm²)? (π = 22/7)`, L, [K, L * 2, 22 * r / 7], 'Luas = 22/7 × r × r.', `22/7 × ${r} × ${r} = ${fmt(L)} cm²`, svgShape('lingkaran'));
        } },
      { id: 'm6-statistik', title: 'Rata-rata, median, modus', icon: '📊',
        learn: [{ t: 'Tiga cara membaca data', b: 'Rata-rata = jumlah semua data : banyak data. Median = nilai tengah setelah diurutkan. Modus = nilai yang paling sering muncul.' }],
        gen() {
          const kind = rnd(0, 2); let data;
          if (kind === 0) { do { data = Array.from({ length: rnd(4, 6) }, () => rnd(4, 10)); } while (data.reduce((s, x) => s + x, 0) % data.length); const m = data.reduce((s, x) => s + x, 0) / data.length; return numQ(`Nilai ulangan: ${data.join(', ')}. Berapa rata-ratanya?`, m, [Math.max(...data), Math.min(...data)].filter((x) => x !== m), 'Jumlahkan semua, lalu bagi dengan banyak data.', `${data.join(' + ')} = ${data.reduce((s, x) => s + x, 0)}; : ${data.length} = ${m}`, '', 2); }
          if (kind === 1) { data = Array.from({ length: pick([5, 7]) }, () => rnd(1, 20)); const sorted = data.slice().sort((x, y) => x - y); const med = sorted[(sorted.length - 1) / 2]; return numQ(`Data: ${data.join(', ')}. Berapa mediannya?`, med, [data[(data.length - 1) / 2]].filter((x) => x !== med), 'Urutkan dulu dari kecil ke besar, lalu ambil yang tengah.', `Urut: ${sorted.join(', ')} → tengahnya ${med}`); }
          const mode = rnd(5, 10); const rest = shuffle([4, 5, 6, 7, 8, 9, 10].filter((x) => x !== mode)).slice(0, 4); data = shuffle([mode, mode, mode, ...rest, rest[0]]);
          return numQ(`Data sepatu: ${data.join(', ')}. Berapa modusnya?`, mode, [rest[0], rest[1]], 'Cari angka yang paling sering muncul.', `${mode} muncul 3 kali, paling sering.`, '', 2);
        } },
      { id: 'm6-campuran', title: 'Operasi hitung campuran', icon: '🧠',
        learn: [{ t: 'Urutan mengerjakan', b: '1) Kerjakan dalam kurung dulu. 2) Lalu × dan : dari kiri. 3) Terakhir + dan − dari kiri. Contoh: 4 + 3 × 2 = 4 + 6 = 10 (bukan 14).' }],
        gen() {
          const t = rnd(0, 3); const a = rnd(2, 20), b = rnd(2, 9), c = rnd(2, 9);
          if (t === 0) return numQ(`${a} + ${b} × ${c} = ...`, a + b * c, [(a + b) * c], 'Kali dulu, baru tambah.', `${b} × ${c} = ${b * c}; ${a} + ${b * c} = ${a + b * c}`);
          if (t === 1) { const A = b * c + rnd(1, 20); return numQ(`${A} − ${b} × ${c} = ...`, A - b * c, [(A - b) * c], 'Kali dulu, baru kurang.', `${b} × ${c} = ${b * c}; ${A} − ${b * c} = ${A - b * c}`); }
          if (t === 2) return numQ(`(${a} + ${b}) × ${c} = ...`, (a + b) * c, [a + b * c], 'Kerjakan dalam kurung dulu.', `${a} + ${b} = ${a + b}; × ${c} = ${(a + b) * c}`);
          const q = b * c; return numQ(`${a} + ${q} : ${b} = ...`, a + c, [Math.round((a + q) / b) === a + c ? a + c + b : Math.round((a + q) / b)], 'Bagi dulu, baru tambah.', `${q} : ${b} = ${c}; ${a} + ${c} = ${a + c}`);
        } }
    ]
  };

  // ---------- BANK SOAL ----------
  // format: [soal, jawaban, [pengecoh...], penjelasan]
  const bankTopic = (id, title, icon, learn, items, lang) => ({
    id, title, icon, learn: [learn], lang,
    bank: items,
    gen() {
      const it = pick(items);
      return { q: it[0], visual: '', answer: it[1], options: choices(it[1], it[2]), hint: it[4] || 'Baca soalnya pelan-pelan sekali lagi.', explain: it[3] };
    }
  });

  const BINDO = {
    1: [
      bankTopic('b1-baca', 'Membaca kata', '📖', { t: 'Ayo membaca!', b: 'Lihat gambarnya, lalu pilih kata yang cocok. Baca per suku kata: i-kan, a-yam, bo-la.' }, [
        ['🐟 Gambar apa ini?', 'ikan', ['ayam', 'itik', 'ular'], 'i-kan → ikan'], ['🐔 Gambar apa ini?', 'ayam', ['ikan', 'kuda', 'bebek'], 'a-yam → ayam'],
        ['⚽ Gambar apa ini?', 'bola', ['batu', 'buku', 'bulu'], 'bo-la → bola'], ['📚 Gambar apa ini?', 'buku', ['baju', 'bola', 'kuku'], 'bu-ku → buku'],
        ['🏠 Gambar apa ini?', 'rumah', ['rusa', 'roti', 'meja'], 'ru-mah → rumah'], ['🍞 Gambar apa ini?', 'roti', ['ratu', 'topi', 'rusa'], 'ro-ti → roti'],
        ['🐱 Gambar apa ini?', 'kucing', ['kuda', 'kelinci', 'kambing'], 'ku-cing → kucing'], ['🌙 Gambar apa ini?', 'bulan', ['bintang', 'bunga', 'batu'], 'bu-lan → bulan'],
        ['🎩 Gambar apa ini?', 'topi', ['tali', 'tas', 'toko'], 'to-pi → topi'], ['🍌 Gambar apa ini?', 'pisang', ['pepaya', 'nanas', 'jeruk'], 'pi-sang → pisang'],
        ['🐘 Gambar apa ini?', 'gajah', ['jerapah', 'kuda', 'singa'], 'ga-jah → gajah'], ['🚗 Gambar apa ini?', 'mobil', ['motor', 'kapal', 'sepeda'], 'mo-bil → mobil']
      ]),
      bankTopic('b1-suku', 'Suku kata', '🔤', { t: 'Memecah kata', b: 'Kata "buku" terdiri dari 2 suku kata: bu + ku. Kata "sepatu" terdiri dari 3: se + pa + tu.' }, [
        ['Suku kata pertama dari "buku" adalah ...', 'bu', ['ku', 'ba', 'bi'], 'bu-ku'], ['Suku kata pertama dari "meja" adalah ...', 'me', ['ja', 'ma', 'mi'], 'me-ja'],
        ['Suku kata terakhir dari "sapi" adalah ...', 'pi', ['sa', 'pa', 'si'], 'sa-pi'], ['"ka" + "ki" menjadi ...', 'kaki', ['kuku', 'kaku', 'kiki'], 'ka + ki = kaki'],
        ['"ma" + "ta" menjadi ...', 'mata', ['mati', 'meta', 'tama'], 'ma + ta = mata'], ['"so" + "pi" menjadi ...', 'sopi', ['sapi', 'sopa', 'supi'], 'so + pi = sopi', 'Gabungkan persis seperti tulisannya.'],
        ['Berapa suku kata pada "sepatu"?', '3', ['2', '4', '1'], 'se-pa-tu = 3'], ['Berapa suku kata pada "ibu"?', '2', ['1', '3', '4'], 'i-bu = 2'],
        ['Kata yang diawali huruf "M" adalah ...', 'mangga', ['nanas', 'anggur', 'semangka'], 'Mangga diawali huruf M.'], ['Huruf vokal adalah ...', 'a, i, u, e, o', ['b, c, d, f, g', 'k, l, m, n, p', 'r, s, t, w, y'], 'Huruf vokal: a, i, u, e, o.']
      ])
    ],
    2: [
      bankTopic('b2-kapital', 'Huruf kapital & tanda baca', '✍️', { t: 'Kapan pakai huruf besar?', b: 'Huruf kapital dipakai di awal kalimat, nama orang, nama kota, dan nama hari. Kalimat berita diakhiri titik (.), kalimat tanya diakhiri tanda tanya (?).' }, [
        ['Penulisan yang benar adalah ...', 'Budi pergi ke Jakarta.', ['budi pergi ke jakarta.', 'Budi pergi ke jakarta.', 'budi Pergi ke Jakarta.'], 'Nama orang (Budi) dan kota (Jakarta) diawali huruf kapital.'],
        ['Penulisan nama hari yang benar adalah ...', 'Senin', ['senin', 'SEnin', 'seNin'], 'Nama hari diawali huruf kapital.'],
        ['Kalimat tanya diakhiri tanda ...', '?', ['.', '!', ','], 'Kalimat tanya memakai tanda tanya.'],
        ['"Kamu mau ke mana__" Tanda baca yang tepat adalah ...', '?', ['.', '!', ','], 'Itu kalimat bertanya.'],
        ['"Awas, ada ular__" Tanda baca yang tepat adalah ...', '!', ['?', ',', '.'], 'Kalimat seruan memakai tanda seru.'],
        ['Penulisan yang benar adalah ...', 'Ibu membeli sayur di pasar.', ['ibu membeli sayur di pasar.', 'Ibu Membeli Sayur Di Pasar.', 'ibu membeli Sayur di pasar'], 'Awal kalimat kapital, diakhiri titik.'],
        ['Nama kota yang ditulis benar adalah ...', 'Surabaya', ['surabaya', 'SuraBaya', 'surabayA'], 'Nama kota diawali huruf kapital.'],
        ['Kalimat yang diakhiri tanda titik disebut kalimat ...', 'berita', ['tanya', 'seru', 'perintah'], 'Kalimat berita memberi tahu sesuatu.']
      ]),
      bankTopic('b2-lawan', 'Lawan kata sederhana', '🔄', { t: 'Lawan kata', b: 'Lawan kata adalah kata yang artinya berkebalikan. Besar ↔ kecil, panas ↔ dingin, siang ↔ malam.' }, [
        ['Lawan kata "besar" adalah ...', 'kecil', ['tinggi', 'luas', 'gemuk'], 'besar ↔ kecil'], ['Lawan kata "panas" adalah ...', 'dingin', ['hangat', 'terik', 'kering'], 'panas ↔ dingin'],
        ['Lawan kata "siang" adalah ...', 'malam', ['pagi', 'sore', 'terang'], 'siang ↔ malam'], ['Lawan kata "rajin" adalah ...', 'malas', ['pintar', 'giat', 'cepat'], 'rajin ↔ malas'],
        ['Lawan kata "tinggi" adalah ...', 'pendek', ['panjang', 'besar', 'kurus'], 'tinggi ↔ pendek'], ['Lawan kata "senang" adalah ...', 'sedih', ['gembira', 'marah', 'takut'], 'senang ↔ sedih'],
        ['Lawan kata "buka" adalah ...', 'tutup', ['masuk', 'keluar', 'kunci'], 'buka ↔ tutup'], ['Lawan kata "bersih" adalah ...', 'kotor', ['rapi', 'basah', 'wangi'], 'bersih ↔ kotor'],
        ['Lawan kata "cepat" adalah ...', 'lambat', ['kencang', 'jauh', 'dekat'], 'cepat ↔ lambat'], ['Lawan kata "berat" adalah ...', 'ringan', ['keras', 'besar', 'kuat'], 'berat ↔ ringan']
      ])
    ],
    3: [
      bankTopic('b3-sinonim', 'Sinonim (persamaan kata)', '🤝', { t: 'Kata yang artinya sama', b: 'Sinonim adalah kata berbeda yang artinya sama atau mirip. Contoh: pandai = pintar, gembira = senang.' }, [
        ['Sinonim "pandai" adalah ...', 'pintar', ['bodoh', 'rajin', 'malas'], 'pandai = pintar'], ['Sinonim "gembira" adalah ...', 'senang', ['sedih', 'marah', 'kecewa'], 'gembira = senang'],
        ['Sinonim "indah" adalah ...', 'cantik', ['jelek', 'kotor', 'rusak'], 'indah = cantik/elok'], ['Sinonim "besar" adalah ...', 'raksasa', ['mungil', 'kecil', 'sempit'], 'besar ≈ raksasa'],
        ['Sinonim "cepat" adalah ...', 'kilat', ['pelan', 'lambat', 'lama'], 'cepat ≈ kilat'], ['Sinonim "ayah" adalah ...', 'bapak', ['ibu', 'kakak', 'paman'], 'ayah = bapak'],
        ['Sinonim "sekolah" adalah ...', 'madrasah', ['rumah', 'pasar', 'kantor'], 'Madrasah artinya sekolah.'], ['Sinonim "melihat" adalah ...', 'menatap', ['mendengar', 'mencium', 'meraba'], 'melihat ≈ menatap'],
        ['Sinonim "hadiah" adalah ...', 'kado', ['hukuman', 'utang', 'harga'], 'hadiah = kado'], ['Sinonim "berani" adalah ...', 'gagah', ['takut', 'penakut', 'ragu'], 'berani ≈ gagah']
      ]),
      bankTopic('b3-antonim', 'Antonim (lawan kata)', '↔️', { t: 'Kata yang artinya berlawanan', b: 'Antonim adalah lawan kata. Contoh: jujur ↔ bohong, mudah ↔ sulit.' }, [
        ['Antonim "jujur" adalah ...', 'bohong', ['benar', 'baik', 'setia'], 'jujur ↔ bohong'], ['Antonim "mudah" adalah ...', 'sulit', ['gampang', 'ringan', 'cepat'], 'mudah ↔ sulit'],
        ['Antonim "kaya" adalah ...', 'miskin', ['makmur', 'pelit', 'hemat'], 'kaya ↔ miskin'], ['Antonim "naik" adalah ...', 'turun', ['tinggi', 'atas', 'loncat'], 'naik ↔ turun'],
        ['Antonim "terang" adalah ...', 'gelap', ['cerah', 'silau', 'putih'], 'terang ↔ gelap'], ['Antonim "datang" adalah ...', 'pergi', ['tiba', 'sampai', 'pulang'], 'datang ↔ pergi'],
        ['Antonim "lebar" adalah ...', 'sempit', ['luas', 'panjang', 'besar'], 'lebar ↔ sempit'], ['Antonim "awal" adalah ...', 'akhir', ['mulai', 'depan', 'pertama'], 'awal ↔ akhir'],
        ['Antonim "maju" adalah ...', 'mundur', ['jalan', 'lari', 'depan'], 'maju ↔ mundur'], ['Antonim "baru" adalah ...', 'lama', ['segar', 'modern', 'bagus'], 'baru ↔ lama']
      ])
    ],
    4: [
      bankTopic('b4-baku', 'Kata baku', '📘', { t: 'Kata baku = sesuai KBBI', b: 'Kata baku adalah kata yang ditulis sesuai kaidah bahasa Indonesia (KBBI). Contoh: apotek (bukan apotik), nasihat (bukan nasehat).' }, [
        ['Kata baku yang benar adalah ...', 'apotek', ['apotik', 'apotike', 'apoteik'], 'Yang baku: apotek.'], ['Kata baku yang benar adalah ...', 'nasihat', ['nasehat', 'naseat', 'nasiat'], 'Yang baku: nasihat.'],
        ['Kata baku yang benar adalah ...', 'karier', ['karir', 'kariir', 'carier'], 'Yang baku: karier.'], ['Kata baku yang benar adalah ...', 'sekadar', ['sekedar', 'sakadar', 'sekadarnya'], 'Yang baku: sekadar.'],
        ['Kata baku yang benar adalah ...', 'risiko', ['resiko', 'risico', 'resico'], 'Yang baku: risiko.'], ['Kata baku yang benar adalah ...', 'jadwal', ['jadual', 'jadwel', 'jatwal'], 'Yang baku: jadwal.'],
        ['Kata baku yang benar adalah ...', 'praktik', ['praktek', 'prakteik', 'praktis'], 'Yang baku: praktik.'], ['Kata baku yang benar adalah ...', 'antre', ['antri', 'ngantri', 'antrian'], 'Yang baku: antre.'],
        ['Kata baku yang benar adalah ...', 'ijazah', ['ijasah', 'ijazha', 'izajah'], 'Yang baku: ijazah.'], ['Kata baku yang benar adalah ...', 'cabai', ['cabe', 'cabay', 'cabei'], 'Yang baku: cabai.'],
        ['Kata baku yang benar adalah ...', 'kualitas', ['kwalitas', 'qualitas', 'kualitet'], 'Yang baku: kualitas.'], ['Kata baku yang benar adalah ...', 'objek', ['obyek', 'objeck', 'obejk'], 'Yang baku: objek.']
      ]),
      bankTopic('b4-paragraf', 'Ide pokok paragraf', '🧾', { t: 'Mencari ide pokok', b: 'Ide pokok adalah inti paragraf. Biasanya ada di kalimat pertama atau terakhir. Kalimat lain menjelaskan ide pokok itu.' }, [
        ['"Kebersihan kelas harus dijaga. Setiap hari kami piket. Ada yang menyapu, ada yang menghapus papan tulis." Ide pokoknya adalah ...', 'menjaga kebersihan kelas', ['menyapu lantai', 'menghapus papan tulis', 'jadwal pelajaran'], 'Kalimat pertama berisi inti: kebersihan kelas harus dijaga.'],
        ['"Sayuran baik untuk tubuh. Wortel baik untuk mata. Bayam membuat tubuh kuat." Ide pokoknya adalah ...', 'manfaat sayuran', ['wortel itu oranye', 'cara memasak bayam', 'harga sayuran'], 'Semua kalimat menjelaskan manfaat sayuran.'],
        ['"Pagi itu hujan deras. Jalanan banjir. Akhirnya Ken terlambat ke sekolah." Ide pokoknya adalah ...', 'Ken terlambat karena hujan', ['jalan raya', 'Ken suka hujan', 'cara ke sekolah'], 'Inti cerita ada di kalimat terakhir.'],
        ['Kalimat yang berisi ide pokok disebut kalimat ...', 'utama', ['penjelas', 'tanya', 'seru'], 'Kalimat utama berisi ide pokok.'],
        ['Kalimat yang menjelaskan ide pokok disebut kalimat ...', 'penjelas', ['utama', 'perintah', 'langsung'], 'Kalimat penjelas mendukung ide pokok.'],
        ['Paragraf yang ide pokoknya di awal disebut paragraf ...', 'deduktif', ['induktif', 'campuran', 'naratif'], 'Deduktif: ide pokok di awal.'],
        ['Paragraf yang ide pokoknya di akhir disebut paragraf ...', 'induktif', ['deduktif', 'campuran', 'deskriptif'], 'Induktif: ide pokok di akhir.'],
        ['"Indonesia kaya budaya. Ada tari Saman, batik, dan wayang." Ide pokoknya adalah ...', 'kekayaan budaya Indonesia', ['tari Saman', 'cara membatik', 'cerita wayang'], 'Kalimat pertama adalah ide pokok.']
      ])
    ],
    5: [
      bankTopic('b5-imbuhan', 'Imbuhan (me-, di-, ber-)', '🧱', { t: 'Imbuhan mengubah makna', b: 'me- (aktif): menulis. di- (pasif): ditulis. ber-: bermain, bersepeda. me- + sapu = menyapu; me- + pukul = memukul.' }, [
        ['me- + sapu menjadi ...', 'menyapu', ['mensapu', 'mesapu', 'mengsapu'], 'Huruf s luluh: menyapu.'], ['me- + pukul menjadi ...', 'memukul', ['mempukul', 'mepukul', 'menpukul'], 'Huruf p luluh: memukul.'],
        ['me- + tulis menjadi ...', 'menulis', ['mentulis', 'metulis', 'mengtulis'], 'Huruf t luluh: menulis.'], ['me- + kirim menjadi ...', 'mengirim', ['menkirim', 'mekirim', 'mengkirim'], 'Huruf k luluh: mengirim.'],
        ['me- + baca menjadi ...', 'membaca', ['memaca', 'menbaca', 'mebaca'], 'Huruf b tidak luluh: membaca.'], ['Kalimat pasif: "Surat itu ... oleh Ani."', 'ditulis', ['menulis', 'tertulis', 'tulisan'], 'Pasif memakai di-.'],
        ['"Adik ... sepeda di taman." Kata yang tepat adalah ...', 'bersepeda', ['menyepeda', 'disepeda', 'sepedaan'], 'ber- + sepeda = bersepeda (mengendarai sepeda).'],
        ['Kata "terjatuh" memakai imbuhan ...', 'ter-', ['me-', 'di-', 'ber-'], 'ter- menyatakan tidak sengaja.'], ['Kata "kebersihan" memakai imbuhan ...', 'ke-an', ['ber-', 'pe-an', 'me-kan'], 'ke- + bersih + -an.'],
        ['me- + ambil + -kan menjadi ...', 'mengambilkan', ['meambilkan', 'menambilkan', 'mengambilan'], 'Kata dasar huruf vokal → meng-.']
      ]),
      bankTopic('b5-kalimat', 'Kalimat efektif', '🎯', { t: 'Kalimat yang jelas & hemat', b: 'Kalimat efektif tidak boros kata dan mudah dipahami. "Para siswa-siswa" boros, yang benar "para siswa".' }, [
        ['Kalimat efektif adalah ...', 'Para siswa berbaris di lapangan.', ['Para siswa-siswa berbaris di lapangan.', 'Para siswa-siswa sedang berbaris-baris.', 'Siswa-siswa para berbaris.'], '"Para" sudah jamak, jangan diulang.'],
        ['Kalimat efektif adalah ...', 'Kami naik ke lantai dua.', ['Kami naik ke atas lantai dua.', 'Kami naik ke atas ke lantai dua.', 'Kami naik-naik ke atas.'], '"Naik" pasti ke atas; "ke atas" boros.'],
        ['Kalimat efektif adalah ...', 'Ibu membeli buah di pasar.', ['Ibu membeli buah-buahan di pasar-pasar.', 'Ibu dia membeli buah di pasar.', 'Ibu membelikan buah di pasar itu yang.'], 'Hemat dan jelas.'],
        ['Kalimat efektif adalah ...', 'Sejak pagi adik menangis.', ['Sejak dari pagi adik menangis.', 'Sejak dari pagi tadi adik menangis-nangis.', 'Dari sejak pagi adik menangis.'], '"Sejak" dan "dari" artinya sama; pakai salah satu.'],
        ['Kalimat efektif adalah ...', 'Banyak warga datang ke acara itu.', ['Banyak warga-warga datang ke acara itu.', 'Banyak para warga datang ke acara itu.', 'Warga banyak-banyak datang ke acara.'], '"Banyak" sudah jamak.'],
        ['Kalimat efektif adalah ...', 'Kita harus saling membantu.', ['Kita harus saling bantu-membantu.', 'Kita harus saling tolong-menolong membantu.', 'Kita saling harus membantu.'], '"Saling" + bentuk ulang = boros.'],
        ['Kalimat efektif adalah ...', 'Dia mundur dari lomba.', ['Dia mundur ke belakang dari lomba.', 'Dia mundur kembali ke belakang.', 'Dia mundur ke belakang lagi.'], '"Mundur" pasti ke belakang.'],
        ['Kalimat efektif adalah ...', 'Rapat dimulai pukul 08.00.', ['Rapat dimulai pada pukul jam 08.00.', 'Rapat dimulai jam pukul 08.00.', 'Rapat mulai dimulai pukul 08.00.'], '"Pukul" dan "jam" jangan dipakai bersamaan.']
      ])
    ],
    6: [
      bankTopic('b6-peribahasa', 'Arti peribahasa', '🪶', { t: 'Peribahasa = nasihat singkat', b: 'Peribahasa adalah kalimat kiasan yang punya arti tertentu. "Rajin pangkal pandai" artinya kalau rajin belajar, kita akan pandai.' }, [
        ['"Rajin pangkal pandai" artinya ...', 'rajin belajar membuat pandai', ['pandai itu bawaan lahir', 'rajin itu melelahkan', 'pandai tidak perlu rajin'], 'Kerajinan adalah awal kepandaian.'],
        ['"Bagai air di daun talas" artinya ...', 'tidak punya pendirian', ['sangat rajin', 'selalu jujur', 'sangat kuat'], 'Air di daun talas selalu bergerak, mudah berubah.'],
        ['"Berakit-rakit ke hulu, berenang-renang ke tepian" artinya ...', 'bersusah dahulu, bersenang kemudian', ['senang dulu baru susah', 'suka berenang', 'pandai membuat rakit'], 'Kerja keras dulu, hasilnya nanti.'],
        ['"Air beriak tanda tak dalam" artinya ...', 'orang yang banyak bicara biasanya kurang ilmunya', ['air sungai itu dangkal', 'orang pendiam itu sombong', 'air tenang itu berbahaya'], 'Banyak omong belum tentu berilmu.'],
        ['"Sedikit demi sedikit, lama-lama menjadi bukit" artinya ...', 'usaha kecil yang rutin akan jadi besar', ['bukit itu tinggi', 'jangan menabung', 'semua harus cepat'], 'Seperti menabung tiap hari.'],
        ['"Seperti katak dalam tempurung" artinya ...', 'pengetahuannya sempit', ['suka melompat', 'sangat pintar', 'senang bersembunyi'], 'Tidak tahu dunia luar.'],
        ['"Tong kosong nyaring bunyinya" artinya ...', 'orang bodoh biasanya banyak bicara', ['tong harus diisi', 'suara keras itu bagus', 'orang pintar pendiam'], 'Mirip "air beriak tanda tak dalam".'],
        ['"Ada gula ada semut" artinya ...', 'di tempat yang menguntungkan, banyak orang datang', ['semut suka gula', 'jangan menyimpan gula', 'gula itu manis'], 'Tempat rezeki didatangi banyak orang.'],
        ['"Bersatu kita teguh, bercerai kita runtuh" artinya ...', 'persatuan membuat kuat', ['berpisah itu baik', 'teguh itu keras', 'runtuh itu jatuh'], 'Bersama-sama kita kuat.']
      ]),
      bankTopic('b6-teks', 'Jenis teks', '📰', { t: 'Mengenal jenis teks', b: 'Teks narasi = cerita. Teks eksplanasi = menjelaskan proses (misal: terjadinya hujan). Teks persuasi = mengajak. Teks prosedur = langkah-langkah.' }, [
        ['Teks yang berisi langkah-langkah membuat sesuatu disebut teks ...', 'prosedur', ['narasi', 'persuasi', 'eksplanasi'], 'Prosedur = urutan langkah.'],
        ['Teks yang mengajak pembaca disebut teks ...', 'persuasi', ['prosedur', 'narasi', 'deskripsi'], 'Persuasi = membujuk/mengajak.'],
        ['Teks tentang proses terjadinya hujan termasuk teks ...', 'eksplanasi', ['narasi', 'persuasi', 'prosedur'], 'Eksplanasi menjelaskan proses alam.'],
        ['Teks yang menceritakan pengalaman disebut teks ...', 'narasi', ['prosedur', 'eksplanasi', 'persuasi'], 'Narasi = cerita berurutan.'],
        ['Teks yang menggambarkan sesuatu secara rinci disebut teks ...', 'deskripsi', ['prosedur', 'persuasi', 'eksplanasi'], 'Deskripsi = gambaran rinci.'],
        ['"Ayo buang sampah pada tempatnya!" termasuk kalimat ...', 'ajakan', ['berita', 'tanya', 'penjelasan'], 'Diawali "Ayo" = ajakan.'],
        ['Iklan biasanya termasuk teks ...', 'persuasi', ['prosedur', 'eksplanasi', 'narasi'], 'Iklan membujuk orang membeli.'],
        ['Resep membuat nasi goreng termasuk teks ...', 'prosedur', ['narasi', 'eksplanasi', 'deskripsi'], 'Resep berisi langkah-langkah.']
      ])
    ]
  };

  const IPAS = {
    1: [bankTopic('i1-tubuh', 'Tubuh & panca indra', '👀', { t: 'Lima indra kita', b: 'Mata untuk melihat, telinga untuk mendengar, hidung untuk mencium, lidah untuk mengecap rasa, kulit untuk meraba.' }, [
      ['Kita melihat dengan ...', 'mata 👀', ['telinga 👂', 'hidung 👃', 'lidah 👅'], 'Mata untuk melihat.'], ['Kita mendengar dengan ...', 'telinga 👂', ['mata 👀', 'tangan ✋', 'kaki 🦶'], 'Telinga untuk mendengar.'],
      ['Kita mencium bau dengan ...', 'hidung 👃', ['mata 👀', 'mulut 👄', 'telinga 👂'], 'Hidung untuk mencium.'], ['Rasa manis dikecap oleh ...', 'lidah 👅', ['gigi 🦷', 'hidung 👃', 'kulit ✋'], 'Lidah merasakan manis, asin, asam, pahit.'],
      ['Panas dan dingin dirasakan oleh ...', 'kulit', ['mata', 'telinga', 'rambut'], 'Kulit adalah indra peraba.'], ['Berapa jumlah panca indra?', '5', ['3', '4', '6'], 'Panca artinya lima.'],
      ['Agar gigi sehat, kita harus ...', 'menggosok gigi', ['makan permen terus', 'tidak minum', 'tidur siang'], 'Gosok gigi pagi dan sebelum tidur.'], ['Kita berjalan menggunakan ...', 'kaki 🦶', ['tangan ✋', 'kepala', 'perut'], 'Kaki untuk berjalan.']
    ])],
    2: [bankTopic('i2-hewan', 'Hewan & tumbuhan', '🐄', { t: 'Makhluk hidup di sekitar kita', b: 'Hewan dan tumbuhan adalah makhluk hidup: butuh makan, minum, tumbuh, dan berkembang biak. Sapi makan rumput, kucing makan ikan.' }, [
      ['🐄 Sapi makan ...', 'rumput', ['daging', 'ikan', 'serangga'], 'Sapi pemakan tumbuhan (herbivora).'], ['🐟 Ikan hidup di ...', 'air', ['darat', 'pohon', 'gua'], 'Ikan bernapas di air.'],
      ['🐔 Ayam berkembang biak dengan ...', 'bertelur', ['melahirkan', 'membelah diri', 'tunas'], 'Ayam bertelur.'], ['🐈 Kucing berkembang biak dengan ...', 'melahirkan', ['bertelur', 'tunas', 'biji'], 'Kucing melahirkan anaknya.'],
      ['Tumbuhan membutuhkan ... agar tumbuh', 'air dan cahaya matahari', ['permen', 'gelap terus', 'plastik'], 'Tumbuhan butuh air, cahaya, dan udara.'], ['Bagian tumbuhan yang menyerap air adalah ...', 'akar', ['daun', 'bunga', 'buah'], 'Akar menyerap air dari tanah.'],
      ['Hewan yang bisa terbang adalah ...', 'burung 🐦', ['kucing 🐈', 'ikan 🐟', 'sapi 🐄'], 'Burung punya sayap.'], ['🐸 Katak bisa hidup di ...', 'air dan darat', ['hanya udara', 'hanya pohon', 'gurun'], 'Katak hewan amfibi.']
    ])],
    3: [bankTopic('i3-wujud', 'Wujud benda & perubahannya', '🧊', { t: 'Padat, cair, gas', b: 'Batu itu padat, air itu cair, udara itu gas. Es mencair jadi air (mencair). Air dipanaskan jadi uap (menguap). Air didinginkan jadi es (membeku).' }, [
      ['Es batu berwujud ...', 'padat', ['cair', 'gas', 'uap'], 'Es bentuknya tetap: padat.'], ['Es yang berubah menjadi air disebut ...', 'mencair', ['membeku', 'menguap', 'mengembun'], 'Padat → cair = mencair.'],
      ['Air yang dimasak lama-lama berkurang karena ...', 'menguap', ['membeku', 'mencair', 'menyublim'], 'Cair → gas = menguap.'], ['Air dimasukkan ke freezer menjadi es. Ini disebut ...', 'membeku', ['mencair', 'menguap', 'mengembun'], 'Cair → padat = membeku.'],
      ['Titik air di luar gelas es disebut ...', 'mengembun', ['menguap', 'mencair', 'membeku'], 'Uap udara jadi cair = mengembun.'], ['Kapur barus lama-lama habis karena ...', 'menyublim', ['mencair', 'membeku', 'mengembun'], 'Padat → gas langsung = menyublim.'],
      ['Contoh benda gas adalah ...', 'udara dalam balon', ['batu', 'susu', 'kayu'], 'Udara termasuk gas.'], ['Benda cair bentuknya ...', 'mengikuti wadahnya', ['selalu tetap', 'selalu bulat', 'tidak punya berat'], 'Air di gelas berbentuk seperti gelas.']
    ])],
    4: [
      bankTopic('i4-tumbuhan', 'Bagian tumbuhan & fotosintesis', '🌿', { t: 'Dapur tumbuhan', b: 'Daun adalah "dapur" tumbuhan. Di daun terjadi fotosintesis: tumbuhan membuat makanan dari air, karbon dioksida, dan cahaya matahari, lalu menghasilkan oksigen.' }, [
        ['Fotosintesis terjadi di bagian ...', 'daun', ['akar', 'batang', 'bunga'], 'Daun mengandung klorofil.'], ['Zat hijau daun disebut ...', 'klorofil', ['oksigen', 'nektar', 'serbuk sari'], 'Klorofil membuat daun hijau.'],
        ['Fotosintesis menghasilkan ... dan oksigen', 'makanan (glukosa)', ['karbon dioksida', 'air laut', 'garam'], 'Hasilnya glukosa + oksigen.'], ['Fotosintesis membutuhkan cahaya ...', 'matahari', ['bulan', 'lampu senter saja', 'bintang'], 'Energi utama dari matahari.'],
        ['Bagian yang mengangkut air dari akar ke daun adalah ...', 'batang', ['bunga', 'buah', 'biji'], 'Batang menjadi jalur pengangkutan.'], ['Bagian tumbuhan untuk berkembang biak adalah ...', 'bunga', ['akar', 'daun', 'batang'], 'Bunga menghasilkan biji.'],
        ['Gas yang diserap tumbuhan saat fotosintesis adalah ...', 'karbon dioksida', ['oksigen', 'nitrogen', 'helium'], 'CO₂ diserap, O₂ dilepas.']
      ]),
      bankTopic('i4-gaya', 'Gaya & gerak', '🧲', { t: 'Gaya = tarikan atau dorongan', b: 'Menendang bola = dorongan. Menarik laci = tarikan. Gaya bisa mengubah gerak, arah, dan bentuk benda. Magnet menarik benda dari besi.' }, [
        ['Menendang bola adalah contoh gaya ...', 'dorong', ['tarik', 'magnet', 'gesek'], 'Bola didorong kaki.'], ['Membuka laci adalah contoh gaya ...', 'tarik', ['dorong', 'pegas', 'listrik'], 'Laci ditarik.'],
        ['Buah jatuh dari pohon karena gaya ...', 'gravitasi', ['magnet', 'otot', 'pegas'], 'Gravitasi bumi menarik ke bawah.'], ['Magnet dapat menarik ...', 'paku besi', ['kertas', 'kayu', 'plastik'], 'Magnet menarik benda dari besi.'],
        ['Sepeda direm bisa berhenti karena gaya ...', 'gesek', ['magnet', 'gravitasi', 'listrik'], 'Rem bergesekan dengan roda.'], ['Plastisin ditekan berubah bentuk. Artinya gaya dapat mengubah ...', 'bentuk benda', ['warna benda', 'nama benda', 'bau benda'], 'Gaya mengubah bentuk.'],
        ['Kutub magnet yang sama jika didekatkan akan ...', 'tolak-menolak', ['tarik-menarik', 'menempel', 'meleleh'], 'Kutub sejenis saling menolak.']
      ])
    ],
    5: [
      bankTopic('i5-organ', 'Organ pernapasan & pencernaan', '🫁', { t: 'Perjalanan udara & makanan', b: 'Udara: hidung → tenggorokan → paru-paru. Makanan: mulut → kerongkongan → lambung → usus halus → usus besar.' }, [
        ['Tempat pertukaran oksigen dan karbon dioksida adalah ...', 'paru-paru', ['lambung', 'jantung', 'ginjal'], 'Di alveolus paru-paru.'], ['Makanan dicerna pertama kali di ...', 'mulut', ['lambung', 'usus', 'hati'], 'Gigi dan air liur mulai mencerna.'],
        ['Sari makanan diserap di ...', 'usus halus', ['usus besar', 'lambung', 'kerongkongan'], 'Usus halus menyerap sari makanan.'], ['Lambung menghasilkan ...', 'asam lambung', ['air liur', 'empedu', 'oksigen'], 'Asam lambung membunuh kuman.'],
        ['Urutan saluran pencernaan yang benar adalah ...', 'mulut – kerongkongan – lambung – usus halus – usus besar', ['mulut – lambung – kerongkongan – usus besar – usus halus', 'lambung – mulut – usus halus – kerongkongan – usus besar', 'mulut – usus halus – lambung – kerongkongan – usus besar'], 'Ikuti jalan makanan dari atas ke bawah.'],
        ['Saat kita bernapas, udara yang dikeluarkan banyak mengandung ...', 'karbon dioksida', ['oksigen', 'nitrogen murni', 'uap besi'], 'Oksigen dipakai, CO₂ dibuang.'], ['Penyerapan air terjadi di ...', 'usus besar', ['mulut', 'lambung', 'kerongkongan'], 'Usus besar menyerap air.']
      ]),
      bankTopic('i5-ekosistem', 'Ekosistem & rantai makanan', '🦅', { t: 'Siapa makan siapa?', b: 'Rantai makanan: rumput → belalang → katak → ular → elang. Tumbuhan = produsen. Hewan = konsumen. Jamur & bakteri = pengurai.' }, [
        ['Dalam rantai makanan, tumbuhan berperan sebagai ...', 'produsen', ['konsumen I', 'pengurai', 'predator'], 'Tumbuhan membuat makanan sendiri.'], ['Rumput → belalang → katak. Belalang adalah ...', 'konsumen I', ['produsen', 'konsumen II', 'pengurai'], 'Pemakan produsen = konsumen I.'],
        ['Organisme yang menguraikan sisa makhluk mati adalah ...', 'jamur dan bakteri', ['elang', 'rumput', 'sapi'], 'Pengurai = dekomposer.'], ['Hewan pemakan daging disebut ...', 'karnivora', ['herbivora', 'omnivora', 'produsen'], 'Karnivora = pemakan daging.'],
        ['Hewan pemakan tumbuhan dan daging disebut ...', 'omnivora', ['karnivora', 'herbivora', 'pengurai'], 'Contoh: ayam, manusia.'], ['Jika ular punah, jumlah tikus akan ...', 'bertambah', ['berkurang', 'tetap', 'punah juga'], 'Pemangsanya hilang, tikus makin banyak.'],
        ['Contoh ekosistem buatan adalah ...', 'sawah', ['hutan hujan', 'laut', 'gurun'], 'Sawah dibuat manusia.']
      ])
    ],
    6: [
      bankTopic('i6-tatasurya', 'Tata surya', '🪐', { t: 'Keluarga matahari', b: 'Tata surya punya 8 planet: Merkurius, Venus, Bumi, Mars, Yupiter, Saturnus, Uranus, Neptunus. Matahari adalah bintang pusat tata surya.' }, [
        ['Pusat tata surya adalah ...', 'matahari', ['bumi', 'bulan', 'Yupiter'], 'Semua planet mengelilingi matahari.'], ['Planet terdekat dengan matahari adalah ...', 'Merkurius', ['Venus', 'Bumi', 'Mars'], 'Urutan pertama: Merkurius.'],
        ['Planet terbesar adalah ...', 'Yupiter', ['Saturnus', 'Bumi', 'Neptunus'], 'Yupiter paling besar.'], ['Planet yang punya cincin paling terkenal adalah ...', 'Saturnus', ['Mars', 'Venus', 'Merkurius'], 'Cincin Saturnus terlihat jelas.'],
        ['Planet merah adalah ...', 'Mars', ['Venus', 'Yupiter', 'Uranus'], 'Mars tampak kemerahan.'], ['Bumi berputar pada porosnya disebut ...', 'rotasi', ['revolusi', 'gerhana', 'orbit'], 'Rotasi menyebabkan siang & malam.'],
        ['Bumi mengelilingi matahari disebut ...', 'revolusi', ['rotasi', 'gravitasi', 'presesi'], 'Revolusi butuh ±365 hari.'], ['Satelit alami bumi adalah ...', 'bulan', ['matahari', 'Mars', 'meteor'], 'Bulan mengelilingi bumi.'],
        ['Jumlah planet dalam tata surya adalah ...', '8', ['7', '9', '10'], 'Sejak 2006, Pluto disebut planet kerdil.']
      ]),
      bankTopic('i6-listrik', 'Listrik & rangkaian', '💡', { t: 'Arus listrik', b: 'Listrik mengalir dalam rangkaian tertutup. Rangkaian seri: satu jalur (satu lampu mati, semua mati). Rangkaian paralel: banyak jalur (satu mati, lainnya tetap menyala).' }, [
        ['Benda yang dapat menghantarkan listrik disebut ...', 'konduktor', ['isolator', 'magnet', 'baterai'], 'Contoh: tembaga, besi.'], ['Benda yang tidak menghantarkan listrik disebut ...', 'isolator', ['konduktor', 'kabel', 'sakelar'], 'Contoh: plastik, karet, kayu.'],
        ['Rangkaian lampu di rumah umumnya rangkaian ...', 'paralel', ['seri', 'tunggal', 'terbuka'], 'Satu lampu mati, lainnya tetap menyala.'], ['Dalam rangkaian seri, jika satu lampu putus maka ...', 'semua lampu padam', ['lampu lain lebih terang', 'tidak berpengaruh', 'baterai meledak'], 'Hanya ada satu jalur.'],
        ['Alat untuk memutus dan menyambung arus listrik adalah ...', 'sakelar', ['baterai', 'bohlam', 'kabel'], 'Sakelar = saklar on/off.'], ['Contoh konduktor adalah ...', 'tembaga', ['karet', 'plastik', 'kain'], 'Kabel listrik berisi tembaga.'],
        ['Sumber energi listrik pada senter adalah ...', 'baterai', ['bohlam', 'kaca', 'sakelar'], 'Baterai menyimpan energi listrik.']
      ]),
      bankTopic('i6-indonesia', 'Mengenal Indonesia', '🇮🇩', { t: 'Negeri kepulauan', b: 'Indonesia adalah negara kepulauan dengan 38 provinsi. Ibu kota negara sedang dipindahkan ke Ibu Kota Nusantara (IKN) di Kalimantan Timur.' }, [
        ['Indonesia merdeka pada tanggal ...', '17 Agustus 1945', ['1 Juni 1945', '28 Oktober 1928', '20 Mei 1908'], 'Proklamasi 17 Agustus 1945.'], ['Lambang negara Indonesia adalah ...', 'Garuda Pancasila', ['Banteng', 'Bintang', 'Padi dan kapas'], 'Garuda Pancasila.'],
        ['Semboyan bangsa Indonesia adalah ...', 'Bhinneka Tunggal Ika', ['Tut Wuri Handayani', 'Jalesveva Jayamahe', 'Gotong royong'], 'Artinya berbeda-beda tetapi tetap satu.'], ['Pulau terbesar di Indonesia (wilayah Indonesia) adalah ...', 'Kalimantan', ['Jawa', 'Bali', 'Madura'], 'Kalimantan (bagian Indonesia) paling luas; Papua juga besar.'],
        ['Tari Saman berasal dari ...', 'Aceh', ['Bali', 'Papua', 'Jawa Barat'], 'Tari Saman dari Aceh.'], ['Rumah adat Gadang berasal dari ...', 'Sumatra Barat', ['Jawa Tengah', 'Sulawesi Selatan', 'Kalimantan Barat'], 'Rumah Gadang khas Minangkabau.'],
        ['Hari Sumpah Pemuda diperingati setiap tanggal ...', '28 Oktober', ['17 Agustus', '2 Mei', '10 November'], 'Sumpah Pemuda 1928.'], ['Hari Pendidikan Nasional diperingati setiap tanggal ...', '2 Mei', ['21 April', '1 Juni', '10 November'], 'Hari lahir Ki Hajar Dewantara.']
      ])
    ]
  };

  const EN = {
    1: [
      bankTopic('e1-colors', 'Colors', '🎨', { t: 'Warna dalam bahasa Inggris', b: 'red = merah, blue = biru, green = hijau, yellow = kuning, white = putih, black = hitam, orange = oranye, pink = merah muda.' }, [
        ['🍎 The apple is ...', 'red', ['blue', 'green', 'black'], 'Apel merah = red.'], ['🌊 The sea is ...', 'blue', ['red', 'yellow', 'pink'], 'Laut biru = blue.'],
        ['🌿 The leaf is ...', 'green', ['white', 'blue', 'red'], 'Daun hijau = green.'], ['🍌 The banana is ...', 'yellow', ['black', 'green', 'pink'], 'Pisang kuning = yellow.'],
        ['☁️ The cloud is ...', 'white', ['black', 'red', 'orange'], 'Awan putih = white.'], ['"Hitam" in English is ...', 'black', ['white', 'brown', 'blue'], 'hitam = black.'],
        ['🍊 The orange is ...', 'orange', ['purple', 'blue', 'grey'], 'Jeruk = orange (oranye).'], ['"Merah muda" in English is ...', 'pink', ['red', 'purple', 'brown'], 'merah muda = pink.']
      ], 'en'),
      bankTopic('e1-numbers', 'Numbers 1–10', '🔟', { t: 'Angka dalam bahasa Inggris', b: 'one, two, three, four, five, six, seven, eight, nine, ten.' }, [
        ['3 in English is ...', 'three', ['two', 'four', 'tree'], '3 = three.'], ['5 in English is ...', 'five', ['four', 'six', 'nine'], '5 = five.'],
        ['"seven" is number ...', '7', ['6', '8', '11'], 'seven = 7.'], ['10 in English is ...', 'ten', ['nine', 'eight', 'one'], '10 = ten.'],
        ['🐱🐱 How many cats? ', 'two', ['one', 'three', 'four'], 'Ada 2 kucing = two.'], ['🍓🍓🍓🍓 How many strawberries?', 'four', ['five', 'three', 'two'], '4 = four.'],
        ['"eight" is number ...', '8', ['3', '6', '9'], 'eight = 8.'], ['1 in English is ...', 'one', ['won', 'ten', 'two'], '1 = one.']
      ], 'en')
    ],
    2: [
      bankTopic('e2-animals', 'Animals', '🐶', { t: 'Hewan dalam bahasa Inggris', b: 'cat = kucing, dog = anjing, bird = burung, fish = ikan, cow = sapi, chicken = ayam, horse = kuda, elephant = gajah.' }, [
        ['🐶 This is a ...', 'dog', ['cat', 'cow', 'duck'], 'dog = anjing.'], ['🐱 This is a ...', 'cat', ['dog', 'rat', 'bat'], 'cat = kucing.'],
        ['🐦 This is a ...', 'bird', ['fish', 'frog', 'bee'], 'bird = burung.'], ['🐄 This is a ...', 'cow', ['horse', 'goat', 'pig'], 'cow = sapi.'],
        ['🐴 This is a ...', 'horse', ['house', 'cow', 'mouse'], 'horse = kuda.'], ['"Gajah" in English is ...', 'elephant', ['tiger', 'lion', 'monkey'], 'gajah = elephant.'],
        ['🐒 This is a ...', 'monkey', ['donkey', 'money', 'mouse'], 'monkey = monyet.'], ['"Ikan" in English is ...', 'fish', ['dish', 'frog', 'bird'], 'ikan = fish.']
      ], 'en'),
      bankTopic('e2-fruits', 'Fruits & food', '🍉', { t: 'Buah & makanan', b: 'apple = apel, banana = pisang, mango = mangga, watermelon = semangka, grape = anggur, rice = nasi, bread = roti, milk = susu.' }, [
        ['🍉 This is a ...', 'watermelon', ['melon', 'mango', 'lemon'], 'watermelon = semangka.'], ['🥭 This is a ...', 'mango', ['melon', 'orange', 'grape'], 'mango = mangga.'],
        ['🍇 These are ...', 'grapes', ['apples', 'cherries', 'lemons'], 'grapes = anggur.'], ['"Nasi" in English is ...', 'rice', ['bread', 'noodle', 'egg'], 'nasi = rice.'],
        ['🥛 This is ...', 'milk', ['water', 'juice', 'tea'], 'milk = susu.'], ['🍞 This is ...', 'bread', ['rice', 'cake', 'cheese'], 'bread = roti.'],
        ['🥚 This is an ...', 'egg', ['apple', 'orange', 'ice'], 'egg = telur.'], ['"Pisang" in English is ...', 'banana', ['papaya', 'pineapple', 'coconut'], 'pisang = banana.']
      ], 'en')
    ],
    3: [
      bankTopic('e3-body', 'Parts of the body', '🖐️', { t: 'Anggota tubuh', b: 'head = kepala, eye = mata, ear = telinga, nose = hidung, mouth = mulut, hand = tangan, foot = kaki (telapak), hair = rambut.' }, [
        ['👁️ This is an ...', 'eye', ['ear', 'arm', 'egg'], 'eye = mata.'], ['👂 This is an ...', 'ear', ['eye', 'arm', 'eel'], 'ear = telinga.'],
        ['👃 This is a ...', 'nose', ['mouth', 'neck', 'knee'], 'nose = hidung.'], ['✋ This is a ...', 'hand', ['foot', 'head', 'leg'], 'hand = tangan.'],
        ['"Kepala" in English is ...', 'head', ['hair', 'hand', 'heart'], 'kepala = head.'], ['We see with our ...', 'eyes', ['ears', 'hands', 'feet'], 'Kita melihat dengan mata.'],
        ['We hear with our ...', 'ears', ['eyes', 'nose', 'mouth'], 'Kita mendengar dengan telinga.'], ['"Rambut" in English is ...', 'hair', ['head', 'hat', 'chair'], 'rambut = hair.']
      ], 'en'),
      bankTopic('e3-family', 'My family', '👨‍👩‍👧', { t: 'Keluarga', b: 'father = ayah, mother = ibu, brother = saudara laki-laki, sister = saudara perempuan, grandfather = kakek, grandmother = nenek, uncle = paman, aunt = bibi.' }, [
        ['"Ibu" in English is ...', 'mother', ['father', 'sister', 'aunt'], 'ibu = mother.'], ['"Ayah" in English is ...', 'father', ['mother', 'brother', 'uncle'], 'ayah = father.'],
        ['"Nenek" in English is ...', 'grandmother', ['grandfather', 'mother', 'aunt'], 'nenek = grandmother.'], ['My mother\'s brother is my ...', 'uncle', ['aunt', 'cousin', 'grandfather'], 'Saudara laki-laki ibu = paman.'],
        ['My father\'s sister is my ...', 'aunt', ['uncle', 'mother', 'sister'], 'Saudara perempuan ayah = bibi.'], ['"Saudara perempuan" in English is ...', 'sister', ['brother', 'cousin', 'daughter'], 'sister.'],
        ['My uncle\'s child is my ...', 'cousin', ['brother', 'nephew', 'aunt'], 'Anak paman = sepupu = cousin.'], ['"Kakek" in English is ...', 'grandfather', ['grandmother', 'father', 'uncle'], 'kakek = grandfather.']
      ], 'en')
    ],
    4: [
      bankTopic('e4-daily', 'Daily activities', '⏰', { t: 'Kegiatan sehari-hari', b: 'wake up = bangun, take a bath = mandi, have breakfast = sarapan, go to school = berangkat sekolah, study = belajar, sleep = tidur.' }, [
        ['"Bangun tidur" in English is ...', 'wake up', ['sleep', 'sit down', 'go home'], 'wake up.'], ['"Mandi" in English is ...', 'take a bath', ['take a book', 'have lunch', 'brush teeth'], 'take a bath.'],
        ['"Sarapan" in English is ...', 'have breakfast', ['have dinner', 'have lunch', 'have a rest'], 'breakfast = makan pagi.'], ['I ... my teeth every morning.', 'brush', ['wash', 'cook', 'read'], 'brush my teeth = gosok gigi.'],
        ['I go to ... at 6.30 in the morning.', 'school', ['bed', 'sleep', 'dinner'], 'go to school.'], ['We eat ... at night.', 'dinner', ['breakfast', 'lunch', 'snack box'], 'dinner = makan malam.'],
        ['"Tidur" in English is ...', 'sleep', ['sit', 'swim', 'sing'], 'tidur = sleep.'], ['Monday, Tuesday, ..., Thursday', 'Wednesday', ['Friday', 'Sunday', 'Saturday'], 'Senin, Selasa, Rabu (Wednesday), Kamis.']
      ], 'en'),
      bankTopic('e4-days', 'Days & months', '📅', { t: 'Hari & bulan', b: 'Days: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday. Months: January ... December.' }, [
        ['"Jumat" in English is ...', 'Friday', ['Thursday', 'Saturday', 'Monday'], 'Jumat = Friday.'], ['"Minggu" (hari) in English is ...', 'Sunday', ['Monday', 'Saturday', 'Sunny'], 'Minggu = Sunday.'],
        ['The day after Monday is ...', 'Tuesday', ['Sunday', 'Wednesday', 'Thursday'], 'Setelah Senin: Selasa.'], ['There are ... days in a week.', 'seven', ['five', 'six', 'ten'], '7 hari.'],
        ['The first month of the year is ...', 'January', ['June', 'December', 'March'], 'Januari.'], ['Indonesia\'s Independence Day is in ...', 'August', ['April', 'October', 'May'], '17 Agustus.'],
        ['The last month of the year is ...', 'December', ['November', 'January', 'October'], 'Desember.'], ['"Kamis" in English is ...', 'Thursday', ['Tuesday', 'Friday', 'Wednesday'], 'Kamis = Thursday.']
      ], 'en')
    ],
    5: [
      bankTopic('e5-present', 'Simple present tense', '🔁', { t: 'Kebiasaan sehari-hari', b: 'I/You/We/They + kata kerja biasa: I play. He/She/It + kata kerja + s/es: She plays, He watches.' }, [
        ['She ... to school every day.', 'goes', ['go', 'going', 'went'], 'She → goes.'], ['They ... football on Sunday.', 'play', ['plays', 'playing', 'played'], 'They → play.'],
        ['My father ... coffee every morning.', 'drinks', ['drink', 'drinking', 'drank'], 'He → drinks.'], ['I ... rice for lunch.', 'eat', ['eats', 'eating', 'ate'], 'I → eat.'],
        ['He ... TV in the evening.', 'watches', ['watch', 'watchs', 'watching'], 'watch + es → watches.'], ['The cat ... on the sofa.', 'sleeps', ['sleep', 'sleeping', 'slept'], 'It → sleeps.'],
        ['We ... English on Tuesday.', 'study', ['studies', 'studys', 'studying'], 'We → study.'], ['Ken ... his homework every night.', 'does', ['do', 'dos', 'doing'], 'do → does.']
      ], 'en'),
      bankTopic('e5-opposite', 'Adjectives & opposites', '🔀', { t: 'Kata sifat', b: 'big ↔ small, hot ↔ cold, happy ↔ sad, fast ↔ slow, old ↔ new/young, clean ↔ dirty, tall ↔ short.' }, [
        ['The opposite of "big" is ...', 'small', ['tall', 'long', 'fat'], 'big ↔ small.'], ['The opposite of "hot" is ...', 'cold', ['warm', 'sunny', 'dry'], 'hot ↔ cold.'],
        ['The opposite of "happy" is ...', 'sad', ['glad', 'angry', 'funny'], 'happy ↔ sad.'], ['The opposite of "fast" is ...', 'slow', ['quick', 'far', 'near'], 'fast ↔ slow.'],
        ['The opposite of "clean" is ...', 'dirty', ['tidy', 'wet', 'new'], 'clean ↔ dirty.'], ['The opposite of "tall" is ...', 'short', ['long', 'big', 'thin'], 'tall ↔ short.'],
        ['The giraffe is very ... 🦒', 'tall', ['short', 'small', 'slow'], 'Jerapah tinggi = tall.'], ['The opposite of "open" is ...', 'close', ['clean', 'cold', 'come'], 'open ↔ close.']
      ], 'en')
    ],
    6: [
      bankTopic('e6-past', 'Simple past tense', '⏪', { t: 'Kejadian kemarin', b: 'Untuk masa lalu: kata kerja + ed (played, watched) atau bentuk tak beraturan (go → went, eat → ate, see → saw, buy → bought).' }, [
        ['Yesterday I ... to the zoo.', 'went', ['go', 'goes', 'going'], 'go → went.'], ['Last night she ... a movie.', 'watched', ['watch', 'watches', 'watching'], 'watch → watched.'],
        ['We ... fried rice for dinner yesterday.', 'ate', ['eat', 'eats', 'eaten'], 'eat → ate.'], ['He ... a new bag last week.', 'bought', ['buy', 'buys', 'buyed'], 'buy → bought.'],
        ['I ... my grandmother last Sunday.', 'visited', ['visit', 'visits', 'visiting'], 'visit → visited.'], ['They ... a rainbow this morning.', 'saw', ['see', 'sees', 'seen'], 'see → saw.'],
        ['The past form of "write" is ...', 'wrote', ['writed', 'written', 'writes'], 'write → wrote.'], ['The past form of "swim" is ...', 'swam', ['swimmed', 'swum', 'swims'], 'swim → swam.']
      ], 'en'),
      bankTopic('e6-prep', 'Prepositions', '📦', { t: 'Di mana letaknya?', b: 'in = di dalam, on = di atas (menempel), under = di bawah, next to = di sebelah, behind = di belakang, in front of = di depan, between = di antara.' }, [
        ['The book is ... the table. (di atas)', 'on', ['in', 'under', 'behind'], 'di atas meja = on the table.'], ['The cat is ... the box. (di dalam)', 'in', ['on', 'under', 'next to'], 'di dalam = in.'],
        ['The ball is ... the chair. (di bawah)', 'under', ['on', 'in', 'between'], 'di bawah = under.'], ['The bank is ... the school and the market. (di antara)', 'between', ['behind', 'under', 'in'], 'di antara = between.'],
        ['The garden is ... the house. (di belakang)', 'behind', ['in front of', 'on', 'in'], 'di belakang = behind.'], ['I sit ... my friend. (di sebelah)', 'next to', ['under', 'in', 'on'], 'di sebelah = next to.'],
        ['The car is ... the house. (di depan)', 'in front of', ['behind', 'under', 'between'], 'di depan = in front of.'], ['We have English class ... Monday.', 'on', ['in', 'at', 'under'], 'Hari memakai "on".']
      ], 'en')
    ]
  };

  // ---------- BANK SOAL TAMBAHAN v1.10: 150 soal baru per kelas (10 topik × 15 soal) ----------
  MATH[1].push(
    bankTopic('m1-cerita', 'Soal cerita tambah & kurang', '📝', { t: 'Membaca soal cerita', b: 'Cari angkanya, lalu tentukan: bertambah (diberi, membeli, datang) berarti tambah; berkurang (dimakan, pecah, terbang, diberikan) berarti kurang.' }, [
      ['Ken punya 6 kelereng. Seira memberi 3 kelereng lagi. Berapa kelereng Ken sekarang?', '9', ['8', '10', '3'], 'Diberi berarti bertambah: 6 + 3 = 9.'],
      ['Seira punya 9 permen. Sebanyak 4 permen dimakan. Berapa permen yang tersisa?', '5', ['4', '6', '13'], 'Dimakan berarti berkurang: 9 − 4 = 5.'],
      ['Di kandang ada 7 ayam. Datang lagi 5 ayam. Berapa ayam di kandang sekarang?', '12', ['11', '13', '2'], 'Datang berarti bertambah: 7 + 5 = 12.'],
      ['Anin membawa 15 balon. Sebanyak 6 balon terbang. Berapa balon Anin sekarang?', '9', ['8', '10', '21'], 'Terbang berarti berkurang: 15 − 6 = 9.'],
      ['Ken membaca 8 halaman pada pagi hari dan 7 halaman pada sore hari. Berapa halaman yang dibaca Ken?', '15', ['14', '16', '1'], 'Pagi dan sore digabung: 8 + 7 = 15.'],
      ['Di pohon ada 10 burung. Sebanyak 3 burung terbang pergi. Berapa burung yang masih di pohon?', '7', ['6', '8', '13'], '10 − 3 = 7.'],
      ['Seira punya 4 pensil merah dan 5 pensil biru. Berapa semua pensil Seira?', '9', ['8', '10', '1'], 'Semua berarti digabung: 4 + 5 = 9.'],
      ['Ibu membeli 12 telur. Sebanyak 2 telur pecah. Berapa telur yang masih utuh?', '10', ['9', '11', '14'], '12 − 2 = 10.'],
      ['Lui punya 11 kartu. Kartu Ken 3 lebih banyak dari kartu Lui. Berapa kartu Ken?', '14', ['8', '13', '15'], 'Lebih banyak berarti ditambah: 11 + 3 = 14.'],
      ['Ada 18 kue di meja. Sebanyak 8 kue dimakan. Berapa kue yang tersisa?', '10', ['9', '11', '26'], '18 − 8 = 10.'],
      ['Kenzo memetik 9 jambu dan Kenzi memetik 9 jambu. Berapa jambu mereka semuanya?', '18', ['17', '19', '0'], '9 + 9 = 18.'],
      ['Ken punya 13 stiker. Ken memberikan 5 stiker kepada Seira. Berapa stiker Ken sekarang?', '8', ['7', '9', '18'], 'Memberikan berarti stiker Ken berkurang: 13 − 5 = 8.'],
      ['Di kelas ada 8 anak laki-laki dan 9 anak perempuan. Berapa jumlah semua anak?', '17', ['16', '18', '1'], '8 + 9 = 17.'],
      ['Seira punya 20 manik-manik. Sebanyak 7 manik-manik dipakai untuk gelang. Berapa manik-manik yang tersisa?', '13', ['12', '14', '27'], '20 − 7 = 13.'],
      ['Ayas punya 5 ikan. Ayah membelikan 5 ikan lagi, lalu Ayas memberi 2 ikan kepada Keisha. Berapa ikan Ayas sekarang?', '8', ['10', '7', '12'], 'Tambah dulu: 5 + 5 = 10. Lalu kurangi: 10 − 2 = 8.']
    ]),
    bankTopic('m1-pola', 'Urutan & pola bilangan', '🔢', { t: 'Maju dan mundur', b: 'Bilangan setelah 9 adalah 10, bilangan sebelum 9 adalah 8. Pola 2, 4, 6, 8 selalu bertambah 2. Lihat perubahannya, lalu teruskan polanya.' }, [
      ['Bilangan setelah 9 adalah ...', '10', ['8', '11', '19'], 'Setelah 9 datang 10.'],
      ['Bilangan sebelum 15 adalah ...', '14', ['16', '13', '5'], 'Sebelum 15 adalah 14 (15 − 1).'],
      ['2, 4, 6, 8, ... Bilangan berikutnya adalah ...', '10', ['9', '12', '7'], 'Polanya bertambah 2: 8 + 2 = 10.'],
      ['5, 10, 15, ... Bilangan berikutnya adalah ...', '20', ['16', '25', '18'], 'Polanya bertambah 5: 15 + 5 = 20.'],
      ['10, 9, 8, 7, ... Bilangan berikutnya adalah ...', '6', ['5', '8', '4'], 'Polanya mundur 1: 7 − 1 = 6.'],
      ['Bilangan di antara 12 dan 14 adalah ...', '13', ['11', '15', '24'], 'Urutannya 12, 13, 14.'],
      ['"Dua belas" ditulis dengan angka ...', '12', ['21', '20', '2'], 'Dua belas = 1 puluhan dan 2 satuan = 12.'],
      ['Angka 17 dibaca ...', 'tujuh belas', ['tujuh puluh', 'satu tujuh', 'tujuh satu'], '17 = sepuluh tujuh, dibaca tujuh belas.'],
      ['Urutan bilangan dari yang terkecil adalah ...', '3, 8, 11, 19', ['19, 11, 8, 3', '8, 3, 11, 19', '3, 11, 8, 19'], 'Mulai dari yang paling kecil: 3, lalu 8, 11, dan 19.'],
      ['Ken berdiri di urutan ke-3 dari depan. Ada berapa anak di depan Ken?', '2', ['3', '1', '4'], 'Di depan Ken ada anak urutan ke-1 dan ke-2, jadi 2 anak.'],
      ['1, 3, 5, 7, ... Bilangan berikutnya adalah ...', '9', ['8', '10', '11'], 'Polanya bertambah 2: 7 + 2 = 9.'],
      ['1 puluhan dan 6 satuan adalah ...', '16', ['61', '7', '10'], '1 puluhan = 10, ditambah 6 satuan = 16.'],
      ['Bilangan 20 terdiri dari ... puluhan', '2', ['20', '0', '10'], '20 = 2 puluhan dan 0 satuan.'],
      ['🍎🍎🍌🍎🍎🍌🍎🍎 ... Gambar berikutnya adalah ...', '🍌', ['🍎', '🍇', '🍊'], 'Polanya apel, apel, pisang. Setelah dua apel datang pisang.'],
      ['🔺🔵🔺🔵🔺 ... Gambar berikutnya adalah ...', '🔵', ['🔺', '🟩', '⭐'], 'Segitiga dan lingkaran bergantian. Setelah segitiga datang lingkaran.']
    ])
  );
  BINDO[1].push(
    bankTopic('b1-kalimat', 'Kata & kalimat sederhana', '✏️', { t: 'Kalimat itu apa?', b: 'Kalimat adalah susunan kata yang punya arti. Kalimat diawali huruf kapital dan diakhiri tanda titik. Contoh: Ken makan roti.' }, [
      ['Susunan kata yang benar dari "makan – Ken – roti" adalah ...', 'Ken makan roti.', ['Roti Ken makan.', 'Makan roti Ken.', 'Ken roti makan.'], 'Siapa (Ken), melakukan apa (makan), apa (roti).'],
      ['"Seira ... buku cerita." Kata yang tepat adalah ...', 'membaca', ['meminum', 'menyapu', 'memakan'], 'Buku cerita itu dibaca.'],
      ['"Ayah ... mobil ke kantor." Kata yang tepat adalah ...', 'menyetir', ['menulis', 'memasak', 'menjahit'], 'Mobil dikendarai dengan disetir.'],
      ['Huruf pertama sebuah kalimat ditulis dengan huruf ...', 'kapital (besar)', ['kecil', 'miring', 'tebal'], 'Awal kalimat selalu memakai huruf kapital.'],
      ['Penulisan kalimat yang benar adalah ...', 'Ibu memasak nasi.', ['ibu memasak nasi.', 'Ibu memasak nasi', 'ibu Memasak nasi.'], 'Awal kalimat huruf kapital dan diakhiri tanda titik.'],
      ['Penulisan kata yang benar adalah ...', 'sepatu', ['sepetu', 'sapatu', 'sepato'], 'se-pa-tu → sepatu.'],
      ['Kata "sa-yur" terdiri dari ... suku kata.', '2', ['1', '3', '4'], 'sa + yur = 2 suku kata.'],
      ['"Kucing itu ... tikus." Kata yang tepat adalah ...', 'mengejar', ['membaca', 'menulis', 'menyanyi'], 'Kucing suka mengejar tikus.'],
      ['Kata yang diawali huruf "k" adalah ...', 'kelinci', ['gajah', 'harimau', 'zebra'], 'ke-lin-ci diawali huruf k.'],
      ['Kata yang diakhiri huruf "n" adalah ...', 'ikan', ['ayam', 'bebek', 'kucing'], 'i-kan, huruf terakhirnya n.'],
      ['"Aku pergi ke ... untuk belajar bersama Bu Guru." Kata yang tepat adalah ...', 'sekolah', ['pasar', 'kolam', 'kandang'], 'Kita belajar bersama guru di sekolah.'],
      ['"Ken minum ... di pagi hari." Kata yang tepat adalah ...', 'susu', ['nasi', 'kursi', 'sepatu'], 'Yang bisa diminum adalah susu.'],
      ['Tanda baca di akhir kalimat berita adalah ...', 'titik (.)', ['tanda tanya (?)', 'koma (,)', 'tanda seru (!)'], 'Kalimat berita diakhiri tanda titik.'],
      ['"b_ku" adalah tempat menulis. Huruf yang hilang adalah ...', 'u', ['a', 'i', 'o'], 'b-u-k-u → buku.'],
      ['Kata yang artinya tempat untuk tidur adalah ...', 'kasur', ['kursi', 'kasar', 'kusir'], 'Kita tidur di atas kasur.']
    ]),
    bankTopic('b1-keluarga', 'Keluarga & kata santun', '👪', { t: 'Keluargaku dan kata ajaib', b: 'Ayah, ibu, kakak, dan adik adalah keluarga. Kata ajaib: "tolong" saat minta bantuan, "terima kasih" saat dibantu, "maaf" saat berbuat salah, "permisi" saat lewat.' }, [
      ['Ayah dari ayah kita dipanggil ...', 'kakek', ['paman', 'kakak', 'adik'], 'Ayahnya ayah adalah kakek.'],
      ['Ibu dari ibu kita dipanggil ...', 'nenek', ['bibi', 'kakak', 'adik'], 'Ibunya ibu adalah nenek.'],
      ['Saat diberi hadiah, kita mengucapkan ...', 'terima kasih', ['maaf', 'selamat tidur', 'permisi'], 'Kita berterima kasih saat menerima sesuatu.'],
      ['Saat berbuat salah, kita mengucapkan ...', 'maaf', ['terima kasih', 'selamat pagi', 'sama-sama'], 'Meminta maaf saat berbuat salah.'],
      ['Saat meminta bantuan, kita mengucapkan ...', 'tolong', ['awas', 'cepat', 'sana'], '"Tolong" membuat permintaan menjadi sopan.'],
      ['Saat lewat di depan orang yang lebih tua, kita mengucapkan ...', 'permisi', ['selamat makan', 'sama-sama', 'terima kasih'], 'Ucapkan "permisi" sambil sedikit membungkuk.'],
      ['Saudara laki-laki ayah atau ibu disebut ...', 'paman', ['kakek', 'sepupu', 'keponakan'], 'Kakak atau adik laki-laki orang tua adalah paman.'],
      ['Salam saat bertemu orang pada pagi hari adalah ...', 'Selamat pagi', ['Selamat malam', 'Selamat tidur', 'Selamat jalan'], 'Pagi hari kita mengucapkan "Selamat pagi".'],
      ['Ken anak pertama dan Seira anak kedua. Bagi Seira, Ken adalah ...', 'kakak', ['adik', 'paman', 'sepupu'], 'Ken lahir lebih dulu, jadi Ken kakak Seira.'],
      ['Ken anak pertama dan Seira anak kedua. Bagi Ken, Seira adalah ...', 'adik', ['kakak', 'bibi', 'nenek'], 'Seira lahir setelah Ken, jadi Seira adik Ken.'],
      ['Ketika teman berkata "terima kasih", kita menjawab ...', 'sama-sama', ['maaf', 'tolong', 'permisi'], 'Jawaban untuk "terima kasih" adalah "sama-sama".'],
      ['Anak dari paman kita disebut ...', 'sepupu', ['adik', 'keponakan', 'cucu'], 'Anak paman atau bibi adalah sepupu.'],
      ['Sikap yang baik saat orang tua sedang berbicara adalah ...', 'mendengarkan', ['bermain gim', 'berteriak', 'pergi'], 'Mendengarkan orang tua adalah tanda hormat.'],
      ['Contoh membantu orang tua di rumah adalah ...', 'merapikan tempat tidur', ['mencoret dinding', 'membuang sampah sembarangan', 'berebut mainan'], 'Merapikan tempat tidur membantu pekerjaan rumah.'],
      ['Saat masuk ke rumah, kita sebaiknya mengucapkan ...', 'salam', ['selamat jalan', 'sama-sama', 'awas'], 'Masuk rumah diawali dengan mengucapkan salam.']
    ]),
    bankTopic('b1-cerita', 'Membaca cerita pendek', '📗', { t: 'Membaca cerita', b: 'Bacalah cerita pelan-pelan. Cari tahu siapa tokohnya, di mana tempatnya, kapan waktunya, dan apa yang terjadi.' }, [
      ['"Seira pergi ke taman bersama Ibu. Di taman, Seira melihat kupu-kupu kuning." Seira pergi bersama ...', 'Ibu', ['Ayah', 'Ken', 'Nenek'], 'Kalimat pertama: Seira pergi ke taman bersama Ibu.'],
      ['"Seira pergi ke taman bersama Ibu. Di taman, Seira melihat kupu-kupu kuning." Warna kupu-kupu itu adalah ...', 'kuning', ['merah', 'biru', 'hijau'], 'Seira melihat kupu-kupu kuning.'],
      ['"Ken punya kucing bernama Momo. Momo suka tidur di atas kursi." Nama kucing Ken adalah ...', 'Momo', ['Mimi', 'Moli', 'Kiki'], 'Kucing Ken bernama Momo.'],
      ['"Ken punya kucing bernama Momo. Momo suka tidur di atas kursi." Momo suka tidur di ...', 'atas kursi', ['bawah meja', 'dalam lemari', 'atas kasur'], 'Momo suka tidur di atas kursi.'],
      ['"Pagi itu hujan turun. Anin memakai payung merah ke sekolah." Mengapa Anin memakai payung?', 'karena hujan turun', ['karena panas terik', 'karena hari libur', 'karena ada angin'], 'Ceritanya berkata pagi itu hujan turun.'],
      ['"Pagi itu hujan turun. Anin memakai payung merah ke sekolah." Anin pergi ke ...', 'sekolah', ['pasar', 'taman', 'kebun'], 'Anin memakai payung ke sekolah.'],
      ['"Ayah menanam pohon mangga di halaman. Ken menyiram pohon itu setiap sore." Ayah menanam pohon ...', 'mangga', ['jambu', 'rambutan', 'pisang'], 'Ayah menanam pohon mangga.'],
      ['"Ayah menanam pohon mangga di halaman. Ken menyiram pohon itu setiap sore." Ken menyiram pohon setiap ...', 'sore', ['pagi', 'siang', 'malam'], 'Ken menyiram pohon setiap sore.'],
      ['"Kenzo dan Kenzi bermain bola di lapangan. Bola Kenzo masuk ke selokan." Siapa yang bermain bola?', 'Kenzo dan Kenzi', ['Ken dan Seira', 'Anin dan Lui', 'Kenzo dan Ayah'], 'Yang bermain bola adalah Kenzo dan Kenzi.'],
      ['"Kenzo dan Kenzi bermain bola di lapangan. Bola Kenzo masuk ke selokan." Bola Kenzo masuk ke ...', 'selokan', ['kolam', 'rumah', 'kelas'], 'Bola Kenzo masuk ke selokan.'],
      ['"Seira membantu Nenek membuat kue. Kuenya bulat dan manis." Seira membantu ...', 'Nenek', ['Kakek', 'Ibu', 'Paman'], 'Seira membantu Nenek membuat kue.'],
      ['"Seira membantu Nenek membuat kue. Kuenya bulat dan manis." Rasa kue itu ...', 'manis', ['asin', 'pahit', 'asam'], 'Kuenya bulat dan manis.'],
      ['"Lui bangun pukul enam. Ia mandi, lalu sarapan roti." Setelah mandi, Lui ...', 'sarapan roti', ['tidur lagi', 'bermain bola', 'mandi lagi'], 'Urutannya: bangun, mandi, lalu sarapan roti.'],
      ['"Lui bangun pukul enam. Ia mandi, lalu sarapan roti." Lui bangun pukul ...', 'enam', ['lima', 'tujuh', 'delapan'], 'Lui bangun pukul enam.'],
      ['"Di kebun Kakek ada tiga ekor kambing dan dua ekor sapi." Berapa ekor kambing di kebun Kakek?', 'tiga', ['dua', 'lima', 'empat'], 'Ada tiga ekor kambing. Yang dua ekor adalah sapi.']
    ])
  );
  IPAS[1].push(
    bankTopic('i1-sehat', 'Hidup bersih & sehat', '🧼', { t: 'Tubuh bersih, tubuh sehat', b: 'Mandi 2 kali sehari, gosok gigi pagi dan malam sebelum tidur, cuci tangan pakai sabun, potong kuku, tidur cukup, serta makan sayur dan buah.' }, [
      ['Sebaiknya kita mandi sehari ... kali.', '2', ['1', '5', '0'], 'Mandi pagi dan sore, jadi 2 kali sehari.'],
      ['Gosok gigi sebaiknya dilakukan pagi hari dan ...', 'malam sebelum tidur', ['siang saat main', 'sore saat jajan', 'tengah malam'], 'Gosok gigi sebelum tidur menjaga gigi dari kuman semalaman.'],
      ['Sebelum makan, kita harus ...', 'mencuci tangan', ['bermain tanah', 'menonton TV', 'berlari'], 'Tangan yang bersih mencegah kuman masuk ke mulut.'],
      ['Mencuci tangan sebaiknya memakai air dan ...', 'sabun', ['pasir', 'minyak', 'gula'], 'Sabun membantu membersihkan kuman di tangan.'],
      ['Alat untuk menggosok gigi adalah ...', 'sikat gigi', ['sisir', 'handuk', 'sabun'], 'Gigi digosok dengan sikat gigi dan pasta gigi.'],
      ['Alat untuk merapikan rambut adalah ...', 'sisir', ['sikat gigi', 'gunting kuku', 'sendok'], 'Rambut dirapikan dengan sisir.'],
      ['Kuku yang sudah panjang sebaiknya ...', 'dipotong', ['dibiarkan', 'digigit', 'diwarnai'], 'Kuku panjang bisa menyimpan kotoran dan kuman.'],
      ['Makanan yang menyehatkan tubuh adalah ...', 'sayur dan buah', ['permen dan cokelat', 'keripik dan soda', 'es krim setiap hari'], 'Sayur dan buah banyak vitaminnya.'],
      ['Setelah bermain, badan berkeringat dan kotor. Sebaiknya kita ...', 'mandi', ['langsung tidur', 'makan permen', 'main lagi'], 'Mandi membersihkan keringat dan kotoran.'],
      ['Sampah harus dibuang di ...', 'tempat sampah', ['sungai', 'jalan', 'kolong meja'], 'Membuang sampah di tempatnya menjaga lingkungan tetap bersih.'],
      ['Air yang baik untuk diminum adalah air yang ...', 'sudah dimasak', ['dari selokan', 'berwarna keruh', 'berbau'], 'Air yang dimasak sampai mendidih sudah bebas kuman.'],
      ['Agar tubuh kuat dan segar, kita perlu tidur yang ...', 'cukup', ['larut malam', 'sebentar', 'sambil main gim'], 'Tidur cukup membuat tubuh segar keesokan harinya.'],
      ['Contoh olahraga yang mudah dilakukan adalah ...', 'lari pagi', ['tidur siang', 'menonton TV', 'main HP'], 'Lari pagi menggerakkan tubuh dan menyehatkan.'],
      ['Pakaian yang kotor sebaiknya ...', 'dicuci', ['dipakai lagi', 'dibuang ke sungai', 'disimpan di lemari'], 'Pakaian kotor dicuci agar bersih kembali.'],
      ['Bagian tubuh yang dipakai untuk mengunyah makanan adalah ...', 'gigi', ['mata', 'hidung', 'telinga'], 'Gigi menghaluskan makanan saat mengunyah.']
    ]),
    bankTopic('i1-waktu', 'Siang, malam & cuaca', '☀️', { t: 'Langit di atas kita', b: 'Siang hari terang karena ada matahari. Malam hari gelap, kita bisa melihat bulan dan bintang. Cuaca bisa cerah, berawan, atau hujan. Indonesia punya musim hujan dan musim kemarau.' }, [
      ['Matahari terbit pada ...', 'pagi hari', ['malam hari', 'sore hari', 'tengah malam'], 'Matahari muncul di pagi hari.'],
      ['Matahari terbenam pada ...', 'sore hari', ['pagi hari', 'siang hari', 'tengah malam'], 'Matahari tenggelam di sore hari, lalu hari menjadi gelap.'],
      ['Benda langit yang terlihat pada malam hari adalah ...', 'bulan dan bintang', ['matahari', 'pelangi', 'matahari dan pelangi'], 'Malam hari kita bisa melihat bulan dan bintang.'],
      ['Saat hujan, kita memakai ...', 'payung', ['topi pantai', 'kacamata hitam', 'kipas'], 'Payung melindungi kita dari air hujan.'],
      ['Saat cuaca cerah, langit tampak berwarna ...', 'biru', ['hitam', 'abu-abu gelap', 'merah'], 'Langit cerah berwarna biru.'],
      ['Matahari bersinar setelah hujan reda. Di langit muncul lengkungan warna-warni yang disebut ...', 'pelangi', ['awan', 'petir', 'bintang'], 'Pelangi muncul saat matahari bersinar setelah hujan.'],
      ['Saat hari panas, sebaiknya kita banyak ...', 'minum air putih', ['makan permen', 'memakai jaket tebal', 'tidur di bawah matahari'], 'Minum air putih mencegah tubuh kekurangan cairan.'],
      ['Awan hitam yang tebal menandakan akan turun ...', 'hujan', ['salju', 'pelangi', 'panas'], 'Awan gelap dan tebal biasanya membawa hujan.'],
      ['Satu minggu terdiri dari ... hari.', '7', ['5', '6', '10'], 'Senin sampai Minggu ada 7 hari.'],
      ['Hari setelah Senin adalah ...', 'Selasa', ['Minggu', 'Rabu', 'Jumat'], 'Senin, lalu Selasa.'],
      ['Hari sebelum Sabtu adalah ...', 'Jumat', ['Minggu', 'Kamis', 'Senin'], 'Jumat, lalu Sabtu.'],
      ['Saat petir menyambar, sebaiknya kita ...', 'berada di dalam rumah', ['berdiri di lapangan', 'berteduh di bawah pohon tinggi', 'berenang'], 'Di dalam rumah lebih aman dari sambaran petir.'],
      ['Indonesia punya dua musim, yaitu musim hujan dan musim ...', 'kemarau', ['salju', 'gugur', 'semi'], 'Musim kemarau adalah musim yang jarang hujan.'],
      ['Hari Minggu adalah hari ... bagi anak sekolah.', 'libur', ['ujian', 'upacara', 'olahraga di sekolah'], 'Pada hari Minggu, sekolah libur.'],
      ['Kita tidur nyenyak pada ...', 'malam hari', ['siang di sekolah', 'pagi hari', 'saat makan'], 'Malam hari adalah waktu untuk tidur.']
    ]),
    bankTopic('i1-benda', 'Benda di sekitarku', '🪑', { t: 'Sifat benda', b: 'Ada benda yang keras (batu) dan lunak (kapas). Ada yang kasar (amplas) dan halus (kaca). Benda juga punya bentuk, warna, dan ukuran yang berbeda.' }, [
      ['Benda yang keras adalah ...', 'batu', ['kapas', 'bantal', 'roti'], 'Batu keras dan tidak mudah ditekan.'],
      ['Benda yang lunak adalah ...', 'kapas', ['batu', 'besi', 'kayu'], 'Kapas lembut dan mudah ditekan.'],
      ['Benda yang permukaannya kasar adalah ...', 'amplas', ['kaca', 'kertas HVS', 'piring'], 'Amplas kasar, dipakai untuk menghaluskan kayu.'],
      ['Benda yang permukaannya halus adalah ...', 'kaca jendela', ['amplas', 'batu bata', 'kulit durian'], 'Kaca jendela terasa halus dan licin.'],
      ['Benda yang bentuknya bulat seperti bola adalah ...', 'kelereng', ['buku', 'penggaris', 'kotak pensil'], 'Kelereng berbentuk bulat seperti bola kecil.'],
      ['Benda yang mengapung di air adalah ...', 'gabus', ['paku', 'batu', 'kunci besi'], 'Gabus ringan sehingga mengapung.'],
      ['Buku terbuat dari ...', 'kertas', ['kaca', 'besi', 'batu'], 'Halaman buku terbuat dari kertas.'],
      ['Gelas kaca yang jatuh ke lantai biasanya akan ...', 'pecah', ['memantul', 'mencair', 'membesar'], 'Kaca mudah pecah, jadi hati-hati membawanya.'],
      ['Benda yang dipakai untuk menulis adalah ...', 'pensil', ['penghapus', 'penggaris', 'rautan'], 'Kita menulis dengan pensil.'],
      ['Benda yang dipakai untuk memotong kertas adalah ...', 'gunting', ['lem', 'pensil', 'penghapus'], 'Kertas dipotong dengan gunting.'],
      ['Benda yang dapat ditarik magnet adalah ...', 'paku besi', ['kertas', 'kayu', 'karet'], 'Magnet menarik benda dari besi.'],
      ['Benda yang licin adalah ...', 'sabun basah', ['batu bata', 'karpet', 'amplas'], 'Sabun yang basah sangat licin.'],
      ['Dibandingkan semut, ukuran gajah ...', 'lebih besar', ['lebih kecil', 'sama besar', 'lebih ringan'], 'Gajah jauh lebih besar daripada semut.'],
      ['Benda yang dapat memantulkan bayangan wajah kita adalah ...', 'cermin', ['kardus', 'kain', 'kayu'], 'Saat bercermin, kita melihat bayangan wajah.'],
      ['Benda yang dipakai saat hujan agar badan tidak basah adalah ...', 'jas hujan', ['kaus', 'celana pendek', 'sandal'], 'Jas hujan melindungi badan dari air hujan.']
    ])
  );
  EN[1].push(
    bankTopic('e1-classroom', 'Things in the classroom', '🎒', { t: 'Benda di kelas', b: 'book = buku, pen = pena, pencil = pensil, eraser = penghapus, ruler = penggaris, bag = tas, table = meja, chair = kursi, door = pintu, window = jendela.' }, [
      ['"Pensil" in English is ...', 'pencil', ['pen', 'ruler', 'eraser'], 'pensil = pencil.'],
      ['"Penghapus" in English is ...', 'eraser', ['ruler', 'pencil', 'crayon'], 'penghapus = eraser.'],
      ['"Penggaris" in English is ...', 'ruler', ['eraser', 'book', 'bag'], 'penggaris = ruler.'],
      ['"Tas" in English is ...', 'bag', ['book', 'bat', 'box'], 'tas = bag.'],
      ['"Meja" in English is ...', 'table', ['chair', 'door', 'window'], 'meja = table.'],
      ['"Kursi" in English is ...', 'chair', ['table', 'board', 'floor'], 'kursi = chair.'],
      ['"Buku" in English is ...', 'book', ['bag', 'pen', 'box'], 'buku = book.'],
      ['"Papan tulis" in English is ...', 'whiteboard', ['window', 'wall', 'door'], 'papan tulis = whiteboard.'],
      ['"Pintu" in English is ...', 'door', ['window', 'floor', 'desk'], 'pintu = door.'],
      ['"Jendela" in English is ...', 'window', ['door', 'wall', 'roof'], 'jendela = window.'],
      ['✏️ This is a ...', 'pencil', ['ruler', 'bag', 'book'], 'Gambar ✏️ adalah pensil = pencil.'],
      ['🎒 This is a ...', 'bag', ['box', 'book', 'chair'], 'Gambar 🎒 adalah tas = bag.'],
      ['"Guru" in English is ...', 'teacher', ['student', 'doctor', 'farmer'], 'guru = teacher.'],
      ['"Murid" in English is ...', 'student', ['teacher', 'mother', 'driver'], 'murid = student.'],
      ['"Krayon" in English is ...', 'crayon', ['pencil', 'paper', 'paint'], 'krayon = crayon.']
    ], 'en'),
    bankTopic('e1-greet', 'Greetings & feelings', '👋', { t: 'Salam dan perasaan', b: 'Good morning = selamat pagi, Good afternoon = selamat siang, Good night = selamat tidur, Thank you = terima kasih, Sorry = maaf. happy = senang, sad = sedih, angry = marah, sleepy = mengantuk.' }, [
      ['"Selamat pagi" in English is ...', 'Good morning', ['Good night', 'Good evening', 'Goodbye'], 'selamat pagi = Good morning.'],
      ['"Selamat tidur" in English is ...', 'Good night', ['Good morning', 'Good afternoon', 'Hello'], 'selamat tidur = Good night.'],
      ['"Terima kasih" in English is ...', 'Thank you', ['Sorry', 'Please', 'Excuse me'], 'terima kasih = Thank you.'],
      ['"Maaf" in English is ...', 'Sorry', ['Thank you', 'Hello', 'Welcome'], 'maaf = Sorry.'],
      ['"Sampai jumpa" in English is ...', 'Goodbye', ['Hello', 'Good morning', 'Thank you'], 'sampai jumpa = Goodbye.'],
      ['"Thank you!" Jawaban yang tepat adalah ...', 'You\'re welcome.', ['Good night.', 'I\'m sorry.', 'Goodbye.'], 'You\'re welcome = sama-sama.'],
      ['"How are you?" Jawaban yang tepat adalah ...', 'I\'m fine, thank you.', ['I\'m seven years old.', 'My name is Ken.', 'Good night.'], 'How are you = apa kabar? Jawabnya: I\'m fine (aku baik).'],
      ['"What is your name?" Jawaban yang tepat adalah ...', 'My name is Seira.', ['I\'m fine.', 'I\'m eight.', 'Thank you.'], 'What is your name = siapa namamu?'],
      ['😀 "Senang" in English is ...', 'happy', ['sad', 'angry', 'sleepy'], 'senang = happy.'],
      ['😢 "Sedih" in English is ...', 'sad', ['happy', 'hungry', 'tired'], 'sedih = sad.'],
      ['😠 "Marah" in English is ...', 'angry', ['happy', 'sleepy', 'sad'], 'marah = angry.'],
      ['😴 "Mengantuk" in English is ...', 'sleepy', ['hungry', 'angry', 'happy'], 'mengantuk = sleepy.'],
      ['"Lapar" in English is ...', 'hungry', ['thirsty', 'sleepy', 'happy'], 'lapar = hungry.'],
      ['"Haus" in English is ...', 'thirsty', ['hungry', 'tired', 'angry'], 'haus = thirsty.'],
      ['"Selamat siang" in English is ...', 'Good afternoon', ['Good evening', 'Good night', 'Good morning'], 'selamat siang = Good afternoon.']
    ], 'en')
  );
  MATH[2].push(
    bankTopic('m2-cerita', 'Soal cerita sampai 100', '📝', { t: 'Langkah soal cerita', b: '1) Baca soal dua kali. 2) Tulis angka yang diketahui. 3) Pilih operasinya: tambah, kurang, kali (beberapa kelompok sama banyak), atau bagi (dibagi rata). 4) Hitung dan periksa.' }, [
      ['Ken punya 35 kelereng. Ken membeli 24 kelereng lagi. Berapa kelereng Ken sekarang?', '59', ['58', '69', '11'], '35 + 24 = 59.'],
      ['Seira punya 60 manik-manik. Sebanyak 25 manik-manik dipakai. Berapa manik-manik yang tersisa?', '35', ['45', '85', '34'], '60 − 25 = 35.'],
      ['Di dalam bus ada 42 penumpang. Di halte, 17 penumpang turun. Berapa penumpang yang masih di bus?', '25', ['35', '59', '24'], '42 − 17 = 25.'],
      ['Ibu membeli 3 kantong jeruk. Setiap kantong berisi 5 jeruk. Berapa jeruk semuanya?', '15', ['8', '10', '20'], '3 kelompok berisi 5: 3 × 5 = 15.'],
      ['Ada 4 meja. Di setiap meja ada 2 vas bunga. Berapa vas bunga semuanya?', '8', ['6', '10', '2'], '4 × 2 = 8.'],
      ['Ken menabung Rp20.000 minggu lalu dan Rp15.000 minggu ini. Berapa tabungan Ken?', 'Rp35.000', ['Rp25.000', 'Rp30.000', 'Rp5.000'], 'Rp20.000 + Rp15.000 = Rp35.000.'],
      ['Seira punya uang Rp50.000. Seira membeli buku seharga Rp18.000. Berapa sisa uang Seira?', 'Rp32.000', ['Rp22.000', 'Rp38.000', 'Rp68.000'], 'Rp50.000 − Rp18.000 = Rp32.000.'],
      ['Kebun Kakek punya 5 baris pohon. Setiap baris ada 4 pohon. Berapa pohon semuanya?', '20', ['9', '16', '25'], '5 × 4 = 20.'],
      ['Ada 12 kue dibagi sama rata kepada 3 anak. Berapa kue yang didapat setiap anak?', '4', ['3', '6', '9'], 'Dibagi rata: 12 : 3 = 4.'],
      ['Anin berangkat pukul 06.00 dan sampai pukul 07.00. Berapa lama perjalanan Anin?', '1 jam', ['2 jam', '30 menit', '7 jam'], 'Dari pukul 06.00 ke 07.00 adalah 1 jam.'],
      ['Lui punya 27 kartu. Kartu Ken 9 lebih banyak dari kartu Lui. Berapa kartu Ken?', '36', ['18', '35', '37'], '27 + 9 = 36.'],
      ['Tali sepanjang 80 cm dipotong 35 cm. Berapa panjang tali yang tersisa?', '45 cm', ['55 cm', '115 cm', '35 cm'], '80 − 35 = 45 cm.'],
      ['Ada 6 ekor kucing. Setiap kucing berkaki 4. Berapa jumlah kaki semua kucing itu?', '24', ['12', '18', '10'], '6 × 4 = 24.'],
      ['Seira membaca 10 halaman setiap hari selama 7 hari. Berapa halaman yang dibaca Seira?', '70', ['17', '60', '77'], '7 × 10 = 70.'],
      ['Di rak ada 48 buku. Ken menambahkan 30 buku, lalu meminjamkan 20 buku kepada temannya. Berapa buku di rak sekarang?', '58', ['78', '98', '38'], '48 + 30 = 78, lalu 78 − 20 = 58.']
    ]),
    bankTopic('m2-ukur', 'Panjang, berat & uang', '📏', { t: 'Mengukur dan berbelanja', b: '1 meter = 100 cm. Panjang diukur dengan penggaris atau meteran. Berat diukur dengan timbangan, satuannya kilogram (kg). Uang kertas kita: Rp1.000, Rp2.000, Rp5.000, Rp10.000, Rp20.000, Rp50.000, Rp100.000.' }, [
      ['1 meter sama dengan ... cm.', '100', ['10', '1.000', '50'], '1 m = 100 cm.'],
      ['Alat untuk mengukur panjang buku adalah ...', 'penggaris', ['timbangan', 'termometer', 'jam'], 'Panjang benda kecil diukur dengan penggaris.'],
      ['Alat untuk mengukur berat badan adalah ...', 'timbangan', ['penggaris', 'meteran', 'gelas ukur'], 'Berat diukur dengan timbangan.'],
      ['Satuan untuk berat adalah ...', 'kilogram', ['meter', 'liter', 'jam'], 'Berat memakai satuan kilogram (kg).'],
      ['Pensil panjangnya 15 cm dan penggaris panjangnya 30 cm. Mana yang lebih panjang?', 'penggaris', ['pensil', 'sama panjang', 'tidak bisa dibandingkan'], '30 cm lebih panjang daripada 15 cm.'],
      ['Mana yang lebih berat?', 'gajah', ['kucing', 'semut', 'ayam'], 'Gajah adalah hewan darat yang sangat berat.'],
      ['Rp5.000 + Rp5.000 = ...', 'Rp10.000', ['Rp5.500', 'Rp15.000', 'Rp1.000'], '5.000 + 5.000 = 10.000.'],
      ['Ken punya 2 lembar uang Rp2.000 dan 1 lembar uang Rp5.000. Berapa uang Ken?', 'Rp9.000', ['Rp7.000', 'Rp4.000', 'Rp10.000'], 'Rp2.000 + Rp2.000 + Rp5.000 = Rp9.000.'],
      ['Harga pensil Rp3.000. Seira membayar dengan uang Rp5.000. Berapa uang kembaliannya?', 'Rp2.000', ['Rp3.000', 'Rp8.000', 'Rp1.000'], 'Rp5.000 − Rp3.000 = Rp2.000.'],
      ['Panjang meja sama dengan 8 jengkal tangan Ken. Jika Ayah yang mengukur, jumlah jengkalnya akan ...', 'lebih sedikit', ['lebih banyak', 'sama', '16 jengkal'], 'Jengkal Ayah lebih panjang, jadi jumlah jengkalnya lebih sedikit.'],
      ['2 meter sama dengan ... cm.', '200', ['20', '2.000', '102'], '2 × 100 cm = 200 cm.'],
      ['Uang Rp10.000 sama dengan ... lembar uang Rp2.000.', '5', ['2', '4', '10'], '2.000 + 2.000 + 2.000 + 2.000 + 2.000 = 10.000, jadi 5 lembar.'],
      ['Tinggi Seira 120 cm dan tinggi Ken 145 cm. Berapa selisih tinggi mereka?', '25 cm', ['35 cm', '265 cm', '15 cm'], '145 − 120 = 25 cm.'],
      ['Benda yang lebih ringan daripada buku tulis adalah ...', 'sehelai bulu ayam', ['kursi', 'sepeda', 'galon air'], 'Sehelai bulu sangat ringan.'],
      ['Ada 3 karung beras. Berat setiap karung 5 kg. Berapa berat semuanya?', '15 kg', ['8 kg', '10 kg', '20 kg'], '3 × 5 kg = 15 kg.']
    ])
  );
  BINDO[2].push(
    bankTopic('b2-tanya', 'Kata tanya', '❓', { t: 'Kata tanya dan gunanya', b: 'apa = benda, siapa = orang, di mana = tempat, kapan = waktu, mengapa = alasan, bagaimana = cara, berapa = jumlah.' }, [
      ['Kata tanya untuk menanyakan orang adalah ...', 'siapa', ['apa', 'di mana', 'kapan'], 'Siapa dipakai untuk menanyakan orang.'],
      ['Kata tanya untuk menanyakan tempat adalah ...', 'di mana', ['siapa', 'berapa', 'mengapa'], 'Di mana dipakai untuk menanyakan tempat.'],
      ['Kata tanya untuk menanyakan waktu adalah ...', 'kapan', ['di mana', 'apa', 'siapa'], 'Kapan dipakai untuk menanyakan waktu.'],
      ['Kata tanya untuk menanyakan jumlah adalah ...', 'berapa', ['bagaimana', 'kapan', 'siapa'], 'Berapa dipakai untuk menanyakan jumlah.'],
      ['Kata tanya untuk menanyakan alasan adalah ...', 'mengapa', ['berapa', 'di mana', 'apa'], 'Mengapa dipakai untuk menanyakan alasan.'],
      ['Kata tanya untuk menanyakan cara adalah ...', 'bagaimana', ['kapan', 'siapa', 'berapa'], 'Bagaimana dipakai untuk menanyakan cara.'],
      ['"... nama adikmu?" "Namanya Seira." Kata tanya yang tepat adalah ...', 'Siapa', ['Kapan', 'Di mana', 'Berapa'], 'Jawabannya nama orang, jadi memakai siapa.'],
      ['"... kamu tinggal?" "Aku tinggal di Bandung." Kata tanya yang tepat adalah ...', 'Di mana', ['Siapa', 'Kapan', 'Mengapa'], 'Jawabannya tempat, jadi memakai di mana.'],
      ['"... kamu berangkat sekolah?" "Pukul enam pagi." Kata tanya yang tepat adalah ...', 'Kapan', ['Apa', 'Berapa', 'Siapa'], 'Jawabannya waktu, jadi memakai kapan.'],
      ['"... umurmu?" "Delapan tahun." Kata tanya yang tepat adalah ...', 'Berapa', ['Siapa', 'Di mana', 'Mengapa'], 'Jawabannya jumlah tahun, jadi memakai berapa.'],
      ['"... kamu terlambat?" "Karena ban sepedaku bocor." Kata tanya yang tepat adalah ...', 'Mengapa', ['Kapan', 'Siapa', 'Berapa'], 'Jawabannya alasan, jadi memakai mengapa.'],
      ['"... cara membuat teh?" "Seduh teh dengan air panas." Kata tanya yang tepat adalah ...', 'Bagaimana', ['Siapa', 'Kapan', 'Di mana'], 'Jawabannya cara, jadi memakai bagaimana.'],
      ['"... yang kamu bawa?" "Sebuah buku cerita." Kata tanya yang tepat adalah ...', 'Apa', ['Siapa', 'Kapan', 'Berapa'], 'Jawabannya benda, jadi memakai apa.'],
      ['"Ken pergi ke perpustakaan pada hari Senin." Pertanyaan yang jawabannya "hari Senin" adalah ...', 'Kapan Ken pergi ke perpustakaan?', ['Siapa yang pergi ke perpustakaan?', 'Ke mana Ken pergi?', 'Mengapa Ken pergi?'], 'Hari Senin adalah waktu, jadi ditanya dengan kapan.'],
      ['"Seira membeli tiga buah apel di pasar." Pertanyaan yang jawabannya "tiga buah" adalah ...', 'Berapa apel yang dibeli Seira?', ['Di mana Seira membeli apel?', 'Siapa yang membeli apel?', 'Apa yang dibeli Seira?'], 'Tiga buah adalah jumlah, jadi ditanya dengan berapa.']
    ]),
    bankTopic('b2-kerja', 'Kata kerja & kata sifat', '🏃', { t: 'Kerja atau sifat?', b: 'Kata kerja menunjukkan kegiatan: lari, makan, menulis, berenang. Kata sifat menunjukkan keadaan: besar, manis, rajin, bersih.' }, [
      ['Yang termasuk kata kerja adalah ...', 'berlari', ['cantik', 'besar', 'merah'], 'Berlari adalah kegiatan.'],
      ['Yang termasuk kata sifat adalah ...', 'manis', ['menulis', 'makan', 'melompat'], 'Manis adalah keadaan rasa.'],
      ['"Ken ... bola di lapangan." Kata kerja yang tepat adalah ...', 'menendang', ['membaca', 'mencuci', 'memasak'], 'Bola ditendang di lapangan.'],
      ['"Gula rasanya ..." Kata sifat yang tepat adalah ...', 'manis', ['asin', 'pahit', 'pedas'], 'Gula rasanya manis.'],
      ['"Tubuh gajah sangat ..." Kata sifat yang tepat adalah ...', 'besar', ['kecil', 'mungil', 'pendek'], 'Gajah bertubuh besar.'],
      ['"Seira ... surat untuk Nenek." Kata kerja yang tepat adalah ...', 'menulis', ['menyapu', 'menyiram', 'menjahit'], 'Surat itu ditulis.'],
      ['"Ibu ... sayur di dapur." Kata kerja yang tepat adalah ...', 'memasak', ['membaca', 'melukis', 'berenang'], 'Sayur dimasak di dapur.'],
      ['Kata sifat untuk anak yang suka belajar adalah ...', 'rajin', ['malas', 'nakal', 'jahil'], 'Anak yang suka belajar disebut rajin.'],
      ['Kegiatan yang dilakukan di kolam renang adalah ...', 'berenang', ['memasak', 'menyetrika', 'menanam'], 'Di kolam renang kita berenang.'],
      ['"Lantai itu sudah dipel, jadi lantainya ..."', 'bersih', ['kotor', 'berdebu', 'berantakan'], 'Lantai yang dipel menjadi bersih.'],
      ['"Matahari siang ini sangat ..." Kata yang tepat adalah ...', 'terik', ['dingin', 'gelap', 'basah'], 'Matahari siang terasa terik (sangat panas).'],
      ['Kata yang menunjukkan warna adalah ...', 'hijau', ['cepat', 'menulis', 'tinggi'], 'Hijau adalah nama warna.'],
      ['"Burung ... di angkasa." Kata kerja yang tepat adalah ...', 'terbang', ['berenang', 'merayap', 'menggali'], 'Burung terbang di angkasa.'],
      ['Kata sifat yang cocok untuk bunga mawar adalah ...', 'harum', ['menyiram', 'memetik', 'menanam'], 'Bunga mawar berbau harum.'],
      ['Kata yang BUKAN kata kerja adalah ...', 'cantik', ['makan', 'minum', 'tidur'], 'Cantik adalah kata sifat.']
    ]),
    bankTopic('b2-bacaan', 'Memahami bacaan', '📚', { t: 'Menjawab dari bacaan', b: 'Jawaban ada di dalam bacaan. Baca soalnya, cari kata kuncinya di bacaan, lalu baca kalimat di sekitarnya.' }, [
      ['"Hari Minggu, Ken dan Ayah membersihkan selokan di depan rumah. Mereka memakai sarung tangan." Kapan Ken membersihkan selokan?', 'hari Minggu', ['hari Senin', 'hari Sabtu', 'hari Jumat'], 'Kalimat pertama diawali "Hari Minggu".'],
      ['"Hari Minggu, Ken dan Ayah membersihkan selokan di depan rumah. Mereka memakai sarung tangan." Apa yang mereka pakai?', 'sarung tangan', ['topi', 'kacamata', 'sepatu bot'], 'Mereka memakai sarung tangan.'],
      ['"Hari Minggu, Ken dan Ayah membersihkan selokan di depan rumah." Apa manfaat membersihkan selokan?', 'agar air lancar dan tidak banjir', ['agar selokan penuh sampah', 'supaya banyak nyamuk', 'agar air tergenang'], 'Selokan yang bersih membuat air mengalir lancar.'],
      ['"Seira menanam biji kacang hijau di kapas basah. Tiga hari kemudian, biji itu tumbuh menjadi kecambah." Biji apa yang ditanam Seira?', 'kacang hijau', ['jagung', 'padi', 'cabai'], 'Seira menanam biji kacang hijau.'],
      ['"Seira menanam biji kacang hijau di kapas basah. Tiga hari kemudian, biji itu tumbuh menjadi kecambah." Biji itu ditanam di atas ...', 'kapas basah', ['pasir kering', 'batu', 'kertas kering'], 'Biji ditanam di kapas basah.'],
      ['"Seira menanam biji kacang hijau di kapas basah. Tiga hari kemudian, biji itu tumbuh menjadi kecambah." Kecambah tumbuh setelah ... hari.', 'tiga', ['dua', 'satu', 'tujuh'], 'Tiga hari kemudian biji tumbuh.'],
      ['"Dhifa suka pergi ke perpustakaan sekolah. Ia meminjam buku tentang dinosaurus." Dhifa meminjam buku tentang ...', 'dinosaurus', ['planet', 'ikan', 'bunga'], 'Buku yang dipinjam tentang dinosaurus.'],
      ['"Dhifa suka pergi ke perpustakaan sekolah. Ia meminjam buku tentang dinosaurus." Di mana Dhifa meminjam buku?', 'perpustakaan sekolah', ['toko buku', 'rumah Nenek', 'pasar'], 'Dhifa pergi ke perpustakaan sekolah.'],
      ['"Jauza terjatuh dari sepeda. Asma segera menolongnya dan membawanya ke UKS." Siapa yang terjatuh?', 'Jauza', ['Asma', 'Ken', 'Seira'], 'Jauza terjatuh dari sepeda.'],
      ['"Jauza terjatuh dari sepeda. Asma segera menolongnya dan membawanya ke UKS." Sifat Asma adalah ...', 'suka menolong', ['sombong', 'pemalas', 'penakut'], 'Asma segera menolong temannya.'],
      ['"Jauza terjatuh dari sepeda. Asma segera menolongnya dan membawanya ke UKS." Jauza dibawa ke ...', 'UKS', ['kantin', 'lapangan', 'perpustakaan'], 'Asma membawa Jauza ke UKS.'],
      ['"Pak Ridwan seorang nelayan. Setiap malam ia berangkat ke laut untuk menangkap ikan." Apa pekerjaan Pak Ridwan?', 'nelayan', ['petani', 'guru', 'dokter'], 'Pak Ridwan seorang nelayan.'],
      ['"Pak Ridwan seorang nelayan. Setiap malam ia berangkat ke laut untuk menangkap ikan." Kapan Pak Ridwan berangkat ke laut?', 'setiap malam', ['setiap pagi', 'setiap siang', 'setiap sore'], 'Setiap malam ia berangkat ke laut.'],
      ['"Akila menabung uang jajannya di celengan. Setelah celengannya penuh, ia membeli buku gambar." Apa yang dibeli Akila?', 'buku gambar', ['mainan', 'permen', 'sepatu'], 'Akila membeli buku gambar.'],
      ['"Akila menabung uang jajannya di celengan. Setelah celengannya penuh, ia membeli buku gambar." Sifat Akila yang patut ditiru adalah ...', 'hemat', ['boros', 'malas', 'pemarah'], 'Akila menabung uang jajannya.']
    ])
  );
  IPAS[2].push(
    bankTopic('i2-tumbuh', 'Tumbuh & berkembang', '🌱', { t: 'Makhluk hidup tumbuh', b: 'Makhluk hidup tumbuh dan berkembang. Kupu-kupu: telur → ulat → kepompong → kupu-kupu. Katak: telur → berudu → katak muda → katak. Ada hewan yang bertelur dan ada yang melahirkan.' }, [
      ['Tanaman yang lama diletakkan di tempat gelap, daunnya menjadi ...', 'pucat kekuningan', ['hijau segar', 'merah', 'biru'], 'Tanpa cahaya, daun tidak bisa membuat warna hijaunya.'],
      ['Urutan daur hidup kupu-kupu adalah ...', 'telur, ulat, kepompong, kupu-kupu', ['ulat, telur, kupu-kupu, kepompong', 'kepompong, ulat, telur, kupu-kupu', 'telur, kepompong, ulat, kupu-kupu'], 'Kupu-kupu bertelur, telur menetas jadi ulat, ulat jadi kepompong, lalu jadi kupu-kupu.'],
      ['Anak ayam keluar dari ...', 'telur', ['kepompong', 'biji', 'sarang lebah'], 'Ayam berkembang biak dengan bertelur.'],
      ['Anak kucing ...', 'dilahirkan oleh induknya', ['menetas dari telur', 'keluar dari kepompong', 'tumbuh dari biji'], 'Kucing berkembang biak dengan melahirkan.'],
      ['Tanaman yang tidak disiram lama-lama akan ...', 'layu', ['bertambah subur', 'berbuah banyak', 'berbunga lebat'], 'Tanaman butuh air agar tetap segar.'],
      ['Bagian tumbuhan yang berwarna cerah dan menarik kupu-kupu adalah ...', 'bunga', ['akar', 'batang', 'daun'], 'Bunga yang berwarna cerah menarik serangga.'],
      ['Anak katak disebut ...', 'berudu', ['ulat', 'anak ayam', 'kepompong'], 'Anak katak hidup di air dan disebut berudu (kecebong).'],
      ['Kecambah tumbuh dari ...', 'biji', ['batu', 'daun kering', 'pasir'], 'Biji yang ditanam dan diberi air tumbuh menjadi kecambah.'],
      ['Salah satu ciri makhluk hidup adalah ...', 'bernapas', ['diam saja', 'tidak makan', 'tidak tumbuh'], 'Semua makhluk hidup bernapas.'],
      ['Yang termasuk benda tak hidup adalah ...', 'batu', ['kucing', 'pohon', 'ikan'], 'Batu tidak bernapas, tidak makan, dan tidak tumbuh.'],
      ['Bayi manusia yang baru lahir minum ...', 'ASI (air susu ibu)', ['kopi', 'teh manis', 'soda'], 'Bayi minum ASI dari ibunya.'],
      ['Hewan yang berkembang biak dengan bertelur adalah ...', 'bebek', ['kambing', 'kucing', 'sapi'], 'Bebek bertelur.'],
      ['Hewan yang berkembang biak dengan melahirkan adalah ...', 'sapi', ['ayam', 'penyu', 'buaya'], 'Sapi melahirkan anaknya.'],
      ['Tanaman di dekat jendela biasanya tumbuh condong ke arah ...', 'cahaya matahari', ['tempat gelap', 'lantai', 'tembok'], 'Tumbuhan tumbuh ke arah datangnya cahaya.'],
      ['Kupu-kupu dewasa mengisap ...', 'nektar bunga', ['daun keras', 'daging', 'rumput kering'], 'Kupu-kupu mengisap cairan manis dari bunga.']
    ]),
    bankTopic('i2-air', 'Air, udara & tanah', '💧', { t: 'Air, udara, dan tanah', b: 'Air dipakai untuk minum, mandi, dan memasak. Udara tidak terlihat, tetapi bisa dirasakan saat ada angin. Tanah yang subur membantu tanaman tumbuh. Kita wajib menjaganya tetap bersih.' }, [
      ['Air mengalir dari tempat yang tinggi ke tempat yang lebih ...', 'rendah', ['tinggi', 'datar', 'gelap'], 'Air selalu mengalir ke tempat yang lebih rendah.'],
      ['Kita menggunakan air untuk ...', 'mandi dan minum', ['menyalakan lampu', 'menulis', 'membaca buku'], 'Air dipakai setiap hari untuk minum dan mandi.'],
      ['Cara menghemat air adalah ...', 'menutup keran setelah dipakai', ['membiarkan keran terbuka', 'mandi sangat lama', 'membuang air bersih'], 'Menutup keran mencegah air terbuang.'],
      ['Udara tidak terlihat, tetapi bisa kita rasakan saat ada ...', 'angin', ['batu', 'tanah', 'meja'], 'Angin adalah udara yang bergerak.'],
      ['Balon menggembung karena diisi ...', 'udara', ['pasir', 'air', 'tanah'], 'Udara yang ditiupkan membuat balon besar.'],
      ['Tanah yang subur biasanya berwarna ...', 'gelap kehitaman', ['putih', 'merah muda', 'biru'], 'Tanah subur banyak mengandung sisa tumbuhan yang membusuk.'],
      ['Hewan kecil yang membantu menyuburkan tanah adalah ...', 'cacing tanah', ['nyamuk', 'lalat', 'kecoak'], 'Cacing tanah menggemburkan tanah.'],
      ['Sumber air bersih di rumah adalah ...', 'sumur atau air PAM', ['selokan', 'genangan banjir', 'got'], 'Air sumur dan PAM bersih untuk dipakai.'],
      ['Asap kendaraan membuat udara menjadi ...', 'kotor', ['bersih', 'segar', 'wangi'], 'Asap kendaraan mencemari udara.'],
      ['Cara menjaga udara tetap bersih adalah ...', 'menanam pohon', ['membakar sampah', 'menebang hutan', 'mengasapi halaman'], 'Pohon membantu membersihkan udara.'],
      ['Air laut rasanya ...', 'asin', ['manis', 'pahit', 'tawar'], 'Air laut mengandung garam.'],
      ['Air hujan turun dari ...', 'awan', ['tanah', 'pohon', 'batu'], 'Air hujan berasal dari awan.'],
      ['Membuang sampah ke sungai dapat menyebabkan ...', 'banjir', ['sungai bersih', 'ikan bertambah', 'air jernih'], 'Sampah menyumbat aliran sungai.'],
      ['Tanah liat dapat dibuat menjadi ...', 'gerabah seperti pot dan kendi', ['kaca jendela', 'kertas', 'kain'], 'Tanah liat dibentuk lalu dibakar menjadi gerabah.'],
      ['Saat bernapas, kita menghirup udara yang mengandung ...', 'oksigen', ['asap', 'debu', 'pasir'], 'Tubuh kita membutuhkan oksigen.']
    ]),
    bankTopic('i2-profesi', 'Pekerjaan di sekitar kita', '👩‍⚕️', { t: 'Macam-macam pekerjaan', b: 'Setiap pekerjaan penting. Dokter mengobati orang sakit, petani menanam padi, nelayan menangkap ikan, guru mengajar, polisi menjaga keamanan.' }, [
      ['Orang yang mengobati orang sakit adalah ...', 'dokter', ['petani', 'pilot', 'koki'], 'Dokter memeriksa dan mengobati orang sakit.'],
      ['Orang yang menanam padi di sawah adalah ...', 'petani', ['nelayan', 'dokter', 'guru'], 'Petani bekerja di sawah.'],
      ['Orang yang menangkap ikan di laut adalah ...', 'nelayan', ['petani', 'sopir', 'polisi'], 'Nelayan menangkap ikan di laut.'],
      ['Orang yang mengajar di sekolah adalah ...', 'guru', ['dokter', 'tukang roti', 'pilot'], 'Guru mengajar murid di sekolah.'],
      ['Orang yang menerbangkan pesawat adalah ...', 'pilot', ['masinis', 'nakhoda', 'sopir'], 'Pilot menerbangkan pesawat.'],
      ['Orang yang memadamkan kebakaran adalah ...', 'petugas pemadam kebakaran', ['polisi', 'dokter gigi', 'tukang pos'], 'Petugas pemadam kebakaran memadamkan api.'],
      ['Orang yang mengatur lalu lintas di jalan adalah ...', 'polisi', ['petani', 'nelayan', 'penjahit'], 'Polisi lalu lintas mengatur kendaraan.'],
      ['Orang yang menjahit pakaian adalah ...', 'penjahit', ['tukang kayu', 'koki', 'montir'], 'Penjahit membuat dan memperbaiki pakaian.'],
      ['Orang yang memasak di restoran adalah ...', 'koki', ['penjahit', 'pilot', 'polisi'], 'Koki memasak makanan di restoran.'],
      ['Orang yang memperbaiki kendaraan adalah ...', 'montir', ['koki', 'guru', 'penjahit'], 'Montir memperbaiki mobil dan motor.'],
      ['Orang yang merawat kesehatan gigi adalah ...', 'dokter gigi', ['dokter hewan', 'tukang cukur', 'apoteker'], 'Dokter gigi merawat gigi.'],
      ['Orang yang merawat hewan yang sakit adalah ...', 'dokter hewan', ['dokter gigi', 'petani', 'nelayan'], 'Dokter hewan mengobati hewan.'],
      ['Orang yang mengantar surat dan paket ke rumah adalah ...', 'kurir (tukang pos)', ['masinis', 'koki', 'satpam'], 'Kurir mengantarkan surat dan paket.'],
      ['Orang yang mengemudikan kereta api adalah ...', 'masinis', ['pilot', 'nakhoda', 'montir'], 'Masinis mengemudikan kereta api.'],
      ['Orang yang membuat meja dan kursi dari kayu adalah ...', 'tukang kayu', ['tukang cukur', 'penjahit', 'koki'], 'Tukang kayu membuat perabot dari kayu.']
    ])
  );
  EN[2].push(
    bankTopic('e2-shapes', 'Shapes & numbers 11–20', '🔷', { t: 'Bentuk dan angka', b: 'circle = lingkaran, triangle = segitiga, square = persegi, rectangle = persegi panjang, star = bintang, heart = hati. eleven (11), twelve (12), thirteen (13), fifteen (15), twenty (20).' }, [
      ['"Lingkaran" in English is ...', 'circle', ['square', 'triangle', 'star'], 'lingkaran = circle.'],
      ['"Segitiga" in English is ...', 'triangle', ['rectangle', 'circle', 'heart'], 'segitiga = triangle.'],
      ['"Persegi" in English is ...', 'square', ['circle', 'oval', 'triangle'], 'persegi = square.'],
      ['"Bintang" in English is ...', 'star', ['heart', 'moon', 'square'], 'bintang = star.'],
      ['11 in English is ...', 'eleven', ['twelve', 'seven', 'one'], '11 = eleven.'],
      ['12 in English is ...', 'twelve', ['twenty', 'eleven', 'two'], '12 = twelve.'],
      ['15 in English is ...', 'fifteen', ['fifty', 'five', 'sixteen'], '15 = fifteen.'],
      ['20 in English is ...', 'twenty', ['twelve', 'two', 'thirty'], '20 = twenty.'],
      ['13 in English is ...', 'thirteen', ['thirty', 'three', 'fourteen'], '13 = thirteen.'],
      ['"Seventeen" adalah angka ...', '17', ['70', '7', '16'], 'seventeen = 17.'],
      ['Ten + five = ...', 'fifteen', ['fourteen', 'fifty', 'sixteen'], '10 + 5 = 15 = fifteen.'],
      ['"Hati" (❤️) in English is ...', 'heart', ['star', 'circle', 'square'], 'hati = heart.'],
      ['"Persegi panjang" in English is ...', 'rectangle', ['triangle', 'square', 'circle'], 'persegi panjang = rectangle.'],
      ['19 in English is ...', 'nineteen', ['ninety', 'nine', 'eighteen'], '19 = nineteen.'],
      ['"Eighteen" adalah angka ...', '18', ['80', '8', '19'], 'eighteen = 18.']
    ], 'en'),
    bankTopic('e2-home', 'My house', '🏠', { t: 'Ruangan dan benda di rumah', b: 'kitchen = dapur, bedroom = kamar tidur, bathroom = kamar mandi, living room = ruang tamu, garden = kebun. spoon = sendok, fork = garpu, plate = piring, glass = gelas, lamp = lampu.' }, [
      ['"Dapur" in English is ...', 'kitchen', ['bedroom', 'bathroom', 'garden'], 'dapur = kitchen.'],
      ['"Kamar tidur" in English is ...', 'bedroom', ['kitchen', 'living room', 'garage'], 'kamar tidur = bedroom.'],
      ['"Kamar mandi" in English is ...', 'bathroom', ['bedroom', 'kitchen', 'dining room'], 'kamar mandi = bathroom.'],
      ['"Ruang tamu" in English is ...', 'living room', ['bathroom', 'kitchen', 'bedroom'], 'ruang tamu = living room.'],
      ['"Kebun" in English is ...', 'garden', ['garage', 'kitchen', 'roof'], 'kebun = garden.'],
      ['We cook in the ...', 'kitchen', ['bedroom', 'garage', 'bathroom'], 'Kita memasak di dapur (kitchen).'],
      ['We sleep in the ...', 'bedroom', ['kitchen', 'garden', 'garage'], 'Kita tidur di kamar tidur (bedroom).'],
      ['"Tempat tidur" in English is ...', 'bed', ['bag', 'bus', 'box'], 'tempat tidur = bed.'],
      ['"Lemari pakaian" in English is ...', 'wardrobe', ['window', 'wall', 'door'], 'lemari pakaian = wardrobe.'],
      ['"Lampu" in English is ...', 'lamp', ['lamb', 'plate', 'spoon'], 'lampu = lamp.'],
      ['"Sendok" in English is ...', 'spoon', ['fork', 'plate', 'glass'], 'sendok = spoon.'],
      ['"Piring" in English is ...', 'plate', ['spoon', 'cup', 'bowl'], 'piring = plate.'],
      ['"Gelas" in English is ...', 'glass', ['plate', 'fork', 'pan'], 'gelas = glass.'],
      ['"Garpu" in English is ...', 'fork', ['spoon', 'knife', 'plate'], 'garpu = fork.'],
      ['"Atap" in English is ...', 'roof', ['floor', 'wall', 'door'], 'atap = roof.']
    ], 'en')
  );
  MATH[3].push(
    bankTopic('m3-cerita', 'Soal cerita kali & bagi', '📝', { t: 'Kali atau bagi?', b: 'Kali dipakai jika ada beberapa kelompok yang isinya sama (6 bungkus isi 8 → 6 × 8). Bagi dipakai jika sesuatu dibagi rata (36 kue untuk 4 piring → 36 : 4).' }, [
      ['Ken membeli 6 bungkus permen. Setiap bungkus berisi 8 permen. Berapa permen Ken semuanya?', '48', ['14', '42', '56'], '6 × 8 = 48.'],
      ['Seira membagi 36 kue ke dalam 4 piring sama banyak. Berapa kue di setiap piring?', '9', ['8', '32', '40'], '36 : 4 = 9.'],
      ['Satu kotak berisi 12 pensil. Berapa pensil dalam 5 kotak?', '60', ['17', '50', '72'], '5 × 12 = 60.'],
      ['Sebanyak 45 siswa dibagi menjadi 5 kelompok sama banyak. Berapa siswa di setiap kelompok?', '9', ['8', '40', '50'], '45 : 5 = 9.'],
      ['Harga 1 buku tulis Rp4.000. Ken membeli 3 buku tulis. Berapa yang harus Ken bayar?', 'Rp12.000', ['Rp7.000', 'Rp10.000', 'Rp16.000'], '3 × Rp4.000 = Rp12.000.'],
      ['Seira punya 56 manik-manik untuk membuat 7 gelang sama banyak. Berapa manik-manik di setiap gelang?', '8', ['7', '9', '49'], '56 : 7 = 8.'],
      ['Kebun Paman punya 8 baris tanaman. Setiap baris ada 9 tanaman. Berapa tanaman semuanya?', '72', ['17', '63', '81'], '8 × 9 = 72.'],
      ['Ken punya uang Rp20.000. Ken membeli 4 roti seharga Rp3.500 per roti. Berapa sisa uang Ken?', 'Rp6.000', ['Rp14.000', 'Rp16.500', 'Rp7.000'], '4 × Rp3.500 = Rp14.000. Sisa: Rp20.000 − Rp14.000 = Rp6.000.'],
      ['Satu minggu ada 7 hari. Berapa hari dalam 4 minggu?', '28 hari', ['11 hari', '24 hari', '30 hari'], '4 × 7 = 28 hari.'],
      ['Ibu membeli 3 lusin piring. 1 lusin berisi 12 buah. Berapa piring yang dibeli Ibu?', '36', ['15', '24', '312'], '3 × 12 = 36.'],
      ['Kenzo membaca 25 halaman setiap hari. Berapa halaman yang dibaca Kenzo dalam 4 hari?', '100', ['29', '75', '125'], '4 × 25 = 100.'],
      ['Sebanyak 72 telur dimasukkan ke wadah. Setiap wadah berisi 6 telur. Berapa wadah yang diperlukan?', '12', ['11', '13', '66'], '72 : 6 = 12.'],
      ['Anin punya 3 kotak krayon berisi 10 batang dan 4 batang krayon lepas. Berapa krayon Anin semuanya?', '34', ['17', '37', '43'], '3 × 10 = 30, ditambah 4 = 34.'],
      ['Seekor laba-laba berkaki 8. Berapa jumlah kaki 5 ekor laba-laba?', '40', ['13', '35', '45'], '5 × 8 = 40.'],
      ['Ken dan Seira mengumpulkan 90 botol bekas, lalu membaginya sama rata ke 3 kantong. Berapa botol di setiap kantong?', '30', ['27', '45', '87'], '90 : 3 = 30.']
    ]),
    bankTopic('m3-waktu', 'Waktu & kalender', '⏰', { t: 'Satuan waktu', b: '1 jam = 60 menit. 1 hari = 24 jam. 1 minggu = 7 hari. 1 tahun = 12 bulan. Pukul 13.00 sama dengan pukul 1 siang. Setengah jam = 30 menit, seperempat jam = 15 menit.' }, [
      ['1 jam sama dengan ... menit.', '60', ['100', '24', '30'], '1 jam = 60 menit.'],
      ['1 hari sama dengan ... jam.', '24', ['12', '60', '7'], '1 hari = 24 jam.'],
      ['1 tahun sama dengan ... bulan.', '12', ['10', '52', '365'], 'Januari sampai Desember ada 12 bulan.'],
      ['Setengah jam sama dengan ... menit.', '30', ['15', '50', '20'], 'Setengah dari 60 menit adalah 30 menit.'],
      ['Pukul 13.00 sama dengan pukul ...', '1 siang', ['3 sore', '11 siang', '12 siang'], '13 − 12 = 1, jadi pukul 1 siang.'],
      ['Seperempat jam sama dengan ... menit.', '15', ['25', '45', '4'], '60 : 4 = 15 menit.'],
      ['Ken mulai belajar pukul 19.00 selama 1 jam 30 menit. Ken selesai belajar pukul ...', '20.30', ['20.00', '21.30', '19.30'], '19.00 + 1 jam = 20.00, + 30 menit = 20.30.'],
      ['Seira tidur pukul 21.00 dan bangun pukul 05.00. Berapa lama Seira tidur?', '8 jam', ['7 jam', '9 jam', '16 jam'], '21.00 ke 24.00 = 3 jam, 00.00 ke 05.00 = 5 jam. Total 8 jam.'],
      ['2 jam sama dengan ... menit.', '120', ['100', '60', '200'], '2 × 60 = 120 menit.'],
      ['Bulan setelah Maret adalah ...', 'April', ['Februari', 'Mei', 'Juni'], 'Januari, Februari, Maret, April.'],
      ['Bulan yang jumlah harinya hanya 28 atau 29 hari adalah ...', 'Februari', ['Januari', 'Maret', 'Desember'], 'Februari punya 28 hari, atau 29 hari pada tahun kabisat.'],
      ['Hari ini hari Rabu. Tiga hari lagi adalah hari ...', 'Sabtu', ['Jumat', 'Minggu', 'Senin'], 'Kamis (1), Jumat (2), Sabtu (3).'],
      ['1 abad sama dengan ... tahun.', '100', ['10', '1.000', '50'], '1 abad = 100 tahun.'],
      ['1 windu sama dengan ... tahun.', '8', ['5', '10', '4'], '1 windu = 8 tahun.'],
      ['Kereta berangkat pukul 08.15 dan tiba pukul 10.45. Berapa lama perjalanannya?', '2 jam 30 menit', ['2 jam 15 menit', '3 jam 30 menit', '1 jam 30 menit'], '08.15 ke 10.15 = 2 jam, ke 10.45 = 30 menit lagi.']
    ])
  );
  BINDO[3].push(
    bankTopic('b3-ulang', 'Kata ulang', '🔁', { t: 'Kata yang diulang', b: 'Kata ulang dibentuk dengan mengulang kata. Utuh: buku-buku (banyak buku). Berubah bunyi: sayur-mayur, warna-warni. Berimbuhan: berjalan-jalan, tolong-menolong.' }, [
      ['Kata ulang dari "buku" adalah ...', 'buku-buku', ['bukuan', 'berbuku', 'membuku'], 'Buku diulang menjadi buku-buku.'],
      ['Kata "anak-anak" bermakna ...', 'banyak anak', ['satu anak', 'anak kecil', 'anak sulung'], 'Kata ulang utuh bermakna banyak.'],
      ['Kata ulang yang berubah bunyi adalah ...', 'sayur-mayur', ['rumah-rumah', 'meja-meja', 'lari-lari'], 'Sayur menjadi mayur, bunyinya berubah.'],
      ['"Ken ... di taman sambil bernyanyi." Kata ulang yang tepat adalah ...', 'berjalan-jalan', ['berjalan', 'jalanan', 'perjalanan'], 'Berjalan-jalan artinya berjalan santai.'],
      ['Kata yang BUKAN kata ulang adalah ...', 'berlari', ['buku-buku', 'sayur-mayur', 'warna-warni'], 'Berlari tidak diulang.'],
      ['Kata "warna-warni" artinya ...', 'bermacam-macam warna', ['satu warna', 'warna gelap', 'tidak berwarna'], 'Warna-warni = banyak warna.'],
      ['"Ibu membeli bermacam ... di pasar: apel, jeruk, dan pisang." Kata yang tepat adalah ...', 'buah-buahan', ['buahan', 'berbuah', 'pembuahan'], 'Buah-buahan berarti bermacam-macam buah.'],
      ['Kata "bolak-balik" artinya ...', 'pergi dan kembali berkali-kali', ['diam saja', 'pergi sekali', 'jatuh bangun'], 'Bolak-balik = pergi lalu kembali, berulang-ulang.'],
      ['Kata ulang untuk menyatakan banyak rumah adalah ...', 'rumah-rumah', ['berumah', 'perumah', 'rumahan'], 'Rumah diulang menjadi rumah-rumah.'],
      ['"Setelah bertengkar, Ken dan Seira saling ..." Kata yang tepat adalah ...', 'maaf-memaafkan', ['maafan', 'memaaf', 'dimaafkan'], 'Saling memberi maaf = maaf-memaafkan.'],
      ['Kata "tolong-menolong" artinya ...', 'saling membantu', ['meminta tolong sekali', 'menolak membantu', 'membantu diri sendiri'], 'Tolong-menolong berarti saling membantu.'],
      ['"Pohon di hutan itu ... sekali." Kata ulang yang tepat adalah ...', 'tinggi-tinggi', ['ketinggian', 'meninggi', 'tertinggi'], 'Tinggi-tinggi menunjukkan banyak pohon yang tinggi.'],
      ['Kata "lauk-pauk" adalah contoh kata ulang ...', 'berubah bunyi', ['utuh', 'berimbuhan', 'sebagian'], 'Lauk menjadi pauk, bunyinya berubah.'],
      ['Kata "rumah-rumah" adalah contoh kata ulang ...', 'utuh', ['berubah bunyi', 'berimbuhan', 'semu'], 'Kata dasarnya diulang seluruhnya tanpa perubahan.'],
      ['Kata "bermain-main" artinya ...', 'bermain dengan santai', ['tidak bermain', 'bermain sekali', 'bertengkar'], 'Bermain-main = bermain untuk bersenang-senang.']
    ]),
    bankTopic('b3-perintah', 'Kalimat perintah, ajakan & larangan', '📣', { t: 'Menyuruh, mengajak, melarang', b: 'Perintah: "Tutup pintunya!" Ajakan memakai ayo atau mari: "Ayo belajar!" Larangan memakai jangan atau dilarang: "Jangan buang sampah sembarangan!" Kata tolong membuat perintah lebih sopan.' }, [
      ['Yang termasuk kalimat ajakan adalah ...', 'Ayo kita membaca buku!', ['Jangan berisik!', 'Ken membaca buku.', 'Apakah kamu membaca?'], 'Ajakan memakai kata ayo.'],
      ['Yang termasuk kalimat larangan adalah ...', 'Jangan memetik bunga!', ['Ayo menanam bunga!', 'Bunga itu indah.', 'Siapa memetik bunga?'], 'Larangan memakai kata jangan.'],
      ['Yang termasuk kalimat perintah adalah ...', 'Tolong ambilkan sapu itu!', ['Sapu itu di dapur.', 'Apakah sapunya baru?', 'Wah, sapunya bagus!'], 'Kalimat ini meminta orang melakukan sesuatu.'],
      ['Kata yang biasa dipakai dalam kalimat ajakan adalah ...', 'mari', ['jangan', 'siapa', 'karena'], 'Contoh: Mari kita belajar!'],
      ['Kata yang biasa dipakai dalam kalimat larangan adalah ...', 'dilarang', ['ayo', 'mari', 'tolong'], 'Contoh: Dilarang parkir di sini.'],
      ['Tulisan "Dilarang merokok" artinya ...', 'tidak boleh merokok', ['boleh merokok', 'harus merokok', 'ayo merokok'], 'Dilarang berarti tidak boleh.'],
      ['Kalimat perintah biasanya diakhiri tanda ...', 'seru (!)', ['tanya (?)', 'koma (,)', 'titik dua (:)'], 'Contoh: Tutup pintunya!'],
      ['Tulisan yang tepat dipasang di tepi kolam yang dalam adalah ...', 'Dilarang berenang di sini!', ['Ayo berenang di sini!', 'Kolam ini segar.', 'Mari bermain air di sini!'], 'Kolam dalam berbahaya, jadi perlu larangan.'],
      ['"Ayo, Seira, kita ... kelas bersama-sama!" Kata yang tepat adalah ...', 'bersihkan', ['kotori', 'rusak', 'tinggalkan'], 'Ajakan yang baik adalah membersihkan kelas.'],
      ['Kalimat permintaan yang sopan adalah ...', 'Tolong bukakan pintu, ya.', ['Buka pintu itu sekarang juga!', 'Pintu! Buka!', 'Kamu harus buka pintu!'], 'Kata tolong membuat permintaan lebih sopan.'],
      ['"Ayo kita salat berjamaah!" termasuk kalimat ...', 'ajakan', ['larangan', 'berita', 'tanya'], 'Ada kata ayo yang mengajak.'],
      ['"Jangan membuang sampah ke sungai!" termasuk kalimat ...', 'larangan', ['ajakan', 'berita', 'tanya'], 'Ada kata jangan yang melarang.'],
      ['Ubah menjadi kalimat perintah: "Kamu menutup jendela."', 'Tutuplah jendela itu!', ['Jendela itu tertutup.', 'Apakah jendela tertutup?', 'Jendela itu besar.'], 'Kalimat perintah menyuruh, diakhiri tanda seru.'],
      ['Kalimat ajakan untuk menjaga kebersihan adalah ...', 'Mari kita buang sampah pada tempatnya!', ['Sampah itu bau.', 'Dilarang membuang sampah!', 'Siapa yang membuang sampah?'], 'Mari mengajak semua orang menjaga kebersihan.'],
      ['Akhiran -lah pada "Duduklah di sini!" membuat perintah terdengar lebih ...', 'halus', ['kasar', 'panjang', 'bertanya'], 'Akhiran -lah memperhalus perintah.']
    ]),
    bankTopic('b3-fabel', 'Dongeng & fabel', '🦊', { t: 'Cerita dan pesannya', b: 'Fabel adalah cerita dengan tokoh hewan yang bisa berbicara seperti manusia. Setiap cerita punya tokoh, latar (tempat dan waktu), dan amanat (pesan).' }, [
      ['Cerita dengan tokoh hewan yang bisa berbicara disebut ...', 'fabel', ['puisi', 'berita', 'biografi'], 'Fabel bertokoh hewan yang bertingkah seperti manusia.'],
      ['Pesan yang ingin disampaikan dalam cerita disebut ...', 'amanat', ['judul', 'tokoh', 'latar'], 'Amanat adalah pesan cerita.'],
      ['Tempat dan waktu terjadinya cerita disebut ...', 'latar', ['amanat', 'tokoh', 'judul'], 'Latar menjawab di mana dan kapan.'],
      ['Dalam cerita "Kancil dan Buaya", kancil menipu buaya agar bisa menyeberang sungai. Kancil digambarkan sebagai hewan yang ...', 'cerdik', ['bodoh', 'malas', 'penakut'], 'Kancil menemukan akal untuk menyeberang.'],
      ['Dalam cerita "Kura-kura dan Kelinci", kelinci tertidur, sedangkan kura-kura terus berjalan hingga menang. Amanatnya adalah ...', 'jangan sombong dan teruslah berusaha', ['tidur siang itu penting', 'kelinci lebih cepat', 'jangan pernah berlomba'], 'Kelinci kalah karena sombong, kura-kura menang karena tekun.'],
      ['Dalam cerita "Kura-kura dan Kelinci", siapa yang memenangkan lomba?', 'kura-kura', ['kelinci', 'kancil', 'buaya'], 'Kura-kura terus berjalan saat kelinci tidur.'],
      ['Dalam cerita "Semut dan Belalang", semut menyimpan makanan, sedangkan belalang bermain saja. Saat musim paceklik, belalang kelaparan. Amanatnya adalah ...', 'bersiaplah sejak dini dan jangan malas', ['bermainlah sepanjang hari', 'jangan menolong teman', 'semut itu kecil'], 'Semut rajin menyiapkan bekal.'],
      ['Seekor gagak memasukkan kerikil ke dalam kendi sampai airnya naik, lalu ia bisa minum. Sifat gagak itu adalah ...', 'cerdik dan pantang menyerah', ['mudah putus asa', 'pemalas', 'sombong'], 'Gagak terus mencari cara sampai berhasil.'],
      ['Tokoh yang berbuat baik dalam cerita disebut tokoh ...', 'protagonis', ['antagonis', 'figuran', 'pengarang'], 'Protagonis adalah tokoh baik.'],
      ['Tokoh yang berbuat jahat dalam cerita disebut tokoh ...', 'antagonis', ['protagonis', 'narator', 'pembaca'], 'Antagonis adalah tokoh yang jahat.'],
      ['Cerita "Malin Kundang" berasal dari ...', 'Sumatra Barat', ['Jawa Barat', 'Bali', 'Papua'], 'Malin Kundang adalah cerita rakyat Minangkabau, Sumatra Barat.'],
      ['Cerita "Sangkuriang" berasal dari ...', 'Jawa Barat', ['Sumatra Barat', 'Kalimantan', 'Sulawesi'], 'Sangkuriang adalah cerita rakyat Sunda tentang Gunung Tangkuban Parahu.'],
      ['Malin Kundang dikutuk menjadi batu karena ...', 'durhaka kepada ibunya', ['terlalu rajin', 'suka menolong', 'tidak bisa berenang'], 'Malin tidak mau mengakui ibunya.'],
      ['Cerita yang biasanya diawali kalimat "Pada zaman dahulu kala ..." adalah ...', 'dongeng', ['berita', 'resep', 'surat'], 'Dongeng menceritakan kisah zaman dahulu.'],
      ['"Si Kancil mencuri timun Pak Tani, lalu tertangkap." Amanat cerita ini adalah ...', 'jangan mengambil milik orang lain', ['timun itu enak', 'kebun harus luas', 'kancil hewan lucu'], 'Mencuri merugikan orang lain dan ada akibatnya.']
    ])
  );
  IPAS[3].push(
    bankTopic('i3-energi', 'Energi & perubahannya', '⚡', { t: 'Energi di sekitar kita', b: 'Sumber energi: matahari, air, angin, makanan, dan bahan bakar. Energi bisa berubah bentuk. Lampu: listrik → cahaya. Kipas angin: listrik → gerak. Setrika: listrik → panas. Radio: listrik → bunyi.' }, [
      ['Sumber energi terbesar bagi bumi adalah ...', 'matahari', ['bulan', 'bintang jatuh', 'awan'], 'Matahari memberi cahaya dan panas bagi bumi.'],
      ['Lampu yang menyala mengubah energi listrik menjadi energi ...', 'cahaya', ['gerak', 'bunyi', 'kimia'], 'Lampu menghasilkan cahaya.'],
      ['Kipas angin mengubah energi listrik menjadi energi ...', 'gerak', ['cahaya', 'panas', 'kimia'], 'Baling-baling kipas berputar (bergerak).'],
      ['Tubuh kita mendapat energi dari ...', 'makanan', ['pakaian', 'sepatu', 'buku'], 'Makanan memberi energi untuk bergerak dan berpikir.'],
      ['Contoh sumber energi yang ramah lingkungan adalah ...', 'panel surya', ['bensin', 'batu bara', 'minyak tanah'], 'Panel surya memakai cahaya matahari yang tidak habis.'],
      ['Kincir angin memanfaatkan energi ...', 'angin', ['matahari', 'bunyi', 'magnet'], 'Angin memutar baling-baling kincir.'],
      ['Menjemur pakaian memanfaatkan energi ...', 'panas matahari', ['listrik', 'bunyi', 'magnet'], 'Panas matahari mengeringkan pakaian.'],
      ['Gitar yang dipetik menghasilkan energi ...', 'bunyi', ['cahaya', 'listrik', 'panas'], 'Senar yang bergetar menghasilkan bunyi.'],
      ['Cara menghemat listrik adalah ...', 'mematikan lampu saat tidak dipakai', ['menyalakan TV tanpa ditonton', 'membiarkan AC menyala saat pergi', 'membiarkan pengisi daya terus tercolok'], 'Mematikan alat yang tidak dipakai menghemat listrik.'],
      ['Bensin digunakan sebagai bahan bakar untuk ...', 'kendaraan bermotor', ['sepeda kayuh', 'layang-layang', 'perahu layar'], 'Mobil dan motor memakai bensin.'],
      ['Setrika mengubah energi listrik menjadi energi ...', 'panas', ['bunyi', 'gerak', 'cahaya'], 'Setrika panas untuk merapikan pakaian.'],
      ['Baterai menyimpan energi ...', 'kimia', ['bunyi', 'angin', 'cahaya'], 'Di dalam baterai ada zat kimia yang menghasilkan listrik.'],
      ['Pembangkit Listrik Tenaga Air (PLTA) memanfaatkan energi ...', 'air', ['angin', 'matahari', 'batu bara'], 'Aliran air memutar turbin untuk menghasilkan listrik.'],
      ['Kedua telapak tangan yang digosok-gosokkan terasa hangat karena ...', 'gesekan menghasilkan panas', ['tangan basah', 'ada listrik', 'ada magnet'], 'Gesekan mengubah energi gerak menjadi panas.'],
      ['Radio mengubah energi listrik menjadi energi ...', 'bunyi', ['panas', 'gerak', 'kimia'], 'Radio mengeluarkan suara.']
    ]),
    bankTopic('i3-hewan', 'Ciri hewan & makanannya', '🦁', { t: 'Mengenal hewan', b: 'Herbivora memakan tumbuhan, karnivora memakan daging, omnivora memakan keduanya, insektivora memakan serangga. Hewan bernapas dengan paru-paru, insang, atau trakea.' }, [
      ['Sapi, kambing, dan kelinci yang makan rumput termasuk hewan ...', 'herbivora', ['karnivora', 'omnivora', 'insektivora'], 'Herbivora = hewan pemakan tumbuhan.'],
      ['Hewan pemakan serangga disebut ...', 'insektivora', ['herbivora', 'karnivora', 'omnivora'], 'Insekta = serangga. Contohnya cicak.'],
      ['Hewan yang tubuhnya tertutup sisik adalah ...', 'ikan', ['ayam', 'kucing', 'kambing'], 'Tubuh ikan ditutupi sisik.'],
      ['Contoh hewan herbivora adalah ...', 'kambing', ['harimau', 'elang', 'buaya'], 'Kambing memakan rumput dan daun.'],
      ['Contoh hewan karnivora adalah ...', 'harimau', ['sapi', 'kelinci', 'kuda'], 'Harimau memakan daging.'],
      ['Contoh hewan omnivora adalah ...', 'ayam', ['singa', 'kambing', 'sapi'], 'Ayam memakan biji-bijian dan cacing.'],
      ['Ikan bernapas dengan ...', 'insang', ['paru-paru', 'kulit saja', 'trakea'], 'Insang mengambil oksigen dari air.'],
      ['Belalang bernapas dengan ...', 'trakea', ['insang', 'paru-paru', 'hidung'], 'Serangga bernapas dengan trakea.'],
      ['Paus bernapas dengan ...', 'paru-paru', ['insang', 'trakea', 'kulit'], 'Paus mamalia, ia muncul ke permukaan untuk mengambil udara.'],
      ['Hewan yang dapat hidup di air dan di darat adalah ...', 'katak', ['kucing', 'ikan mas', 'burung'], 'Katak termasuk amfibi.'],
      ['Bunglon melindungi diri dengan cara ...', 'mengubah warna kulit', ['mengeluarkan tinta', 'menggulung tubuh', 'memutus ekor'], 'Warna bunglon menyamar dengan lingkungannya.'],
      ['Cicak melindungi diri dengan cara ...', 'memutuskan ekornya', ['mengubah warna', 'mengeluarkan bau', 'menyengat'], 'Ekor cicak putus untuk mengecoh musuh.'],
      ['Gigi taring yang tajam dimiliki oleh hewan ...', 'karnivora', ['herbivora', 'pemakan biji', 'pemakan rumput'], 'Taring dipakai untuk merobek daging.'],
      ['Hewan yang aktif pada malam hari adalah ...', 'kelelawar', ['ayam', 'kupu-kupu', 'burung pipit'], 'Kelelawar mencari makan di malam hari (nokturnal).'],
      ['Penutup tubuh burung berupa ...', 'bulu', ['sisik', 'cangkang', 'rambut'], 'Tubuh burung tertutup bulu.']
    ]),
    bankTopic('i3-cuaca', 'Cuaca & iklim', '🌦️', { t: 'Mengenal cuaca', b: 'Cuaca adalah keadaan udara di suatu tempat dalam waktu singkat: cerah, berawan, atau hujan. Suhu diukur dengan termometer. Indonesia beriklim tropis dengan musim hujan dan musim kemarau.' }, [
      ['Keadaan udara di suatu tempat dalam waktu singkat disebut ...', 'cuaca', ['iklim', 'musim', 'suhu'], 'Cuaca bisa berubah dalam sehari.'],
      ['Alat untuk mengukur suhu udara adalah ...', 'termometer', ['penggaris', 'timbangan', 'stopwatch'], 'Termometer mengukur panas atau dinginnya suhu.'],
      ['Lembaga yang memberi informasi prakiraan cuaca di Indonesia adalah ...', 'BMKG', ['PLN', 'PDAM', 'Pertamina'], 'BMKG = Badan Meteorologi, Klimatologi, dan Geofisika.'],
      ['Musim hujan di Indonesia biasanya terjadi sekitar bulan ...', 'Oktober sampai Maret', ['April sampai September', 'Juni sampai Agustus', 'hanya bulan Desember'], 'Musim hujan umumnya sekitar Oktober–Maret, kemarau sekitar April–September.'],
      ['Saat musim kemarau, petani sering kesulitan mendapatkan ...', 'air', ['cahaya matahari', 'angin', 'panas'], 'Kemarau jarang hujan, sehingga air berkurang.'],
      ['Cuaca saat langit tertutup awan tetapi tidak hujan disebut ...', 'berawan', ['cerah', 'hujan lebat', 'badai salju'], 'Langit penuh awan disebut berawan.'],
      ['Pakaian yang cocok dipakai saat cuaca panas adalah ...', 'kaus tipis berbahan katun', ['jaket tebal', 'sweter wol', 'jas hujan'], 'Bahan tipis dan menyerap keringat terasa sejuk.'],
      ['Indonesia beriklim ...', 'tropis', ['kutub', 'gurun', 'subtropis'], 'Indonesia dilalui garis khatulistiwa, jadi beriklim tropis.'],
      ['Hujan terjadi karena uap air di awan ...', 'mengembun menjadi titik-titik air', ['menguap ke angkasa', 'membeku menjadi batu', 'terbakar matahari'], 'Titik air yang berat jatuh menjadi hujan.'],
      ['Kabut sering terlihat pada ...', 'pagi hari', ['siang terik', 'sore yang panas', 'tengah hari'], 'Udara pagi yang dingin membuat uap air mengembun menjadi kabut.'],
      ['Bencana yang dapat terjadi saat hujan turun terus-menerus adalah ...', 'banjir', ['kekeringan', 'kebakaran hutan', 'gempa bumi'], 'Air hujan yang berlebihan bisa meluap.'],
      ['Bencana yang dapat terjadi saat kemarau panjang adalah ...', 'kekeringan', ['banjir', 'tanah longsor', 'tsunami'], 'Kemarau panjang membuat sumber air mengering.'],
      ['Satuan suhu yang biasa dipakai di Indonesia adalah ...', 'derajat Celsius', ['kilogram', 'meter', 'liter'], 'Suhu ditulis dengan °C (derajat Celsius).'],
      ['Kegiatan yang cocok saat cuaca cerah adalah ...', 'menjemur pakaian', ['memakai jas hujan', 'mengangkat jemuran karena hujan', 'membawa payung untuk hujan'], 'Cuaca cerah membuat pakaian cepat kering.'],
      ['Kilat terlihat lebih dulu daripada suara guntur terdengar karena ...', 'cahaya merambat lebih cepat daripada bunyi', ['bunyi lebih cepat daripada cahaya', 'guntur berasal dari bawah tanah', 'mata lebih dekat ke langit'], 'Cahaya jauh lebih cepat daripada bunyi.']
    ])
  );
  EN[3].push(
    bankTopic('e3-clothes', 'Clothes', '👕', { t: 'Pakaian', b: 'T-shirt = kaus, shirt = kemeja, trousers = celana panjang, shorts = celana pendek, skirt = rok, dress = gaun, shoes = sepatu, socks = kaus kaki, hat = topi, jacket = jaket.' }, [
      ['"Kaus" in English is ...', 'T-shirt', ['trousers', 'shoes', 'hat'], 'kaus = T-shirt.'],
      ['"Celana panjang" in English is ...', 'trousers', ['skirt', 'socks', 'shirt'], 'celana panjang = trousers.'],
      ['"Rok" in English is ...', 'skirt', ['shirt', 'scarf', 'sock'], 'rok = skirt.'],
      ['"Sepatu" in English is ...', 'shoes', ['socks', 'gloves', 'hats'], 'sepatu = shoes.'],
      ['"Kaus kaki" in English is ...', 'socks', ['shoes', 'shorts', 'shirts'], 'kaus kaki = socks.'],
      ['"Topi" in English is ...', 'hat', ['hot', 'bag', 'coat'], 'topi = hat.'],
      ['"Jaket" in English is ...', 'jacket', ['jeans', 'dress', 'belt'], 'jaket = jacket.'],
      ['"Celana pendek" in English is ...', 'shorts', ['shirts', 'skirts', 'shoes'], 'celana pendek = shorts.'],
      ['"Gaun" in English is ...', 'dress', ['dish', 'desk', 'drum'], 'gaun = dress.'],
      ['It is raining. Wear your ...', 'raincoat', ['swimsuit', 'sunglasses', 'sandals'], 'Saat hujan, pakai jas hujan (raincoat).'],
      ['I wear ... on my feet.', 'shoes', ['a hat', 'gloves', 'a scarf'], 'Sepatu dipakai di kaki (feet).'],
      ['I wear a ... on my head.', 'hat', ['sock', 'shoe', 'glove'], 'Topi dipakai di kepala (head).'],
      ['"Ikat pinggang" in English is ...', 'belt', ['bell', 'bed', 'ball'], 'ikat pinggang = belt.'],
      ['"Sarung tangan" in English is ...', 'gloves', ['socks', 'shoes', 'glasses'], 'sarung tangan = gloves.'],
      ['"Seragam sekolah" in English is ...', 'school uniform', ['school bag', 'school bus', 'school yard'], 'seragam sekolah = school uniform.']
    ], 'en'),
    bankTopic('e3-verbs', 'Action words', '🏃', { t: 'Kata kerja', b: 'run = berlari, jump = melompat, swim = berenang, sing = bernyanyi, read = membaca, write = menulis, draw = menggambar, dance = menari, sit = duduk, stand = berdiri.' }, [
      ['"Berlari" in English is ...', 'run', ['jump', 'swim', 'sit'], 'berlari = run.'],
      ['"Melompat" in English is ...', 'jump', ['run', 'walk', 'sing'], 'melompat = jump.'],
      ['"Berenang" in English is ...', 'swim', ['sing', 'sleep', 'sit'], 'berenang = swim.'],
      ['"Bernyanyi" in English is ...', 'sing', ['swim', 'sit', 'stand'], 'bernyanyi = sing.'],
      ['"Membaca" in English is ...', 'read', ['write', 'draw', 'ride'], 'membaca = read.'],
      ['"Menulis" in English is ...', 'write', ['read', 'ride', 'wash'], 'menulis = write.'],
      ['"Menggambar" in English is ...', 'draw', ['drink', 'dance', 'drive'], 'menggambar = draw.'],
      ['"Menari" in English is ...', 'dance', ['draw', 'drink', 'dive'], 'menari = dance.'],
      ['"Minum" in English is ...', 'drink', ['eat', 'cook', 'cry'], 'minum = drink.'],
      ['"Memasak" in English is ...', 'cook', ['look', 'book', 'kick'], 'memasak = cook.'],
      ['"Duduk" in English is ...', 'sit', ['stand', 'sleep', 'sing'], 'duduk = sit.'],
      ['"Berdiri" in English is ...', 'stand', ['sit', 'swim', 'sing'], 'berdiri = stand.'],
      ['Fish can ...', 'swim', ['fly', 'climb', 'run'], 'Ikan bisa berenang.'],
      ['Birds can ...', 'fly', ['swim', 'read', 'drive'], 'Burung bisa terbang.'],
      ['"Naik sepeda" in English is ...', 'ride a bike', ['drive a bike', 'read a bike', 'walk a bike'], 'naik sepeda = ride a bike.']
    ], 'en')
  );
  MATH[4].push(
    bankTopic('m4-cerita', 'Soal cerita pecahan, KPK & FPB', '📝', { t: 'Kapan KPK, kapan FPB?', b: 'KPK dipakai untuk mencari kapan kejadian terjadi bersamaan lagi (lampu menyala bersama). FPB dipakai untuk membagi rata sebanyak-banyaknya (apel dan jeruk ke keranjang). Pecahan dari jumlah: 1/3 dari 12 = 12 : 3 = 4.' }, [
      ['Ken memakan 1/4 bagian pizza dan Seira memakan 2/4 bagian. Berapa bagian pizza yang dimakan mereka?', '3/4', ['3/8', '2/4', '1/2'], 'Penyebutnya sama, jumlahkan pembilangnya: 1/4 + 2/4 = 3/4.'],
      ['Seira punya 12 kue. Sebanyak 1/3 bagian diberikan kepada Anin. Berapa kue yang diberikan kepada Anin?', '4', ['3', '8', '9'], '1/3 dari 12 = 12 : 3 = 4.'],
      ['Lampu A menyala setiap 4 menit dan lampu B setiap 6 menit. Keduanya baru saja menyala bersama. Setelah berapa menit keduanya menyala bersama lagi?', '12 menit', ['10 menit', '24 menit', '2 menit'], 'KPK dari 4 dan 6 adalah 12.'],
      ['Ada 18 apel dan 24 jeruk. Semua buah dibagi ke keranjang dengan isi yang sama, sebanyak-banyaknya keranjang. Berapa keranjang yang diperlukan?', '6', ['3', '12', '42'], 'FPB dari 18 dan 24 adalah 6.'],
      ['Seira berenang setiap 3 hari dan Ken setiap 4 hari. Hari ini mereka berenang bersama. Setelah berapa hari mereka berenang bersama lagi?', '12', ['7', '24', '1'], 'KPK dari 3 dan 4 adalah 12.'],
      ['Harga 1 kg gula Rp15.000. Ibu membeli 3 kg dan membayar dengan uang Rp50.000. Berapa kembaliannya?', 'Rp5.000', ['Rp35.000', 'Rp15.000', 'Rp45.000'], '3 × Rp15.000 = Rp45.000. Kembalian: Rp50.000 − Rp45.000 = Rp5.000.'],
      ['Pita sepanjang 2 m dipotong menjadi 8 bagian sama panjang. Berapa panjang setiap potongan?', '25 cm', ['20 cm', '16 cm', '4 cm'], '2 m = 200 cm. 200 : 8 = 25 cm.'],
      ['Di kelas Seira ada 32 siswa. Sebanyak 3/8 dari mereka laki-laki. Berapa siswa laki-laki?', '12', ['20', '8', '24'], '32 : 8 = 4, lalu 4 × 3 = 12.'],
      ['Ken punya 1.250 kelereng dan Seira punya 875 kelereng. Berapa selisih kelereng mereka?', '375', ['2.125', '425', '385'], '1.250 − 875 = 375.'],
      ['Sebuah truk mengangkut 125 karung beras setiap hari. Berapa karung yang diangkut dalam 6 hari?', '750', ['131', '625', '720'], '6 × 125 = 750.'],
      ['Pak Mufti punya 480 bibit cabai yang ditanam di 8 petak sama banyak. Berapa bibit di setiap petak?', '60', ['48', '472', '70'], '480 : 8 = 60.'],
      ['Kebun berbentuk persegi panjang dengan panjang 12 m dan lebar 8 m. Berapa luas kebun itu?', '96 m²', ['40 m²', '20 m²', '86 m²'], 'Luas = panjang × lebar = 12 × 8 = 96 m².'],
      ['Sebuah taman berbentuk persegi dengan sisi 15 m. Berapa keliling taman itu?', '60 m', ['225 m', '30 m', '45 m'], 'Keliling persegi = 4 × sisi = 4 × 15 = 60 m.'],
      ['Ken sudah membaca 3/5 bagian buku yang tebalnya 100 halaman. Berapa halaman yang sudah dibaca Ken?', '60', ['30', '40', '65'], '100 : 5 = 20, lalu 20 × 3 = 60.'],
      ['Nilai ulangan Seira adalah 80, 90, dan 85. Berapa jumlah nilainya?', '255', ['245', '265', '175'], '80 + 90 + 85 = 255.']
    ]),
    bankTopic('m4-sudut', 'Sudut & bangun datar', '📐', { t: 'Mengenal sudut', b: 'Sudut siku-siku = 90°. Sudut lancip kurang dari 90°. Sudut tumpul lebih dari 90° tetapi kurang dari 180°. Jumlah sudut segitiga = 180°, jumlah sudut segi empat = 360°.' }, [
      ['Besar sudut siku-siku adalah ...', '90°', ['45°', '180°', '60°'], 'Sudut siku-siku seperti pojok buku, besarnya 90°.'],
      ['Sudut yang besarnya kurang dari 90° disebut ...', 'sudut lancip', ['sudut tumpul', 'sudut siku-siku', 'sudut lurus'], 'Lancip = kurang dari 90°.'],
      ['Sudut yang lebih dari 90° tetapi kurang dari 180° disebut ...', 'sudut tumpul', ['sudut lancip', 'sudut siku-siku', 'sudut refleks'], 'Tumpul = antara 90° dan 180°.'],
      ['Jumlah besar sudut dalam segitiga adalah ...', '180°', ['90°', '360°', '270°'], 'Ketiga sudut segitiga selalu berjumlah 180°.'],
      ['Jumlah besar sudut dalam persegi panjang adalah ...', '360°', ['180°', '90°', '270°'], '4 sudut × 90° = 360°.'],
      ['Jarum jam yang menunjukkan pukul 03.00 membentuk sudut ...', 'siku-siku', ['lancip', 'tumpul', 'lurus'], 'Pukul 03.00 jarum membentuk 90°.'],
      ['Bangun datar dengan 4 sisi sama panjang dan 4 sudut siku-siku adalah ...', 'persegi', ['persegi panjang', 'jajargenjang', 'trapesium'], 'Persegi: semua sisi sama dan semua sudut 90°.'],
      ['Bangun datar yang hanya punya sepasang sisi sejajar adalah ...', 'trapesium', ['persegi', 'belah ketupat', 'layang-layang'], 'Trapesium punya tepat sepasang sisi sejajar.'],
      ['Segitiga yang ketiga sisinya sama panjang disebut ...', 'segitiga sama sisi', ['segitiga sama kaki', 'segitiga siku-siku', 'segitiga sembarang'], 'Sama sisi = ketiga sisi sama panjang.'],
      ['Persegi punya ... sumbu simetri.', '4', ['2', '1', '0'], '2 garis tegak/mendatar dan 2 diagonal.'],
      ['Persegi panjang punya ... sumbu simetri.', '2', ['4', '1', '0'], 'Sumbu simetrinya garis tengah mendatar dan tegak saja.'],
      ['Belah ketupat punya ... diagonal.', '2', ['4', '1', '3'], 'Dua diagonal belah ketupat berpotongan tegak lurus.'],
      ['Luas segitiga dengan alas 10 cm dan tinggi 6 cm adalah ...', '30 cm²', ['60 cm²', '16 cm²', '36 cm²'], 'Luas = 1/2 × alas × tinggi = 1/2 × 10 × 6 = 30 cm².'],
      ['Keliling persegi panjang dengan panjang 9 cm dan lebar 4 cm adalah ...', '26 cm', ['36 cm', '13 cm', '18 cm'], 'Keliling = 2 × (9 + 4) = 26 cm.'],
      ['Bangun datar yang tidak punya titik sudut adalah ...', 'lingkaran', ['segitiga', 'persegi', 'trapesium'], 'Lingkaran hanya punya satu sisi lengkung.']
    ])
  );
  BINDO[4].push(
    bankTopic('b4-prosedur', 'Teks petunjuk (prosedur)', '🧾', { t: 'Langkah demi langkah', b: 'Teks prosedur berisi langkah-langkah melakukan sesuatu secara urut. Biasanya ada tujuan, alat dan bahan, serta langkah-langkah. Kata urutan: pertama, kemudian, setelah itu, terakhir.' }, [
      ['Teks yang berisi langkah-langkah melakukan sesuatu disebut ...', 'teks prosedur', ['teks narasi', 'teks deskripsi', 'puisi'], 'Prosedur = urutan langkah.'],
      ['Bagian teks prosedur yang berisi "gelas, sendok, gula" adalah ...', 'alat dan bahan', ['tujuan', 'langkah-langkah', 'judul'], 'Gelas dan sendok adalah alat, gula adalah bahan.'],
      ['Kata penghubung yang menunjukkan urutan adalah ...', 'kemudian', ['tetapi', 'karena', 'atau'], 'Kemudian menandai langkah berikutnya.'],
      ['"Cara membuat teh manis: (1) siapkan gelas, (2) masukkan teh celup dan gula, (3) tuang air panas, (4) aduk." Langkah ketiga adalah ...', 'menuang air panas', ['mengaduk', 'menyiapkan gelas', 'memasukkan gula'], 'Langkah (3): tuang air panas.'],
      ['"Cara membuat teh manis: (1) siapkan gelas, (2) masukkan teh celup dan gula, (3) tuang air panas, (4) aduk." Setelah air panas dituang, langkah berikutnya adalah ...', 'mengaduk', ['menyiapkan gelas', 'membuang teh', 'memasukkan gula'], 'Langkah (4) adalah mengaduk.'],
      ['Langkah pertama mencuci tangan yang benar adalah ...', 'membasahi tangan dengan air', ['mengeringkan tangan', 'menggosok sela-sela jari', 'membilas sabun'], 'Tangan dibasahi dulu sebelum diberi sabun.'],
      ['Kalimat dalam teks prosedur biasanya berupa kalimat ...', 'perintah', ['tanya', 'seruan heran', 'cerita masa lalu'], 'Contoh: Tuang air, aduk rata.'],
      ['Judul yang cocok untuk teks prosedur adalah ...', 'Cara Menanam Cabai di Pot', ['Liburan ke Pantai', 'Kucingku Lucu', 'Pahlawan Nasional'], 'Judul prosedur biasanya diawali "Cara ...".'],
      ['Apa akibatnya jika langkah teks prosedur tidak diikuti dengan urut?', 'hasilnya bisa gagal', ['hasilnya pasti lebih baik', 'tidak ada akibat apa pun', 'alatnya menjadi baru'], 'Urutan langkah menentukan hasil.'],
      ['Pada teks prosedur, kata "terakhir" menandai ...', 'langkah penutup', ['langkah awal', 'judul', 'bahan'], 'Terakhir = langkah paling akhir.'],
      ['Teks petunjuk cara minum obat biasanya terdapat pada ...', 'kemasan obat', ['buku cerita', 'kalender', 'koran olahraga'], 'Aturan pakai ditulis di kemasan obat.'],
      ['Langkah menanam biji: (a) tutup biji dengan tanah, (b) siapkan pot berisi tanah, (c) masukkan biji ke lubang. Urutan yang benar adalah ...', 'b, c, a', ['a, b, c', 'c, b, a', 'a, c, b'], 'Siapkan pot, masukkan biji, lalu tutup dengan tanah.'],
      ['Kata kerja yang sering dipakai dalam resep masakan adalah ...', 'aduk', ['tidur', 'lari', 'nyanyi'], 'Resep berisi perintah seperti aduk, tuang, potong.'],
      ['Resep masakan termasuk jenis teks ...', 'prosedur', ['narasi', 'puisi', 'laporan'], 'Resep berisi bahan dan langkah memasak.'],
      ['"Gunting kertas mengikuti garis. ..., tempelkan potongan kertas pada karton." Kata penghubung yang tepat adalah ...', 'Setelah itu', ['Tetapi', 'Karena', 'Walaupun'], 'Setelah itu menandai langkah berikutnya.']
    ]),
    bankTopic('b4-pantun', 'Pantun & puisi', '🎵', { t: 'Pantun dan puisi', b: 'Pantun terdiri dari 4 baris bersajak a-b-a-b. Baris 1–2 disebut sampiran, baris 3–4 disebut isi. Dalam puisi, satu baris disebut larik, kumpulan larik disebut bait, dan persamaan bunyi disebut rima.' }, [
      ['Pantun biasa terdiri dari ... baris.', '4', ['2', '3', '6'], 'Pantun biasa punya 4 baris.'],
      ['Sajak pantun adalah ...', 'a-b-a-b', ['a-a-a-a', 'a-a-b-b', 'a-b-b-a'], 'Bunyi akhir baris 1 sama dengan 3, baris 2 sama dengan 4.'],
      ['Baris pertama dan kedua pada pantun disebut ...', 'sampiran', ['isi', 'bait', 'rima'], 'Sampiran adalah pengantar.'],
      ['Baris ketiga dan keempat pada pantun disebut ...', 'isi', ['sampiran', 'judul', 'rima'], 'Isi berisi maksud atau pesan pantun.'],
      ['Satu baris dalam puisi disebut ...', 'larik', ['bait', 'rima', 'judul'], 'Larik = baris puisi.'],
      ['Kumpulan larik dalam puisi disebut ...', 'bait', ['larik', 'sajak', 'kalimat'], 'Beberapa larik membentuk satu bait.'],
      ['Persamaan bunyi di akhir baris puisi disebut ...', 'rima', ['larik', 'bait', 'amanat'], 'Rima membuat puisi enak didengar.'],
      ['"Buah semangka buah duku, / dibeli Ibu di pasar baru. / Rajin membaca setiap waktu, / pasti ilmu bertambah selalu." Isi pantun ini tentang ...', 'rajin membaca', ['buah-buahan', 'pasar baru', 'Ibu berbelanja'], 'Isi pantun ada di baris 3 dan 4.'],
      ['"Ada ubi ada talas, / ada budi ada balas." Pantun dua baris ini disebut ...', 'karmina (pantun kilat)', ['pantun empat baris', 'syair', 'gurindam'], 'Karmina hanya punya 2 baris.'],
      ['Pantun yang berisi nasihat disebut pantun ...', 'nasihat', ['jenaka', 'teka-teki', 'perkenalan'], 'Isinya memberi nasihat.'],
      ['Pantun yang lucu dan menghibur disebut pantun ...', 'jenaka', ['nasihat', 'agama', 'teka-teki'], 'Jenaka = lucu.'],
      ['"Kalau ada sumur di ladang, / boleh kita menumpang mandi. / Kalau ada umurku panjang, / boleh kita ..." Lanjutan yang tepat adalah ...', 'berjumpa lagi', ['mandi lagi', 'pergi ke ladang', 'menumpang tidur'], 'Rimanya: mandi – lagi (bunyi i).'],
      ['Membaca puisi dengan ekspresi, lafal, dan intonasi yang tepat disebut ...', 'deklamasi', ['diskusi', 'wawancara', 'pidato'], 'Deklamasi adalah membacakan puisi dengan penghayatan.'],
      ['Kata "bagai" dan "seperti" dalam puisi dipakai untuk ...', 'membandingkan (perumpamaan)', ['bertanya', 'melarang', 'menghitung'], 'Contoh: Wajahnya bagai bulan purnama.'],
      ['Puisi tentang guru biasanya berisi rasa ...', 'terima kasih dan hormat', ['marah dan benci', 'iri dan dengki', 'takut dan cemas'], 'Puisi untuk guru mengungkapkan terima kasih.']
    ]),
    bankTopic('b4-surat', 'Surat & wawancara', '✉️', { t: 'Menulis surat, bertanya', b: 'Surat pribadi untuk teman atau keluarga memakai bahasa akrab. Bagiannya: tempat dan tanggal, salam pembuka, isi, salam penutup, nama pengirim. Wawancara adalah tanya jawab dengan narasumber; siapkan pertanyaan dengan kata tanya.' }, [
      ['Surat untuk teman atau keluarga disebut surat ...', 'pribadi', ['dinas', 'resmi', 'lamaran'], 'Surat pribadi ditujukan kepada orang dekat.'],
      ['Pada surat, bagian "Bandung, 5 Mei 2026" adalah ...', 'tempat dan tanggal surat', ['salam pembuka', 'isi surat', 'salam penutup'], 'Menunjukkan di mana dan kapan surat ditulis.'],
      ['"Salam sayang, Seira" pada akhir surat merupakan ...', 'salam penutup dan nama pengirim', ['salam pembuka', 'isi surat', 'alamat'], 'Ditulis di bagian akhir surat.'],
      ['"Apa kabar, Nek? Semoga Nenek sehat selalu." Kalimat ini termasuk bagian ...', 'salam pembuka', ['salam penutup', 'tanggal surat', 'nama penerima'], 'Ditulis di awal untuk menyapa.'],
      ['Bahasa dalam surat pribadi biasanya ...', 'akrab dan santai', ['kaku dan resmi', 'bahasa asing', 'bahasa hukum'], 'Surat pribadi ditulis untuk orang dekat.'],
      ['Kegiatan tanya jawab untuk mendapat informasi dari seseorang disebut ...', 'wawancara', ['diskusi', 'pidato', 'deklamasi'], 'Wawancara = tanya jawab dengan narasumber.'],
      ['Orang yang diwawancarai disebut ...', 'narasumber', ['pewawancara', 'penonton', 'moderator'], 'Narasumber memberi informasi.'],
      ['Sebelum wawancara, sebaiknya kita menyiapkan ...', 'daftar pertanyaan', ['daftar belanja', 'jadwal tidur', 'pertanyaan yang kasar'], 'Pertanyaan yang disiapkan membuat wawancara lancar.'],
      ['Pertanyaan wawancara yang sopan adalah ...', 'Bolehkah saya bertanya tentang pekerjaan Bapak?', ['Kenapa Bapak kerja begitu?', 'Jawab yang cepat!', 'Bapak tahu apa?'], 'Gunakan kata bolehkah dan sapaan Bapak/Ibu.'],
      ['Di akhir wawancara, sebaiknya kita mengucapkan ...', 'terima kasih', ['selamat tidur', 'awas', 'sampai ketemu di pasar'], 'Berterima kasih atas waktu narasumber.'],
      ['Ken ingin tahu cara membuat roti dari Pak Algo, tukang roti. Pertanyaan yang tepat adalah ...', 'Bagaimana cara Bapak membuat roti?', ['Siapa nama ayah Bapak?', 'Kapan Bapak tidur?', 'Berapa umur kucing Bapak?'], 'Kata tanya bagaimana dipakai untuk menanyakan cara.'],
      ['Surat yang dikirim melalui internet disebut ...', 'surel (surat elektronik)', ['kartu pos', 'telegram', 'wesel'], 'Surel = surat elektronik atau e-mail.'],
      ['Sapaan yang tepat untuk guru dalam surat adalah ...', 'Ibu Guru', ['Kamu', 'Bro', 'Woi'], 'Gunakan sapaan hormat untuk guru.'],
      ['Isi surat ucapan ulang tahun untuk Anin yang tepat adalah ...', 'Selamat ulang tahun, Anin. Semoga sehat dan makin pintar.', ['Kamu kenapa tidak datang kemarin?', 'Jangan lupa bayar utang, ya.', 'Aku tidak suka kuemu.'], 'Ucapan ulang tahun berisi doa dan harapan baik.'],
      ['Hasil wawancara dapat ditulis dalam bentuk ...', 'laporan atau artikel', ['resep masakan', 'pantun jenaka', 'denah rumah'], 'Informasi dari narasumber dilaporkan dalam tulisan.']
    ])
  );
  IPAS[4].push(
    bankTopic('i4-bunyi', 'Bunyi & cahaya', '🔊', { t: 'Bunyi dan cahaya', b: 'Bunyi terjadi karena benda bergetar dan merambat lewat zat padat, cair, dan gas, tetapi tidak di ruang hampa. Cahaya merambat lurus, dapat dipantulkan (cermin), dan dibiaskan (pensil di air tampak patah).' }, [
      ['Bunyi terjadi karena benda yang ...', 'bergetar', ['diam', 'panas', 'berwarna'], 'Benda yang bergetar menghasilkan bunyi.'],
      ['Bunyi tidak dapat merambat di ...', 'ruang hampa udara', ['air', 'udara', 'kayu'], 'Bunyi butuh perantara untuk merambat.'],
      ['Telinga ditempelkan di meja, lalu meja diketuk. Bunyi ketukan merambat melalui ...', 'zat padat', ['zat gas saja', 'ruang hampa', 'cahaya'], 'Meja adalah zat padat.'],
      ['Pantulan bunyi yang terdengar setelah bunyi asli selesai disebut ...', 'gema', ['gaung', 'bayangan', 'pelangi'], 'Gema terjadi jika dinding pemantul jauh, misalnya di tebing.'],
      ['Cahaya merambat menurut garis ...', 'lurus', ['berkelok', 'melingkar', 'zig-zag'], 'Itu sebabnya cahaya senter tampak lurus.'],
      ['Pensil di dalam gelas berisi air tampak patah karena cahaya ...', 'dibiaskan', ['dipantulkan', 'diserap', 'dihentikan'], 'Cahaya berbelok saat melewati air dan udara.'],
      ['Saat bercermin kita melihat bayangan karena cermin ... cahaya.', 'memantulkan', ['menyerap', 'membiaskan', 'menghasilkan'], 'Cermin datar memantulkan cahaya.'],
      ['Benda yang dapat ditembus cahaya disebut benda ...', 'bening', ['gelap', 'keruh', 'padat'], 'Benda bening meneruskan cahaya.'],
      ['Contoh benda bening adalah ...', 'kaca jendela', ['papan kayu', 'buku tebal', 'tembok'], 'Cahaya dapat menembus kaca bening.'],
      ['Bayangan terbentuk karena cahaya ...', 'terhalang benda gelap', ['melewati kaca', 'dipantulkan air', 'berbelok di air'], 'Daerah yang tidak terkena cahaya menjadi bayangan.'],
      ['Pelangi terbentuk karena cahaya matahari ... oleh titik-titik air.', 'diuraikan', ['dihentikan', 'diserap habis', 'dipadamkan'], 'Cahaya putih terurai menjadi warna-warni.'],
      ['Hewan yang memanfaatkan pantulan bunyi untuk terbang di malam hari adalah ...', 'kelelawar', ['burung hantu', 'kupu-kupu', 'ayam'], 'Kelelawar memakai gema untuk mengetahui letak benda.'],
      ['Alat musik yang bunyinya berasal dari senar yang dipetik adalah ...', 'gitar', ['drum', 'suling', 'terompet'], 'Senar gitar bergetar saat dipetik.'],
      ['Bunyi yang dapat didengar manusia (20–20.000 Hz) disebut ...', 'audiosonik', ['infrasonik', 'ultrasonik', 'supersonik'], 'Manusia hanya mendengar bunyi audiosonik.'],
      ['Kaca pembesar (lup) memakai lensa ...', 'cembung', ['cekung', 'datar', 'retak'], 'Lensa cembung membuat benda tampak lebih besar.']
    ]),
    bankTopic('i4-peta', 'Peta & bentang alam', '🗺️', { t: 'Membaca peta', b: 'Peta adalah gambar permukaan bumi pada bidang datar dengan skala. Mata angin: utara, timur, selatan, barat. Warna biru = perairan, hijau = dataran rendah, cokelat = dataran tinggi dan pegunungan.' }, [
      ['Gambar permukaan bumi pada bidang datar disebut ...', 'peta', ['globe', 'foto', 'lukisan'], 'Peta digambar pada bidang datar dengan skala.'],
      ['Tiruan bumi yang berbentuk bola disebut ...', 'globe', ['peta', 'atlas', 'kompas'], 'Globe adalah model bumi.'],
      ['Kumpulan peta yang dibukukan disebut ...', 'atlas', ['globe', 'kamus', 'ensiklopedia'], 'Atlas berisi banyak peta.'],
      ['Arah yang berlawanan dengan utara adalah ...', 'selatan', ['timur', 'barat', 'timur laut'], 'Utara berlawanan dengan selatan.'],
      ['Matahari terbit dari arah ...', 'timur', ['barat', 'utara', 'selatan'], 'Matahari terbit di timur dan terbenam di barat.'],
      ['Alat penunjuk arah mata angin adalah ...', 'kompas', ['termometer', 'barometer', 'teleskop'], 'Jarum kompas menunjuk ke utara.'],
      ['Keterangan simbol-simbol pada peta disebut ...', 'legenda', ['skala', 'judul', 'orientasi'], 'Legenda menjelaskan arti simbol.'],
      ['Pada peta, warna biru menunjukkan ...', 'perairan seperti laut dan danau', ['dataran tinggi', 'hutan', 'gunung'], 'Biru = perairan.'],
      ['Pada peta, warna hijau menunjukkan ...', 'dataran rendah', ['laut dalam', 'pegunungan tinggi', 'gurun'], 'Hijau = dataran rendah.'],
      ['Daratan yang menjorok ke laut disebut ...', 'tanjung', ['teluk', 'selat', 'danau'], 'Contoh: Tanjung Priok.'],
      ['Laut yang menjorok ke daratan disebut ...', 'teluk', ['tanjung', 'semenanjung', 'pulau'], 'Teluk adalah laut yang masuk ke daratan.'],
      ['Perairan sempit di antara dua pulau disebut ...', 'selat', ['teluk', 'danau', 'tanjung'], 'Contoh: Selat Sunda di antara Jawa dan Sumatra.'],
      ['Puncak gunung tertinggi di Indonesia adalah ...', 'Puncak Jaya', ['Gunung Semeru', 'Gunung Rinjani', 'Gunung Kerinci'], 'Puncak Jaya di Papua tingginya sekitar 4.884 meter.'],
      ['Arah di antara utara dan timur adalah ...', 'timur laut', ['barat laut', 'tenggara', 'barat daya'], 'Utara + timur = timur laut.'],
      ['Skala peta 1 : 100.000 artinya 1 cm di peta sama dengan ... jarak sebenarnya.', '1 km', ['100 m', '10 km', '100 km'], '100.000 cm = 1.000 m = 1 km.']
    ]),
    bankTopic('i4-ekonomi', 'Kebutuhan & kegiatan ekonomi', '🛒', { t: 'Kebutuhan kita', b: 'Kebutuhan primer: pangan (makanan), sandang (pakaian), papan (rumah). Sekunder: pelengkap. Tersier: barang mewah. Kegiatan ekonomi: produksi (membuat), distribusi (menyalurkan), konsumsi (memakai).' }, [
      ['Kebutuhan pokok (primer) manusia adalah ...', 'makanan, pakaian, dan rumah', ['mobil, televisi, dan ponsel', 'perhiasan, jam tangan, dan kapal pesiar', 'mainan, gim, dan sepeda'], 'Pangan, sandang, dan papan harus dipenuhi lebih dulu.'],
      ['Kebutuhan sandang adalah kebutuhan akan ...', 'pakaian', ['makanan', 'tempat tinggal', 'kendaraan'], 'Sandang = pakaian.'],
      ['Kebutuhan papan adalah kebutuhan akan ...', 'tempat tinggal', ['pakaian', 'makanan', 'hiburan'], 'Papan = rumah atau tempat tinggal.'],
      ['Kegiatan membuat atau menghasilkan barang disebut ...', 'produksi', ['distribusi', 'konsumsi', 'promosi'], 'Produksi = membuat barang atau jasa.'],
      ['Kegiatan menyalurkan barang dari produsen ke konsumen disebut ...', 'distribusi', ['produksi', 'konsumsi', 'investasi'], 'Distribusi = menyalurkan.'],
      ['Kegiatan memakai atau menghabiskan barang disebut ...', 'konsumsi', ['produksi', 'distribusi', 'ekspor'], 'Konsumsi = memakai.'],
      ['Petani menanam padi termasuk kegiatan ...', 'produksi', ['distribusi', 'konsumsi', 'promosi'], 'Petani menghasilkan beras.'],
      ['Sopir truk mengantar sayur dari kebun ke pasar termasuk kegiatan ...', 'distribusi', ['produksi', 'konsumsi', 'pembuatan'], 'Sayur disalurkan ke pasar.'],
      ['Seira makan nasi goreng termasuk kegiatan ...', 'konsumsi', ['produksi', 'distribusi', 'ekspor'], 'Seira memakai (menghabiskan) makanan.'],
      ['Orang yang membeli dan memakai barang disebut ...', 'konsumen', ['produsen', 'distributor', 'pedagang besar'], 'Konsumen = pemakai barang.'],
      ['Pembuat roti disebut ...', 'produsen', ['konsumen', 'distributor', 'pembeli'], 'Produsen menghasilkan barang.'],
      ['Contoh kebutuhan tersier adalah ...', 'kapal pesiar pribadi', ['beras', 'seragam sekolah', 'rumah sederhana'], 'Tersier = barang mewah.'],
      ['Contoh sikap hemat adalah ...', 'membeli barang sesuai kebutuhan', ['membeli semua mainan baru', 'jajan setiap jam', 'membuang makanan'], 'Hemat berarti tidak boros.'],
      ['Tempat bertemunya penjual dan pembeli disebut ...', 'pasar', ['sawah', 'pabrik', 'gudang'], 'Di pasar terjadi jual beli.'],
      ['Sepatu lama Ken masih bagus, tetapi Ken ingin sepatu baru. Ken juga perlu buku pelajaran. Uangnya hanya cukup untuk satu. Sebaiknya Ken membeli ...', 'buku pelajaran', ['sepatu baru', 'mainan', 'jajanan'], 'Dahulukan kebutuhan daripada keinginan.']
    ])
  );
  EN[4].push(
    bankTopic('e4-school', 'School subjects & places', '🏫', { t: 'Pelajaran dan tempat di sekolah', b: 'Math = matematika, Science = IPA, Art = seni, Music = musik, PE = olahraga. library = perpustakaan, canteen = kantin, field = lapangan, classroom = ruang kelas, mosque = masjid.' }, [
      ['"Matematika" in English is ...', 'Math', ['Science', 'Art', 'Music'], 'matematika = Math.'],
      ['"IPA" in English is ...', 'Science', ['Math', 'History', 'Sport'], 'IPA = Science.'],
      ['"Seni rupa" in English is ...', 'Art', ['Music', 'Math', 'English'], 'seni rupa = Art.'],
      ['"Pelajaran olahraga" in English is ...', 'Physical Education (PE)', ['Science', 'Music', 'Civics'], 'olahraga = Physical Education.'],
      ['"Perpustakaan" in English is ...', 'library', ['canteen', 'laboratory', 'classroom'], 'perpustakaan = library.'],
      ['"Kantin" in English is ...', 'canteen', ['library', 'office', 'garden'], 'kantin = canteen.'],
      ['"Ruang guru" in English is ...', 'teachers\' room', ['classroom', 'toilet', 'library'], 'ruang guru = teachers\' room.'],
      ['"Lapangan" in English is ...', 'field', ['hall', 'room', 'roof'], 'lapangan = field.'],
      ['We borrow books in the ...', 'library', ['canteen', 'toilet', 'parking lot'], 'Kita meminjam buku di perpustakaan.'],
      ['We buy food at the ...', 'canteen', ['library', 'mosque', 'office'], 'Kita membeli makanan di kantin.'],
      ['"UKS" in English is ...', 'school clinic', ['school yard', 'school bus', 'school bag'], 'UKS = school clinic.'],
      ['We pray in the school ...', 'mosque', ['canteen', 'field', 'laboratory'], 'Kita salat di masjid sekolah.'],
      ['"Laboratorium" in English is ...', 'laboratory', ['lavatory', 'library', 'lobby'], 'laboratorium = laboratory.'],
      ['I like drawing. My favorite subject is ...', 'Art', ['Math', 'Science', 'English'], 'Suka menggambar → pelajaran seni (Art).'],
      ['"Ruang kelas" in English is ...', 'classroom', ['bathroom', 'bedroom', 'storeroom'], 'ruang kelas = classroom.']
    ], 'en'),
    bankTopic('e4-time', 'Telling the time', '🕐', { t: 'Membaca jam', b: 'o\'clock = tepat, half past = lewat setengah (30 menit), quarter past = lewat seperempat (15 menit), quarter to = kurang seperempat. 07.00 = seven o\'clock, 08.30 = half past eight.' }, [
      ['07.00 = ...', 'It\'s seven o\'clock.', ['It\'s six o\'clock.', 'It\'s eight o\'clock.', 'It\'s seven thirty-five.'], 'Tepat pukul 7 = seven o\'clock.'],
      ['08.30 = ...', 'It\'s half past eight.', ['It\'s half past seven.', 'It\'s eight o\'clock.', 'It\'s quarter past eight.'], 'Lewat 30 menit dari jam 8 = half past eight.'],
      ['09.15 = ...', 'It\'s quarter past nine.', ['It\'s quarter to nine.', 'It\'s half past nine.', 'It\'s nine fifty.'], 'Lewat 15 menit = quarter past.'],
      ['10.45 = ...', 'It\'s quarter to eleven.', ['It\'s quarter past ten.', 'It\'s half past ten.', 'It\'s quarter to ten.'], '15 menit lagi jam 11 = quarter to eleven.'],
      ['12.00 = ...', 'It\'s twelve o\'clock.', ['It\'s two o\'clock.', 'It\'s eleven o\'clock.', 'It\'s ten o\'clock.'], 'Tepat pukul 12 = twelve o\'clock.'],
      ['"What time is it?" artinya ...', 'Jam berapa sekarang?', ['Hari apa sekarang?', 'Kamu mau ke mana?', 'Siapa namamu?'], 'What time is it = jam berapa?'],
      ['"Half past" artinya ...', 'lewat setengah (30 menit)', ['kurang seperempat', 'tepat', 'lewat seperempat'], 'half = setengah.'],
      ['"Quarter to" artinya ...', 'kurang seperempat (15 menit lagi)', ['lewat seperempat', 'lewat setengah', 'tepat'], 'quarter to = 15 menit sebelum jam berikutnya.'],
      ['06.30 = ...', 'It\'s half past six.', ['It\'s half past seven.', 'It\'s six o\'clock.', 'It\'s quarter past six.'], '06.30 = half past six.'],
      ['I wake up at 05.00. Artinya I wake up at ...', 'five o\'clock', ['fifteen o\'clock', 'four o\'clock', 'half past five'], '05.00 = five o\'clock.'],
      ['"In the morning" artinya ...', 'pada pagi hari', ['pada malam hari', 'pada siang hari', 'pada sore hari'], 'morning = pagi.'],
      ['"At night" artinya ...', 'pada malam hari', ['pada pagi hari', 'pada siang hari', 'pada sore hari'], 'night = malam.'],
      ['02.20 = ...', 'It\'s twenty past two.', ['It\'s twenty to two.', 'It\'s two twenty-five.', 'It\'s twelve past two.'], 'Lewat 20 menit dari jam 2 = twenty past two.'],
      ['04.50 = ...', 'It\'s ten to five.', ['It\'s ten past four.', 'It\'s ten past five.', 'It\'s fifty to four.'], '10 menit lagi jam 5 = ten to five.'],
      ['11.05 = ...', 'It\'s five past eleven.', ['It\'s five to eleven.', 'It\'s eleven fifty.', 'It\'s five past twelve.'], 'Lewat 5 menit dari jam 11 = five past eleven.']
    ], 'en')
  );
  MATH[5].push(
    bankTopic('m5-cerita', 'Soal cerita kecepatan, debit & persen', '🚗', { t: 'Rumus yang sering dipakai', b: 'Jarak = kecepatan × waktu. Debit = volume : waktu. Persen artinya per seratus: 25% dari 80 = 25/100 × 80 = 20. Volume kubus = sisi × sisi × sisi, volume balok = panjang × lebar × tinggi.' }, [
      ['Ayah mengendarai mobil dengan kecepatan 60 km/jam selama 3 jam. Berapa jarak yang ditempuh?', '180 km', ['63 km', '20 km', '120 km'], 'Jarak = kecepatan × waktu = 60 × 3 = 180 km.'],
      ['Ken bersepeda sejauh 30 km dalam 2 jam. Berapa kecepatan rata-ratanya?', '15 km/jam', ['60 km/jam', '32 km/jam', '28 km/jam'], 'Kecepatan = jarak : waktu = 30 : 2 = 15 km/jam.'],
      ['Sebuah bus menempuh jarak 240 km dengan kecepatan 80 km/jam. Berapa lama perjalanannya?', '3 jam', ['4 jam', '2 jam', '160 jam'], 'Waktu = jarak : kecepatan = 240 : 80 = 3 jam.'],
      ['Bak mandi berisi 120 liter air terisi penuh dalam 10 menit. Berapa debit airnya?', '12 liter/menit', ['1.200 liter/menit', '110 liter/menit', '130 liter/menit'], 'Debit = volume : waktu = 120 : 10 = 12 liter/menit.'],
      ['Keran dengan debit 5 liter/menit dibuka selama 8 menit. Berapa liter air yang keluar?', '40 liter', ['13 liter', '3 liter', '45 liter'], 'Volume = debit × waktu = 5 × 8 = 40 liter.'],
      ['Harga tas Rp200.000 dan mendapat diskon 25%. Berapa besar potongan harganya?', 'Rp50.000', ['Rp25.000', 'Rp150.000', 'Rp75.000'], '25% dari Rp200.000 = 25/100 × 200.000 = Rp50.000.'],
      ['Harga sepatu Rp150.000 dengan diskon 20%. Berapa harga yang harus dibayar?', 'Rp120.000', ['Rp30.000', 'Rp130.000', 'Rp180.000'], 'Potongan 20% × 150.000 = Rp30.000. Dibayar 150.000 − 30.000 = Rp120.000.'],
      ['Di kelas Seira ada 40 siswa, dan 60% di antaranya perempuan. Berapa siswa perempuan?', '24', ['16', '20', '30'], '60/100 × 40 = 24.'],
      ['Sebuah kardus berbentuk kubus dengan sisi 10 cm. Berapa volumenya?', '1.000 cm³', ['100 cm³', '30 cm³', '600 cm³'], 'Volume kubus = 10 × 10 × 10 = 1.000 cm³.'],
      ['Akuarium berbentuk balok berukuran panjang 50 cm, lebar 30 cm, dan tinggi 40 cm. Berapa volumenya?', '60.000 cm³', ['120 cm³', '6.000 cm³', '600.000 cm³'], '50 × 30 × 40 = 60.000 cm³.'],
      ['Ibu punya 3/4 kg tepung dan memakai 1/2 kg untuk membuat kue. Berapa sisa tepungnya?', '1/4 kg', ['2/4 kg', '1/2 kg', '1 kg'], '3/4 − 2/4 = 1/4 kg.'],
      ['Seira minum 1/2 liter susu pagi hari dan 1/4 liter sore hari. Berapa liter susu yang diminum Seira?', '3/4 liter', ['2/6 liter', '1/6 liter', '1 liter'], '1/2 = 2/4, lalu 2/4 + 1/4 = 3/4 liter.'],
      ['Skala sebuah peta 1 : 500.000. Jarak dua kota di peta 4 cm. Berapa jarak sebenarnya?', '20 km', ['2 km', '200 km', '5 km'], '4 × 500.000 = 2.000.000 cm = 20 km.'],
      ['Anin berangkat pukul 06.45 dan tiba di sekolah pukul 07.20. Berapa lama perjalanannya?', '35 menit', ['25 menit', '45 menit', '75 menit'], 'Dari 06.45 ke 07.00 = 15 menit, ditambah 20 menit = 35 menit.'],
      ['Sebuah kolam berisi 600 liter air dikuras dengan debit 20 liter/menit. Berapa lama sampai kolam kosong?', '30 menit', ['12 menit', '580 menit', '300 menit'], 'Waktu = volume : debit = 600 : 20 = 30 menit.']
    ]),
    bankTopic('m5-data', 'Mengolah data', '📊', { t: 'Membaca data', b: 'Rata-rata = jumlah semua data : banyak data. Modus = data yang paling sering muncul. Data dapat disajikan dalam tabel, diagram batang, diagram garis, atau diagram lingkaran.' }, [
      ['Nilai ulangan Ken: 7, 8, 9, 8, 8. Modus data tersebut adalah ...', '8', ['7', '9', '40'], 'Angka 8 muncul paling sering (3 kali).'],
      ['Nilai ulangan Ken: 7, 8, 9, 8, 8. Rata-rata nilainya adalah ...', '8', ['7', '9', '40'], 'Jumlah 40 dibagi 5 data = 8.'],
      ['Data tinggi badan (cm): 130, 135, 140. Rata-ratanya adalah ...', '135 cm', ['130 cm', '140 cm', '405 cm'], '(130 + 135 + 140) : 3 = 405 : 3 = 135 cm.'],
      ['Data yang paling sering muncul disebut ...', 'modus', ['rata-rata', 'median', 'jumlah'], 'Modus = data terbanyak muncul.'],
      ['Diagram yang berbentuk batang-batang tegak atau mendatar disebut diagram ...', 'batang', ['lingkaran', 'garis', 'gambar'], 'Diagram batang memakai batang untuk tiap data.'],
      ['Diagram yang cocok untuk menunjukkan perubahan suhu dari hari ke hari adalah diagram ...', 'garis', ['lingkaran', 'batang tunggal', 'venn'], 'Diagram garis menunjukkan naik-turun data dari waktu ke waktu.'],
      ['Diagram yang berbentuk lingkaran dan dibagi menjadi beberapa juring disebut diagram ...', 'lingkaran', ['batang', 'garis', 'tabel'], 'Setiap juring mewakili bagian dari keseluruhan.'],
      ['Buah kesukaan siswa: apel 5 anak, jeruk 8 anak, mangga 3 anak. Buah yang paling disukai adalah ...', 'jeruk', ['apel', 'mangga', 'pisang'], 'Jeruk dipilih 8 anak, paling banyak.'],
      ['Buah kesukaan siswa: apel 5 anak, jeruk 8 anak, mangga 3 anak. Berapa jumlah siswa seluruhnya?', '16', ['13', '15', '8'], '5 + 8 + 3 = 16 anak.'],
      ['Buah kesukaan siswa: apel 5 anak, jeruk 8 anak, mangga 3 anak. Selisih penyuka jeruk dan mangga adalah ...', '5', ['3', '11', '8'], '8 − 3 = 5 anak.'],
      ['Pada diagram lingkaran, satu lingkaran penuh sama dengan ...', '100%', ['50%', '360%', '10%'], 'Seluruh lingkaran mewakili 100% data.'],
      ['Separuh lingkaran pada diagram lingkaran mewakili ...', '50%', ['25%', '75%', '100%'], 'Setengah dari 100% adalah 50%.'],
      ['Uang saku Seira selama 4 hari: Rp5.000, Rp6.000, Rp4.000, Rp5.000. Rata-rata uang sakunya per hari adalah ...', 'Rp5.000', ['Rp4.000', 'Rp6.000', 'Rp20.000'], 'Jumlah Rp20.000 dibagi 4 = Rp5.000.'],
      ['Ukuran sepatu siswa: 34, 35, 35, 36, 35, 34. Modusnya adalah ...', '35', ['34', '36', '6'], 'Ukuran 35 muncul 3 kali, paling sering.'],
      ['Kegiatan mengumpulkan data dengan bertanya langsung kepada orang lain disebut ...', 'wawancara', ['menebak', 'menggambar', 'menyalin'], 'Data dapat dikumpulkan dengan wawancara atau angket.']
    ])
  );
  BINDO[5].push(
    bankTopic('b5-iklan', 'Iklan, slogan & poster', '📢', { t: 'Iklan yang baik', b: 'Iklan bertujuan menarik orang untuk membeli atau melakukan sesuatu. Slogan adalah kalimat pendek yang mudah diingat. Poster memadukan gambar dan tulisan singkat. Bahasa iklan singkat, jelas, dan menarik.' }, [
      ['Tujuan utama iklan adalah ...', 'menarik orang membeli atau melakukan sesuatu', ['menceritakan dongeng', 'melaporkan hasil penelitian', 'menghibur dengan lelucon saja'], 'Iklan membujuk pembaca atau pendengar.'],
      ['Kalimat pendek dan menarik yang mudah diingat disebut ...', 'slogan', ['paragraf', 'pantun', 'dialog'], 'Contoh slogan: Bersih itu sehat.'],
      ['Iklan yang berisi ajakan untuk kepentingan umum disebut iklan ...', 'layanan masyarakat', ['penawaran', 'jual beli', 'lowongan kerja'], 'Contoh: ajakan menjaga kebersihan atau imunisasi.'],
      ['Iklan yang menawarkan barang atau jasa disebut iklan ...', 'penawaran', ['layanan masyarakat', 'pengumuman', 'duka cita'], 'Iklan penawaran mengajak membeli produk.'],
      ['Gambar dengan tulisan singkat yang ditempel untuk menyampaikan pesan disebut ...', 'poster', ['surat', 'laporan', 'buku harian'], 'Poster memadukan gambar dan kata-kata singkat.'],
      ['Slogan yang tepat untuk ajakan hemat air adalah ...', 'Hemat air, hidup lestari.', ['Air itu berwarna biru.', 'Aku mandi tiga kali sehari.', 'Air turun dari langit.'], 'Slogan berisi ajakan singkat dan berima.'],
      ['Bahasa iklan yang baik adalah ...', 'singkat, jelas, dan menarik', ['panjang dan berbelit-belit', 'kasar dan menyindir', 'berisi kebohongan'], 'Iklan harus mudah dipahami.'],
      ['"Ayo, buang sampah pada tempatnya!" termasuk iklan ...', 'layanan masyarakat', ['penawaran barang', 'lowongan kerja', 'jual rumah'], 'Ajakan untuk kebaikan bersama.'],
      ['Iklan yang dipasang di pinggir jalan dalam ukuran besar disebut ...', 'baliho', ['brosur', 'selebaran kecil', 'kartu nama'], 'Baliho berukuran besar agar terlihat dari jauh.'],
      ['Iklan berbentuk lembaran kertas yang dibagikan kepada orang disebut ...', 'brosur atau selebaran', ['baliho', 'spanduk', 'papan nama'], 'Brosur dibagikan langsung.'],
      ['Iklan yang tidak jujur dapat ...', 'merugikan pembeli', ['membuat pembeli senang selamanya', 'menambah ilmu', 'menjaga kesehatan'], 'Iklan harus jujur agar pembeli tidak tertipu.'],
      ['Iklan yang hanya bisa didengar biasanya disiarkan melalui ...', 'radio', ['koran', 'majalah', 'baliho'], 'Radio menyiarkan suara.'],
      ['Kata yang membujuk dalam iklan adalah ...', 'Ayo', ['Kemarin', 'Mungkin', 'Jarang'], 'Ayo mengajak pembaca melakukan sesuatu.'],
      ['Slogan yang cocok untuk pasta gigi adalah ...', 'Gigi kuat, senyum memikat!', ['Sepatu nyaman dipakai lari', 'Bersepeda bikin bugar', 'Baca buku setiap hari'], 'Slogan pasta gigi berkaitan dengan gigi.'],
      ['Kelas Ken membuat poster tentang mencuci tangan. Kalimat yang paling tepat untuk poster itu adalah ...', 'Cuci tangan pakai sabun, kuman pun hilang!', ['Tanganku ada sepuluh jari.', 'Sabun berwarna hijau.', 'Kemarin aku ke pasar.'], 'Poster berisi ajakan yang singkat dan jelas.']
    ]),
    bankTopic('b5-langsung', 'Kalimat langsung & tidak langsung', '💬', { t: 'Mengutip ucapan', b: 'Kalimat langsung menirukan ucapan persis, memakai tanda petik ("..."). Kalimat tidak langsung menceritakan kembali ucapan tanpa tanda petik, biasanya memakai kata bahwa atau agar.' }, [
      ['Kalimat yang menirukan ucapan seseorang secara persis disebut kalimat ...', 'langsung', ['tidak langsung', 'majemuk', 'tanya'], 'Kalimat langsung memakai tanda petik.'],
      ['Kalimat langsung ditandai dengan tanda ...', 'petik ("...")', ['kurung ( )', 'titik dua saja', 'garis miring'], 'Ucapan diapit tanda petik.'],
      ['Ken berkata, "Aku suka membaca komik." Kalimat ini termasuk kalimat ...', 'langsung', ['tidak langsung', 'perintah', 'pasif'], 'Ada tanda petik yang menirukan ucapan Ken.'],
      ['Ken berkata, "Aku suka membaca komik." Kalimat tidak langsungnya adalah ...', 'Ken berkata bahwa dia suka membaca komik.', ['Ken berkata, "Kamu suka komik."', 'Komik itu milik Ken.', 'Ken tidak suka komik.'], 'Kata aku diganti dia dan memakai kata bahwa.'],
      ['Kata yang sering dipakai dalam kalimat tidak langsung adalah ...', 'bahwa', ['ayo', 'wah', 'hore'], 'Contoh: Ibu berkata bahwa makanan sudah siap.'],
      ['Ibu berkata kepada Seira, "Jangan lupa membawa payung." Kalimat tidak langsungnya adalah ...', 'Ibu berpesan kepada Seira agar tidak lupa membawa payung.', ['Ibu lupa membawa payung.', 'Seira berkata, "Bawa payung."', 'Payung Seira hilang.'], 'Larangan diubah dengan kata agar.'],
      ['Pak Prana berkata bahwa besok sekolah libur. Kalimat ini termasuk kalimat ...', 'tidak langsung', ['langsung', 'tanya', 'seru'], 'Tidak ada tanda petik dan memakai kata bahwa.'],
      ['Penulisan kalimat langsung yang benar adalah ...', 'Anin bertanya, "Kapan kita berangkat?"', ['Anin bertanya "kapan kita berangkat?"', 'Anin bertanya, kapan kita berangkat.', 'Anin bertanya: "kapan kita berangkat"'], 'Ada koma sebelum petik, huruf kapital di awal ucapan, dan tanda tanya di dalam petik.'],
      ['Pada kalimat langsung, huruf pertama ucapan yang diapit tanda petik ditulis dengan huruf ...', 'kapital', ['kecil', 'miring', 'tebal'], 'Ucapan dalam petik diawali huruf kapital.'],
      ['Lui berkata, "Saya sudah makan." Dalam kalimat tidak langsung, kata saya diganti menjadi ...', 'dia', ['kamu', 'kami', 'kalian'], 'Orang yang dibicarakan menjadi orang ketiga.'],
      ['"Ayo, kita bermain bola!" ajak Azil. Kalimat ini termasuk kalimat langsung yang berisi ...', 'ajakan', ['larangan', 'pertanyaan', 'berita duka'], 'Kata ayo menunjukkan ajakan.'],
      ['Guru menyuruh kami mengerjakan tugas di rumah. Kalimat langsungnya adalah ...', 'Guru berkata, "Kerjakan tugas ini di rumah."', ['Kami berkata, "Guru di rumah."', 'Guru tidak memberi tugas.', 'Tugas kami sudah selesai kemarin.'], 'Suruhan diubah menjadi ucapan perintah dalam petik.'],
      ['Ucapan dalam kalimat langsung disebut juga ...', 'petikan langsung', ['kalimat pengantar', 'judul', 'paragraf'], 'Bagian di luar petik disebut kalimat pengantar.'],
      ['Pada kalimat Kenzo berkata, "Aku menang lomba," yang merupakan kalimat pengantar adalah ...', 'Kenzo berkata', ['Aku menang lomba', 'lomba', 'menang'], 'Kalimat pengantar berada di luar tanda petik.'],
      ['Ayah bertanya kepada Kenzi apakah PR-nya sudah selesai. Kalimat ini termasuk kalimat ...', 'tidak langsung', ['langsung', 'perintah', 'seru'], 'Pertanyaan diceritakan kembali tanpa tanda petik.']
    ]),
    bankTopic('b5-makna', 'Makna kata & ungkapan', '🔤', { t: 'Arti di balik kata', b: 'Makna denotasi adalah arti sebenarnya, makna konotasi adalah arti kiasan. Ungkapan adalah gabungan kata dengan makna kiasan, misalnya buah hati = anak tersayang.' }, [
      ['Makna kata yang sebenarnya, sesuai kamus, disebut makna ...', 'denotasi', ['konotasi', 'kiasan', 'ungkapan'], 'Denotasi = arti sebenarnya.'],
      ['Makna kata yang bukan arti sebenarnya (kiasan) disebut makna ...', 'konotasi', ['denotasi', 'leksikal', 'kamus'], 'Konotasi = arti tambahan atau kiasan.'],
      ['"Ibu membeli kambing hitam di pasar." Kata kambing hitam di sini bermakna ...', 'kambing yang berwarna hitam', ['orang yang disalahkan', 'orang yang rajin', 'hewan peliharaan Ibu'], 'Di pasar, kambing hitam berarti hewan sungguhan.'],
      ['"Dalam masalah itu, Lui dijadikan kambing hitam." Kambing hitam di sini bermakna ...', 'orang yang dipersalahkan', ['kambing berwarna hitam', 'orang yang paling pintar', 'hewan ternak'], 'Ini makna kiasan (konotasi).'],
      ['Ungkapan buah hati artinya ...', 'anak yang disayangi', ['buah yang manis', 'jantung', 'makanan kesukaan'], 'Orang tua menyebut anaknya buah hati.'],
      ['Ungkapan rendah hati artinya ...', 'tidak sombong', ['badannya pendek', 'mudah sedih', 'malas belajar'], 'Rendah hati = tidak membanggakan diri.'],
      ['Ungkapan keras kepala artinya ...', 'sulit diberi nasihat', ['kepalanya kuat', 'pintar sekali', 'sering pusing'], 'Keras kepala = tidak mau mendengar saran.'],
      ['Ungkapan kutu buku artinya ...', 'orang yang gemar membaca', ['serangga di buku', 'buku yang rusak', 'penjual buku'], 'Kutu buku selalu membaca.'],
      ['Ungkapan naik daun artinya ...', 'sedang terkenal', ['memanjat pohon', 'jatuh dari pohon', 'memetik daun'], 'Naik daun = makin populer.'],
      ['Ungkapan panjang tangan artinya ...', 'suka mencuri', ['tangannya panjang', 'suka menolong', 'pandai menari'], 'Panjang tangan adalah kiasan untuk pencuri.'],
      ['Ungkapan besar kepala artinya ...', 'sombong', ['kepalanya besar', 'sangat pintar', 'sedang sakit kepala'], 'Besar kepala = merasa paling hebat.'],
      ['Ungkapan bertekuk lutut artinya ...', 'menyerah', ['berlutut berdoa', 'lututnya sakit', 'berolahraga'], 'Bertekuk lutut berarti kalah atau menyerah.'],
      ['Ungkapan meja hijau artinya ...', 'pengadilan', ['meja berwarna hijau', 'meja belajar', 'meja makan'], 'Dibawa ke meja hijau = diadili.'],
      ['Ungkapan tangan kanan artinya ...', 'orang kepercayaan', ['tangan sebelah kanan', 'orang kidal', 'pembantu rumah'], 'Tangan kanan = pembantu yang paling dipercaya.'],
      ['"Seira menjadi bintang kelas karena nilainya selalu terbaik." Bintang kelas artinya ...', 'murid yang paling pandai', ['bintang di langit', 'hiasan kelas', 'ketua kelas'], 'Bintang kelas adalah kiasan untuk murid berprestasi.']
    ])
  );
  IPAS[5].push(
    bankTopic('i5-kerajaan', 'Kerajaan di Nusantara', '🏯', { t: 'Kerajaan Hindu-Buddha dan Islam', b: 'Kerajaan Hindu-Buddha: Kutai (tertua), Tarumanegara, Sriwijaya, Majapahit. Kerajaan Islam: Samudra Pasai (pertama), Demak, Mataram Islam, Gowa-Tallo, Ternate dan Tidore. Peninggalannya berupa candi, prasasti, dan masjid.' }, [
      ['Kerajaan Hindu tertua di Indonesia adalah ...', 'Kutai', ['Majapahit', 'Demak', 'Sriwijaya'], 'Kutai berdiri di Kalimantan Timur sekitar abad ke-4.'],
      ['Kerajaan Kutai terletak di ...', 'Kalimantan Timur', ['Jawa Barat', 'Sumatra Selatan', 'Sulawesi Selatan'], 'Kutai berada di tepi Sungai Mahakam.'],
      ['Kerajaan Buddha yang terkenal sebagai kerajaan maritim di Sumatra adalah ...', 'Sriwijaya', ['Kutai', 'Mataram Islam', 'Tarumanegara'], 'Sriwijaya menguasai jalur perdagangan laut.'],
      ['Patih Gajah Mada terkenal dengan Sumpah ...', 'Palapa', ['Pemuda', 'Setia', 'Prajurit'], 'Gajah Mada bersumpah menyatukan Nusantara.'],
      ['Gajah Mada adalah patih dari Kerajaan ...', 'Majapahit', ['Kutai', 'Demak', 'Gowa'], 'Majapahit mencapai puncak kejayaan pada masa Hayam Wuruk dan Gajah Mada.'],
      ['Candi Borobudur merupakan peninggalan agama ...', 'Buddha', ['Hindu', 'Islam', 'Kristen'], 'Borobudur adalah candi Buddha terbesar di dunia.'],
      ['Candi Prambanan merupakan peninggalan agama ...', 'Hindu', ['Buddha', 'Islam', 'Konghucu'], 'Prambanan adalah candi Hindu di perbatasan Yogyakarta dan Jawa Tengah.'],
      ['Kerajaan Islam pertama di Indonesia adalah ...', 'Samudra Pasai', ['Demak', 'Mataram Islam', 'Banten'], 'Samudra Pasai berada di Aceh.'],
      ['Kerajaan Islam pertama di Pulau Jawa adalah ...', 'Demak', ['Samudra Pasai', 'Majapahit', 'Kutai'], 'Demak didirikan oleh Raden Patah.'],
      ['Masjid Agung Demak merupakan peninggalan Kerajaan ...', 'Demak', ['Majapahit', 'Sriwijaya', 'Ternate'], 'Masjid ini salah satu masjid tertua di Indonesia.'],
      ['Sultan Hasanuddin dijuluki Ayam Jantan dari Timur dan berasal dari Kerajaan ...', 'Gowa-Tallo', ['Demak', 'Banten', 'Ternate'], 'Gowa-Tallo berada di Sulawesi Selatan.'],
      ['Batu bertulis peninggalan zaman dahulu disebut ...', 'prasasti', ['candi', 'arca', 'nisan'], 'Prasasti berisi tulisan tentang raja atau peristiwa.'],
      ['Kerajaan Tarumanegara terletak di wilayah ...', 'Jawa Barat', ['Kalimantan Timur', 'Sumatra Utara', 'Bali'], 'Tarumanegara meninggalkan prasasti Ciaruteun di Bogor.'],
      ['Kerajaan Ternate dan Tidore terkenal sebagai penghasil ...', 'rempah-rempah seperti cengkih dan pala', ['emas dan perak', 'batu bara', 'minyak bumi'], 'Maluku dijuluki Kepulauan Rempah.'],
      ['Ajaran Islam masuk ke Indonesia terutama melalui ...', 'perdagangan', ['peperangan', 'paksaan', 'perjalanan ke bulan'], 'Pedagang dari Gujarat, Arab, dan Persia menyebarkan Islam.']
    ]),
    bankTopic('i5-merdeka', 'Menuju kemerdekaan', '🇮🇩', { t: 'Perjuangan bangsa', b: 'Organisasi Budi Utomo berdiri 20 Mei 1908 (Hari Kebangkitan Nasional). Teks proklamasi dirumuskan di rumah Laksamana Maeda, diketik Sayuti Melik, dan dibacakan Soekarno didampingi Hatta di Jalan Pegangsaan Timur 56, Jakarta.' }, [
      ['Organisasi pergerakan nasional pertama di Indonesia adalah ...', 'Budi Utomo', ['Sarekat Islam', 'PNI', 'Indische Partij'], 'Budi Utomo berdiri pada 20 Mei 1908.'],
      ['Hari berdirinya Budi Utomo diperingati sebagai Hari ...', 'Kebangkitan Nasional', ['Pendidikan Nasional', 'Pahlawan', 'Sumpah Pemuda'], '20 Mei = Hari Kebangkitan Nasional.'],
      ['Salah satu isi Sumpah Pemuda adalah menjunjung bahasa persatuan, yaitu bahasa ...', 'Indonesia', ['Jawa', 'Melayu Kuno', 'Belanda'], 'Kami putra dan putri Indonesia menjunjung bahasa persatuan, bahasa Indonesia.'],
      ['Teks proklamasi dirumuskan di rumah ...', 'Laksamana Maeda', ['Bung Karno', 'Bung Hatta', 'Sayuti Melik'], 'Perumusan dilakukan malam 16 Agustus 1945 di rumah Laksamana Maeda.'],
      ['Teks proklamasi diketik oleh ...', 'Sayuti Melik', ['Soekarno', 'Fatmawati', 'Ahmad Soebardjo'], 'Sayuti Melik mengetik naskah tulisan tangan Soekarno.'],
      ['Bendera Merah Putih yang dikibarkan saat proklamasi dijahit oleh ...', 'Fatmawati', ['Kartini', 'Cut Nyak Dien', 'Dewi Sartika'], 'Bendera itu disebut Sang Saka Merah Putih.'],
      ['Proklamasi kemerdekaan dibacakan di Jalan ...', 'Pegangsaan Timur 56, Jakarta', ['Malioboro, Yogyakarta', 'Braga, Bandung', 'Tunjungan, Surabaya'], 'Di kediaman Soekarno di Pegangsaan Timur 56.'],
      ['Proklamasi kemerdekaan Indonesia dibacakan pada hari ...', 'Jumat', ['Senin', 'Minggu', 'Sabtu'], '17 Agustus 1945 jatuh pada hari Jumat.'],
      ['Peristiwa diamankannya Soekarno dan Hatta oleh para pemuda ke luar Jakarta disebut peristiwa ...', 'Rengasdengklok', ['Bandung Lautan Api', 'Sumpah Pemuda', 'Pertempuran Surabaya'], 'Para pemuda mendesak agar proklamasi segera dilaksanakan.'],
      ['Proklamator kemerdekaan Indonesia adalah ...', 'Soekarno dan Mohammad Hatta', ['Sudirman dan Diponegoro', 'Kartini dan Dewi Sartika', 'Ki Hajar Dewantara dan Sutomo'], 'Keduanya menandatangani teks proklamasi atas nama bangsa Indonesia.'],
      ['Lagu Indonesia Raya pertama kali diperdengarkan pada peristiwa ...', 'Kongres Pemuda II tahun 1928', ['Proklamasi tahun 1945', 'berdirinya Budi Utomo tahun 1908', 'Pertempuran Surabaya tahun 1945'], 'W.R. Supratman memainkan Indonesia Raya dengan biola pada Kongres Pemuda II, saat Sumpah Pemuda.'],
      ['Pertempuran Surabaya pada 10 November 1945 diperingati sebagai Hari ...', 'Pahlawan', ['Kemerdekaan', 'Guru', 'Ibu'], 'Arek-arek Surabaya berjuang mempertahankan kemerdekaan.'],
      ['Tokoh yang memimpin perlawanan rakyat dalam Perang Diponegoro adalah ...', 'Pangeran Diponegoro', ['Sultan Hasanuddin', 'Pattimura', 'Teuku Umar'], 'Perang Diponegoro terjadi tahun 1825–1830.'],
      ['Pahlawan perempuan dari Aceh yang melawan Belanda adalah ...', 'Cut Nyak Dien', ['R.A. Kartini', 'Dewi Sartika', 'Fatmawati'], 'Cut Nyak Dien berjuang bersama Teuku Umar.'],
      ['Sikap yang menghargai jasa pahlawan adalah ...', 'belajar sungguh-sungguh dan mengikuti upacara dengan khidmat', ['bercanda saat upacara', 'mencoret-coret tugu pahlawan', 'malas belajar'], 'Mengisi kemerdekaan dengan belajar dan berbuat baik.']
    ]),
    bankTopic('i5-kalor', 'Suhu & kalor', '🌡️', { t: 'Panas berpindah', b: 'Kalor adalah energi panas. Kalor berpindah dengan tiga cara: konduksi (melalui benda padat), konveksi (melalui aliran zat cair atau gas), dan radiasi (pancaran tanpa perantara). Konduktor mudah menghantarkan panas, isolator sulit.' }, [
      ['Energi panas disebut juga ...', 'kalor', ['cahaya', 'bunyi', 'gaya'], 'Kalor = energi panas.'],
      ['Perpindahan panas melalui benda padat tanpa disertai perpindahan zat disebut ...', 'konduksi', ['konveksi', 'radiasi', 'evaporasi'], 'Contoh: sendok logam ikut panas saat dicelup ke air panas.'],
      ['Perpindahan panas melalui aliran zat cair atau gas disebut ...', 'konveksi', ['konduksi', 'radiasi', 'kondensasi'], 'Contoh: air mendidih bergerak naik-turun di panci.'],
      ['Perpindahan panas tanpa zat perantara disebut ...', 'radiasi', ['konduksi', 'konveksi', 'sublimasi'], 'Panas matahari sampai ke bumi secara radiasi.'],
      ['Badan terasa hangat saat duduk di dekat api unggun. Ini contoh perpindahan panas secara ...', 'radiasi', ['konduksi', 'konveksi', 'penguapan'], 'Panas api memancar tanpa disentuh.'],
      ['Benda yang mudah menghantarkan panas disebut ...', 'konduktor', ['isolator', 'magnet', 'insulator plastik'], 'Contoh konduktor: besi, aluminium, tembaga.'],
      ['Benda yang sulit menghantarkan panas disebut ...', 'isolator', ['konduktor', 'baterai', 'logam'], 'Contoh isolator: kayu, plastik, kain.'],
      ['Pegangan panci biasanya dibuat dari plastik atau kayu karena bahan itu bersifat ...', 'isolator', ['konduktor', 'magnetis', 'mudah meleleh'], 'Isolator membuat tangan tidak kepanasan.'],
      ['Air murni mendidih pada suhu ...', '100°C', ['0°C', '37°C', '50°C'], 'Di permukaan laut, air mendidih pada 100°C.'],
      ['Air murni membeku pada suhu ...', '0°C', ['100°C', '37°C', '−50°C'], 'Di bawah 0°C, air berubah menjadi es.'],
      ['Suhu tubuh manusia yang sehat sekitar ...', '37°C', ['100°C', '20°C', '45°C'], 'Suhu badan normal kira-kira 36–37°C.'],
      ['Es batu yang diletakkan di luar kulkas akan mencair karena ...', 'menerima kalor', ['melepas kalor', 'terkena bayangan', 'ditiup angin dingin'], 'Es menyerap panas dari udara sekitar.'],
      ['Angin laut dan angin darat terjadi karena perpindahan panas secara ...', 'konveksi', ['konduksi', 'radiasi', 'isolasi'], 'Udara panas naik dan udara dingin bergerak menggantikannya.'],
      ['Pakaian berwarna gelap terasa lebih panas di bawah terik matahari karena ...', 'menyerap lebih banyak panas', ['memantulkan semua cahaya', 'terbuat dari es', 'lebih tipis'], 'Warna gelap menyerap radiasi panas lebih banyak.'],
      ['Termos dapat menjaga air tetap panas karena ...', 'menghambat perpindahan kalor', ['menambah panas sendiri', 'memakai listrik', 'terbuat dari es'], 'Dinding termos dirancang agar panas sulit keluar.']
    ])
  );
  EN[5].push(
    bankTopic('e5-direction', 'Directions & places in town', '🧭', { t: 'Menunjukkan arah', b: 'turn left = belok kiri, turn right = belok kanan, go straight = jalan lurus, next to = di sebelah, in front of = di depan, behind = di belakang, between = di antara, across from = di seberang.' }, [
      ['"Belok kiri" in English is ...', 'turn left', ['turn right', 'go straight', 'go back'], 'turn left = belok kiri.'],
      ['"Belok kanan" in English is ...', 'turn right', ['turn left', 'stop', 'go up'], 'turn right = belok kanan.'],
      ['"Jalan lurus" in English is ...', 'go straight', ['turn around', 'turn left', 'cross'], 'go straight = jalan lurus.'],
      ['"Di sebelah" in English is ...', 'next to', ['behind', 'under', 'above'], 'next to = di sebelah.'],
      ['"Di depan" in English is ...', 'in front of', ['behind', 'between', 'inside'], 'in front of = di depan.'],
      ['"Di belakang" in English is ...', 'behind', ['in front of', 'beside', 'on'], 'behind = di belakang.'],
      ['"Di antara" in English is ...', 'between', ['around', 'across', 'over'], 'between = di antara (dua benda).'],
      ['"Rumah sakit" in English is ...', 'hospital', ['hotel', 'house', 'school'], 'rumah sakit = hospital.'],
      ['"Kantor polisi" in English is ...', 'police station', ['post office', 'fire station', 'bus station'], 'kantor polisi = police station.'],
      ['"Kantor pos" in English is ...', 'post office', ['police station', 'bank', 'museum'], 'kantor pos = post office.'],
      ['We can buy medicine at the ...', 'pharmacy', ['bakery', 'stadium', 'zoo'], 'Kita membeli obat di apotek (pharmacy).'],
      ['We can see many animals at the ...', 'zoo', ['bank', 'library', 'post office'], 'Kita melihat banyak hewan di kebun binatang.'],
      ['"Excuse me, where is the bank?" artinya ...', 'Permisi, di mana bank?', ['Maaf, saya tidak punya uang.', 'Bank itu tutup.', 'Kapan bank buka?'], 'where is = di mana.'],
      ['"The bakery is across from the park." artinya ...', 'Toko roti ada di seberang taman.', ['Toko roti ada di dalam taman.', 'Taman ada di belakang toko roti.', 'Toko roti jauh dari taman.'], 'across from = di seberang.'],
      ['"Penyeberangan jalan (zebra cross)" in English is ...', 'crosswalk', ['sidewalk', 'bridge', 'traffic jam'], 'crosswalk = tempat menyeberang jalan.']
    ], 'en'),
    bankTopic('e5-weather', 'Weather & seasons', '⛅', { t: 'Cuaca dan musim', b: 'sunny = cerah, cloudy = berawan, rainy = hujan, windy = berangin, stormy = badai, hot = panas, cold = dingin. Indonesia has two seasons: dry season (kemarau) and rainy season (hujan).' }, [
      ['"Cerah" in English is ...', 'sunny', ['rainy', 'cloudy', 'windy'], 'sunny = cerah, banyak sinar matahari.'],
      ['"Berawan" in English is ...', 'cloudy', ['sunny', 'snowy', 'hot'], 'cloudy = berawan.'],
      ['"Berangin" in English is ...', 'windy', ['rainy', 'foggy', 'sunny'], 'windy = berangin.'],
      ['"Badai" in English is ...', 'stormy', ['sunny', 'calm', 'dry'], 'stormy = badai.'],
      ['"Musim kemarau" in English is ...', 'dry season', ['rainy season', 'winter', 'spring'], 'dry season = musim kemarau.'],
      ['"Musim hujan" in English is ...', 'rainy season', ['dry season', 'summer', 'autumn'], 'rainy season = musim hujan.'],
      ['Indonesia has ... seasons.', 'two', ['four', 'three', 'one'], 'Indonesia punya musim kemarau dan musim hujan.'],
      ['It is rainy. I need an ...', 'umbrella', ['sunglasses', 'ice cream', 'kite'], 'Saat hujan kita butuh payung.'],
      ['It is windy. Let\'s fly a ...', 'kite', ['boat', 'car', 'book'], 'Angin cocok untuk bermain layang-layang.'],
      ['"How is the weather today?" artinya ...', 'Bagaimana cuaca hari ini?', ['Hari apa sekarang?', 'Kamu mau ke mana?', 'Jam berapa sekarang?'], 'weather = cuaca.'],
      ['"It is very hot today." artinya ...', 'Hari ini sangat panas.', ['Hari ini sangat dingin.', 'Hari ini hujan deras.', 'Hari ini berawan.'], 'hot = panas.'],
      ['"Salju" in English is ...', 'snow', ['rain', 'sun', 'fog'], 'snow = salju.'],
      ['Countries with four seasons have spring, summer, autumn, and ...', 'winter', ['dry season', 'rainy season', 'storm'], 'Empat musim: semi, panas, gugur, dingin.'],
      ['"Pelangi" in English is ...', 'rainbow', ['raindrop', 'thunder', 'cloud'], 'rainbow = pelangi.'],
      ['"Petir" in English is ...', 'lightning', ['rainbow', 'sunshine', 'breeze'], 'lightning = kilat atau petir.']
    ], 'en')
  );
  MATH[6].push(
    bankTopic('m6-cerita', 'Soal cerita perbandingan & skala', '⚖️', { t: 'Perbandingan dan skala', b: 'Perbandingan 2 : 3 artinya dari setiap 5 bagian, 2 bagian milik yang pertama. Skala 1 : 100.000 artinya 1 cm di peta = 100.000 cm (1 km) sebenarnya. Bilangan bulat negatif ada di bawah nol, misalnya suhu −5°C.' }, [
      ['Perbandingan kelereng Ken dan Seira 2 : 3. Jumlah kelereng mereka 50. Berapa kelereng Ken?', '20', ['30', '25', '10'], 'Ken = 2/5 × 50 = 20.'],
      ['Perbandingan kelereng Ken dan Seira 2 : 3. Jumlah kelereng mereka 50. Berapa kelereng Seira?', '30', ['20', '25', '15'], 'Seira = 3/5 × 50 = 30.'],
      ['Perbandingan umur Anin dan kakaknya 3 : 4. Jika umur Anin 9 tahun, berapa umur kakaknya?', '12 tahun', ['10 tahun', '13 tahun', '16 tahun'], '9 : 3 = 3, lalu 3 × 4 = 12 tahun.'],
      ['Jarak dua kota pada peta 5 cm. Skala peta 1 : 200.000. Berapa jarak sebenarnya?', '10 km', ['1 km', '40 km', '100 km'], '5 × 200.000 = 1.000.000 cm = 10 km.'],
      ['Jarak sebenarnya dua desa 6 km. Pada peta jaraknya 3 cm. Berapa skala peta itu?', '1 : 200.000', ['1 : 20.000', '1 : 2.000.000', '1 : 300.000'], '6 km = 600.000 cm. 600.000 : 3 = 200.000.'],
      ['Suhu di puncak gunung −3°C, lalu naik 8°C. Berapa suhunya sekarang?', '5°C', ['−11°C', '11°C', '−5°C'], '−3 + 8 = 5.'],
      ['Suhu kota A 25°C dan suhu kota B −2°C. Berapa selisih suhunya?', '27°C', ['23°C', '22°C', '−27°C'], '25 − (−2) = 25 + 2 = 27.'],
      ['Lampu merah menyala setiap 6 detik dan lampu hijau setiap 9 detik. Keduanya baru menyala bersama. Setelah berapa detik menyala bersama lagi?', '18 detik', ['15 detik', '54 detik', '3 detik'], 'KPK dari 6 dan 9 adalah 18.'],
      ['Ada 36 buku tulis dan 48 pensil yang akan dibagikan sama banyak kepada sejumlah anak, sebanyak-banyaknya. Berapa anak yang bisa mendapat bagian?', '12', ['6', '4', '84'], 'FPB dari 36 dan 48 adalah 12.'],
      ['Sebuah kaleng berbentuk tabung dengan jari-jari 7 cm dan tinggi 10 cm. Berapa volumenya? (π = 22/7)', '1.540 cm³', ['440 cm³', '154 cm³', '2.200 cm³'], '22/7 × 7 × 7 × 10 = 154 × 10 = 1.540 cm³.'],
      ['Pak Ridwan menabung Rp1.000.000 di bank dengan bunga 6% per tahun. Berapa bunganya setelah 1 tahun?', 'Rp60.000', ['Rp6.000', 'Rp600.000', 'Rp106.000'], '6/100 × 1.000.000 = Rp60.000.'],
      ['Sebuah mobil menghabiskan 1 liter bensin untuk 12 km. Berapa liter bensin untuk menempuh 84 km?', '7 liter', ['6 liter', '8 liter', '72 liter'], '84 : 12 = 7 liter.'],
      ['Untuk membuat 2 loyang kue diperlukan 6 butir telur. Berapa butir telur untuk 5 loyang?', '15', ['12', '10', '30'], '6 : 2 = 3 butir per loyang. 3 × 5 = 15 butir.'],
      ['Hasil dari −8 + 15 − 4 adalah ...', '3', ['−3', '19', '11'], '−8 + 15 = 7, lalu 7 − 4 = 3.'],
      ['Seira membeli 3 buku seharga Rp12.500 per buku dan 2 pulpen seharga Rp4.000 per pulpen. Berapa total belanjanya?', 'Rp45.500', ['Rp41.500', 'Rp33.000', 'Rp16.500'], '3 × 12.500 = 37.500 dan 2 × 4.000 = 8.000. Total Rp45.500.']
    ]),
    bankTopic('m6-ruang', 'Bangun ruang', '🧊', { t: 'Mengenal bangun ruang', b: 'Kubus: 6 sisi persegi, 12 rusuk, 8 titik sudut. Balok: 6 sisi, 12 rusuk, 8 titik sudut. Tabung: 3 sisi. Kerucut: 2 sisi. Bola: 1 sisi lengkung. Volume tabung = π × r × r × t, volume kerucut = 1/3 × π × r × r × t.' }, [
      ['Kubus memiliki ... rusuk.', '12', ['6', '8', '10'], 'Kubus punya 12 rusuk yang sama panjang.'],
      ['Balok memiliki ... titik sudut.', '8', ['6', '12', '4'], 'Balok punya 8 titik sudut.'],
      ['Tabung memiliki ... sisi.', '3', ['2', '1', '4'], 'Sisi alas, sisi tutup, dan selimut tabung.'],
      ['Kerucut memiliki ... sisi.', '2', ['3', '1', '4'], 'Sisi alas berbentuk lingkaran dan selimut kerucut.'],
      ['Bangun ruang yang hanya memiliki 1 sisi lengkung adalah ...', 'bola', ['tabung', 'kerucut', 'kubus'], 'Bola tidak punya rusuk dan titik sudut.'],
      ['Bangun ruang yang bentuknya seperti topi ulang tahun adalah ...', 'kerucut', ['tabung', 'prisma', 'kubus'], 'Topi ulang tahun berbentuk kerucut.'],
      ['Kaleng susu berbentuk ...', 'tabung', ['kerucut', 'bola', 'limas'], 'Kaleng punya alas dan tutup lingkaran.'],
      ['Limas segi empat memiliki ... titik sudut.', '5', ['4', '8', '6'], '4 titik di alas ditambah 1 titik puncak.'],
      ['Prisma segitiga memiliki ... sisi.', '5', ['6', '3', '9'], '2 sisi segitiga ditambah 3 sisi persegi panjang.'],
      ['Volume kerucut dengan jari-jari 7 cm dan tinggi 12 cm adalah ... (π = 22/7)', '616 cm³', ['1.848 cm³', '308 cm³', '924 cm³'], '1/3 × 22/7 × 7 × 7 × 12 = 616 cm³.'],
      ['Volume kubus dengan rusuk 6 cm adalah ...', '216 cm³', ['36 cm³', '72 cm³', '18 cm³'], '6 × 6 × 6 = 216 cm³.'],
      ['Volume sebuah kubus 125 cm³. Panjang rusuknya adalah ...', '5 cm', ['25 cm', '15 cm', '12,5 cm'], '5 × 5 × 5 = 125.'],
      ['Luas permukaan kubus dengan rusuk 4 cm adalah ...', '96 cm²', ['64 cm²', '16 cm²', '48 cm²'], '6 × 4 × 4 = 96 cm².'],
      ['Jaring-jaring kubus terdiri atas ... persegi.', '6', ['4', '8', '12'], 'Kubus punya 6 sisi persegi.'],
      ['Bola sepak, kelereng, dan globe berbentuk ...', 'bola', ['tabung', 'kerucut', 'kubus'], 'Semuanya memiliki satu sisi lengkung.']
    ])
  );
  BINDO[6].push(
    bankTopic('b6-pidato', 'Pidato', '🎤', { t: 'Menyampaikan pidato', b: 'Pidato adalah kegiatan berbicara di depan umum untuk menyampaikan gagasan. Susunannya: pembukaan (salam dan sapaan), isi, dan penutup (kesimpulan, terima kasih, salam). Sampaikan dengan suara jelas dan sikap sopan.' }, [
      ['Kegiatan berbicara di depan orang banyak untuk menyampaikan gagasan disebut ...', 'pidato', ['wawancara', 'diskusi kelompok', 'deklamasi'], 'Pidato disampaikan di depan umum.'],
      ['Bagian pidato yang berisi salam dan sapaan kepada hadirin adalah ...', 'pembukaan', ['isi', 'penutup', 'kesimpulan'], 'Pidato dibuka dengan salam dan sapaan.'],
      ['Bagian pidato yang berisi kesimpulan dan ucapan terima kasih adalah ...', 'penutup', ['pembukaan', 'isi', 'sapaan'], 'Penutup merangkum pidato.'],
      ['Bagian utama pidato yang berisi gagasan yang disampaikan adalah ...', 'isi', ['pembukaan', 'penutup', 'salam'], 'Isi memuat pokok pembicaraan.'],
      ['Sapaan yang tepat dalam pidato perpisahan kelas 6 adalah ...', 'Yang saya hormati Bapak Kepala Sekolah', ['Hai, semuanya!', 'Woi, teman-teman!', 'Halo, Pak!'], 'Pidato memakai sapaan hormat.'],
      ['Sikap yang baik saat berpidato adalah ...', 'berdiri tegak dan menatap hadirin', ['menunduk terus', 'membelakangi hadirin', 'berbicara sambil makan'], 'Kontak mata membuat pidato lebih meyakinkan.'],
      ['Suara saat berpidato sebaiknya ...', 'jelas dan cukup keras', ['berbisik pelan', 'berteriak marah', 'terputus-putus'], 'Hadirin harus dapat mendengar dengan baik.'],
      ['Orang yang menyampaikan pidato disebut ...', 'orator', ['pendengar', 'moderator', 'notulis'], 'Orator = pembicara pidato.'],
      ['Pidato yang disampaikan dengan membaca naskah dari awal sampai akhir disebut metode ...', 'naskah', ['menghafal', 'spontan', 'tanya jawab'], 'Metode naskah membaca teks yang sudah disiapkan.'],
      ['Pidato yang disampaikan tanpa persiapan disebut pidato ...', 'spontan (impromptu)', ['naskah', 'hafalan', 'tertulis'], 'Spontan = langsung tanpa persiapan.'],
      ['Tema pidato yang cocok untuk acara Hari Kartini adalah ...', 'Perempuan Indonesia Berprestasi', ['Cara Menanam Padi', 'Bahaya Banjir', 'Olahraga Sepak Bola'], 'Hari Kartini berkaitan dengan perjuangan perempuan.'],
      ['Kalimat penutup pidato yang tepat adalah ...', 'Sekian pidato saya, terima kasih atas perhatiannya.', ['Selamat pagi, teman-teman.', 'Pertama-tama, mari kita bersyukur.', 'Saya akan bercerita tentang banjir.'], 'Penutup berisi ucapan terima kasih.'],
      ['Sebelum berpidato, sebaiknya kita ...', 'berlatih dan menyiapkan kerangka', ['tidur sepanjang hari', 'tidak menyiapkan apa pun', 'menyalin pidato orang lain tanpa izin'], 'Latihan membuat pidato lancar.'],
      ['Ungkapan syukur kepada Tuhan biasanya terdapat pada bagian ...', 'pembukaan', ['penutup', 'isi', 'judul'], 'Pembukaan berisi salam, sapaan, dan ungkapan syukur.'],
      ['Kelas Seira mengadakan perpisahan. Pidato perwakilan siswa sebaiknya berisi ...', 'terima kasih kepada guru dan pesan untuk adik kelas', ['keluhan tentang teman', 'daftar nilai semua siswa', 'cerita lucu saja tanpa pesan'], 'Pidato perpisahan berisi terima kasih dan harapan.']
    ]),
    bankTopic('b6-konjungsi', 'Kata penghubung (konjungsi)', '🔗', { t: 'Menyambung kalimat', b: 'Dan = menggabungkan, tetapi = berlawanan, atau = memilih, karena = sebab, sehingga = akibat, ketika = waktu, agar/supaya = tujuan, meskipun = pertentangan.' }, [
      ['Ken suka matematika ... Seira suka bahasa Inggris.', 'sedangkan', ['sehingga', 'karena', 'agar'], 'Sedangkan membandingkan dua hal yang berbeda.'],
      ['Kenzo tidak masuk sekolah ... sakit demam.', 'karena', ['sehingga', 'tetapi', 'atau'], 'Karena menunjukkan sebab.'],
      ['Hujan turun sangat deras ... jalanan banjir.', 'sehingga', ['karena', 'meskipun', 'atau'], 'Sehingga menunjukkan akibat.'],
      ['Kamu mau minum teh ... susu?', 'atau', ['dan', 'tetapi', 'sehingga'], 'Atau dipakai untuk memilih.'],
      ['Anin rajin belajar ... nilainya bagus.', 'sehingga', ['meskipun', 'atau', 'namun'], 'Rajin belajar menyebabkan nilai bagus.'],
      ['... hujan deras, Pak Algo tetap berangkat bekerja.', 'Meskipun', ['Karena', 'Sehingga', 'Agar'], 'Meskipun menunjukkan pertentangan.'],
      ['Seira menabung ... dapat membeli sepeda.', 'agar', ['karena', 'tetapi', 'atau'], 'Agar menunjukkan tujuan.'],
      ['Ayah membaca koran ... Ibu memasak di dapur.', 'sementara', ['sehingga', 'karena', 'agar'], 'Sementara menunjukkan dua kegiatan bersamaan.'],
      ['Rumah Lui kecil, ... sangat bersih dan rapi.', 'tetapi', ['karena', 'sehingga', 'agar'], 'Tetapi menunjukkan hal yang berlawanan.'],
      ['Kata penghubung yang menyatakan waktu adalah ...', 'ketika', ['atau', 'tetapi', 'sehingga'], 'Contoh: Ketika aku tiba, hujan turun.'],
      ['Kata penghubung yang menyatakan tujuan adalah ...', 'supaya', ['karena', 'meskipun', 'atau'], 'Supaya sama artinya dengan agar.'],
      ['Keisha membeli buku ... pensil di koperasi.', 'dan', ['atau', 'tetapi', 'sehingga'], 'Dan menggabungkan dua benda.'],
      ['Kalimat yang menggunakan kata penghubung sebab adalah ...', 'Dhifa terlambat karena bangun kesiangan.', ['Dhifa makan dan minum.', 'Dhifa pintar tetapi pemalu.', 'Dhifa memilih apel atau jeruk.'], 'Karena menunjukkan alasan.'],
      ['Kami harus berlatih keras ... menang dalam lomba.', 'supaya', ['karena', 'walaupun', 'atau'], 'Supaya menunjukkan tujuan berlatih.'],
      ['Kata penghubung pada kalimat "Nada belajar dulu, kemudian bermain" adalah ...', 'kemudian', ['belajar', 'bermain', 'dulu'], 'Kemudian menunjukkan urutan.']
    ]),
    bankTopic('b6-biografi', 'Teks biografi', '📖', { t: 'Kisah hidup tokoh', b: 'Biografi adalah kisah hidup seseorang yang ditulis orang lain. Autobiografi ditulis oleh tokohnya sendiri. Isi biografi: identitas tokoh, masa kecil, pendidikan, perjuangan atau prestasi, dan teladan yang bisa diambil.' }, [
      ['Tulisan tentang kisah hidup seseorang yang ditulis oleh orang lain disebut ...', 'biografi', ['autobiografi', 'fabel', 'dongeng'], 'Biografi ditulis orang lain.'],
      ['Kisah hidup yang ditulis oleh tokohnya sendiri disebut ...', 'autobiografi', ['biografi', 'legenda', 'cerpen'], 'Auto = sendiri.'],
      ['Bagian biografi yang berisi nama, tempat, dan tanggal lahir tokoh disebut ...', 'identitas tokoh', ['amanat', 'konflik', 'daftar pustaka'], 'Biografi biasanya dibuka dengan identitas tokoh.'],
      ['Teks biografi ditulis berdasarkan ...', 'fakta', ['khayalan', 'mimpi', 'dongeng'], 'Biografi menceritakan kejadian nyata.'],
      ['Tokoh yang paling cocok ditulis dalam biografi adalah ...', 'tokoh yang punya teladan atau prestasi', ['tokoh khayalan dalam kartun', 'hewan dalam fabel', 'raksasa dalam dongeng'], 'Biografi menceritakan orang nyata yang patut diteladani.'],
      ['"R.A. Kartini lahir di Jepara pada 21 April 1879." Kalimat ini berisi informasi tentang ...', 'kelahiran tokoh', ['pendidikan tokoh', 'karya tokoh', 'wafatnya tokoh'], 'Menyebut tempat dan tanggal lahir.'],
      ['Buku kumpulan surat R.A. Kartini berjudul ...', 'Habis Gelap Terbitlah Terang', ['Laskar Pelangi', 'Siti Nurbaya', 'Si Kancil'], 'Surat-surat Kartini dibukukan dengan judul itu.'],
      ['Tokoh pendidikan yang mendirikan Taman Siswa adalah ...', 'Ki Hajar Dewantara', ['B.J. Habibie', 'W.R. Supratman', 'Bung Tomo'], 'Ki Hajar Dewantara dikenal sebagai Bapak Pendidikan Nasional.'],
      ['Pencipta lagu kebangsaan Indonesia Raya adalah ...', 'W.R. Supratman', ['Ismail Marzuki', 'Ibu Sud', 'C. Simanjuntak'], 'Wage Rudolf Supratman menciptakan Indonesia Raya.'],
      ['B.J. Habibie dikenal sebagai ahli di bidang ...', 'pesawat terbang', ['pertanian', 'musik', 'sepak bola'], 'Habibie terkenal sebagai insinyur pesawat.'],
      ['Manfaat membaca biografi adalah ...', 'meneladani sikap baik tokoh', ['menghafal semua tanggal saja', 'meniru sifat buruk', 'mencari kesalahan tokoh'], 'Kita bisa belajar dari perjuangan tokoh.'],
      ['Kata ganti yang banyak dipakai dalam autobiografi adalah ...', 'saya atau aku', ['dia atau beliau', 'mereka', 'kalian'], 'Penulis menceritakan dirinya sendiri.'],
      ['Urutan cerita dalam biografi biasanya ...', 'dari masa kecil sampai dewasa', ['dari akhir ke awal tanpa urutan', 'acak tanpa aturan', 'hanya bagian akhir hidupnya'], 'Biografi disusun berdasarkan urutan waktu.'],
      ['Sikap teladan dari Jenderal Sudirman yang memimpin perang gerilya walaupun sakit adalah ...', 'pantang menyerah', ['mudah putus asa', 'sombong', 'pemalas'], 'Sudirman tetap berjuang dalam keadaan sakit.'],
      ['Sumber informasi untuk menulis biografi seorang guru dapat diperoleh dengan ...', 'mewawancarai guru tersebut', ['menebak-nebak saja', 'mengarang tanpa bertanya', 'menyalin dongeng'], 'Wawancara memberi data yang benar.']
    ])
  );
  IPAS[6].push(
    bankTopic('i6-bumi', 'Bumi, bulan & gerhana', '🌍', { t: 'Gerak bumi dan bulan', b: 'Rotasi bumi (sekitar 24 jam) menyebabkan siang dan malam. Revolusi bumi mengelilingi matahari sekitar 365 hari. Bulan mengelilingi bumi sekitar 29,5 hari. Gerhana bulan: bumi di antara matahari dan bulan. Gerhana matahari: bulan di antara matahari dan bumi.' }, [
      ['Poros bumi adalah garis khayal yang menghubungkan ...', 'kutub utara dan kutub selatan', ['timur dan barat', 'khatulistiwa dan kutub', 'bumi dan bulan'], 'Bumi berputar pada porosnya.'],
      ['Akibat rotasi bumi adalah terjadinya ...', 'siang dan malam', ['pergantian musim', 'gerhana setiap hari', 'pasang surut tahunan'], 'Bagian bumi yang menghadap matahari mengalami siang.'],
      ['Waktu yang diperlukan bumi untuk berotasi sekali adalah sekitar ...', '24 jam', ['365 hari', '30 hari', '12 jam'], 'Satu putaran rotasi kira-kira 24 jam.'],
      ['Waktu yang diperlukan bumi untuk mengelilingi matahari sekali adalah sekitar ...', '365 hari', ['24 jam', '29,5 hari', '7 hari'], 'Satu kali revolusi = satu tahun.'],
      ['Bulan mengelilingi bumi satu kali dalam waktu sekitar ...', '29,5 hari', ['365 hari', '24 jam', '7 hari'], 'Inilah dasar kalender bulan (Hijriah).'],
      ['Gerhana bulan terjadi ketika ... berada di antara matahari dan bulan.', 'bumi', ['bulan', 'matahari', 'bintang'], 'Bayangan bumi menutupi bulan.'],
      ['Gerhana matahari terjadi ketika ... berada di antara matahari dan bumi.', 'bulan', ['bumi', 'Mars', 'Venus'], 'Bulan menutupi cahaya matahari.'],
      ['Melihat gerhana matahari secara langsung dengan mata telanjang dapat ...', 'merusak mata', ['menyehatkan mata', 'membuat pintar', 'tidak berbahaya sama sekali'], 'Gunakan kacamata khusus gerhana.'],
      ['Bulan tampak bercahaya pada malam hari karena ...', 'memantulkan cahaya matahari', ['menghasilkan cahaya sendiri', 'berisi lampu', 'terbakar'], 'Bulan tidak punya cahaya sendiri.'],
      ['Bentuk bulan yang tampak bulat penuh disebut ...', 'bulan purnama', ['bulan sabit', 'bulan baru', 'bulan separuh'], 'Purnama terjadi sekitar pertengahan bulan Hijriah.'],
      ['Satu-satunya satelit alami bumi adalah ...', 'bulan', ['matahari', 'Mars', 'satelit Palapa'], 'Palapa adalah satelit buatan.'],
      ['Perbedaan waktu di Indonesia bagian barat, tengah, dan timur terjadi karena ...', 'rotasi bumi', ['revolusi bulan', 'gerhana', 'pasang surut'], 'Wilayah timur lebih dulu terkena sinar matahari.'],
      ['Jika di Jakarta (WIB) pukul 07.00, maka di Jayapura (WIT) pukul ...', '09.00', ['05.00', '08.00', '10.00'], 'WIT lebih cepat 2 jam dari WIB.'],
      ['Pasang naik air laut terutama dipengaruhi oleh gaya tarik ...', 'bulan', ['angin', 'ikan paus', 'gunung'], 'Gravitasi bulan menarik air laut.'],
      ['Lintasan bumi saat mengelilingi matahari disebut ...', 'orbit', ['poros', 'ekuator', 'atmosfer'], 'Orbit = jalur peredaran.']
    ]),
    bankTopic('i6-asean', 'Indonesia dan ASEAN', '🤝', { t: 'Negara tetangga', b: 'ASEAN adalah perhimpunan bangsa-bangsa Asia Tenggara, berdiri 8 Agustus 1967 di Bangkok. Sekretariatnya ada di Jakarta. Contoh ibu kota: Malaysia – Kuala Lumpur, Thailand – Bangkok, Filipina – Manila, Vietnam – Hanoi.' }, [
      ['ASEAN adalah organisasi negara-negara di kawasan ...', 'Asia Tenggara', ['Asia Timur', 'Eropa', 'Afrika Utara'], 'ASEAN = Association of Southeast Asian Nations.'],
      ['ASEAN didirikan pada tanggal ...', '8 Agustus 1967', ['17 Agustus 1945', '20 Mei 1908', '28 Oktober 1928'], 'Ditandatangani melalui Deklarasi Bangkok.'],
      ['Kantor Sekretariat ASEAN berada di kota ...', 'Jakarta', ['Bangkok', 'Singapura', 'Manila'], 'Sekretariat ASEAN berkedudukan di Jakarta.'],
      ['Ibu kota Malaysia adalah ...', 'Kuala Lumpur', ['Bangkok', 'Manila', 'Hanoi'], 'Kuala Lumpur adalah ibu kota Malaysia.'],
      ['Ibu kota Thailand adalah ...', 'Bangkok', ['Vientiane', 'Phnom Penh', 'Yangon'], 'Bangkok adalah ibu kota Thailand.'],
      ['Ibu kota Filipina adalah ...', 'Manila', ['Hanoi', 'Bandar Seri Begawan', 'Dili'], 'Manila adalah ibu kota Filipina.'],
      ['Ibu kota Vietnam adalah ...', 'Hanoi', ['Manila', 'Kuala Lumpur', 'Naypyidaw'], 'Hanoi adalah ibu kota Vietnam.'],
      ['Negara ASEAN yang dijuluki Negeri Gajah Putih adalah ...', 'Thailand', ['Malaysia', 'Laos', 'Singapura'], 'Gajah putih menjadi simbol Thailand.'],
      ['Negara di Asia Tenggara yang tidak memiliki laut (daratan terkurung) adalah ...', 'Laos', ['Vietnam', 'Filipina', 'Brunei Darussalam'], 'Laos dikelilingi negara lain.'],
      ['Mata uang Malaysia adalah ...', 'ringgit', ['baht', 'peso', 'dong'], 'Malaysia memakai ringgit.'],
      ['Mata uang Thailand adalah ...', 'baht', ['ringgit', 'rupiah', 'kyat'], 'Thailand memakai baht.'],
      ['Negara tetangga yang berbatasan darat dengan Indonesia di Pulau Kalimantan adalah ...', 'Malaysia', ['Filipina', 'Thailand', 'Vietnam'], 'Kalimantan dibagi Indonesia, Malaysia, dan Brunei.'],
      ['Negara tetangga yang berbatasan darat dengan Indonesia di Pulau Timor adalah ...', 'Timor Leste', ['Papua Nugini', 'Australia', 'Singapura'], 'Timor Leste berbatasan dengan Nusa Tenggara Timur.'],
      ['Pesta olahraga negara-negara Asia Tenggara disebut ...', 'SEA Games', ['Olimpiade', 'Asian Games', 'Piala Dunia'], 'SEA Games diadakan setiap dua tahun.'],
      ['Salah satu manfaat kerja sama ASEAN bagi Indonesia adalah ...', 'perdagangan dan pertukaran pelajar lebih mudah', ['negara menjadi bermusuhan', 'harga semua barang naik', 'tidak boleh bepergian'], 'Kerja sama membawa manfaat ekonomi dan pendidikan.']
    ]),
    bankTopic('i6-budaya', 'Keragaman budaya Indonesia', '🎭', { t: 'Kaya budaya', b: 'Indonesia punya banyak suku, rumah adat, tarian, alat musik, dan bahasa daerah. Contoh: Tari Piring dari Sumatra Barat, Tari Kecak dari Bali, Rumah Joglo dari Jawa Tengah, angklung dari Jawa Barat, sasando dari Nusa Tenggara Timur.' }, [
      ['Tari Piring berasal dari ...', 'Sumatra Barat', ['Bali', 'Papua', 'Jawa Timur'], 'Tari Piring adalah tarian Minangkabau.'],
      ['Tari Kecak berasal dari ...', 'Bali', ['Aceh', 'Kalimantan Barat', 'Maluku'], 'Kecak ditarikan banyak penari pria sambil berseru "cak".'],
      ['Rumah adat Joglo berasal dari ...', 'Jawa Tengah', ['Papua', 'Sumatra Utara', 'Sulawesi Selatan'], 'Joglo adalah rumah adat Jawa.'],
      ['Rumah adat Limas berasal dari ...', 'Sumatra Selatan', ['Bali', 'Jawa Barat', 'Nusa Tenggara Barat'], 'Rumah Limas adalah rumah adat Palembang.'],
      ['Rumah adat Tongkonan berasal dari suku ...', 'Toraja', ['Dayak', 'Batak', 'Sunda'], 'Tongkonan ada di Sulawesi Selatan.'],
      ['Alat musik kolintang berasal dari ...', 'Sulawesi Utara', ['Papua', 'Sumatra Barat', 'Bali'], 'Kolintang dari Minahasa dimainkan dengan dipukul.'],
      ['Alat musik angklung berasal dari ...', 'Jawa Barat', ['Bali', 'Maluku', 'Kalimantan Timur'], 'Angklung terbuat dari bambu dan dimainkan dengan digoyangkan.'],
      ['Tari Jaipong berasal dari ...', 'Jawa Barat', ['Bali', 'Sumatra Barat', 'Papua'], 'Jaipong adalah tarian khas Sunda yang lincah.'],
      ['Alat musik tifa berasal dari ...', 'Papua dan Maluku', ['Jawa Barat', 'Sumatra Selatan', 'Bali'], 'Tifa dimainkan dengan dipukul.'],
      ['Batik telah diakui UNESCO sebagai warisan budaya dari ...', 'Indonesia', ['Thailand', 'Jepang', 'India'], 'Hari Batik Nasional diperingati setiap 2 Oktober.'],
      ['Senjata tradisional rencong berasal dari ...', 'Aceh', ['Jawa Tengah', 'Bali', 'Papua'], 'Rencong adalah senjata khas Aceh.'],
      ['Senjata tradisional kujang berasal dari ...', 'Jawa Barat', ['Sulawesi Selatan', 'Aceh', 'Kalimantan Tengah'], 'Kujang adalah senjata khas Sunda.'],
      ['Makanan khas Palembang yang terbuat dari ikan dan sagu adalah ...', 'pempek', ['gudeg', 'rendang', 'papeda'], 'Pempek disajikan dengan kuah cuko.'],
      ['Sikap yang tepat terhadap keragaman budaya adalah ...', 'menghargai dan ikut melestarikan', ['mengejek budaya daerah lain', 'menganggap budaya sendiri paling hebat', 'melarang teman memakai baju adat'], 'Perbedaan budaya adalah kekayaan bangsa.'],
      ['Semboyan yang mempersatukan keragaman bangsa Indonesia artinya ...', 'berbeda-beda tetapi tetap satu', ['bersatu kita teguh', 'maju terus pantang mundur', 'rajin pangkal pandai'], 'Bhinneka Tunggal Ika berarti berbeda-beda tetapi tetap satu.']
    ])
  );
  EN[6].push(
    bankTopic('e6-future', 'Future plans (will & going to)', '🚀', { t: 'Rencana masa depan', b: 'Untuk rencana gunakan will atau be going to + kata kerja. I will visit Grandma tomorrow. She is going to play badminton. Kata keterangan waktu: tomorrow (besok), next week (minggu depan), next year (tahun depan).' }, [
      ['"Besok" in English is ...', 'tomorrow', ['yesterday', 'today', 'tonight'], 'tomorrow = besok.'],
      ['"Minggu depan" in English is ...', 'next week', ['last week', 'this week', 'every week'], 'next week = minggu depan.'],
      ['"Tahun depan" in English is ...', 'next year', ['last year', 'this year', 'every year'], 'next year = tahun depan.'],
      ['I ... visit my grandmother tomorrow.', 'will', ['was', 'did', 'am'], 'Untuk masa depan gunakan will.'],
      ['Seira ... going to buy a new bag.', 'is', ['are', 'am', 'be'], 'Seira (dia) memakai is going to.'],
      ['They ... going to play football this afternoon.', 'are', ['is', 'am', 'was'], 'They memakai are going to.'],
      ['"I will be a doctor." artinya ...', 'Saya akan menjadi dokter.', ['Saya adalah dokter.', 'Saya dulu dokter.', 'Saya pergi ke dokter.'], 'will be = akan menjadi.'],
      ['"What will you do tomorrow?" artinya ...', 'Apa yang akan kamu lakukan besok?', ['Apa yang kamu lakukan kemarin?', 'Kamu ada di mana besok?', 'Kapan kamu bangun?'], 'will = akan.'],
      ['Ken is going to ... his room this evening.', 'clean', ['cleans', 'cleaned', 'cleaning'], 'Setelah going to, kata kerja bentuk dasar.'],
      ['We will ... to Bali next holiday.', 'go', ['went', 'goes', 'going'], 'Setelah will, kata kerja bentuk dasar.'],
      ['"I am going to study tonight." artinya ...', 'Saya akan belajar nanti malam.', ['Saya sudah belajar tadi malam.', 'Saya sedang tidur malam ini.', 'Saya tidak suka belajar.'], 'tonight = nanti malam.'],
      ['"When I grow up, I want to be a pilot." artinya ...', 'Kalau sudah besar, aku ingin menjadi pilot.', ['Aku sudah menjadi pilot.', 'Aku tidak suka pesawat.', 'Ayahku seorang pilot.'], 'grow up = tumbuh dewasa.'],
      ['Anin will not come to the party. "Will not" can be shortened to ...', 'won\'t', ['willn\'t', 'don\'t', 'wasn\'t'], 'will not = won\'t.'],
      ['Choose the correct sentence:', 'She will go to school tomorrow.', ['She will goes to school tomorrow.', 'She will went to school tomorrow.', 'She wills go to school tomorrow.'], 'Setelah will, kata kerja tidak berubah.'],
      ['Ken: "Are you going to join the art club?" Seira: "Yes, I ..."', 'am', ['is', 'are', 'will be going'], 'Jawaban pendek untuk Are you going to ...? adalah Yes, I am.']
    ], 'en'),
    bankTopic('e6-health', 'Health & illness', '🩺', { t: 'Kesehatan', b: 'headache = sakit kepala, stomachache = sakit perut, toothache = sakit gigi, fever = demam, cough = batuk, cold/flu = pilek. You should see a doctor = sebaiknya kamu periksa ke dokter.' }, [
      ['"Sakit kepala" in English is ...', 'headache', ['stomachache', 'toothache', 'backache'], 'headache = sakit kepala.'],
      ['"Sakit perut" in English is ...', 'stomachache', ['headache', 'earache', 'toothache'], 'stomachache = sakit perut.'],
      ['"Sakit gigi" in English is ...', 'toothache', ['headache', 'stomachache', 'sore eyes'], 'toothache = sakit gigi.'],
      ['"Demam" in English is ...', 'fever', ['cough', 'cold', 'sneeze'], 'fever = demam.'],
      ['"Batuk" in English is ...', 'cough', ['fever', 'sneeze', 'itch'], 'cough = batuk.'],
      ['"What\'s the matter?" artinya ...', 'Ada apa? / Kamu kenapa?', ['Siapa namamu?', 'Jam berapa sekarang?', 'Kamu mau ke mana?'], 'Dipakai saat menanyakan keadaan seseorang.'],
      ['I have a toothache. I should go to the ...', 'dentist', ['baker', 'pilot', 'tailor'], 'Dokter gigi = dentist.'],
      ['You have a fever. You should ...', 'take a rest', ['play in the rain', 'eat lots of ice cream', 'stay up late'], 'Saat demam sebaiknya istirahat.'],
      ['"Get well soon!" artinya ...', 'Semoga lekas sembuh!', ['Selamat ulang tahun!', 'Selamat jalan!', 'Selamat pagi!'], 'Ucapan untuk orang yang sedang sakit.'],
      ['"Nurse" artinya ...', 'perawat', ['dokter gigi', 'apoteker', 'pasien'], 'nurse = perawat.'],
      ['"Medicine" artinya ...', 'obat', ['rumah sakit', 'dokter', 'makanan'], 'medicine = obat.'],
      ['"I feel sick." artinya ...', 'Saya merasa sakit.', ['Saya merasa senang.', 'Saya merasa lapar.', 'Saya merasa mengantuk.'], 'sick = sakit.'],
      ['To stay healthy, we should ...', 'eat vegetables and exercise', ['eat candy every day', 'sleep very late', 'never wash our hands'], 'Makan sayur dan berolahraga menjaga kesehatan.'],
      ['"Sneeze" artinya ...', 'bersin', ['batuk', 'menguap', 'meludah'], 'sneeze = bersin.'],
      ['Seira: "I have a cold." Ken: "You should ... warm water."', 'drink', ['drinks', 'drank', 'drinking'], 'Setelah should, kata kerja bentuk dasar.']
    ], 'en')
  );

  // ---------- BANK SOAL TAMBAHAN v1.11: 1 topik baru per mapel per kelas (24 topik × 15 soal = 360 soal) ----------
  MATH[1].push(
    bankTopic("m1-ukur", "Panjang, berat & isi", "📏", { t: "Membandingkan benda", b: "Panjang ↔ pendek, berat ↔ ringan, banyak ↔ sedikit. Panjang diukur dengan penggaris atau jengkal, berat dengan timbangan. Sisi timbangan yang turun adalah yang lebih berat." }, [
      ["Pensil lebih panjang daripada penghapus. Jadi penghapus lebih ... daripada pensil.", "pendek", ["panjang", "berat", "tinggi"], "Kebalikan dari lebih panjang adalah lebih pendek."],
      ["Mana yang paling berat?", "gajah", ["kucing", "ayam", "kelinci"], "Gajah adalah hewan darat yang sangat berat."],
      ["Ken lebih tinggi daripada Seira. Jadi Seira lebih ... daripada Ken.", "pendek", ["tinggi", "besar", "berat"], "Kalau Ken lebih tinggi, Seira lebih pendek."],
      ["Gelas A berisi air penuh. Gelas B berisi air setengah. Gelas yang airnya lebih banyak adalah ...", "gelas A", ["gelas B", "sama banyak", "tidak ada"], "Gelas yang penuh berisi lebih banyak air."],
      ["Alat untuk mengetahui berat badan adalah ...", "timbangan", ["penggaris", "jam", "gelas"], "Berat diukur dengan timbangan."],
      ["Ken ingin tahu panjang bukunya. Alat yang tepat adalah ...", "penggaris", ["timbangan", "gelas", "jam dinding"], "Panjang diukur dengan penggaris."],
      ["Meja panjangnya 5 jengkal. Kursi panjangnya 3 jengkal. Yang lebih panjang adalah ...", "meja", ["kursi", "sama panjang", "lantai"], "5 jengkal lebih banyak dari 3 jengkal."],
      ["Pita merah panjangnya 8 kotak. Pita biru 5 kotak. Pita merah lebih panjang ... kotak.", "3", ["2", "13", "5"], "8 − 5 = 3."],
      ["Benda yang paling ringan adalah ...", "bulu ayam", ["batu bata", "buku tebal", "semangka"], "Bulu ayam sangat ringan, bisa terbang tertiup angin."],
      ["Ember berisi 10 gelas air. Panci berisi 6 gelas air. Yang isinya lebih sedikit adalah ...", "panci", ["ember", "sama banyak", "gelas"], "6 gelas lebih sedikit dari 10 gelas."],
      ["Ken lebih tinggi dari Seira. Ayah lebih tinggi dari Ken. Siapa yang paling tinggi?", "Ayah", ["Ken", "Seira", "sama tinggi"], "Ayah lebih tinggi dari Ken, dan Ken lebih tinggi dari Seira."],
      ["Jalan ke sekolah lebih jauh daripada jalan ke warung. Jadi jalan ke warung lebih ...", "dekat", ["jauh", "panjang", "tinggi"], "Kebalikan dari jauh adalah dekat."],
      ["Tali A 7 jengkal, tali B 9 jengkal, tali C 4 jengkal. Tali yang paling pendek adalah ...", "tali C", ["tali A", "tali B", "sama panjang"], "4 jengkal adalah yang paling sedikit."],
      ["Timbangan turun ke arah apel. Artinya apel lebih ... daripada jeruk.", "berat", ["ringan", "kecil", "pendek"], "Sisi timbangan yang turun adalah benda yang lebih berat."],
      ["Botol diisi 4 gelas air. Teko diisi 7 gelas air. Teko berisi lebih banyak ... gelas.", "3", ["4", "11", "7"], "7 − 4 = 3."]
    ])
  );
  MATH[2].push(
    bankTopic("m2-piktogram", "Piktogram & data sederhana", "📊", { t: "Membaca data bergambar", b: "Piktogram adalah data yang disajikan dengan gambar. Lihat keterangannya dulu, misalnya 1 ⭐ = 2 buku. Hitung gambarnya, lalu kalikan dengan nilainya." }, [
      ["Data buah kesukaan: apel 🍎🍎🍎, pisang 🍌🍌🍌🍌🍌, jeruk 🍊🍊. Buah yang paling banyak disukai adalah ...", "pisang", ["apel", "jeruk", "mangga"], "Pisang punya gambar paling banyak, yaitu 5."],
      ["Data buah kesukaan: apel 🍎🍎🍎, pisang 🍌🍌🍌🍌🍌, jeruk 🍊🍊. Berapa anak yang suka apel?", "3", ["5", "2", "4"], "Ada 3 gambar apel."],
      ["Data buah kesukaan: apel 🍎🍎🍎, pisang 🍌🍌🍌🍌🍌, jeruk 🍊🍊. Buah yang paling sedikit disukai adalah ...", "jeruk", ["apel", "pisang", "semangka"], "Jeruk hanya punya 2 gambar."],
      ["Data buah kesukaan: pisang 🍌🍌🍌🍌🍌, jeruk 🍊🍊. Selisih anak yang suka pisang dan jeruk adalah ...", "3", ["2", "7", "5"], "5 − 2 = 3."],
      ["Data buah kesukaan: apel 🍎🍎🍎, pisang 🍌🍌🍌🍌🍌, jeruk 🍊🍊. Jumlah semua anak yang ditanya adalah ...", "10", ["9", "8", "11"], "3 + 5 + 2 = 10."],
      ["Keterangan: 1 ⭐ = 2 buku. Ken punya ⭐⭐⭐. Berapa buku Ken?", "6", ["3", "5", "8"], "3 bintang × 2 buku = 6 buku."],
      ["Keterangan: 1 🌳 = 10 pohon. Di kebun ada 🌳🌳🌳🌳. Berapa pohonnya?", "40", ["4", "14", "30"], "4 gambar × 10 pohon = 40 pohon."],
      ["Kelas 2A punya 12 anak laki-laki dan 15 anak perempuan. Pernyataan yang benar adalah ...", "perempuan lebih banyak 3 anak", ["laki-laki lebih banyak 3 anak", "perempuan lebih banyak 2 anak", "jumlahnya sama banyak"], "15 − 12 = 3, jadi perempuan lebih banyak 3 anak."],
      ["Hewan peliharaan di kelas: kucing 8, ikan 5, burung 3. Hewan yang paling banyak dipelihara adalah ...", "kucing", ["ikan", "burung", "kelinci"], "8 adalah angka terbesar."],
      ["Hewan peliharaan di kelas: kucing 8, ikan 5, burung 3. Jumlah kucing dan burung adalah ...", "11", ["13", "8", "5"], "8 + 3 = 11."],
      ["Satu ikat turus berisi 5 garis. Ada 2 ikat turus dan 3 garis lagi. Nilainya adalah ...", "13", ["10", "23", "8"], "2 ikat = 10, ditambah 3 = 13."],
      ["Data yang disajikan dengan gambar disebut ...", "piktogram", ["tabel angka", "kalender", "peta"], "Pikto artinya gambar."],
      ["Seira membaca 4 halaman hari Senin, 6 halaman hari Selasa, dan 5 halaman hari Rabu. Hari paling banyak membaca adalah ...", "Selasa", ["Senin", "Rabu", "Kamis"], "6 halaman adalah yang paling banyak."],
      ["Seira membaca 4 halaman hari Senin, 6 halaman hari Selasa, dan 5 halaman hari Rabu. Jumlah halaman yang dibaca adalah ...", "15", ["14", "16", "10"], "4 + 6 + 5 = 15."],
      ["Keterangan: 1 🍪 = 5 kue. Ibu membuat 🍪🍪🍪🍪🍪🍪. Ada berapa kue?", "30", ["6", "11", "25"], "6 gambar × 5 kue = 30 kue."]
    ])
  );
  MATH[3].push(
    bankTopic("m3-satuan", "Satuan panjang, berat & isi", "⚖️", { t: "Satuan baku", b: "Panjang: 1 km = 1.000 m, 1 m = 100 cm. Berat: 1 kg = 1.000 g. Isi: 1 liter = 1.000 mL. Pilih satuan yang cocok: km untuk jarak jauh, cm untuk benda kecil." }, [
      ["1 meter = ... cm", "100", ["10", "1.000", "50"], "1 m = 100 cm."],
      ["1 kilogram = ... gram", "1.000", ["100", "10", "10.000"], "1 kg = 1.000 g."],
      ["3 meter = ... cm", "300", ["30", "3.000", "103"], "3 × 100 cm = 300 cm."],
      ["2 kg = ... gram", "2.000", ["200", "20", "2.200"], "2 × 1.000 g = 2.000 g."],
      ["Satuan yang tepat untuk mengukur berat beras adalah ...", "kilogram", ["meter", "liter", "sentimeter"], "Berat diukur dengan kilogram atau gram."],
      ["Satuan yang tepat untuk mengukur air di dalam botol adalah ...", "liter", ["kilogram", "meter", "gram"], "Isi (volume) cairan diukur dengan liter atau mililiter."],
      ["Panjang pensil yang paling masuk akal adalah ...", "15 cm", ["15 m", "15 km", "150 m"], "Pensil kira-kira sepanjang satu jengkal, sekitar 15 cm."],
      ["Berat seekor kucing yang paling masuk akal adalah ...", "4 kg", ["4 g", "400 kg", "40 kg"], "Kucing rumah biasanya beratnya 3–5 kg."],
      ["Ken punya tali 250 cm. Ia memotong 80 cm. Sisa talinya ... cm", "170", ["180", "330", "160"], "250 − 80 = 170 cm."],
      ["Ibu membeli 2 kg gula dan 500 gram garam. Berat semuanya ... gram", "2.500", ["2.005", "700", "2.050"], "2 kg = 2.000 g, lalu 2.000 + 500 = 2.500 g."],
      ["1 liter = ... mililiter", "1.000", ["100", "10", "500"], "1 L = 1.000 mL."],
      ["Seira minum 4 gelas air. Setiap gelas berisi 250 mL. Semuanya ... mL", "1.000", ["900", "1.250", "800"], "4 × 250 mL = 1.000 mL, sama dengan 1 liter."],
      ["Jarak rumah ke kota lain sebaiknya diukur dengan satuan ...", "kilometer", ["sentimeter", "gram", "liter"], "Jarak yang jauh diukur dengan kilometer."],
      ["1 km = ... m", "1.000", ["100", "10", "10.000"], "1 km = 1.000 m."],
      ["Mana yang paling berat: 1 kg kapas, 800 g besi, atau 900 g pasir?", "1 kg kapas", ["800 g besi", "900 g pasir", "semuanya sama"], "1 kg = 1.000 g, lebih berat dari 900 g dan 800 g."]
    ])
  );
  MATH[4].push(
    bankTopic("m4-ribuan", "Bilangan ribuan & nilai tempat", "🔢", { t: "Nilai tempat sampai ribuan", b: "Pada 4.326: angka 4 = ribuan (4.000), 3 = ratusan (300), 2 = puluhan (20), 6 = satuan (6). Bentuk panjang: 4.000 + 300 + 20 + 6." }, [
      ["Nilai tempat angka 7 pada 7.358 adalah ...", "ribuan", ["ratusan", "puluhan", "satuan"], "Angka 7 berada di tempat ribuan."],
      ["Nilai angka 3 pada 4.326 adalah ...", "300", ["3", "30", "3.000"], "Angka 3 di tempat ratusan, nilainya 300."],
      ["Bilangan 5.042 dibaca ...", "lima ribu empat puluh dua", ["lima ribu empat ratus dua", "lima ratus empat puluh dua", "lima ribu dua puluh empat"], "5 ribuan, 0 ratusan, 4 puluhan, 2 satuan."],
      ["Enam ribu tiga ratus delapan ditulis ...", "6.308", ["6.380", "6.038", "63.008"], "6 ribuan, 3 ratusan, 0 puluhan, 8 satuan = 6.308."],
      ["Bentuk panjang 8.215 adalah ...", "8.000 + 200 + 10 + 5", ["800 + 200 + 10 + 5", "8.000 + 20 + 10 + 5", "8.000 + 200 + 1 + 5"], "8 ribuan + 2 ratusan + 1 puluhan + 5 satuan."],
      ["Bilangan terbesar dari 4.567, 4.675, 4.576, dan 4.657 adalah ...", "4.675", ["4.567", "4.576", "4.657"], "Ribuan sama, lalu bandingkan ratusan: 6 paling besar. Lalu puluhan: 7 lebih besar dari 5."],
      ["Urutan dari yang terkecil adalah ...", "3.089, 3.809, 3.890", ["3.809, 3.089, 3.890", "3.890, 3.809, 3.089", "3.089, 3.890, 3.809"], "Bandingkan ratusan: 0 < 8, lalu puluhan: 0 < 9."],
      ["Bilangan genap di bawah ini adalah ...", "2.468", ["1.357", "2.465", "3.579"], "Bilangan genap berakhiran 0, 2, 4, 6, atau 8."],
      ["Bilangan 1.000 lebih banyak dari 6.250 adalah ...", "7.250", ["6.350", "6.260", "16.250"], "6.250 + 1.000 = 7.250."],
      ["2.999 + 1 = ...", "3.000", ["2.000", "3.999", "2.910"], "Satu lebih banyak dari 2.999 adalah 3.000."],
      ["Pada bilangan 9.090, angka 9 yang paling depan bernilai ...", "9.000", ["900", "90", "9"], "Angka 9 paling depan berada di tempat ribuan."],
      ["Bilangan yang terdiri dari 4 ribuan, 0 ratusan, 7 puluhan, dan 2 satuan adalah ...", "4.072", ["4.702", "472", "4.027"], "4.000 + 0 + 70 + 2 = 4.072."],
      ["Pembulatan 3.682 ke ribuan terdekat adalah ...", "4.000", ["3.000", "3.700", "3.600"], "Angka ratusannya 6 (5 atau lebih), jadi dibulatkan ke atas."],
      ["5.000 + 400 + 60 + 1 = ...", "5.461", ["5.416", "5.641", "5.061"], "5 ribuan, 4 ratusan, 6 puluhan, 1 satuan."],
      ["Seira menabung Rp4.500 dan Ken Rp5.400. Pernyataan yang benar adalah ...", "uang Ken lebih banyak Rp900", ["uang Seira lebih banyak Rp900", "uang Ken lebih banyak Rp1.100", "uang mereka sama banyak"], "5.400 − 4.500 = 900."]
    ])
  );
  MATH[5].push(
    bankTopic("m5-luas", "Luas segitiga, jajargenjang & trapesium", "🔺", { t: "Rumus luas", b: "Segitiga = ½ × alas × tinggi. Jajargenjang = alas × tinggi. Trapesium = ½ × (jumlah sisi sejajar) × tinggi. Layang-layang dan belah ketupat = ½ × diagonal 1 × diagonal 2." }, [
      ["Rumus luas segitiga adalah ...", "½ × alas × tinggi", ["alas × tinggi", "sisi × sisi", "2 × (p + l)"], "Segitiga adalah setengah dari jajargenjang atau persegi panjang."],
      ["Segitiga beralas 10 cm dan tinggi 6 cm. Luasnya ... cm²", "30", ["60", "16", "32"], "½ × 10 × 6 = 30 cm²."],
      ["Jajargenjang beralas 12 cm dan tinggi 5 cm. Luasnya ... cm²", "60", ["30", "17", "34"], "12 × 5 = 60 cm²."],
      ["Trapesium punya sisi sejajar 8 cm dan 12 cm, tingginya 5 cm. Luasnya ... cm²", "50", ["100", "25", "60"], "½ × (8 + 12) × 5 = ½ × 20 × 5 = 50 cm²."],
      ["Layang-layang punya diagonal 10 cm dan 16 cm. Luasnya ... cm²", "80", ["160", "26", "52"], "½ × 10 × 16 = 80 cm²."],
      ["Belah ketupat punya diagonal 6 cm dan 8 cm. Luasnya ... cm²", "24", ["48", "14", "28"], "½ × 6 × 8 = 24 cm²."],
      ["Luas segitiga 40 cm² dan alasnya 10 cm. Tingginya ... cm", "8", ["4", "20", "30"], "Tinggi = 2 × luas : alas = 80 : 10 = 8 cm."],
      ["Luas jajargenjang 72 cm² dan alasnya 9 cm. Tingginya ... cm", "8", ["9", "63", "81"], "Tinggi = luas : alas = 72 : 9 = 8 cm."],
      ["Taman berbentuk segitiga beralas 20 m dan tinggi 15 m. Luasnya ... m²", "150", ["300", "35", "175"], "½ × 20 × 15 = 150 m²."],
      ["Ken memotong kertas berbentuk trapesium. Sisi sejajarnya 6 cm dan 10 cm, tingginya 4 cm. Luasnya adalah ...", "32 cm²", ["64 cm²", "40 cm²", "20 cm²"], "½ × (6 + 10) × 4 = 32 cm²."],
      ["Bangun datar yang luasnya dihitung dengan alas × tinggi adalah ...", "jajargenjang", ["segitiga", "trapesium", "lingkaran"], "Luas jajargenjang = alas × tinggi."],
      ["Persegi panjang 8 cm × 6 cm dipotong pada diagonalnya menjadi 2 segitiga. Luas satu segitiga ... cm²", "24", ["48", "14", "12"], "Luas persegi panjang 48 cm², dibagi 2 = 24 cm²."],
      ["Segitiga siku-siku punya sisi tegak 9 cm dan 12 cm. Luasnya ... cm²", "54", ["108", "21", "42"], "Kedua sisi tegak menjadi alas dan tinggi: ½ × 9 × 12 = 54 cm²."],
      ["Lahan trapesium bersisi sejajar 5 m dan 7 m, tinggi 4 m, ditanami rumput seharga Rp20.000 per m². Biayanya ...", "Rp480.000", ["Rp960.000", "Rp240.000", "Rp320.000"], "Luas = ½ × 12 × 4 = 24 m². Biaya = 24 × Rp20.000 = Rp480.000."],
      ["Satuan luas yang tepat untuk lantai kelas adalah ...", "m²", ["m", "m³", "kg"], "Luas memakai satuan persegi, misalnya m²."]
    ])
  );
  MATH[6].push(
    bankTopic("m6-peluang", "Peluang & diagram lingkaran", "🎲", { t: "Pasti, mungkin, mustahil", b: "Peluang = banyak kejadian yang diharapkan : banyak semua kemungkinan. Dadu punya 6 sisi, jadi peluang muncul angka 3 = 1/6. Diagram lingkaran: satu lingkaran penuh = 100% = 360°." }, [
      ["Matahari terbit dari timur besok pagi. Kejadian ini termasuk ...", "pasti", ["mustahil", "mungkin", "jarang terjadi"], "Matahari selalu terbit dari timur."],
      ["Ayam bertelur emas. Kejadian ini termasuk ...", "mustahil", ["pasti", "mungkin", "sering"], "Kejadian itu tidak mungkin terjadi di dunia nyata."],
      ["Besok turun hujan. Kejadian ini termasuk ...", "mungkin", ["pasti", "mustahil", "tidak pernah"], "Hujan bisa terjadi dan bisa juga tidak."],
      ["Sebuah dadu dilempar. Banyak angka yang mungkin muncul adalah ...", "6", ["1", "2", "12"], "Dadu punya 6 sisi: 1, 2, 3, 4, 5, 6."],
      ["Sebuah uang logam dilempar sekali. Peluang muncul gambar adalah ...", "1/2", ["1/4", "1/6", "1"], "Ada 2 kemungkinan (angka atau gambar), 1 di antaranya gambar."],
      ["Sebuah dadu dilempar sekali. Peluang muncul angka 3 adalah ...", "1/6", ["1/3", "1/2", "3/6"], "Hanya ada 1 sisi angka 3 dari 6 sisi."],
      ["Sebuah dadu dilempar sekali. Peluang muncul angka genap adalah ...", "1/2", ["1/6", "1/3", "2/3"], "Angka genap: 2, 4, 6 = 3 dari 6 = 1/2."],
      ["Kantong berisi 3 kelereng merah dan 1 kelereng biru. Diambil satu tanpa melihat. Warna yang lebih mungkin terambil adalah ...", "merah", ["biru", "sama besar", "hijau"], "Kelereng merah lebih banyak."],
      ["Kantong berisi 2 kelereng merah, 3 kuning, dan 5 hijau. Peluang terambil kelereng hijau adalah ...", "1/2", ["1/5", "3/10", "1/3"], "5 dari 10 kelereng = 5/10 = 1/2."],
      ["Diagram lingkaran: sepak bola 50%, badminton 25%, renang 25%. Ada 40 anak. Yang suka sepak bola ada ... anak", "20", ["10", "25", "40"], "50% × 40 = 20 anak."],
      ["Diagram lingkaran: sepak bola 50%, badminton 25%, renang 25%. Ada 40 anak. Yang suka renang ada ... anak", "10", ["25", "20", "15"], "25% × 40 = 10 anak."],
      ["Satu lingkaran penuh pada diagram lingkaran sama dengan ... derajat", "360", ["180", "90", "100"], "Satu putaran penuh = 360°."],
      ["Bagian 1/4 lingkaran sama dengan ... derajat", "90", ["45", "180", "25"], "1/4 × 360° = 90°."],
      ["Dari 30 siswa, 1/3 suka Matematika. Banyak siswa yang suka Matematika adalah ...", "10", ["3", "15", "20"], "1/3 × 30 = 10 siswa."],
      ["Ken memutar roda yang dibagi 4 bagian sama besar: merah, biru, hijau, kuning. Peluang jarum berhenti di merah adalah ...", "1/4", ["1/2", "1/3", "3/4"], "1 bagian merah dari 4 bagian."]
    ])
  );

  BINDO[1].push(
    bankTopic("b1-huruf", "Huruf vokal & konsonan", "🔤", { t: "Mengenal huruf", b: "Abjad kita punya 26 huruf. Huruf vokal ada 5: a, i, u, e, o. Huruf lainnya disebut konsonan, misalnya b, k, m, s." }, [
      ["Kelompok huruf vokal adalah ...", "a, i, u, e, o", ["b, c, d, f, g", "a, b, c, d, e", "k, l, m, n, o"], "Ada 5 huruf vokal: a, i, u, e, o."],
      ["Huruf vokal pada kata “buku” adalah ...", "u", ["b", "k", "a"], "Bu-ku: huruf vokalnya u."],
      ["Huruf pertama kata “sapi” adalah ...", "s", ["a", "p", "i"], "S-a-p-i, huruf pertamanya s."],
      ["Huruf terakhir kata “meja” adalah ...", "a", ["m", "e", "j"], "M-e-j-a, huruf terakhirnya a."],
      ["Kata yang diawali huruf b adalah ...", "bola", ["topi", "kuda", "rusa"], "Bola diawali huruf b."],
      ["Kata “ikan” terdiri dari ... huruf", "4", ["3", "5", "2"], "I-k-a-n = 4 huruf."],
      ["Lengkapi kata untuk 🌸: b _ n g a. Huruf yang hilang adalah ...", "u", ["a", "i", "o"], "Kata yang benar adalah bunga."],
      ["Lengkapi kata untuk 🐱: k _ c i n g. Huruf yang hilang adalah ...", "u", ["a", "e", "o"], "Kata yang benar adalah kucing."],
      ["Huruf konsonan di bawah ini adalah ...", "m", ["a", "i", "o"], "a, i, dan o adalah huruf vokal. m adalah konsonan."],
      ["Kata “roti” punya ... huruf vokal", "2", ["1", "3", "4"], "Huruf vokalnya o dan i."],
      ["Kata yang diawali huruf vokal adalah ...", "apel", ["jeruk", "nanas", "salak"], "Apel diawali huruf a, huruf vokal."],
      ["Huruf sesudah d dalam abjad adalah ...", "e", ["c", "f", "b"], "a, b, c, d, e."],
      ["Jumlah huruf dalam abjad adalah ...", "26", ["24", "25", "28"], "Abjad dari a sampai z berjumlah 26 huruf."],
      ["Huruf sebelum m dalam abjad adalah ...", "l", ["n", "k", "o"], "k, l, m, n."],
      ["Kata “mata” jika huruf m diganti k menjadi ...", "kata", ["kaki", "kota", "mati"], "m-a-t-a menjadi k-a-t-a."]
    ])
  );
  BINDO[2].push(
    bankTopic("b2-benda", "Kata benda", "🧸", { t: "Nama orang, benda, hewan & tempat", b: "Kata benda adalah kata yang menyebut nama orang, benda, hewan, tumbuhan, atau tempat. Contoh: guru, meja, kucing, pasar. Nama orang, kota, dan hari diawali huruf kapital." }, [
      ["Kata benda di bawah ini adalah ...", "meja", ["berlari", "cantik", "makan"], "Meja adalah nama benda."],
      ["“Ken membaca buku.” Kata benda yang menunjukkan barang adalah ...", "buku", ["membaca", "sedang", "dengan"], "Buku adalah nama barang. Membaca adalah kata kerja."],
      ["Kata yang menunjukkan nama tempat adalah ...", "pasar", ["sapu", "guru", "lari"], "Pasar adalah tempat orang berjual beli."],
      ["Kata yang menunjukkan pekerjaan orang adalah ...", "dokter", ["rumah", "pensil", "tidur"], "Dokter adalah orang yang mengobati orang sakit."],
      ["Nama hewan termasuk kata benda. Contohnya ...", "kambing", ["melompat", "gemuk", "lucu"], "Kambing adalah nama hewan."],
      ["Nama orang ditulis dengan huruf awal ...", "kapital", ["kecil", "miring", "angka"], "Contoh: Seira, Ken."],
      ["Penulisan nama kota yang benar adalah ...", "Bandung", ["bandung", "BAndung", "bandunG"], "Nama kota diawali huruf kapital."],
      ["Kata benda yang ada di dapur adalah ...", "panci", ["kasur", "papan tulis", "sepatu roda"], "Panci dipakai untuk memasak di dapur."],
      ["“Seira memakai topi merah.” Kata benda yang menunjukkan barang adalah ...", "topi", ["memakai", "merah", "itu"], "Topi adalah nama barang. Merah adalah kata sifat."],
      ["Kata benda untuk alat menulis adalah ...", "pensil", ["piring", "bantal", "sendok"], "Kita menulis dengan pensil."],
      ["Kata “sekolah” termasuk nama ...", "tempat", ["orang", "hewan", "perbuatan"], "Sekolah adalah tempat belajar."],
      ["Kata yang bukan kata benda adalah ...", "melompat", ["kursi", "kucing", "sepeda"], "Melompat adalah kata kerja."],
      ["Nama hari ditulis dengan huruf awal kapital. Penulisan yang benar adalah ...", "Senin", ["senin", "sENIN", "seNin"], "Nama hari diawali huruf kapital: Senin."],
      ["Kata benda yang ada di kelas adalah ...", "papan tulis", ["kompor", "tempat tidur", "cangkul"], "Papan tulis ada di kelas."],
      ["Kunci biasanya berpasangan dengan ...", "gembok", ["menulis", "bersih", "tidur"], "Kunci dipakai untuk membuka gembok."]
    ])
  );
  BINDO[3].push(
    bankTopic("b3-depan", "Kata depan di, ke, dari", "📍", { t: "Di, ke, dari", b: "Di = tempat berada, ke = arah tujuan, dari = asal. Kata depan ditulis terpisah: di rumah, ke pasar, dari sekolah. Awalan di- pada kata kerja ditulis serangkai: dimakan, ditulis." }, [
      ["Kata depan untuk tempat berada adalah ...", "di", ["ke", "dari", "dan"], "Contoh: Ken ada di kelas."],
      ["Kata depan untuk arah tujuan adalah ...", "ke", ["di", "dari", "oleh"], "Contoh: Seira pergi ke pasar."],
      ["Kata depan untuk asal adalah ...", "dari", ["ke", "di", "untuk"], "Contoh: Ayah pulang dari kantor."],
      ["Penulisan kata depan yang benar adalah ...", "di rumah", ["dirumah", "di-rumah", "Di Rumah"], "Di sebelum tempat ditulis terpisah."],
      ["Penulisan awalan di- yang benar adalah ...", "dimakan", ["di makan", "di-makan", "di Makan"], "Di- sebelum kata kerja adalah awalan, ditulis serangkai."],
      ["“Ken pergi ... sekolah naik sepeda.” Kata yang tepat adalah ...", "ke", ["di", "dari", "pada"], "Sekolah adalah tujuan Ken."],
      ["“Seira baru pulang ... pasar.” Kata yang tepat adalah ...", "dari", ["ke", "di", "pada"], "Pasar adalah tempat asal Seira."],
      ["“Buku itu ada ... atas meja.” Kata yang tepat adalah ...", "di", ["ke", "dari", "untuk"], "Menunjukkan tempat buku berada."],
      ["Kalimat dengan kata depan “di” yang benar adalah ...", "Adik bermain di taman.", ["Adik bermain ditaman.", "Adik bermain di-taman.", "Adik bermain Di taman."], "Taman adalah tempat, jadi di ditulis terpisah."],
      ["Kalimat dengan awalan “di-” yang benar adalah ...", "Surat itu ditulis Ayah.", ["Surat itu di tulis Ayah.", "Surat itu di-tulis Ayah.", "Surat itu ditulisAyah."], "Ditulis adalah kata kerja, jadi di- ditulis serangkai."],
      ["Penulisan “ke” sebelum tempat yang benar adalah ...", "ke kantin", ["kekantin", "ke-kantin", "Kekantin"], "Ke sebelum tempat ditulis terpisah."],
      ["“Di” pada kata “dipukul” adalah ...", "awalan, ditulis serangkai", ["kata depan, ditulis terpisah", "kata depan, ditulis serangkai", "awalan, ditulis terpisah"], "Pukul adalah kata kerja, jadi di- adalah awalan."],
      ["Jika sesudah “di” ada nama tempat, maka “di” ditulis ...", "terpisah", ["serangkai", "dengan tanda hubung", "dengan huruf kapital"], "Contoh: di sekolah, di kebun."],
      ["“Kakek datang ... Surabaya kemarin.” Kata yang tepat adalah ...", "dari", ["ke", "di", "pada"], "Surabaya adalah tempat asal Kakek."],
      ["Penulisan yang salah adalah ...", "kemana", ["ke mana", "di mana", "dari mana"], "Yang benar ditulis terpisah: ke mana."]
    ])
  );
  BINDO[4].push(
    bankTopic("b4-unsur", "Unsur cerita: tokoh, latar, amanat", "🎭", { t: "Bagian-bagian cerita", b: "Tokoh = pelaku cerita. Latar = tempat, waktu, dan suasana. Alur = urutan kejadian. Amanat = pesan dari cerita. Watak tokoh terlihat dari ucapan dan perbuatannya." }, [
      ["Pelaku dalam cerita disebut ...", "tokoh", ["latar", "amanat", "alur"], "Tokoh adalah orang, hewan, atau benda yang berperan dalam cerita."],
      ["Tempat, waktu, dan suasana dalam cerita disebut ...", "latar", ["tokoh", "amanat", "judul"], "Latar menjawab di mana, kapan, dan bagaimana suasananya."],
      ["Pesan yang ingin disampaikan pengarang disebut ...", "amanat", ["latar", "tokoh", "alur"], "Amanat adalah pelajaran dari cerita."],
      ["Rangkaian peristiwa dalam cerita disebut ...", "alur", ["latar", "tokoh", "watak"], "Alur adalah urutan kejadian dari awal sampai akhir."],
      ["Tokoh yang berwatak baik disebut tokoh ...", "protagonis", ["antagonis", "figuran", "pengarang"], "Protagonis biasanya tokoh utama yang baik."],
      ["Tokoh yang berwatak jahat atau menentang tokoh utama disebut ...", "antagonis", ["protagonis", "pencerita", "pembaca"], "Antagonis menjadi lawan tokoh utama."],
      ["“Pagi itu di tepi sungai, Kancil sedang minum.” Latar tempatnya adalah ...", "tepi sungai", ["pagi itu", "Kancil", "sedang minum"], "Di mana? Di tepi sungai."],
      ["“Pagi itu di tepi sungai, Kancil sedang minum.” Latar waktunya adalah ...", "pagi", ["tepi sungai", "malam", "siang"], "Kapan? Pagi itu."],
      ["Ken selalu menolong temannya yang kesulitan. Watak Ken adalah ...", "suka menolong", ["sombong", "pemalas", "pemarah"], "Watak terlihat dari perbuatan tokoh."],
      ["Malin Kundang durhaka kepada ibunya. Amanat cerita ini adalah ...", "jangan durhaka kepada orang tua", ["rajinlah menabung", "jangan takut gelap", "seringlah berolahraga"], "Malin Kundang dikutuk karena tidak mengakui ibunya."],
      ["“Suasana kelas sunyi saat ujian.” Kalimat ini menunjukkan latar ...", "suasana", ["tokoh", "amanat", "alur"], "Sunyi menggambarkan suasana."],
      ["Bagian cerita ketika masalah mencapai puncaknya disebut ...", "klimaks", ["pengenalan", "penyelesaian", "judul"], "Klimaks adalah puncak masalah sebelum penyelesaian."],
      ["Cerita fiksi adalah cerita yang ...", "dikarang atau dikhayalkan pengarang", ["pasti terjadi sungguhan", "berisi data penelitian", "berisi resep masakan"], "Fiksi adalah cerita rekaan."],
      ["Seira membaca cerita tentang semut yang rajin menyimpan makanan sebelum musim hujan. Amanatnya adalah ...", "bersiaplah sebelum masa sulit", ["bermainlah sepanjang hari", "jangan berteman", "makanlah yang banyak"], "Semut bersiap, jadi tidak kelaparan saat musim sulit."],
      ["Watak tokoh dapat diketahui dari ...", "ucapan, perbuatan, dan pikirannya", ["judul cerita saja", "nama pengarang", "jumlah halaman"], "Perhatikan apa yang tokoh katakan dan lakukan."]
    ])
  );
  BINDO[5].push(
    bankTopic("b5-fakta", "Fakta & opini", "🧐", { t: "Fakta atau pendapat?", b: "Fakta = sesuai kenyataan dan bisa dibuktikan, sering memakai angka, tanggal, atau tempat. Opini = pendapat seseorang, sering memakai kata menurut saya, sebaiknya, paling, indah, enak." }, [
      ["Fakta adalah ...", "pernyataan yang sesuai kenyataan dan dapat dibuktikan", ["pendapat pribadi seseorang", "cerita khayalan pengarang", "perintah kepada orang lain"], "Fakta bisa dicek kebenarannya."],
      ["Opini adalah ...", "pendapat seseorang yang belum tentu benar", ["kejadian yang pasti terbukti", "data dari hasil penelitian", "angka dari hasil hitungan"], "Setiap orang bisa punya opini berbeda."],
      ["Kalimat fakta adalah ...", "Indonesia merdeka pada 17 Agustus 1945.", ["Nasi goreng adalah makanan paling enak.", "Pemandangan di Bali sangat indah.", "Kucing lebih lucu daripada anjing."], "Tanggal kemerdekaan dapat dibuktikan dari sejarah."],
      ["Kalimat opini adalah ...", "Film itu sangat seru dan menyenangkan.", ["Film itu diputar pukul 19.00.", "Film itu berdurasi 90 menit.", "Film itu tayang hari Sabtu."], "Seru dan menyenangkan adalah pendapat."],
      ["Kata yang sering menandai opini adalah ...", "menurut saya", ["pada tahun", "sebanyak", "terletak di"], "Menurut saya menunjukkan pendapat pribadi."],
      ["“Puncak adalah tempat liburan yang paling menyenangkan.” Kalimat ini termasuk ...", "opini", ["fakta", "data", "definisi"], "Kata paling menyenangkan adalah pendapat."],
      ["“Gunung Semeru terletak di Jawa Timur.” Kalimat ini termasuk ...", "fakta", ["opini", "pendapat", "harapan"], "Letak gunung dapat dibuktikan di peta."],
      ["“Sebanyak 30 siswa mengikuti lomba.” Kalimat ini termasuk ...", "fakta", ["opini", "saran", "khayalan"], "Jumlah siswa dapat dihitung."],
      ["“Sebaiknya kita berangkat lebih pagi.” Kalimat ini termasuk ...", "opini", ["fakta", "data", "berita"], "Kata sebaiknya menunjukkan saran atau pendapat."],
      ["Ciri kalimat fakta adalah ...", "didukung data, waktu, atau tempat yang jelas", ["memakai kata sebaiknya", "berisi perasaan penulis", "belum bisa dibuktikan"], "Fakta punya bukti yang jelas."],
      ["“Air mendidih pada suhu 100 °C di permukaan laut.” Kalimat ini termasuk ...", "fakta", ["opini", "pendapat", "dugaan"], "Ini dapat dibuktikan dengan percobaan."],
      ["Ken berkata, “Menurutku, pelajaran IPAS paling menarik.” Kalimat Ken adalah ...", "opini", ["fakta", "data", "berita"], "Ken menyampaikan pendapatnya sendiri."],
      ["Penulis teks berita harus mengutamakan ...", "fakta", ["opini pribadi", "khayalan", "pantun"], "Berita menyampaikan kejadian yang sebenarnya."],
      ["“Bunga mawar memiliki duri pada batangnya.” Kalimat ini termasuk ...", "fakta", ["opini", "harapan", "ajakan"], "Duri mawar dapat dilihat langsung."],
      ["“Masakan Ibu adalah yang paling lezat di dunia.” Kalimat ini termasuk ...", "opini", ["fakta", "definisi", "data"], "Lezat adalah rasa menurut seseorang."]
    ])
  );
  BINDO[6].push(
    bankTopic("b6-majas", "Majas (gaya bahasa)", "🎨", { t: "Bahasa yang indah", b: "Personifikasi: benda mati seolah hidup (angin berbisik). Hiperbola: melebih-lebihkan (tangisnya membanjiri rumah). Simile: membandingkan dengan seperti/bagai. Metafora: perbandingan langsung (dia bintang kelas). Litotes: merendahkan diri." }, [
      ["Majas yang membuat benda mati seolah-olah hidup disebut ...", "personifikasi", ["hiperbola", "metafora", "litotes"], "Benda mati diberi sifat seperti manusia."],
      ["“Angin berbisik di telingaku.” Majas dalam kalimat ini adalah ...", "personifikasi", ["hiperbola", "simile", "litotes"], "Angin seolah bisa berbisik seperti manusia."],
      ["“Suaranya menggelegar membelah langit.” Majas dalam kalimat ini adalah ...", "hiperbola", ["personifikasi", "litotes", "simile"], "Suara tidak mungkin membelah langit, ini dilebih-lebihkan."],
      ["Majas yang melebih-lebihkan sesuatu disebut ...", "hiperbola", ["litotes", "personifikasi", "simile"], "Hiperbola artinya berlebihan."],
      ["“Wajahnya bagai bulan purnama.” Majas dalam kalimat ini adalah ...", "simile", ["metafora", "hiperbola", "litotes"], "Ada kata pembanding bagai."],
      ["“Ken adalah bintang kelas.” Majas dalam kalimat ini adalah ...", "metafora", ["simile", "personifikasi", "hiperbola"], "Ken dibandingkan langsung dengan bintang, tanpa kata seperti."],
      ["Majas yang merendahkan diri disebut ...", "litotes", ["hiperbola", "metafora", "simile"], "Litotes mengecilkan kenyataan untuk merendah."],
      ["“Silakan mampir ke gubuk kami,” kata Pak Budi tentang rumahnya yang besar. Majas ini adalah ...", "litotes", ["hiperbola", "personifikasi", "simile"], "Rumah besar disebut gubuk untuk merendah."],
      ["“Air matanya mengalir menjadi sungai.” Majas dalam kalimat ini adalah ...", "hiperbola", ["litotes", "simile", "personifikasi"], "Air mata tidak mungkin menjadi sungai."],
      ["Kata pembanding pada majas simile adalah ...", "seperti, bagai, bak", ["dan, atau, tetapi", "di, ke, dari", "sangat, amat, sekali"], "Simile memakai kata seperti, bagai, bak, laksana."],
      ["“Matahari tersenyum menyambut pagi.” Majas dalam kalimat ini adalah ...", "personifikasi", ["litotes", "metafora", "simile"], "Matahari seolah bisa tersenyum."],
      ["“Dia bekerja keras seperti kuda.” Majas dalam kalimat ini adalah ...", "simile", ["litotes", "personifikasi", "hiperbola"], "Ada kata pembanding seperti."],
      ["“Seira adalah tangan kanan ibunya di dapur.” Ungkapan tangan kanan artinya ...", "orang kepercayaan", ["tangan yang sakit", "orang yang kidal", "tangan yang paling kuat"], "Tangan kanan berarti orang yang dipercaya membantu."],
      ["Majas paling sering dipakai dalam ...", "puisi", ["tabel data", "resep obat", "daftar hadir"], "Puisi memakai bahasa yang indah."],
      ["“Pohon kelapa melambai-lambai di tepi pantai.” Majas dalam kalimat ini adalah ...", "personifikasi", ["hiperbola", "litotes", "simile"], "Pohon seolah bisa melambai seperti manusia."]
    ])
  );

  IPAS[1].push(
    bankTopic("i1-tanam", "Tumbuhan di sekitarku", "🌻", { t: "Bagian tumbuhan", b: "Akar menyerap air, batang menegakkan tumbuhan, daun yang hijau membuat makanan. Tumbuhan butuh air, cahaya matahari, dan udara. Ada yang kita makan akarnya (wortel), daunnya (bayam), atau buahnya (mangga)." }, [
      ["Bagian tumbuhan yang menyerap air dari tanah adalah ...", "akar", ["daun", "bunga", "buah"], "Akar ada di dalam tanah dan menyerap air."],
      ["Agar tumbuh subur, tumbuhan membutuhkan ...", "air, cahaya matahari, dan udara", ["permen dan susu", "tempat gelap dan dingin", "plastik dan kertas"], "Tanpa air dan cahaya, tumbuhan layu."],
      ["Bagian tumbuhan yang biasanya berwarna hijau adalah ...", "daun", ["akar", "biji", "bunga"], "Daun berwarna hijau."],
      ["Wortel yang kita makan adalah bagian ...", "akar", ["daun", "bunga", "batang"], "Wortel tumbuh di dalam tanah, itu akarnya."],
      ["Bayam yang kita makan adalah bagian ...", "daun", ["akar", "buah", "biji"], "Kita memasak daun bayam."],
      ["Mangga yang kita makan adalah bagian ...", "buah", ["akar", "daun", "batang"], "Mangga adalah buah dari pohon mangga."],
      ["Tumbuhan yang hidup di air adalah ...", "teratai", ["kaktus", "jagung", "mangga"], "Teratai mengapung di kolam."],
      ["Tumbuhan yang tahan hidup di tempat kering adalah ...", "kaktus", ["teratai", "eceng gondok", "kangkung air"], "Kaktus menyimpan air di batangnya."],
      ["Cara merawat tanaman adalah ...", "menyiramnya dengan air", ["mencabut daunnya", "menaruhnya di lemari", "menginjaknya"], "Tanaman perlu disiram agar tidak layu."],
      ["Bagian tumbuhan yang menegakkan tumbuhan adalah ...", "batang", ["daun", "bunga", "buah"], "Batang membuat tumbuhan berdiri tegak."],
      ["Tebu yang rasanya manis adalah bagian ...", "batang", ["akar", "daun", "bunga"], "Air tebu diperas dari batangnya."],
      ["Bunga yang harum dan sering ditanam di halaman adalah ...", "melati", ["bayam", "singkong", "padi"], "Melati berwarna putih dan harum."],
      ["Padi menghasilkan beras. Beras dimasak menjadi ...", "nasi", ["roti", "susu", "teh"], "Nasi adalah makanan pokok kita."],
      ["Tumbuhan baru dapat tumbuh dari ...", "biji", ["batu", "plastik", "kaca"], "Biji yang ditanam bisa tumbuh menjadi tumbuhan baru."],
      ["Pohon besar yang rindang bisa menjadi tempat untuk ...", "berteduh", ["berenang", "memasak", "tidur malam"], "Daunnya yang lebat melindungi kita dari panas."]
    ])
  );
  IPAS[2].push(
    bankTopic("i2-langit", "Matahari, bulan & bintang", "🌙", { t: "Benda langit", b: "Matahari bersinar siang hari, terbit di timur dan terbenam di barat. Bulan tampak di malam hari karena memantulkan cahaya matahari. Bintang tampak kecil karena sangat jauh. Matahari juga sebuah bintang." }, [
      ["Benda langit yang tampak siang hari dan memberi cahaya serta panas adalah ...", "matahari", ["bulan", "bintang", "pelangi"], "Matahari menerangi dan menghangatkan bumi."],
      ["Pagi hari, matahari terbit dari arah ...", "timur", ["barat", "utara", "selatan"], "Matahari selalu muncul di timur."],
      ["Matahari terbenam di arah ...", "barat", ["timur", "utara", "selatan"], "Sore hari matahari tenggelam di barat."],
      ["Benda langit yang tampak terang malam hari dan bentuknya seperti berubah-ubah adalah ...", "bulan", ["matahari", "awan", "pelangi"], "Bentuk bulan bisa sabit, separuh, atau purnama."],
      ["Bulan tampak bersinar karena ...", "memantulkan cahaya matahari", ["punya lampu sendiri", "terbakar api", "terkena listrik"], "Bulan tidak punya cahaya sendiri."],
      ["Bulan yang tampak bulat penuh disebut ...", "bulan purnama", ["bulan sabit", "bulan baru", "gerhana"], "Purnama artinya bulan bulat penuh."],
      ["Bulan yang tampak tipis melengkung disebut ...", "bulan sabit", ["bulan purnama", "bulan penuh", "bintang jatuh"], "Bentuknya seperti sabit."],
      ["Bintang tampak kecil karena letaknya ...", "sangat jauh", ["sangat dekat", "di dalam laut", "di bawah awan"], "Bintang sebenarnya sangat besar, tetapi sangat jauh."],
      ["Matahari sebenarnya adalah sebuah ...", "bintang", ["planet", "bulan", "awan"], "Matahari adalah bintang yang paling dekat dengan bumi."],
      ["Bumi tempat kita tinggal adalah sebuah ...", "planet", ["bintang", "bulan", "komet"], "Bumi adalah planet ketiga dari matahari."],
      ["Bayangan tubuh kita paling pendek pada waktu ...", "tengah hari", ["pagi hari", "sore hari", "malam hari"], "Tengah hari matahari ada tepat di atas kita."],
      ["Kita tidak boleh menatap matahari secara langsung karena ...", "dapat merusak mata", ["membuat rambut rontok", "membuat lapar", "membuat mengantuk"], "Cahaya matahari sangat kuat untuk mata."],
      ["Kumpulan bintang yang membentuk pola disebut ...", "rasi bintang", ["tata surya", "awan", "pelangi"], "Contohnya rasi bintang Biduk."],
      ["Manfaat matahari bagi kita adalah ...", "menerangi dan menghangatkan bumi", ["membuat malam lebih gelap", "membuat hujan es", "mematikan tumbuhan"], "Matahari juga membantu tumbuhan membuat makanan."],
      ["Saat malam hari, bagian bumi tempat kita tinggal sedang ...", "membelakangi matahari", ["menghadap matahari", "berhenti berputar", "tertutup awan selamanya"], "Bumi berputar, jadi ada bagian yang siang dan malam."]
    ])
  );
  IPAS[3].push(
    bankTopic("i3-sampah", "Sampah & menjaga lingkungan", "♻️", { t: "Sampah dan 3R", b: "Sampah organik mudah membusuk (sisa makanan, daun). Sampah anorganik sulit membusuk (plastik, kaleng, kaca). 3R: reduce = mengurangi, reuse = memakai kembali, recycle = mendaur ulang." }, [
      ["Sampah yang mudah membusuk disebut sampah ...", "organik", ["anorganik", "plastik", "logam"], "Sampah organik berasal dari makhluk hidup."],
      ["Contoh sampah organik adalah ...", "kulit pisang", ["botol plastik", "kaleng minuman", "pecahan kaca"], "Kulit pisang mudah membusuk."],
      ["Contoh sampah anorganik adalah ...", "botol plastik", ["daun kering", "sisa nasi", "kulit jeruk"], "Plastik sulit membusuk."],
      ["3R adalah reduce, reuse, dan ...", "recycle", ["remove", "return", "relax"], "Recycle artinya mendaur ulang."],
      ["Reuse artinya ...", "memakai kembali", ["mengurangi", "mendaur ulang", "membuang"], "Contoh: memakai kantong belanja berulang kali."],
      ["Reduce artinya ...", "mengurangi", ["mendaur ulang", "memakai kembali", "membakar"], "Contoh: mengurangi pemakaian plastik."],
      ["Recycle artinya ...", "mendaur ulang", ["mengurangi", "membuang", "menimbun"], "Contoh: kertas bekas diolah menjadi kertas baru."],
      ["Memakai kantong belanja kain berkali-kali termasuk ...", "reuse", ["recycle", "membuang sampah", "membakar sampah"], "Kantong yang sama dipakai kembali."],
      ["Sampah organik dapat diolah menjadi ...", "pupuk kompos", ["botol baru", "kaca", "plastik"], "Kompos membuat tanah subur."],
      ["Sungai yang penuh sampah dapat menyebabkan ...", "banjir", ["udara sejuk", "tanah subur", "air jernih"], "Sampah menyumbat aliran air."],
      ["Tempat sampah berwarna hijau biasanya untuk sampah ...", "organik", ["anorganik", "berbahaya", "kaca"], "Hijau untuk sampah organik, kuning untuk anorganik."],
      ["Baterai bekas termasuk sampah ...", "berbahaya (B3)", ["organik", "kompos", "makanan"], "Baterai mengandung bahan kimia berbahaya."],
      ["Menanam pohon bermanfaat untuk ...", "membuat udara bersih dan mencegah banjir", ["menambah sampah", "membuat udara panas", "mengotori sungai"], "Akar pohon menyerap air dan daunnya membersihkan udara."],
      ["Ken dan tetangga membersihkan selokan bersama-sama. Kegiatan ini disebut ...", "gotong royong", ["petak umpet", "tamasya", "berbelanja"], "Gotong royong adalah bekerja bersama."],
      ["Membakar sampah plastik tidak baik karena ...", "asapnya mencemari udara", ["membuat tanah subur", "menghasilkan pupuk", "membuat air jernih"], "Asap plastik berbahaya bagi pernapasan."]
    ])
  );
  IPAS[4].push(
    bankTopic("i4-magnet", "Magnet", "🧲", { t: "Gaya magnet", b: "Magnet menarik benda dari besi atau baja (benda magnetis). Magnet punya kutub utara dan selatan. Kutub sejenis tolak-menolak, kutub berbeda tarik-menarik. Kompas memakai jarum magnet." }, [
      ["Magnet dapat menarik benda yang terbuat dari ...", "besi", ["kayu", "plastik", "kertas"], "Besi dan baja ditarik magnet."],
      ["Benda yang dapat ditarik magnet disebut benda ...", "magnetis", ["nonmagnetis", "isolator", "lentur"], "Contohnya paku dan jarum."],
      ["Benda yang tidak ditarik magnet adalah ...", "penghapus karet", ["paku", "jarum", "peniti"], "Karet bukan benda magnetis."],
      ["Setiap magnet memiliki dua kutub, yaitu ...", "utara dan selatan", ["timur dan barat", "atas dan bawah", "kiri dan kanan"], "Kutub magnet disebut utara (U) dan selatan (S)."],
      ["Kutub utara didekatkan dengan kutub utara akan ...", "tolak-menolak", ["tarik-menarik", "menempel", "diam saja"], "Kutub sejenis saling menolak."],
      ["Kutub utara didekatkan dengan kutub selatan akan ...", "tarik-menarik", ["tolak-menolak", "meledak", "berputar"], "Kutub berbeda saling menarik."],
      ["Bagian magnet yang gaya tariknya paling kuat adalah ...", "kedua ujungnya (kutub)", ["bagian tengah", "semua bagian sama", "bagian samping"], "Gaya magnet paling kuat di kutubnya."],
      ["Alat penunjuk arah yang memakai magnet adalah ...", "kompas", ["termometer", "jam", "timbangan"], "Jarum kompas adalah magnet kecil."],
      ["Jarum kompas selalu menunjuk arah ...", "utara dan selatan", ["timur dan barat", "atas dan bawah", "matahari"], "Jarum kompas dipengaruhi magnet bumi."],
      ["Membuat magnet dengan cara menggosok paku memakai magnet harus dilakukan ...", "searah dan berulang-ulang", ["bolak-balik dengan cepat", "memutar secara acak", "satu kali saja"], "Gosokan searah membuat paku menjadi magnet."],
      ["Magnet yang dibuat dengan mengalirkan listrik melalui kawat yang dililitkan disebut ...", "elektromagnet", ["magnet batang", "magnet alam", "kompas"], "Elektromagnet hanya bekerja saat ada arus listrik."],
      ["Contoh pemanfaatan magnet di rumah adalah ...", "penutup pintu kulkas", ["sendok makan", "sapu ijuk", "gelas kaca"], "Karet pintu kulkas berisi magnet agar menutup rapat."],
      ["Gaya magnet dapat menembus benda tipis seperti ...", "kertas", ["tembok tebal", "lemari besi tebal", "batu besar"], "Magnet tetap menarik paku walau dihalangi kertas."],
      ["Seira menjatuhkan banyak jarum di lantai. Alat yang paling membantu mengumpulkannya adalah ...", "magnet", ["lem", "kertas", "gunting"], "Magnet menarik jarum yang terbuat dari besi."],
      ["Magnet dapat kehilangan kemagnetannya jika ...", "dipanaskan atau sering dibanting", ["disimpan dengan rapi", "dibungkus kain", "diletakkan di meja"], "Panas dan benturan merusak susunan magnet."]
    ])
  );
  IPAS[5].push(
    bankTopic("i5-sda", "Sumber daya alam", "⛏️", { t: "Kekayaan alam kita", b: "SDA dapat diperbarui: air, tumbuhan, hewan. SDA tidak dapat diperbarui: minyak bumi, batu bara, logam. SDA harus dipakai dengan hemat dan dijaga, misalnya dengan reboisasi dan tebang pilih." }, [
      ["Sumber daya alam yang dapat diperbarui adalah ...", "air", ["minyak bumi", "batu bara", "emas"], "Air terus berputar dalam siklus air."],
      ["Sumber daya alam yang tidak dapat diperbarui adalah ...", "minyak bumi", ["hutan", "ikan", "air"], "Minyak bumi butuh jutaan tahun untuk terbentuk."],
      ["Batu bara terbentuk dari ...", "sisa tumbuhan purba selama jutaan tahun", ["air laut yang membeku", "pasir yang dipanaskan", "batu kapur yang dicat"], "Tumbuhan purba tertimbun dan berubah menjadi batu bara."],
      ["Contoh sumber daya alam hayati adalah ...", "hewan dan tumbuhan", ["emas dan perak", "pasir dan batu", "minyak dan gas"], "Hayati artinya berasal dari makhluk hidup."],
      ["Contoh sumber daya alam nonhayati adalah ...", "batu bara", ["sapi", "padi", "kayu jati"], "Batu bara adalah benda tak hidup."],
      ["Energi alternatif yang ramah lingkungan adalah ...", "tenaga surya", ["batu bara", "minyak tanah", "bensin"], "Cahaya matahari tidak akan habis dan tidak berasap."],
      ["Penebangan hutan secara liar dapat menyebabkan ...", "banjir dan tanah longsor", ["udara makin bersih", "sungai makin jernih", "hewan makin banyak"], "Tanpa akar pohon, tanah mudah longsor."],
      ["Cara melestarikan hutan adalah ...", "tebang pilih dan reboisasi", ["membakar hutan", "menebang semua pohon", "membuang sampah ke hutan"], "Pohon ditebang secukupnya, lalu ditanam kembali."],
      ["Reboisasi artinya ...", "menanam kembali hutan yang gundul", ["menebang pohon tua", "memburu hewan", "membangun jalan"], "Reboisasi menghijaukan hutan lagi."],
      ["Minyak bumi diolah menjadi ...", "bensin dan solar", ["gula dan garam", "kertas dan kain", "kaca dan keramik"], "Bensin dan solar dipakai untuk kendaraan."],
      ["Cara hemat listrik di rumah adalah ...", "mematikan lampu yang tidak dipakai", ["menyalakan TV seharian", "membuka kulkas lama-lama", "menyalakan lampu siang hari"], "Listrik dihasilkan dari SDA yang harus dihemat."],
      ["PLTA menghasilkan listrik dengan memanfaatkan tenaga ...", "air", ["angin", "surya", "panas bumi"], "PLTA = Pembangkit Listrik Tenaga Air."],
      ["Kincir angin dipakai untuk menghasilkan listrik dari tenaga ...", "angin", ["air", "matahari", "batu bara"], "Angin memutar baling-baling kincir."],
      ["Daerah di Indonesia yang terkenal sebagai penghasil timah adalah Kepulauan ...", "Bangka Belitung", ["Seribu", "Karimunjawa", "Mentawai"], "Bangka Belitung adalah penghasil timah terbesar di Indonesia."],
      ["Menangkap ikan dengan bom berbahaya karena ...", "merusak terumbu karang", ["membuat ikan bertambah", "menjernihkan laut", "menyuburkan rumput laut"], "Terumbu karang adalah rumah ikan."]
    ])
  );
  IPAS[6].push(
    bankTopic("i6-gerak", "Sistem gerak manusia", "🦴", { t: "Tulang dan otot", b: "Rangka menegakkan tubuh dan melindungi organ. Tulang adalah alat gerak pasif, otot alat gerak aktif. Sendi menghubungkan tulang: engsel (lutut), peluru (bahu), putar (leher). Kalsium membuat tulang kuat." }, [
      ["Rangka manusia berfungsi untuk ...", "menegakkan tubuh dan melindungi organ", ["mencerna makanan", "memompa darah", "menyaring udara"], "Tanpa rangka, tubuh tidak bisa berdiri tegak."],
      ["Tulang yang melindungi otak adalah ...", "tengkorak", ["tulang rusuk", "tulang paha", "tulang belakang"], "Tengkorak berbentuk seperti helm untuk otak."],
      ["Tulang rusuk melindungi ...", "jantung dan paru-paru", ["otak", "mata", "ginjal saja"], "Tulang rusuk membentuk rongga dada."],
      ["Tulang terpanjang pada tubuh manusia adalah ...", "tulang paha", ["tulang lengan", "tulang rusuk", "tulang betis"], "Tulang paha (femur) adalah tulang terpanjang."],
      ["Hubungan antartulang disebut ...", "sendi", ["otot", "urat", "kulit"], "Sendi membuat tulang bisa digerakkan."],
      ["Sendi pada lutut disebut sendi ...", "engsel", ["peluru", "putar", "geser"], "Lutut bergerak ke satu arah seperti engsel pintu."],
      ["Sendi pada bahu disebut sendi ...", "peluru", ["engsel", "putar", "mati"], "Bahu bisa bergerak ke segala arah."],
      ["Sendi antara tulang leher dan tengkorak yang membuat kepala bisa menoleh disebut sendi ...", "putar", ["engsel", "peluru", "mati"], "Kepala bisa berputar menoleh ke kiri dan kanan."],
      ["Tulang disebut alat gerak ...", "pasif", ["aktif", "otomatis", "cepat"], "Tulang hanya bergerak jika digerakkan otot."],
      ["Otot disebut alat gerak aktif karena ...", "dapat berkontraksi untuk menggerakkan tulang", ["sangat keras", "tidak bisa bergerak", "berisi udara"], "Otot memendek dan memanjang untuk menarik tulang."],
      ["Kelainan tulang belakang yang melengkung ke samping disebut ...", "skoliosis", ["osteoporosis", "patah tulang", "rakitis"], "Skoliosis bisa terjadi karena posisi duduk yang salah."],
      ["Tulang yang rapuh dan mudah patah, misalnya karena kurang kalsium, disebut ...", "osteoporosis", ["skoliosis", "flu", "batuk"], "Osteoporosis artinya tulang keropos."],
      ["Makanan yang baik untuk tulang karena banyak kalsium adalah ...", "susu dan ikan teri", ["permen", "keripik", "minuman bersoda"], "Kalsium membuat tulang kuat."],
      ["Duduk membungkuk saat menulis dalam waktu lama dapat menyebabkan ...", "kelainan tulang belakang", ["rambut rontok", "gigi berlubang", "kuku patah"], "Biasakan duduk tegak saat belajar."],
      ["Saat Ken menendang bola, otot kakinya bekerja dengan cara ...", "berkontraksi dan berelaksasi bergantian", ["diam tidak bergerak", "mengeluarkan udara", "mengeras selamanya"], "Otot bekerja berpasangan: satu mengerut, yang lain mengendur."]
    ])
  );

  EN[1].push(
    bankTopic("e1-toys", "Toys & pets", "🧸", { t: "Mainan dan hewan peliharaan", b: "doll = boneka, ball = bola, kite = layang-layang, teddy bear = boneka beruang. cat = kucing, kitten = anak kucing, dog = anjing, puppy = anak anjing, rabbit = kelinci, fish = ikan." }, [
      ["“Boneka” in English is ...", "doll", ["ball", "kite", "car"], "boneka = doll."],
      ["“Bola” in English is ...", "ball", ["doll", "bike", "robot"], "bola = ball."],
      ["“Layang-layang” in English is ...", "kite", ["kitten", "cake", "cat"], "layang-layang = kite."],
      ["🚗 (mainan) in English is a ...", "toy car", ["toy bus", "teddy bear", "yo-yo"], "mobil mainan = toy car."],
      ["🧸 is a ...", "teddy bear", ["doll", "ball", "robot"], "boneka beruang = teddy bear."],
      ["🐱 is a ...", "cat", ["dog", "rabbit", "fish"], "kucing = cat."],
      ["🐰 is a ...", "rabbit", ["cat", "bird", "turtle"], "kelinci = rabbit."],
      ["🐢 is a ...", "turtle", ["rabbit", "fish", "snake"], "kura-kura = turtle."],
      ["🐟 is a ...", "fish", ["bird", "cat", "frog"], "ikan = fish."],
      ["🐦 is a ...", "bird", ["fish", "dog", "duck"], "burung = bird."],
      ["“Anak kucing” in English is ...", "kitten", ["puppy", "kite", "kitchen"], "anak kucing = kitten."],
      ["“Anak anjing” in English is ...", "puppy", ["kitten", "poppy", "parrot"], "anak anjing = puppy."],
      ["I fly my ... in the sky. 🪁", "kite", ["doll", "fish", "bed"], "Layang-layang diterbangkan di langit."],
      ["My pet says “meow”. It is a ...", "cat", ["dog", "duck", "cow"], "Kucing berbunyi meong."],
      ["My pet says “woof”. It is a ...", "dog", ["cat", "bird", "fish"], "Anjing berbunyi guk guk (woof)."]
    ], "en")
  );
  EN[2].push(
    bankTopic("e2-transport", "Transportation", "🚌", { t: "Kendaraan", b: "bicycle = sepeda, motorcycle = sepeda motor, car = mobil, bus = bus, train = kereta, ship = kapal, boat = perahu, airplane = pesawat. A plane flies in the sky, a ship sails on the sea." }, [
      ["🚲 in English is ...", "bicycle", ["bus", "car", "boat"], "sepeda = bicycle."],
      ["🚌 in English is ...", "bus", ["train", "bike", "plane"], "bus = bus."],
      ["✈️ in English is ...", "airplane", ["helicopter", "ship", "bus"], "pesawat = airplane."],
      ["🚆 in English is ...", "train", ["truck", "boat", "taxi"], "kereta = train."],
      ["🚢 in English is ...", "ship", ["train", "car", "bike"], "kapal = ship."],
      ["“Sepeda motor” in English is ...", "motorcycle", ["bicycle", "motorboat", "minibus"], "sepeda motor = motorcycle."],
      ["“Perahu” in English is ...", "boat", ["bus", "boot", "bike"], "perahu = boat."],
      ["A plane flies in the ...", "sky", ["sea", "road", "river"], "Pesawat terbang di langit."],
      ["A ship sails on the ...", "sea", ["sky", "road", "rail"], "Kapal berlayar di laut."],
      ["A car runs on the ...", "road", ["sea", "sky", "river"], "Mobil berjalan di jalan raya."],
      ["I ride my ... to school. 🚲", "bicycle", ["plane", "ship", "train"], "Ke sekolah naik sepeda."],
      ["🚑 is an ...", "ambulance", ["fire truck", "police car", "taxi"], "ambulans = ambulance."],
      ["🚒 is a ...", "fire truck", ["ambulance", "bus", "tractor"], "mobil pemadam kebakaran = fire truck."],
      ["🚕 is a ...", "taxi", ["bus", "tractor", "boat"], "taksi = taxi."],
      ["🚁 is a ...", "helicopter", ["airplane", "rocket", "balloon"], "helikopter = helicopter."]
    ], "en")
  );
  EN[3].push(
    bankTopic("e3-hobby", "Hobbies & sports", "⚽", { t: "Hobi dan olahraga", b: "reading = membaca, drawing = menggambar, singing = bernyanyi, swimming = berenang, cycling = bersepeda, fishing = memancing, dancing = menari. What is your hobby? = Apa hobimu? My hobby is reading." }, [
      ["“Berenang” in English is ...", "swimming", ["running", "singing", "reading"], "berenang = swimming."],
      ["“Membaca” in English is ...", "reading", ["writing", "riding", "drawing"], "membaca = reading."],
      ["“Menggambar” in English is ...", "drawing", ["dancing", "driving", "drinking"], "menggambar = drawing."],
      ["“Bernyanyi” in English is ...", "singing", ["sleeping", "swimming", "sitting"], "bernyanyi = singing."],
      ["⚽ in English is ...", "football", ["basketball", "badminton", "volleyball"], "sepak bola = football."],
      ["🏸 in English is ...", "badminton", ["tennis", "football", "golf"], "bulu tangkis = badminton."],
      ["🏀 in English is ...", "basketball", ["baseball", "football", "volleyball"], "bola basket = basketball."],
      ["I love books. My hobby is ...", "reading", ["swimming", "cooking", "fishing"], "Suka buku berarti suka membaca."],
      ["Seira has a guitar. Her hobby is ...", "playing the guitar", ["playing football", "swimming", "drawing"], "Gitar dipakai untuk bermain musik."],
      ["“What is your hobby?” artinya ...", "Apa hobimu?", ["Siapa namamu?", "Berapa umurmu?", "Di mana rumahmu?"], "hobby = hobi."],
      ["“I like cooking.” artinya ...", "Saya suka memasak.", ["Saya suka mencuci.", "Saya suka makan.", "Saya suka membaca."], "cooking = memasak."],
      ["Ken goes to the pool every Sunday. Ken likes ...", "swimming", ["painting", "reading", "gardening"], "Kolam renang untuk berenang."],
      ["“Bersepeda” in English is ...", "cycling", ["running", "climbing", "skating"], "bersepeda = cycling."],
      ["“Memancing” in English is ...", "fishing", ["fixing", "flying", "fighting"], "memancing = fishing."],
      ["“Menari” in English is ...", "dancing", ["drawing", "diving", "driving"], "menari = dancing."]
    ], "en")
  );
  EN[4].push(
    bankTopic("e4-jobs", "Jobs", "👩‍🏫", { t: "Pekerjaan", b: "teacher = guru, doctor = dokter, nurse = perawat, pilot = pilot, chef = koki, farmer = petani, fisherman = nelayan, firefighter = pemadam kebakaran, tailor = penjahit, mechanic = montir." }, [
      ["“Dokter” in English is ...", "doctor", ["teacher", "driver", "farmer"], "dokter = doctor."],
      ["A ... teaches students at school.", "teacher", ["pilot", "chef", "nurse"], "Guru mengajar murid di sekolah."],
      ["A ... flies an airplane.", "pilot", ["driver", "sailor", "farmer"], "Pilot menerbangkan pesawat."],
      ["A ... cooks food in a restaurant.", "chef", ["doctor", "police officer", "pilot"], "Koki memasak di restoran."],
      ["A ... grows rice and vegetables.", "farmer", ["fisherman", "tailor", "dentist"], "Petani menanam padi dan sayur."],
      ["A ... catches fish in the sea.", "fisherman", ["farmer", "firefighter", "baker"], "Nelayan menangkap ikan di laut."],
      ["A ... puts out fires.", "firefighter", ["police officer", "postman", "pilot"], "Petugas pemadam kebakaran memadamkan api."],
      ["A ... takes care of our teeth.", "dentist", ["doctor", "tailor", "driver"], "Dokter gigi merawat gigi."],
      ["A ... makes clothes.", "tailor", ["chef", "baker", "nurse"], "Penjahit membuat baju."],
      ["A ... helps the doctor take care of patients.", "nurse", ["pilot", "farmer", "driver"], "Perawat membantu dokter."],
      ["“Polisi” in English is ...", "police officer", ["postman", "firefighter", "soldier"], "polisi = police officer."],
      ["Where does a doctor work?", "in a hospital", ["on a farm", "in a bakery", "on a ship"], "Dokter bekerja di rumah sakit."],
      ["Where does a farmer work?", "in the rice field", ["in the hospital", "in the airport", "in the classroom"], "Petani bekerja di sawah."],
      ["My father fixes cars. He is a ...", "mechanic", ["chef", "pilot", "teacher"], "Montir memperbaiki mobil."],
      ["Ken: “I want to be a doctor.” Ken ingin menjadi ...", "dokter", ["guru", "pilot", "koki"], "doctor = dokter."]
    ], "en")
  );
  EN[5].push(
    bankTopic("e5-compare", "Comparatives (bigger, taller)", "📐", { t: "Membandingkan", b: "Kata pendek + -er + than: tall → taller, big → bigger, happy → happier. Kata panjang memakai more: beautiful → more beautiful. Bentuk khusus: good → better, bad → worse." }, [
      ["tall → ...", "taller", ["more tall", "tallest", "talling"], "Kata pendek ditambah -er."],
      ["small → ...", "smaller", ["more small", "smallest", "smalling"], "small + er = smaller."],
      ["An elephant is ... than a cat.", "bigger", ["big", "biggest", "more big"], "big → bigger (huruf g digandakan)."],
      ["Ken is 150 cm. Seira is 135 cm. Ken is ... than Seira.", "taller", ["shorter", "tallest", "more tall"], "150 cm lebih tinggi dari 135 cm."],
      ["Ken is 150 cm. Seira is 135 cm. Seira is ... than Ken.", "shorter", ["taller", "shortest", "more short"], "Seira lebih pendek."],
      ["beautiful → ...", "more beautiful", ["beautifuller", "most beautiful", "beautifulest"], "Kata panjang memakai more."],
      ["good → ...", "better", ["gooder", "best", "more good"], "good → better adalah bentuk khusus."],
      ["bad → ...", "worse", ["badder", "worst", "more bad"], "bad → worse adalah bentuk khusus."],
      ["hot → ...", "hotter", ["hoter", "hottest", "more hot"], "hot → hotter (huruf t digandakan)."],
      ["happy → ...", "happier", ["happyer", "happiest", "more happy"], "Huruf y diganti i, lalu + er."],
      ["A car is ... than a bicycle.", "faster", ["slower", "fastest", "more fast"], "Mobil lebih cepat dari sepeda."],
      ["A turtle is ... than a rabbit.", "slower", ["faster", "slowest", "more slow"], "Kura-kura lebih lambat dari kelinci."],
      ["The sun is ... than the moon.", "bigger", ["smaller", "biggest", "more big"], "Matahari jauh lebih besar dari bulan."],
      ["expensive → ...", "more expensive", ["expensiver", "most expensive", "expensivest"], "Kata panjang memakai more."],
      ["“Lebih tua” in English is ...", "older", ["oldest", "younger", "more old"], "old → older."]
    ], "en")
  );
  EN[6].push(
    bankTopic("e6-invite", "Invitations & polite requests", "💌", { t: "Mengajak dan meminta dengan sopan", b: "Mengajak: Would you like to ...? Let's ...! Menerima: Sure, I'd love to. Menolak: Sorry, I can't. Meminta: Can you ..., please? May I ...? Jawaban terima kasih: You're welcome." }, [
      ["“Would you like to come to my party?” Kalimat ini adalah ...", "ajakan (invitation)", ["permintaan maaf (apology)", "perintah (command)", "salam (greeting)"], "Would you like to ...? dipakai untuk mengajak."],
      ["Cara sopan menerima ajakan adalah ...", "Sure, I'd love to.", ["Sorry, I can't.", "No, thank you.", "I don't know you."], "I'd love to = aku mau sekali."],
      ["Cara sopan menolak ajakan adalah ...", "Sorry, I can't. I have to study.", ["Go away!", "I don't like you.", "Never ask me again."], "Menolak dengan maaf dan alasan."],
      ["“Can you help me, please?” is used to ...", "ask for help", ["say goodbye", "say thank you", "say sorry"], "Can you help me? = bisakah kamu membantuku?"],
      ["“May I borrow your pencil?” The polite answer is ...", "Sure, here you are.", ["No way!", "Who are you?", "Give it back now."], "Here you are = ini dia."],
      ["“Thank you very much.” The answer is ...", "You're welcome.", ["I'm sorry.", "Goodbye.", "Me too."], "You're welcome = sama-sama."],
      ["“Let's go to the library!” artinya ...", "Ayo pergi ke perpustakaan!", ["Saya pergi ke perpustakaan.", "Jangan pergi ke perpustakaan!", "Kamu di perpustakaan?"], "Let's = ayo."],
      ["Ken wants to open the window. He asks, “... I open the window, please?”", "May", ["Do", "Am", "Does"], "May I ...? dipakai untuk meminta izin."],
      ["“Please come to my birthday party on Sunday at 4 p.m.” When is the party?", "Sunday at 4 p.m.", ["Saturday at 4 p.m.", "Sunday at 4 a.m.", "Monday at 3 p.m."], "p.m. artinya sore atau malam."],
      ["“Would you like some cake?” A polite yes is ...", "Yes, please.", ["Yes, I cake.", "Give me now!", "Cake is cake."], "Yes, please = ya, mau."],
      ["Kata “please” dipakai agar permintaan terdengar ...", "sopan", ["marah", "kasar", "sedih"], "Please = tolong / silakan."],
      ["“Could you close the door, please?” artinya ...", "Bisakah kamu menutup pintu?", ["Bisakah kamu membuka pintu?", "Pintunya rusak.", "Di mana pintunya?"], "close = menutup."],
      ["“I'm sorry, I'm late.” is used to ...", "apologize", ["invite someone", "ask for help", "give directions"], "I'm sorry = maaf."],
      ["Seira: “Shall we play badminton?” Ken: “Good idea!” Ken ... the invitation.", "accepts", ["refuses", "forgets", "writes"], "Good idea! berarti Ken menerima ajakan."],
      ["Invitation card: “Date: 20 December. Place: Ken's house.” Where is the party?", "at Ken's house", ["at school", "at the park", "at Seira's house"], "Place = tempat."]
    ], "en")
  );

  const SUBJECTS = [
    { id: 'mtk', name: 'Matematika', icon: '🧮', color: '#BFD7FF', grades: MATH },
    { id: 'bindo', name: 'Bahasa Indonesia', icon: '📖', color: '#FFD6E0', grades: BINDO },
    { id: 'ipas', name: 'IPAS', icon: '🔬', color: '#C9F2D9', grades: IPAS },
    { id: 'eng', name: 'English', icon: '🌍', color: '#E3D7FF', grades: EN }
  ];

  // ---------- generator untuk permainan ----------
  function quickMath(grade) {
    let a, b, op;
    if (grade <= 1) { op = pick(['+', '−']); a = rnd(1, 10); b = op === '+' ? rnd(1, 10) : rnd(0, a); }
    else if (grade === 2) { op = pick(['+', '−', '×']); if (op === '×') { a = rnd(1, 5); b = rnd(1, 5); } else { a = rnd(10, 50); b = op === '+' ? rnd(1, 40) : rnd(1, a); } }
    else if (grade <= 4) { op = pick(['+', '−', '×', ':']); if (op === '×') { a = rnd(2, 10); b = rnd(2, 10); } else if (op === ':') { b = rnd(2, 10); a = b * rnd(2, 10); } else { a = rnd(20, 200); b = op === '+' ? rnd(10, 200) : rnd(1, a); } }
    else { op = pick(['+', '−', '×', ':']); if (op === '×') { a = rnd(3, 15); b = rnd(3, 12); } else if (op === ':') { b = rnd(3, 12); a = b * rnd(3, 15); } else { a = rnd(-30, 300); b = op === '+' ? rnd(-30, 300) : rnd(-30, 300); } }
    const ans = op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b;
    return { q: `${a} ${op} ${neg(b)}`, answer: String(ans), options: choices(ans, nearNums(ans, Math.max(2, Math.round(Math.abs(ans) * 0.12)), true)) };
  }

  // Bank kata Susun Kata / Tebak Kata (huruf A–Z saja; spasi boleh)
  const WORDS = {
    id: {
      1: ['BUKU', 'BOLA', 'IKAN', 'MEJA', 'SAPI', 'TOPI', 'KAKI', 'ROTI', 'SUSU', 'BAJU', 'KUDA', 'NASI', 'MATA', 'GIGI', 'PINTU', 'KURSI', 'BEBEK', 'AYAM', 'SAYUR', 'BULAN'],
      2: ['RUMAH', 'BUNGA', 'KUCING', 'SEPATU', 'PISANG', 'GAJAH', 'JERUK', 'PENSIL', 'KELAS', 'TELUR', 'SEMUT', 'HUJAN', 'PASAR', 'KAPAL', 'LAMPU', 'JAGUNG', 'MANGGA', 'KERETA', 'BINTANG', 'TAMAN'],
      3: ['SEKOLAH', 'PELANGI', 'JENDELA', 'KELINCI', 'SEPEDA', 'GUNUNG', 'SUNGAI', 'PANTAI', 'KEBUN', 'PETANI', 'NELAYAN', 'DOKTER', 'BENDERA', 'MUSIM', 'TETANGGA', 'KELUARGA', 'JERAPAH', 'KUPU KUPU', 'LAPANGAN', 'SAHABAT'],
      4: ['MATAHARI', 'PERPUSTAKAAN', 'BENDERA', 'LAUTAN', 'ENERGI', 'FOTOSINTESIS', 'MAGNET', 'GOTONG ROYONG', 'KELURAHAN', 'TOLERANSI', 'PECAHAN', 'KELIPATAN', 'KEBERAGAMAN', 'BUDAYA', 'PULAU', 'PROVINSI', 'TRADISIONAL', 'PERSATUAN', 'IDENTITAS', 'LINGKUNGAN', 'KLOROFIL', 'GESEKAN', 'GRAVITASI', 'NARASI'],
      5: ['FOTOSINTESIS', 'EKOSISTEM', 'PERNAPASAN', 'KONSUMEN', 'PRODUSEN', 'PENCERNAAN', 'PEREDARAN', 'JANTUNG', 'PARU PARU', 'KERAJAAN', 'PAHLAWAN', 'PROKLAMASI', 'MUSYAWARAH', 'DEMOKRASI', 'VOLUME', 'KECEPATAN', 'GLOBALISASI', 'TEKS PIDATO'],
      6: ['KONDUKTOR', 'REVOLUSI', 'PERIBAHASA', 'NUSANTARA', 'ROTASI', 'GERHANA', 'TATA SURYA', 'ASTEROID', 'KOORDINAT', 'PIKTOGRAM', 'DIAMETER', 'KERUCUT', 'TABUNG', 'KEARIFAN LOKAL', 'EKSPOR', 'IMPOR', 'PERSUASI', 'EKSPLANASI', 'KONJUNGSI', 'TULANG', 'SENDI', 'OTOT']
    },
    en: {
      1: ['CAT', 'DOG', 'RED', 'SUN', 'ONE', 'TEN', 'PEN', 'BAG', 'HAT', 'EGG', 'BOOK', 'FISH', 'BALL', 'MILK', 'BLUE', 'FOUR'],
      2: ['APPLE', 'HORSE', 'BREAD', 'MANGO', 'BIRD', 'TABLE', 'CHAIR', 'GREEN', 'SEVEN', 'WATER', 'TIGER', 'PENCIL', 'BANANA', 'YELLOW', 'RABBIT'],
      3: ['MOTHER', 'FATHER', 'SISTER', 'MOUTH', 'BROTHER', 'FAMILY', 'GARDEN', 'KITCHEN', 'BEDROOM', 'TEACHER', 'FINGER', 'SHOULDER', 'ORANGE', 'PURPLE', 'TWENTY'],
      4: ['MONDAY', 'FRIDAY', 'SCHOOL', 'SLEEP', 'TUESDAY', 'SUNDAY', 'LIBRARY', 'CANTEEN', 'FRIENDLY', 'CURLY', 'STRAIGHT', 'BEAUTIFUL', 'BEHIND', 'BETWEEN', 'INVITATION', 'BIRTHDAY'],
      5: ['HAPPY', 'WATCHES', 'STUDY', 'DIRTY', 'HOSPITAL', 'MARKET', 'BREAKFAST', 'DINNER', 'HOLIDAY', 'WEATHER', 'MORNING', 'EVENING', 'DOCTOR', 'FARMER'],
      6: ['BEHIND', 'BOUGHT', 'BETWEEN', 'VISITED', 'HEALTHY', 'VEGETABLE', 'EXERCISE', 'RECYCLE', 'EARTHQUAKE', 'FLOOD', 'RAINY', 'CLOUDY', 'FIREFIGHTER', 'POLICE', 'PILOT', 'CHEF']
    }
  };
  // Pasangan Kartu Ingatan bawaan. Sumber lain: perkalian acak & materi ujian (lihat app.js)
  const MEMORY_SETS = {
    low: [
      { name: 'Gambar ↔ kata Inggris', pairs: [['🐱', 'cat'], ['🐶', 'dog'], ['🍎', 'apple'], ['🐟', 'fish'], ['⭐', 'star'], ['🌸', 'flower'], ['🐦', 'bird'], ['🚗', 'car'], ['☀️', 'sun'], ['🌙', 'moon'], ['🏠', 'house'], ['🍌', 'banana'], ['🐮', 'cow'], ['🐘', 'elephant'], ['📚', 'book'], ['⚽', 'ball']] },
      { name: 'Angka ↔ kata', pairs: [['3', 'tiga'], ['5', 'lima'], ['7', 'tujuh'], ['8', 'delapan'], ['9', 'sembilan'], ['10', 'sepuluh'], ['12', 'dua belas'], ['15', 'lima belas'], ['20', 'dua puluh'], ['11', 'sebelas']] },
      { name: 'Hewan ↔ tempat hidup', pairs: [['🐟 ikan', 'air'], ['🐪 unta', 'gurun'], ['🐧 penguin', 'kutub'], ['🐒 monyet', 'hutan'], ['🦀 kepiting', 'pantai'], ['🐄 sapi', 'padang rumput']] }
    ],
    mid: [
      { name: 'Kata Indonesia ↔ Inggris', pairs: [['meja', 'table'], ['kursi', 'chair'], ['jendela', 'window'], ['pintu', 'door'], ['ibu', 'mother'], ['ayah', 'father'], ['kakak perempuan', 'sister'], ['dapur', 'kitchen'], ['kantin', 'canteen'], ['perpustakaan', 'library'], ['tinggi', 'tall'], ['pendek', 'short'], ['keriting', 'curly'], ['lurus', 'straight'], ['senin', 'Monday'], ['minggu', 'Sunday']] },
      { name: 'Lawan kata', pairs: [['besar', 'kecil'], ['panas', 'dingin'], ['tinggi', 'rendah'], ['siang', 'malam'], ['rajin', 'malas'], ['jauh', 'dekat'], ['berat', 'ringan'], ['senang', 'sedih'], ['cepat', 'lambat'], ['kaya', 'miskin'], ['naik', 'turun'], ['buka', 'tutup']] },
      { name: 'Pecahan ↔ cara baca', pairs: [['1/2', 'setengah'], ['1/4', 'seperempat'], ['3/4', 'tiga perempat'], ['1/3', 'sepertiga'], ['2/5', 'dua perlima'], ['1/10', 'sepersepuluh'], ['2/3', 'dua pertiga']] }
    ],
    high: [
      { name: 'Pecahan ↔ persen', pairs: [['1/2', '50%'], ['1/4', '25%'], ['3/4', '75%'], ['1/5', '20%'], ['0,1', '10%'], ['2/5', '40%'], ['3/5', '60%'], ['1/10', '10%'], ['0,25', '25%'], ['4/5', '80%'], ['0,05', '5%'], ['1/20', '5%']].filter((p, i, a) => a.findIndex((x) => x[1] === p[1]) === i) },
      { name: 'Provinsi ↔ ibu kota', pairs: [['Jawa Barat', 'Bandung'], ['Jawa Tengah', 'Semarang'], ['Jawa Timur', 'Surabaya'], ['Bali', 'Denpasar'], ['Sumatra Utara', 'Medan'], ['Sumatra Barat', 'Padang'], ['Aceh', 'Banda Aceh'], ['Riau', 'Pekanbaru'], ['Sulawesi Selatan', 'Makassar'], ['Kalimantan Timur', 'Samarinda'], ['NTB', 'Mataram'], ['Lampung', 'Bandar Lampung']] },
      { name: 'Bangun ruang ↔ ciri', pairs: [['kubus', '6 sisi persegi'], ['balok', '6 sisi persegi panjang'], ['tabung', '3 sisi, 2 lingkaran'], ['kerucut', '1 titik puncak'], ['bola', '1 sisi lengkung'], ['limas segi empat', '5 sisi']] },
      { name: 'Planet & tata surya', pairs: [['Merkurius', 'paling dekat Matahari'], ['Jupiter', 'planet terbesar'], ['Saturnus', 'bercincin indah'], ['Bumi', 'planet kita'], ['Mars', 'planet merah'], ['Bulan', 'satelit Bumi']] }
    ]
  };

  window.PK_CONTENT = { SUBJECTS, quickMath, WORDS, MEMORY_SETS, util: { rnd, pick, shuffle, pickName } };
})();
