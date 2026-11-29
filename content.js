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
