/* ==========================================================
   NEWTAB studio — java.js
   Lenis (smooth scroll) + GSAP/ScrollTrigger (judul 1 per 1,
   parallax, marquee) + Motion (animasi masuk & hover card)
   ========================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- 0. Konten halaman detail (data dari Figma) ---------- */
  const DETAIL = {
    business: {
      num: '01',
      title: 'Business Website',
      short: 'Solusi lengkap UMKM dengan desain modern, domain aktif, & tombol WhatsApp. Praktis dan siap ningkatin omzet.',
      long: 'Solusi lengkap untuk bisnis dan UMKM. Perpaduan desain modern, domain aktif (.com/ .id), dan integrasi tombol WhatsApp di halaman utama. Praktis, kredibel, dan siap pakai untuk meningkatkan omzet usaha. Layanan ini dirancang khusus bagi para pelaku usaha yang ingin memperluas jangkauan pasar secara digital tanpa harus dipusingkan dengan urusan teknis yang rumit. Dengan tampilan antarmuka yang bersih, profesional, dan mudah diakses melalui berbagai perangkat seperti smartphone maupun laptop, setiap pengunjung yang datang akan langsung disuguhkan informasi produk secara jelas yang pada akhirnya mampu mendongkrak kepercayaan konsumen sekaligus melipatgandakan potensi penjualan produk atau jasa Anda setiap harinya.',
    },
    portfolio: {
      num: '02',
      title: 'Personal Portofolio',
      short: 'Tampil profesional di depan klien. Wadah digital minimalis dengan galeri karya estetik dan riwayat pengalaman dalam satu link praktis.',
      long: 'Wadah digital personal untuk kreator, freelancer, atau pencari kerja. Perpaduan tata letak minimalis, galeri karya estetik, dan riwayat pengalaman yang terorganisir rapi dalam satu link praktis. Kehadiran portofolio online ini sangat membantu kamu untuk tampil beda dan jauh lebih profesional di hadapan para calon klien, agency, maupun rekruter perusahaan. Tidak perlu lagi repot membawa dokumen fisik yang tebal atau mengirimkan file lampiran yang terlalu besar, karena kini seluruh rekam jejak karier, keahlian (skills), serta dokumentasi karya terbaikmu dapat diakses, dinikmati, dan dibagikan secara instan hanya melalui satu tautan web yang elegan dan mudah diakses dari mana saja.',
    },
    redesign: {
      num: '03',
      title: 'Website Redesign',
      short: 'Upgrade web lama jadi lebih segar. Tampilan baru yang lebih modern, responsif, dan nyaman digunakan agar pengunjung betah berlama-lama.',
      long: 'Mengubah website lama menjadi tampilan baru yang lebih modern, responsif, dan nyaman digunakan. Punya website lama yang tampilannya kaku, membosankan, atau sudah ketinggalan zaman sering kali membuat calon pelanggan kabur sebelum melihat isi penawaranmu. Oleh karena itu, layanan ini hadir untuk merombak total struktur tata letak (layout), menata ulang penggunaan whitespace agar lebih seimbang, mempercepat performa pemuatan halaman, serta menyelaraskan identitas visual merekmu agar kembali segar. Hasil akhirnya, pengunjung akan merasa jauh lebih nyaman, betah berlama-lama menelusuri situsmu, dan lebih mudah diarahkan untuk melakukan transaksi.',
    },
  };

  if (document.body.dataset.page === 'detail') {
    const key = new URLSearchParams(location.search).get('s');
    const d = DETAIL[key] || DETAIL.business;
    $$('[data-d]').forEach((el) => { el.textContent = d[el.dataset.d]; });
    document.title = d.title + ' — NEW TAB studio';
  }

  /* ---------- Guard: tanpa library / reduced motion, tampilkan semua ---------- */
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!window.gsap || !window.ScrollTrigger || !window.Lenis || RM) {
    root.classList.remove('js');
    initStaticMarquee();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- 1. LENIS (disinkronkan dengan GSAP ticker) ---------- */
  const lenis = new Lenis({
    duration: 0.9,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Anchor internal (#services dst) ikut smooth scroll
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = $(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: 0 });
    });
  });

  /* ---------- Helper: pecah teks jadi kata > huruf ---------- */
  function splitChars(el) {
    if (el.dataset.split) return $$('.char', el);
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    text.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { el.appendChild(document.createTextNode(' ')); return; }
      const word = document.createElement('span');
      word.className = 'word';
      word.setAttribute('aria-hidden', 'true');
      [...part].forEach((ch) => {
        const c = document.createElement('span');
        c.className = 'char';
        c.textContent = ch;
        word.appendChild(c);
      });
      el.appendChild(word);
    });
    el.dataset.split = '1';
    return $$('.char', el);
  }

  /* ---------- 2. MARQUEE (jalan terus, ngebut saat scroll) ---------- */
  const marqueeTweens = [];

  function buildMarquees() {
    marqueeTweens.splice(0).forEach((t) => t.kill());
    $$('.marquee').forEach((m) => {
      const track = $('.marquee-track', m);
      const base = $('[data-phrase]', track);
      // Sisakan 1 item asli, lalu panjangkan sampai > 1,2x lebar layar dan gandakan sekali
      if (!base.dataset.src) base.dataset.src = base.textContent;
      $$('.marquee-item', track).slice(1).forEach((n) => n.remove());
      base.textContent = base.dataset.src;
      while (base.offsetWidth < window.innerWidth * 1.2) { base.textContent += base.dataset.src; }
      track.appendChild(base.cloneNode(true));
      gsap.set(track, { x: 0 });
      const w = base.offsetWidth;
      marqueeTweens.push(gsap.to(track, { x: -w, duration: w / 110, ease: 'none', repeat: -1 }));
    });
  }

  let boost = 1;
  lenis.on('scroll', ({ velocity }) => { boost = 1 + Math.min(Math.abs(velocity) * 0.3, 10); });
  gsap.ticker.add(() => {
    boost += (1 - boost) * 0.06;
    marqueeTweens.forEach((t) => t.timeScale(boost));
  });

  /* ---------- 3. HERO: judul muncul huruf demi huruf ---------- */
  function initHero() {
    const title = $('.hero-title .t');
    if (!title) return;
    const chars = splitChars(title);
    const subChars = splitChars($('.hero-sub'));

    gsap.set(['.hero-title .t', '.hero-sub', '.nav > *', '.glitch'], { visibility: 'visible' });

    gsap.timeline({ defaults: { ease: 'power4.out' } })
      .from('.nav > *', { y: -24, autoAlpha: 0, duration: 0.9, stagger: 0.12 }, 0.1)
      .from(chars, { yPercent: 115, duration: 1.1, stagger: 0.08 }, 0.2)
      .from(subChars, { autoAlpha: 0, y: 18, duration: 0.7, stagger: 0.03 }, '-=0.55')
      .from('.glitch', { scaleX: 0, transformOrigin: 'left center', duration: 0.6, stagger: 0.08, ease: 'power3.out' }, '-=0.9');

    // Glitch bar bergeser acak berkala
    $$('.glitch').forEach((g, i) => {
      gsap.to(g, {
        x: 'random(-45, 45)',
        scaleX: 'random(0.6, 1.5)',
        duration: 0.14,
        repeat: -1,
        yoyo: true,
        repeatDelay: 1.4 + i * 0.35,
        repeatRefresh: true,
        ease: 'steps(2)',
        delay: 2.6 + i * 0.2,
      });
    });
  }

  /* ---------- 4. JUDUL BERBARIS: muncul satu per satu saat scroll ---------- */
  function initLines() {
    $$('[data-lines]').forEach((block) => {
      const inners = $$('.line-inner', block);
      gsap.set(inners, { visibility: 'visible' });
      gsap.from(inners, {
        yPercent: 110,
        duration: 1.1,
        ease: 'power4.out',
        stagger: 0.14,
        scrollTrigger: { trigger: block, start: 'top 85%' },
      });
    });
  }

  /* Judul tiap layanan: huruf naik satu-satu saat barisnya terlihat */
  function initChars() {
    $$('[data-chars]').forEach((el) => {
      if (el.closest('.hero')) return; // hero punya timeline sendiri
      const chars = splitChars(el);
      gsap.set(el, { visibility: 'visible' });
      gsap.from(chars, {
        yPercent: 110,
        duration: 0.9,
        ease: 'power4.out',
        stagger: 0.035,
        scrollTrigger: { trigger: el, start: 'top 88%' },
      });
    });
  }

  /* ---------- 5. PARALLAX (data-speed: + lambat, - lebih cepat naik) ---------- */
  function initParallax() {
    $$('[data-speed]').forEach((el) => {
      const speed = parseFloat(el.dataset.speed) || 0;
      const inHero = !!el.closest('.hero');
      if (inHero) {
        gsap.to(el, {
          y: speed * 420,
          ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
        });
      } else {
        const section = el.closest('section, .cta') || el.parentElement;
        gsap.fromTo(el, { y: -speed * 160 }, {
          y: speed * 160,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      }
    });
  }

  /* ---------- 6. MOTION: animasi masuk + hover ---------- */
  function initMotion() {
    const M = window.Motion;
    const items = $$('[data-motion]');
    if (!M || !M.animate || !M.inView) {
      items.forEach((el) => { el.style.opacity = 1; });
      return;
    }
    const { animate, inView, hover } = M;
    const ease = [0.22, 1, 0.36, 1];

    // Animasi masuk — callback v11: (element, entry); v10: (entry)
    inView(items, (a) => {
      const el = a instanceof Element ? a : a.target;
      const sibs = items.filter((n) => n.parentElement === el.parentElement);
      const i = Math.max(0, sibs.indexOf(el));
      animate(el, { opacity: [0, 1], y: [48, 0] }, { duration: 0.9, delay: i * 0.1, ease });
    }, { margin: '0px 0px -10% 0px' });

    if (!hover) return;

    // Hover baris layanan: latar hijau muda + panah berputar 45° & membesar
    hover('.service', (row) => {
      const arrow = $('.arrow', row);
      animate(row, { backgroundColor: '#e2f1c5' }, { duration: 0.35 });
      if (arrow) animate(arrow, { rotate: 45, scale: 1.38 }, { duration: 0.5, ease });
      return () => {
        animate(row, { backgroundColor: '#eaece9' }, { duration: 0.35 });
        if (arrow) animate(arrow, { rotate: 0, scale: 1 }, { duration: 0.5, ease });
      };
    });

    // Hover kartu langkah kerja
    hover('.step', (card) => {
      const body = $('.step-body', card);
      animate(card, { backgroundColor: '#e2f1c5' }, { duration: 0.35 });
      if (body) animate(body, { x: 14 }, { duration: 0.4, ease });
      return () => {
        animate(card, { backgroundColor: '#eaece9' }, { duration: 0.35 });
        if (body) animate(body, { x: 0 }, { duration: 0.4, ease });
      };
    });

    // Hover tombol: putih, teks hijau tua, panah 45°
    hover('.btn', (btn) => {
      const icon = $('svg', btn);
      animate(btn, { backgroundColor: '#ffffff', color: '#99d403' }, { duration: 0.3 });
      if (icon) animate(icon, { rotate: 45 }, { duration: 0.4, ease });
      return () => {
        animate(btn, { backgroundColor: '#b7ff00', color: '#000000' }, { duration: 0.3 });
        if (icon) animate(icon, { rotate: 0 }, { duration: 0.4, ease });
      };
    });
  }

  /* ---------- Jalankan ---------- */
  buildMarquees();
  initHero();
  initLines();
  initChars();
  initParallax();
  initMotion();

    let rz;
  let lebar = window.innerWidth;
window.addEventListener('resize', () => {
  if (window.innerWidth === lebar) return;
  lebar = window.innerWidth;
  clearTimeout(rz);
  rz = setTimeout(buildMarquees, 250);
});
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { buildMarquees(); ScrollTrigger.refresh(); });
  window.addEventListener('load', () => ScrollTrigger.refresh());

  /* Marquee statis untuk mode tanpa animasi */
  function initStaticMarquee() {
    $$('.marquee-item').forEach((n) => { n.textContent = n.textContent.trim() + '   ' + n.textContent.trim(); });
  }
})();