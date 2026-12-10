/* The Playbook — şifre ekranı ve içerik çözme (yalnız yayın paketi).
   Kişisel içerik v/*.bin içinde AES-256-GCM ile şifreli; anahtar tarihten PBKDF2-SHA256 ile türetilir.
   Doğru tarihte: manifest + metinler + görseller çözülür, blob URL'lere çevrilir, sonra site.js yüklenir. */
(function () {
  "use strict";
  const A = window.KILIT;
  const $ = (s) => document.getElementById(s);
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bekle = (ms) => new Promise((r) => setTimeout(r, azHareket ? Math.min(ms, 80) : ms));
  const kilit = $("kilit"), form = $("kilit-form"), giris = $("kilit-giris"), ipucu = $("kilit-ipucu"),
    durum = $("kilit-durum"), yuzde = $("km-yuzde"), halka = $("km-ilerleme"), klavye = $("kilit-klavye");

  /* ---------- tarih normalleştirme (yayin_paketi.py normal() ile aynı kurallar) ---------- */
  const AYLAR = [["ocak", "jan", "january"], ["subat", "feb", "february"], ["mart", "march"], ["nisan", "apr", "april"],
    ["mayis", "may"], ["haziran", "jun", "june"], ["temmuz", "jul", "july"], ["agustos", "aug", "august"],
    ["eylul", "sep", "sept", "september"], ["ekim", "oct", "october"], ["kasim", "nov", "november"], ["aralik", "dec", "december"]];
  const TR = { "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u" };
  function ayBul(k) {
    if (k.length < 3) return null;
    for (let i = 0; i < 12; i++) if (AYLAR[i].some((a) => a.startsWith(k) || k.startsWith(a))) return i + 1;
    return null;
  }
  // Şifre yılsız bir tarih: GÜN + AY → "GGAA". Yıl yazılırsa yok sayılır.
  const AY_GUN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function gecerli(g, a) {
    g = String(g); a = String(a);
    if (!/^\d{1,2}$/.test(g) || !/^\d{1,2}$/.test(a)) return null;
    const G = +g, M = +a;
    if (M < 1 || M > 12 || G < 1 || G > AY_GUN[M - 1]) return null;
    return String(G).padStart(2, "0") + String(M).padStart(2, "0");
  }
  function normal(girdi) {
    let s = String(girdi || "").replace(/İ/g, "i").replace(/I/g, "ı").toLowerCase().replace(/[çğıöşüâîû]/g, (c) => TR[c]);
    s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const parcalar = s.match(/[a-z]+|\d+/g) || [];
    let ay = null; const sayi = [];
    for (const p of parcalar) {
      if (/^\d/.test(p)) sayi.push(p);
      else { const a = ayBul(p); if (a) { if (ay) return null; ay = a; } }
    }
    if (ay) { // "3 Mart", "3 mart YYYY", "YYYY mart 3": gün = 1-2 haneli tek sayı
      const gun = sayi.filter((x) => x.length <= 2);
      if (gun.length === 1 && sayi.length <= 2 && sayi.every((x) => x.length <= 2 || x.length === 4)) return gecerli(gun[0], ay);
      if (sayi.length === 2 && sayi.every((x) => x.length <= 2)) return gecerli(sayi[0], ay); // "3 mart YY"
      return null;
    }
    if (sayi.length === 2) return gecerli(sayi[0], sayi[1]);                       // GG.AA
    if (sayi.length === 3) return sayi[0].length === 4 ? gecerli(sayi[2], sayi[1]) // YYYY-AA-GG
      : (sayi[2].length === 4 || sayi[2].length === 2) ? gecerli(sayi[0], sayi[1]) : null; // GG.AA.YYYY
    if (sayi.length === 1) {
      const d = sayi[0];
      if (d.length === 4 || d.length === 6) return gecerli(d.slice(0, 2), d.slice(2, 4));   // GGAA, GGAAYY
      if (d.length === 8) return gecerli(d.slice(0, 2), d.slice(2, 4)) || gecerli(d.slice(6), d.slice(4, 6)); // GGAAYYYY, YYYYAAGG
      if (d.length === 3) return null; // 3 hane: belirsiz
    }
    return null;
  }
  window.__kilitNormal = normal; // test kolaylığı (şifre ya da anahtar içermez)

  /* ---------- kriptografi ---------- */
  const yazi = new TextEncoder(), oku = new TextDecoder();
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  function anahtar(sifre) {
    return crypto.subtle.importKey("raw", yazi.encode(sifre), "PBKDF2", false, ["deriveKey"]).then((ham) =>
      crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: b64(A.tuz), iterations: A.tur },
        ham, { name: "AES-GCM", length: 256 }, false, ["decrypt"]));
  }
  class AgHatasi extends Error {}
  async function getir(id, deneme = 0) {
    try {
      const r = await fetch("v/" + id + ".bin");
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.arrayBuffer();
    } catch (e) {
      if (deneme < 3) { await new Promise((r) => setTimeout(r, 600 * (deneme + 1))); return getir(id, deneme + 1); }
      throw new AgHatasi(e.message);
    }
  }
  // parça biçimi: [12 bayt iv][şifreli parça + 16 bayt etiket] ...; AAD = "<id>:<sıra>:<son mu>"
  async function coz(key, id, tampon) {
    const u = new Uint8Array(tampon), parcalar = [];
    let o = 0, i = 0;
    while (o < u.length) {
      const n = Math.min(A.parca + 16, u.length - o - 12);
      const son = o + 12 + n >= u.length;
      parcalar.push(await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: u.subarray(o, o + 12), additionalData: yazi.encode(id + ":" + i + ":" + (son ? 1 : 0)) },
        key, u.subarray(o + 12, o + 12 + n)));
      o += 12 + n; i++;
    }
    return parcalar;
  }
  const metin = (parcalar) => oku.decode(parcalar.length === 1 ? parcalar[0] : new Uint8Array(birlestir(parcalar)));
  function birlestir(parcalar) {
    const toplam = parcalar.reduce((t, p) => t + p.byteLength, 0), u = new Uint8Array(toplam);
    let o = 0; parcalar.forEach((p) => { u.set(new Uint8Array(p), o); o += p.byteLength; });
    return u.buffer;
  }

  /* ---------- kar ---------- */
  const Kar = (() => {
    const c = $("kilit-kar"), ctx = c.getContext("2d");
    let W, H, dpr, t = [], calis = true, onceki = performance.now();
    function boyut() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr;
      const hedef = Math.min(110, Math.round(innerWidth * innerHeight / 12000));
      while (t.length < hedef) t.push(yeni(false));
      t.length = hedef;
    }
    function yeni(ust) {
      const z = Math.random();
      return { x: Math.random() * W, y: ust ? -8 : Math.random() * H, r: (.5 + z * 2.2) * dpr, v: (.15 + z * .6) * dpr, f: Math.random() * 6.3, s: (.3 + Math.random() * .7) * dpr, a: .2 + z * .55 };
    }
    function kare(zaman) {
      if (!calis) return;
      const dt = Math.min(50, zaman - onceki) / 16.7; onceki = zaman;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#fff";
      for (const p of t) {
        p.y += p.v * dt; p.f += .012 * dt; p.x += Math.sin(p.f) * p.s * .4 * dt;
        if (p.y > H + 8) Object.assign(p, yeni(true));
        ctx.globalAlpha = p.a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(kare);
    }
    return {
      baslat() { boyut(); addEventListener("resize", boyut); if (!azHareket) requestAnimationFrame(kare); else kare(performance.now()); },
      dur() { calis = false; removeEventListener("resize", boyut); },
    };
  })();

  /* ---------- arayüz ---------- */
  let mesgul = false, manifestOnden = null;
  function durumYaz(s, hata) { durum.textContent = s || ""; durum.classList.toggle("gorunur", !!s); durum.classList.toggle("hata", !!hata); }
  // Gösterilen yüzde gerçeğin peşinden yumuşakça gelir (hızlı bağlantıda da halka görünür dolsun: en az ~1,4 sn)
  const Ilerleme = (() => {
    let hedef = 0, gosterilen = 0, son = 0, bitince = null;
    function ciz() {
      halka.style.strokeDasharray = gosterilen.toFixed(1) + " 100";
      yuzde.textContent = "%" + Math.floor(gosterilen);
    }
    function kare(t) {
      const dt = Math.min(60, t - (son || t)); son = t;
      const adim = Math.min(hedef - gosterilen, Math.max((hedef - gosterilen) * .08, .02 * dt), (azHareket ? 1 : .072) * dt);
      if (adim > 0) gosterilen += adim;
      ciz();
      if (gosterilen >= 99.95 && bitince) { const f = bitince; bitince = null; f(); return; }
      requestAnimationFrame(kare);
    }
    return {
      baslat() { ciz(); requestAnimationFrame(kare); },
      ayarla(oran) { hedef = Math.max(hedef, Math.min(100, oran * 100)); },
      dolunca() { return new Promise((r) => { hedef = 100; bitince = r; }); },
    };
  })();
  const ilerleme = (oran) => Ilerleme.ayarla(oran);
  function yanlis(okunamadi) {
    kilit.classList.remove("yanlis"); void kilit.offsetWidth; kilit.classList.add("yanlis");
    ipucu.textContent = okunamadi ? A.okunamadi : A.ipucu;
    ipucu.classList.add("gorunur");
    if (navigator.vibrate && !azHareket) try { navigator.vibrate([18, 40, 18]); } catch (e) { /* */ }
    giris.select();
  }
  giris.addEventListener("input", () => kilit.classList.remove("yanlis"));
  klavye.addEventListener("click", () => {
    const harf = giris.inputMode !== "text";
    giris.inputMode = harf ? "text" : "numeric";
    klavye.textContent = harf ? "123" : "abc";
    klavye.setAttribute("aria-label", harf ? "Rakam klavyesine geç" : "Harf klavyesine geç");
    giris.blur(); setTimeout(() => giris.focus(), 30);
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (mesgul) return;
    const n = normal(giris.value);
    if (!n) { yanlis(true); return; }
    mesgul = true; kilit.classList.add("bakiyor"); kilit.classList.remove("yanlis");
    durumYaz("");
    let key, m;
    try {
      const [k, tampon] = await Promise.all([anahtar(n), manifestOnden || getir(A.m)]);
      key = k;
      m = JSON.parse(metin(await coz(key, A.m, tampon)));
    } catch (err) {
      mesgul = false; kilit.classList.remove("bakiyor");
      if (err instanceof AgHatasi) { manifestOnden = null; durumYaz("Bağlantı koptu gibi, bir daha dener misin?", true); return; }
      yanlis(false); return;
    }
    giris.blur();
    ac(key, m).catch((err) => {
      console.info("Açılış yarıda kaldı:", err && err.message);
      durumYaz("Bağlantı koptu gibi. Sayfayı yenileyip yeniden dener misin?", true);
    });
  });

  async function havuz(isler, esZamanli, f) {
    let sira = 0;
    const isci = async () => { while (sira < isler.length) { const i = sira++; await f(isler[i]); } };
    await Promise.all(Array.from({ length: Math.min(esZamanli, isler.length) }, isci));
  }

  async function ac(key, m) {
    kilit.classList.remove("bakiyor");
    kilit.classList.add("acik");
    Ilerleme.baslat();
    await bekle(650);
    kilit.classList.add("yukluyor");
    durumYaz(A.aciliyor + "…");

    const liste = Object.keys(m.dosya).filter((y) => y !== m.pdf);
    const toplam = liste.reduce((t, y) => t + m.dosya[y].boy, 0) + 1;
    let biten = 0;
    const url = {};
    const V = JSON.parse(metin(await coz(key, m.metin, await getir(m.metin))));
    // telefonda bellek: en çok 4 dosya aynı anda; her biri çözülünce şifreli tampon bırakılır
    await havuz(liste, 4, async (yol) => {
      const d = m.dosya[yol];
      const parcalar = await coz(key, d.id, await getir(d.id));
      url[yol] = URL.createObjectURL(new Blob(parcalar, { type: d.tip }));
      biten += d.boy; ilerleme(biten / toplam);
    });
    await Ilerleme.dolunca();
    // metinlerdeki dosya yollarını blob URL'lerle değiştir
    const degistir = (x) => {
      if (Array.isArray(x)) return x.map(degistir);
      if (x && typeof x === "object") { for (const k in x) x[k] = degistir(x[k]); return x; }
      return typeof x === "string" && url[x] ? url[x] : x;
    };
    window.METINLER = degistir(V);

    await bekle(500);
    durumYaz("");
    kilit.classList.add("karariyor");
    await bekle(1000);
    for (const s of A.betikler) await betik(s);
    Kar.dur();
    document.body.classList.remove("kilitli");
    kilit.classList.add("kapaniyor");
    setTimeout(() => kilit.remove(), 1300);
    if (m.pdf) setTimeout(() => pdfHazirla(key, m), 2500);
  }

  function betik(src) {
    return new Promise((tamam, hata) => {
      const s = document.createElement("script");
      s.src = src; s.async = false;
      s.onload = tamam; s.onerror = () => hata(new Error(src + " yüklenemedi"));
      document.body.appendChild(s);
    });
  }

  // PDF arka planda çözülür; düğmeye erken basılırsa hazır olunca indirilir
  function pdfHazirla(key, m) {
    const a = document.getElementById("indir");
    if (!a) return;
    const d = m.dosya[m.pdf];
    let hazir = false, bekleyen = false, deneme = 0, calisiyor = false;
    a.addEventListener("click", (e) => {
      if (hazir) return;
      e.preventDefault(); bekleyen = true;
      a.classList.add("hazirlaniyor");
      if (deneme > 0 && !calisiyor) calis();
    });
    async function calis() {
      calisiyor = true; deneme++;
      try {
        const parcalar = await coz(key, d.id, await getir(d.id));
        a.href = URL.createObjectURL(new Blob(parcalar, { type: d.tip }));
        hazir = true; a.classList.remove("hazirlaniyor");
        if (bekleyen) a.click();
      } catch (e) { console.info("PDF hazırlanamadı:", e.message); }
      calisiyor = false;
    }
    calis();
  }

  /* ---------- başlat ---------- */
  Kar.baslat();
  // manifest küçük: kullanıcı yazarken önden indir
  manifestOnden = getir(A.m);
  manifestOnden.catch(() => { /* gönderimde yeniden denenir */ });
  if (!matchMedia("(pointer: coarse)").matches) setTimeout(() => giris.focus({ preventScroll: true }), 900);
})();
