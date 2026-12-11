/* The Playbook · Bizim Kurallarımız — tur 2 */
(function () {
  "use strict";

  const V = window.METINLER;
  const $ = (s, k) => (k || document).querySelector(s);
  const $$ = (s, k) => Array.from((k || document).querySelectorAll(s));
  const el = (etiket, sinif, html) => {
    const e = document.createElement(etiket);
    if (sinif) e.className = sinif;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const kacis = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const inceIsaretci = matchMedia("(pointer: fine)").matches;
  const bekle = (ms) => new Promise((r) => setTimeout(r, azHareket ? Math.min(ms, 120) : ms));
  const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const tarihYaz = (t) => {
    if (!t) return "";
    const [g, a, y] = t.split(".");
    return `${parseInt(g, 10)} ${AYLAR[parseInt(a, 10) - 1]} ${y}`;
  };
  const E = { yumusak: "cubic-bezier(.22,.61,.36,1)", zarif: "cubic-bezier(.65,.05,.25,1)", cikis: "cubic-bezier(.16,1,.3,1)" };

  /* ---------- düzen modu ---------- */
  let MOD = null;
  function modBul() {
    const w = innerWidth, h = innerHeight;
    return w < 760 || (w < 1000 && h > w * 1.1) ? "mobil" : "masaustu";
  }
  function vhAyarla() { document.documentElement.style.setProperty("--vh", innerHeight / 100 + "px"); }

  /* ---------- süs SVG'leri ---------- */
  const SUS = '<svg class="ithaf-sus" viewBox="0 0 160 14" aria-hidden="true"><path d="M4 7h54M102 7h54" stroke="currentColor" stroke-width=".8"/><path d="M80 1.5 86 7l-6 5.5L74 7z" fill="none" stroke="currentColor" stroke-width=".9"/><circle cx="66" cy="7" r="1.3" fill="currentColor"/><circle cx="94" cy="7" r="1.3" fill="currentColor"/></svg>';
  const FLEURON = '<svg class="kural-son canlan" style="--s:4" viewBox="0 0 40 20" aria-hidden="true"><path d="M1 10h12M27 10h12" stroke="currentColor" stroke-width=".8"/><path d="M20 15.5c-3.2-2.3-5.3-4.2-5.3-6.3a2.6 2.6 0 0 1 5.3-.7 2.6 2.6 0 0 1 5.3.7c0 2.1-2.1 4-5.3 6.3z" fill="currentColor"/></svg>';
  const KRAVAT = "M14 2h12l-2 8h-8z M16 10h8l5 34-9 16-9-16z";

  // Kapaktaki madalyon: defne dalları + kravat (altın varak)
  function madalyonSVG() {
    const cx = 60, cy = 60, R = 41, yap = [];
    const yaprak = (x, y, aci, boy) => `<path transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${aci.toFixed(1)})" d="M0 0Q${(boy * .45).toFixed(1)} ${(-boy * .32).toFixed(1)} ${boy.toFixed(1)} 0Q${(boy * .45).toFixed(1)} ${(boy * .32).toFixed(1)} 0 0z"/>`;
    // açı tepeden saat yönünde; sol dal alttan (195°) sol üste (325°) çıkar, sağ dal aynası
    for (const yon of [-1, 1]) {
      let d = "";
      const n = 10;
      for (let i = 0; i <= n; i++) {
        const t = i / n, derece = 195 + t * 130, a = derece * Math.PI / 180;
        const x0 = cx + R * Math.sin(a), y = cy - R * Math.cos(a);
        const x = yon < 0 ? x0 : 120 - x0;
        d += (i ? "L" : "M") + x.toFixed(2) + " " + y.toFixed(2);
        if (i === 0) continue;
        const teta = yon < 0 ? derece : 180 - derece; // dalın gidiş yönü (ekran açısı)
        const boy = 10.5 - t * 4.2;
        yap.push(yaprak(x, y, teta + 34, boy), yaprak(x, y, teta - 34, boy * .9));
      }
      yap.unshift(`<path d="${d}" fill="none" stroke="url(#altin-dolgu)" stroke-width="1.1" stroke-linecap="round"/>`);
    }
    return `<svg viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="56" fill="none" stroke="url(#altin-dolgu)" stroke-width=".9"/>
      <circle cx="60" cy="60" r="52.5" fill="none" stroke="url(#altin-dolgu)" stroke-width=".4" stroke-dasharray="1 2.4" opacity=".8"/>
      <g fill="url(#altin-dolgu)">${yap.join("")}</g>
      <g transform="translate(47.6 39.4) scale(.62)"><path d="${KRAVAT}" fill="url(#altin-dolgu)"/><path d="M16.5 18l7 7M15.5 27l10 10M15 37l9 9" stroke="#1a1420" stroke-width="1.6" opacity=".55"/></g>
      <path d="M60 104.5c-2.6-1.9-4.3-3.4-4.3-5.1a2.1 2.1 0 0 1 4.3-.6 2.1 2.1 0 0 1 4.3.6c0 1.7-1.7 3.2-4.3 5.1z" fill="url(#altin-dolgu)"/>
    </svg>`;
  }

  // Mum mührü (zarflar için), CSS değişkeni olarak
  function muhurAyarla() {
    let d = "";
    for (let i = 0; i <= 36; i++) {
      const a = i / 36 * Math.PI * 2;
      const r = 45 + Math.sin(a * 5 + 1) * 1.6 + Math.sin(a * 9) * 1.1 + Math.sin(a * 3 + 2) * 1.3;
      d += (i ? "L" : "M") + (50 + Math.cos(a) * r).toFixed(1) + " " + (50 + Math.sin(a) * r).toFixed(1);
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="m" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#d9566a"/><stop offset=".45" stop-color="#a3203a"/><stop offset="1" stop-color="#5e0d1c"/></radialGradient><radialGradient id="i" cx="50%" cy="50%" r="50%"><stop offset=".7" stop-color="#8d1a30"/><stop offset="1" stop-color="#6d1222"/></radialGradient></defs><path d="${d}z" fill="url(#m)"/><circle cx="50" cy="50" r="31" fill="url(#i)"/><circle cx="50" cy="50" r="31" fill="none" stroke="#5a0b19" stroke-width="2.2" opacity=".7"/><circle cx="50.6" cy="51" r="31" fill="none" stroke="#ff9aa8" stroke-width=".9" opacity=".35"/><path d="M50 64c-8-5.8-13-10.2-13-15.4a6.4 6.4 0 0 1 13-2 6.4 6.4 0 0 1 13 2C63 53.8 58 58.2 50 64z" fill="#6d1222" stroke="#ffb3be" stroke-opacity=".35" stroke-width=".9"/><path d="M50 62.6c-7.2-5.3-11.8-9.3-11.8-14a5.6 5.6 0 0 1 11.8-1.6" fill="none" stroke="#3d0610" stroke-width="1.1" opacity=".55"/><ellipse cx="36" cy="30" rx="9" ry="4.5" transform="rotate(-35 36 30)" fill="#fff" opacity=".16"/></svg>`;
    document.documentElement.style.setProperty("--muhur-svg", `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  }

  /* ---------- metinleri yerleştir ---------- */
  function metinleriDoldur() {
    $$("[data-metin]").forEach((e) => { const v = V.arayuz[e.dataset.metin]; if (v != null) e.textContent = v; });
    const b = V.arayuz.kapak_baslik || "The Playbook";
    $("[data-metin-kapak]").textContent = b.replace(/^the\s+/i, "");
    $(".kb-the").style.display = /^the\s+/i.test(b) ? "" : "none";
    $("#mektup-baslik").textContent = V.kart.baslik;
    // mektup kelime kelime (satır satır belirmesi için)
    $("#mektup-metin").innerHTML = V.kart.mektup.map((p) =>
      "<p>" + String(p).split(/(\s+)/).map((w) => (/^\s+$/.test(w) || !w ? w : `<span class="k">${kacis(w)}</span>`)).join("") + "</p>").join("");
    $("#imza").textContent = V.kart.imza;
    $("#imza-alt").textContent = V.kart.imza_alt || "";
    $("#madalyon").innerHTML = madalyonSVG();
    const pb = window.PDF_BILGI;
    if (pb && pb.sayfa) $("#indir-bilgi").textContent = `PDF · ${pb.sayfa} sayfa · ${String(pb.mb).replace(".", ",")} MB`;
  }

  /* ================= KAR (+ spot ışığı) ================= */
  const Kar = (() => {
    const c = $("#kar"), ctx = c.getContext("2d");
    let W, H, dpr, taneler = [], sprite, yogunluk = 1, calisiyor = true, spot = 0, spotHedef = 0;
    function spriteYap() {
      sprite = document.createElement("canvas");
      sprite.width = sprite.height = 64;
      const s = sprite.getContext("2d");
      const g = s.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(.35, "rgba(255,255,255,.75)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      s.fillStyle = g; s.fillRect(0, 0, 64, 64);
    }
    function tane(ust) {
      const z = Math.random();
      return {
        x: Math.random() * W, y: ust ? -10 - Math.random() * H * .3 : Math.random() * H,
        r: (.6 + z * 2.6) * dpr, hiz: (.18 + z * .75) * dpr, faz: Math.random() * Math.PI * 2,
        sal: (.3 + Math.random() * .8) * dpr, a: .25 + z * .6,
      };
    }
    function boyut() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr;
      const hedef = Math.min(170, Math.round((innerWidth * innerHeight) / 9500)) * yogunluk;
      while (taneler.length < hedef) taneler.push(tane(false));
      taneler.length = Math.round(hedef);
    }
    let onceki = performance.now();
    function kare(t) {
      const dt = Math.min(50, t - onceki) / 16.7; onceki = t;
      spot += (spotHedef - spot) * .03 * dt;
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2, ustY = -H * .08, egim = .2;
      for (const p of taneler) {
        p.y += p.hiz * dt; p.faz += .012 * dt;
        p.x += Math.sin(p.faz) * p.sal * .35 * dt;
        if (p.y > H + 10) Object.assign(p, tane(true));
        if (p.x > W + 10) p.x = -10; else if (p.x < -10) p.x = W + 10;
        let a = p.a, d = p.r * 2.6;
        if (spot > .01) { // spot huzmesinin içindekiler parlar, dışındakiler kararır
          const yari = (p.y - ustY) * egim, uz = Math.abs(p.x - cx) / Math.max(1, yari);
          const ic = uz < 1 ? (1 - uz * uz) : 0;
          a = a * (1 - spot * .55) + spot * ic * .55;
          d *= 1 + spot * ic * .35;
        }
        ctx.globalAlpha = Math.min(1, a);
        ctx.drawImage(sprite, p.x - d / 2, p.y - d / 2, d, d);
      }
      if (calisiyor) requestAnimationFrame(kare);
    }
    return {
      baslat() {
        spriteYap(); boyut();
        if (azHareket) { calisiyor = false; requestAnimationFrame(kare); return; }
        requestAnimationFrame(kare);
      },
      boyut,
      yogun(k) { yogunluk = k; boyut(); },
      spot(v) { spotHedef = v; },
    };
  })();

  /* ================= İMLEÇ IŞILTISI (bilgisayar) ================= */
  const Isilti = (() => {
    const c = $("#isilti");
    if (!inceIsaretci || azHareket) { c.remove(); return; }
    const ctx = c.getContext("2d");
    let W, H, dpr, p = [], calis = false, sx = -99, sy = -99;
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 48;
    const s = sprite.getContext("2d");
    const g = s.createRadialGradient(24, 24, 0, 24, 24, 24);
    g.addColorStop(0, "rgba(255,250,235,1)"); g.addColorStop(.18, "rgba(255,232,180,.85)"); g.addColorStop(.5, "rgba(243,205,140,.18)"); g.addColorStop(1, "rgba(243,205,140,0)");
    s.fillStyle = g; s.fillRect(0, 0, 48, 48);
    s.globalCompositeOperation = "lighter"; s.fillStyle = "rgba(255,240,205,.8)";
    s.beginPath(); s.moveTo(24, 2); s.lineTo(26, 22); s.lineTo(46, 24); s.lineTo(26, 26); s.lineTo(24, 46); s.lineTo(22, 26); s.lineTo(2, 24); s.lineTo(22, 22); s.closePath(); s.fill();
    function boyut() { dpr = Math.min(devicePixelRatio || 1, 2); W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr; }
    boyut(); addEventListener("resize", boyut);
    let onceki = 0;
    function kare(t) {
      const dt = Math.min(50, t - (onceki || t)) / 16.7; onceki = t;
      ctx.clearRect(0, 0, W, H);
      p = p.filter((q) => q.o > 0);
      for (const q of p) {
        q.x += q.vx * dt; q.y += q.vy * dt; q.vy += .008 * dt; q.o -= .02 * dt; q.r += q.dr * dt;
        const d = q.b * (.4 + q.o * .6) * dpr;
        ctx.globalAlpha = Math.max(0, q.o) * .85;
        ctx.save(); ctx.translate(q.x * dpr, q.y * dpr); ctx.rotate(q.r);
        ctx.drawImage(sprite, -d / 2, -d / 2, d, d); ctx.restore();
      }
      if (p.length) requestAnimationFrame(kare); else { calis = false; onceki = 0; }
    }
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (dx * dx + dy * dy < 180) return;
      sx = e.clientX; sy = e.clientY;
      if (p.length > 70) p.shift();
      p.push({ x: sx + (Math.random() - .5) * 6, y: sy + (Math.random() - .5) * 6, vx: (Math.random() - .5) * .35, vy: .1 + Math.random() * .35, o: .9, b: 9 + Math.random() * 12, r: Math.random() * 3, dr: (Math.random() - .5) * .05 });
      if (!calis) { calis = true; requestAnimationFrame(kare); }
    }, { passive: true });
  })();

  /* ================= SES EFEKTLERİ (sayfa hışırtısı, mühür) ================= */
  // Dosya yok: Web Audio ile üretilir. Çok kısık; müzik kısılmışsa ya da kapatılmışsa çalmaz.
  const Efekt = (() => {
    let ctx = null, gurultu = null;
    let acik = true;
    try { acik = localStorage.getItem("pb-sayfa-sesi") !== "0"; } catch (e) { /* */ }
    const dugme = $("#sayfa-sesi");
    function dugmeYaz() { dugme.setAttribute("aria-pressed", String(acik)); dugme.setAttribute("aria-label", acik ? "Sayfa sesini kapat" : "Sayfa sesini aç"); }
    dugmeYaz();
    dugme.addEventListener("click", () => { acik = !acik; dugmeYaz(); try { localStorage.setItem("pb-sayfa-sesi", acik ? "1" : "0"); } catch (e) { /* */ } if (acik) { hazirla(); sayfa(.8); } });
    function hazirla() {
      try {
        if (!ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          ctx = new AC();
          gurultu = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .7), ctx.sampleRate);
          const v = gurultu.getChannelData(0);
          let son = 0;
          for (let i = 0; i < v.length; i++) { const w = Math.random() * 2 - 1; son = son * .55 + w * .45; v[i] = son * (Math.random() < .03 ? 2.2 : 1); }
        }
        if (ctx.state === "suspended") ctx.resume();
      } catch (e) { ctx = null; }
    }
    const susuk = () => !acik || !ctx || (Muzik.durum().sessiz);
    function vur(sure, frekanslar, kazanc, gecikme = 0) {
      const t = ctx.currentTime + gecikme;
      const src = ctx.createBufferSource(); src.buffer = gurultu;
      const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = .7;
      f.frequency.setValueAtTime(frekanslar[0], t); f.frequency.exponentialRampToValueAtTime(frekanslar[1], t + sure);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(kazanc, t + sure * .12);
      g.gain.setValueAtTime(kazanc * .8, t + sure * .55); g.gain.exponentialRampToValueAtTime(.0001, t + sure);
      src.connect(f); f.connect(g); g.connect(ctx.destination);
      src.start(t, Math.random() * .2, sure + .05);
    }
    return {
      hazirla,
      sayfa(guc = 1) {
        if (susuk()) return;
        try { vur(.42, [3200, 900], .05 * guc); vur(.12, [700, 300], .03 * guc, .36); } catch (e) { /* */ }
      },
      catlak() {
        if (susuk()) return;
        try { vur(.05, [5200, 3000], .07); vur(.07, [2600, 1600], .05, .07); } catch (e) { /* */ }
      },
      tin() { // ince bir cam sesi: birkaç kısmi ton, hızlı sönüm
        if (susuk()) return;
        try {
          const t = ctx.currentTime;
          [[1568, .022, 1.6], [2350, .012, 1.1], [3920, .007, .7], [5230, .004, .45]].forEach(([f, k, sure]) => {
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = "sine"; o.frequency.value = f;
            g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(k, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + sure);
            o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + sure + .05);
          });
        } catch (e) { /* */ }
      },
    };
  })();

  /* ================= MÜZİK (YouTube) ================= */
  // Gizli oynatıcı: önce Last Christmas, mektuptaki video bitince Best Friend.
  const PARCALAR = { ilk: "E8gmARGvPlI", ikinci: "OqBuXQLR4Y8", surpriz: "V6S2wEv5y6c" }; // Wham! - Last Christmas · Rex Orange County - Best Friend (Official Audio) · sürpriz şarkısı
  // sürpriz şarkısı nakaratın ikinci girişinden başlar: satır kayıtta ~109,25 sn'de, bir nefes önce açılır
  const BASLANGIC = { [PARCALAR.surpriz]: 109 };
  // ortasından açılamayan oynatıcıda (ileri sarma takılırsa) şarkı en baştan çalar: sessiz kalmaktan iyidir
  let ileriSarmaYok = false;
  const bas = (id) => (ileriSarmaYok ? 0 : BASLANGIC[id] || 0);
  const ytBekleyenler = [];
  const ytHazirsa = (f) => { if (window.YT && YT.Player && ytHazirsa.oldu) f(); else ytBekleyenler.push(f); };
  const Muzik = (() => {
    const HEDEF_SES = 15;
    const SES = { [PARCALAR.surpriz]: 17 }; // bu kayıt ~1 dB kısık: aynı düzeyde duyulsun
    const hedefSes = () => SES[parca] || HEDEF_SES;
    const dinleyiciler = [];
    let p = null, hazir = false, istendi = false, caliyor = false, sessiz = false, olu = false, durduruldu = false;
    let parca = PARCALAR.ilk, solma = null, kontrol = null, onden = null, surprizDeneme = 0, bekci = null;
    // Ortasından başlayacak şarkı: telefonda "startSeconds" ile yükleme takılıyor. Şarkı baştan ve sessiz
    // yüklenir, çalmaya başlayınca hedef saniyeye sarılır; ses ancak oraya varınca açılır. Birkaç saniyede
    // varamazsa şarkı başından çalar (sessiz kalmaktan iyidir).
    let hedef = null, hedefArandi = false, hedefZ = null;
    function yukleVeSar(id) {
      const b = bas(id);
      hedef = b > 0 ? b : null; hedefArandi = false; clearTimeout(hedefZ);
      p.loadVideoById({ videoId: id });
    }
    function hedefeVarilamadi() {
      if (hedef == null || olu || !p) return;
      console.info("Şarkı ortasından açılamadı, baştan çalıyor.");
      ileriSarmaYok = true; hedef = null;
      try { p.seekTo(0, true); if (!onden && !durduruldu) { sesiAc(); p.playVideo(); } } catch (e) { /* */ }
    }
    function yenidenYukle() {
      try { onden = null; p.setVolume(0); if (!sessiz) p.unMute(); yukleVeSar(parca); if (hedef == null) sesiAc(); } catch (e) { /* */ }
    }
    // sürpriz şarkısı hiç başlamazsa (ağ koptu): şarkının başından yeniden yükle, en çok iki kez
    function surprizYeniden() {
      if (surprizDeneme >= 2) return;
      surprizDeneme++;
      ileriSarmaYok = true;
      console.info("Şarkı gecikti, baştan yeniden yükleniyor.");
      yenidenYukle(); bekciKur();
    }
    function bekciKur() {
      clearTimeout(bekci);
      bekci = setTimeout(() => {
        if (olu || !p || parca !== PARCALAR.surpriz || caliyor || durduruldu) return;
        surprizYeniden();
      }, 6000);
    }
    const dugme = $("#ses-dugme"), ac = $("#muzik-ac"), kutu = $("#yt-kutu");

    function yukle() {
      const hazirOl = () => {
        if (ytHazirsa.oldu) return; // betik iki kez gelirse oynatıcı bir kez kurulsun
        ytHazirsa.oldu = true;
        oynaticiKur(0);
        ytBekleyenler.splice(0).forEach((f) => { try { f(); } catch (e) { console.info(e); } });
      };
      window.onYouTubeIframeAPIReady = hazirOl;
      // şifre ekranı API'yi önceden yüklediyse beklemeden kur
      if (window.YT && YT.Player) { hazirOl(); return; }
      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) betikYukle(0);
      else setTimeout(() => { if (!ytHazirsa.oldu) betikYukle(0); }, 6000); // önden yükleme takıldıysa kendisi dener
    }
    function oynaticiKur(deneme) {
      try {
        const vars = { autoplay: 0, controls: 0, disablekb: 1, fs: 0, rel: 0, iv_load_policy: 3, modestbranding: 1, playsinline: 1 };
        if (/^https?:$/.test(location.protocol)) vars.origin = location.origin;
        p = new YT.Player("yt", {
          width: 200, height: 113, videoId: parca, playerVars: vars,
          events: {
            onReady: () => { hazir = true; if (istendi && !durduruldu) cal(); },
            onStateChange: durum,
            onError: (e) => {
              console.info("Müzik oynatılamadı (YouTube kodu " + e.data + ").");
              // sürpriz şarkısı takılırsa bütün müzik kapanmasın: yeniden dener (en son baştan), olmazsa yalnız bu şarkı susar
              if (parca === PARCALAR.surpriz) { caliyor = false; surprizYeniden(); return; }
              kapat();
            },
          },
        });
      } catch (e) { console.info("Müzik oynatıcısı kurulamadı."); kapat(); return; }
      // iframe ağ yüzünden yarıda kalırsa (hazır olmazsa) oynatıcıyı yeniden kur; en çok beş kez
      setTimeout(() => {
        if (hazir || olu || deneme >= 5) return;
        try { p.destroy(); } catch (e) { /* */ }
        document.querySelectorAll("#yt").forEach((e) => e.remove());
        const yer = document.createElement("div"); yer.id = "yt";
        kutu.insertBefore(yer, kutu.firstChild);
        oynaticiKur(deneme + 1);
      }, 7000);
    }
    function betikYukle(deneme) { // ağ anlık koparsa iki kez daha dener
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.async = true;
      s.onerror = () => {
        s.remove();
        if (deneme < 2) setTimeout(() => betikYukle(deneme + 1), 1500 * (deneme + 1));
        else { console.info("YouTube yüklenemedi; müzik yok."); kapat(); }
      };
      document.head.appendChild(s);
    }
    function kapat() { olu = true; dugme.hidden = true; ac.hidden = true; kutu.classList.remove("goster"); }
    function durum(e) {
      if (e.data === 1) { // oynuyor
        if (hedef != null) {
          let c = 0;
          try { c = p.getCurrentTime(); } catch (err) { /* */ }
          if (c < hedef - 1) { // henüz şarkının başında: sessizce hedefe sar
            if (!hedefArandi) { hedefArandi = true; p.seekTo(hedef, true); clearTimeout(hedefZ); hedefZ = setTimeout(hedefeVarilamadi, 3500); }
            return;
          }
          hedef = null; clearTimeout(hedefZ); // hedefe varıldı
          if (!onden && !durduruldu) sesiAc();
        }
        if (onden) { // önden yüklenen şarkı tamponlandı: başında beklesin
          onden = null; p.pauseVideo(); p.seekTo(bas(parca), true);
          if (!sessiz) p.unMute();
          return;
        }
        if (durduruldu) { p.pauseVideo(); return; }
        const yeniBasladi = !caliyor;
        caliyor = true; ac.hidden = true; kutu.classList.remove("goster");
        dugme.hidden = false; dugme.classList.toggle("kapali", sessiz);
        if (yeniBasladi) dinleyiciler.forEach((f) => { try { f(parca); } catch (err) { console.info(err); } });
      } else if (e.data === 0) { // bitti: aynı şarkı başa sarar (döngü)
        if (!durduruldu) { p.seekTo(bas(parca), true); p.playVideo(); }
      } else if (e.data === 2) {
        caliyor = false;
      }
    }
    function sesiAc() {
      clearInterval(solma);
      let v = 0;
      const hedef = hedefSes(), aralik = parca === PARCALAR.surpriz ? 30 : 80; // sürpriz şarkısı ilk satırı kaçırmasın
      try { p.setVolume(0); } catch (e) { /* iOS ses düzeyi koddan ayarlanamaz */ }
      solma = setInterval(() => {
        v = Math.min(hedef, v + 1);
        try { p.setVolume(v); } catch (e) { clearInterval(solma); }
        if (v >= hedef) clearInterval(solma);
      }, aralik);
    }
    // o an çalanı yumuşakça kıs, sonra devam et (çalan yoksa hemen)
    function kis(sure, sonra) {
      clearInterval(solma);
      if (!p || !hazir || olu || !caliyor) { sonra(); return; }
      let v = hedefSes();
      try { v = p.getVolume(); } catch (e) { /* */ }
      const adim = Math.max(.5, v / Math.max(1, sure / 50));
      solma = setInterval(() => {
        v = Math.max(0, v - adim);
        try { p.setVolume(v); } catch (e) { /* */ }
        if (v <= 0) { clearInterval(solma); sonra(); }
      }, 50);
    }
    function cal() {
      if (olu || !p || durduruldu) return;
      try { if (!sessiz) p.unMute(); p.playVideo(); } catch (e) { return; }
      if (hedef == null) sesiAc(); else try { p.setVolume(0); } catch (e) { /* hedefe varınca açılır */ }
      clearTimeout(kontrol);
      // sürpriz şarkısı sarma ya da yeniden yükleme sürerken "müziği aç" erken çıkmasın
      kontrol = setTimeout(() => { if (!caliyor && !olu && !durduruldu) ac.hidden = false; }, parca === PARCALAR.surpriz ? 14000 : 2600);
    }
    // yumuşakça kıs ve durdur (mektuptaki video oynarken)
    function durdur() {
      durduruldu = true;
      clearTimeout(kontrol); ac.hidden = true; kutu.classList.remove("goster");
      if (!p || !hazir || olu) return;
      clearInterval(solma);
      let v = 15;
      try { v = p.getVolume(); } catch (e) { /* */ }
      solma = setInterval(() => {
        v = Math.max(0, v - 1.5);
        try { p.setVolume(v); } catch (e) { /* */ }
        if (v <= 0) { clearInterval(solma); try { p.pauseVideo(); } catch (e) { /* */ } ondenYukle(PARCALAR.ikinci); }
      }, 70);
    }
    // video oynarken sıradaki şarkıyı sessizce tamponla; video bitince beklemeden başlasın
    function ondenYukle(id) {
      if (olu || !p || !hazir || parca === id) return;
      parca = id; onden = id; caliyor = false;
      try { p.mute(); p.setVolume(0); yukleVeSar(id); } catch (e) { onden = null; }
    }
    // başka bir şarkıya geç ve aynı kısık sesle, yumuşak girişle çal
    function parcaCal(id) {
      durduruldu = false;
      if (olu) return;
      istendi = true;
      if (!p || !hazir) { parca = id; return; }
      clearInterval(solma);
      try { p.setVolume(0); } catch (e) { /* */ }
      onden = null;
      if (id !== parca) {
        parca = id;
        caliyor = false;
        try { yukleVeSar(id); } catch (e) { return; }
      }
      cal();
    }
    ac.addEventListener("click", () => {
      if (olu) return;
      ac.hidden = true;
      if (!hazir) { istendi = true; return; }
      cal();
      // iOS: dokunuş iframe'e gitmeli; birazdan hâlâ çalmıyorsa küçük oynatıcıyı göster.
      setTimeout(() => { if (!caliyor && !olu && !durduruldu) kutu.classList.add("goster"); }, 1200);
    });
    $("#yt-kapat").addEventListener("click", () => { kutu.classList.remove("goster"); ac.hidden = false; });
    dugme.addEventListener("click", () => { // o an çalan şarkıyı kısar/açar
      if (!p) return;
      sessiz = !sessiz;
      if (sessiz) { p.mute(); } else { p.unMute(); if (!caliyor && !durduruldu) cal(); }
      dugme.classList.toggle("kapali", sessiz);
      dugme.setAttribute("aria-label", sessiz ? "Müziği aç" : "Müziği kapat");
    });
    return {
      yukle,
      baslat() {
        istendi = true;
        if (hazir) cal();
        else { clearTimeout(kontrol); kontrol = setTimeout(() => { if (!caliyor && !olu) ac.hidden = false; }, 5000); }
      },
      durdur,
      ikinciSarki() { parcaCal(PARCALAR.ikinci); },
      sifirla() { if (istendi) parcaCal(PARCALAR.ilk); else { durduruldu = false; parca = PARCALAR.ilk; } },
      // bir şarkı (yeniden) çalmaya başlayınca haber ver: f(videoId)
      dinle(f) { dinleyiciler.push(f); },
      // sürpriz: çalanı kıs ve sürpriz şarkısını sessizce önden yükle (dokunuşsuz geçişte gecikme olmasın)
      surprizHazirla(sure) {
        if (olu || !p || !hazir || parca === PARCALAR.surpriz) return;
        kis(sure, () => { durduruldu = false; ondenYukle(PARCALAR.surpriz); });
      },
      // sürpriz şarkısını çal; başka şarkı çalıyorsa önce kısa bir kısma
      surprizCal() {
        if (olu) return;
        surprizDeneme = 0;
        if (parca === PARCALAR.surpriz || !caliyor) { parcaCal(PARCALAR.surpriz); bekciKur(); return; }
        kis(450, () => { parcaCal(PARCALAR.surpriz); bekciKur(); });
      },
      surprizBastan() {
        if (olu || !p || !hazir || parca !== PARCALAR.surpriz) { this.surprizCal(); return; }
        try { p.seekTo(bas(parca), true); } catch (e) { /* */ }
        parcaCal(PARCALAR.surpriz);
      },
      // sürpriz şarkısı çalıyorsa başlangıç satırından bu yana geçen süre (sn), yoksa null
      surprizZamani() {
        if (!p || !hazir || olu || parca !== PARCALAR.surpriz || !caliyor || onden) return null;
        try { return p.getCurrentTime() - bas(parca); } catch (e) { return null; }
      },
      durum: () => ({ hazir, istendi, caliyor, olu, sessiz, durduruldu, parca, st: p && p.getPlayerState ? p.getPlayerState() : null, ses: p && p.getVolume ? p.getVolume() : null, zaman: p && p.getCurrentTime ? p.getCurrentTime() : null }),
    };
  })();

  /* ================= MEKTUPTAKİ VİDEO (Shorts) ================= */
  const Video = (() => {
    const ID = "dALDVVX1UNY"; // HIMYM, "Our wedding is gonna be legendary"
    let p = null, zamanlayici = null, kuruldu = false, yoklama = null, bitti = false, sonZaman = 0, tetik = null;
    const kap = $("#mektup-video");
    // Gömülü Shorts sonunda durmayıp başa dönebiliyor (bitti/0 hiç gelmiyor): sonu zamandan da yakala.
    // Sona ~0,3 sn kala ya da zaman sondan başa sıçrayınca video durur ve "bitti" akışı bir kez çalışır.
    function bitir(neden) {
      if (bitti) return;
      bitti = true; tetik = neden;
      try { p.pauseVideo(); } catch (e) { /* */ }
      clearTimeout(zamanlayici);
      zamanlayici = setTimeout(() => { zamanlayici = null; Muzik.ikinciSarki(); }, 1000); // 1 sn sonra ikinci şarkı
    }
    function yokla() {
      try {
        if (p.getPlayerState() !== 1) return;
        const d = p.getDuration(), c = p.getCurrentTime();
        if (!(d > 1)) return;
        if (bitti && c < d - 1.5 && sonZaman < d - 1.5) { // yeniden oynatılıyor: müzik dursun, akış yeniden kurulabilir
          bitti = false; clearTimeout(zamanlayici); zamanlayici = null; Muzik.durdur();
        }
        if (!bitti && (c >= d - .3 || (sonZaman > d - 1.5 && c < sonZaman - 1))) bitir(c >= d - .3 ? "zaman" : "sicrama");
        sonZaman = c;
      } catch (e) { /* */ }
    }
    function kur() {
      if (kuruldu) return;
      kuruldu = true;
      ytHazirsa(() => oynaticiKur(0));
    }
    function oynaticiKur(deneme) {
      let hazir = false;
      const vars = { playsinline: 1, rel: 0, modestbranding: 1, iv_load_policy: 3, fs: 0 };
      if (/^https?:$/.test(location.protocol)) vars.origin = location.origin;
      // iframe ağ yüzünden yarıda kalırsa (hazır olmazsa) yeniden kur; en çok iki kez
      setTimeout(() => {
        if (hazir || deneme >= 2 || !kap.querySelector("#yt-video")) return;
        try { p.destroy(); } catch (e) { /* */ }
        kap.querySelector(".video-cerceve").innerHTML = '<div id="yt-video"></div>';
        oynaticiKur(deneme + 1);
      }, 10000);
      p = new YT.Player("yt-video", {
        width: 360, height: 640, videoId: ID, playerVars: vars,
        events: {
          onReady: () => { hazir = true; },
          onStateChange: (e) => {
            if (e.data === 1) { // oynuyor: müzik kısılıp dursun
              try { if (p.getCurrentTime() < p.getDuration() - 1.5) bitti = false; } catch (err) { /* */ }
              if (bitti) return; // sonda durdurulan video kendiliğinden kıpırdadı: akışı bozma
              clearTimeout(zamanlayici); zamanlayici = null; Muzik.durdur();
              if (!yoklama) yoklama = setInterval(yokla, 100);
            } else if (e.data === 0) bitir("durum"); // YouTube "bitti"yi bildirirse de aynı akış (bir kez)
            // durdurulursa (2) bir şey yapılmaz
          },
          onError: (e) => { console.info("Video oynatılamadı (YouTube kodu " + e.data + ")."); yedek(); },
        },
      });
    }
    function yedek() { // gömme açılmazsa (ör. dosyadan açılınca) YouTube bağlantısı
      kap.querySelector(".video-cerceve").innerHTML = `<a class="video-yedek" href="https://www.youtube.com/shorts/${ID}" target="_blank" rel="noopener">▶ videoyu YouTube'da aç</a>`;
    }
    return {
      kur,
      dur() { clearTimeout(zamanlayici); zamanlayici = null; try { if (p && p.pauseVideo) p.pauseVideo(); } catch (e) { /* */ } },
      sifirla() { clearTimeout(zamanlayici); zamanlayici = null; bitti = false; sonZaman = 0; try { if (p && p.stopVideo) p.stopVideo(); } catch (e) { /* */ } },
      durum: () => ({ bitti, tetik }),
      get p() { return p; },
    };
  })();

  /* ================= SAHNELER ve GEÇİŞLER ================= */
  const sahneler = {};
  let aktifSahne = "kapak", calisanlar = [];
  const GECIS = {
    sade: () => ({ cik: [[{ opacity: 1 }, { opacity: 0 }], { duration: 300 }], gir: [[{ opacity: 0 }, { opacity: 1 }], { duration: 300 }] }),
    sis: () => ({
      cik: [[{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: "ease" }],
      gir: [[{ opacity: 0, filter: MOD === "masaustu" ? "blur(8px)" : "none" }, { opacity: 1, filter: "none" }], { duration: 1000, delay: 180, easing: E.yumusak }],
    }),
    // kamera aşağı kayar: eski sahne yukarı çıkar, yenisi alttan gelir
    asagi: () => ({
      cik: [[{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translate3d(0,-18vh,0) scale(.97)" }], { duration: 1100, easing: E.zarif }],
      gir: [[{ opacity: 0, transform: "translate3d(0,26vh,0)" }, { opacity: 1, transform: "none" }], { duration: 1400, delay: 220, easing: E.cikis }],
      bokeh: true,
    }),
    // zarfın içine dalış
    dal: (o) => ({
      koken: `${o.x}px ${o.y}px`,
      cik: [[{ opacity: 1, transform: "none" }, { opacity: 1, transform: "scale(1.6)", offset: .45 }, { opacity: 0, transform: "scale(3)" }], { duration: 1300, easing: "cubic-bezier(.55,0,.45,1)" }],
      gir: [[{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 650, easing: E.yumusak }],
    }),
    // açılan kitaptan düz kitaba: yalnız çapraz geçiş (kamera hareketi kapakta yapıldı)
    "dal-kitap": () => ({ cik: [[{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: "ease-in" }], gir: [[{ opacity: 0 }, { opacity: 1 }], { duration: 650, easing: "ease-out" }] }),
    karanlik: () => ({ cik: [[{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: "ease" }], gir: [[{ opacity: 0 }, { opacity: 1 }], { duration: 1000, delay: 700, easing: E.yumusak }] }),
  };
  function sahneGec(ad, tur = "sis", ops = {}) {
    if (ad === aktifSahne) return;
    calisanlar.splice(0).forEach((a) => { try { a.finish(); } catch (e) { /* */ } });
    const eskiAd = aktifSahne, eski = $("#sahne-" + eskiAd), yeni = $("#sahne-" + ad);
    aktifSahne = ad;
    yeni.classList.add("aktif"); yeni.scrollTop = 0;
    const g = (azHareket ? GECIS.sade : (GECIS[tur] || GECIS.sis))(ops);
    eski.style.pointerEvents = "none";
    if (g.koken) eski.style.transformOrigin = g.koken;
    const a1 = eski.animate(g.cik[0], Object.assign({ fill: "forwards" }, g.cik[1]));
    const a2 = yeni.animate(g.gir[0], Object.assign({ fill: "backwards" }, g.gir[1]));
    calisanlar.push(a1, a2);
    a1.onfinish = () => {
      if (aktifSahne !== eskiAd) eski.classList.remove("aktif");
      eski.style.pointerEvents = ""; eski.style.transformOrigin = "";
      a1.cancel();
    };
    if (g.bokeh) $(".bokeh-kap").animate([{ transform: "translate3d(0,7vh,0)" }, { transform: "none" }], { duration: 1800, easing: E.cikis });
    if (sahneler[eskiAd] && sahneler[eskiAd].cikis) sahneler[eskiAd].cikis();
    if (sahneler[ad] && sahneler[ad].giris) sahneler[ad].giris(tur);
  }

  /* ================= AÇILIŞ ================= */
  // karanlık → kravat çizilir, "Suit up." → spot yanar → kitap süzülerek iner → yaldız parlar → düğme
  const Acilis = (() => {
    const b = document.body;
    const SINIF = ["i-soz", "i-perde", "i-isik", "i-kitap", "i-parla", "i-hazir", "i-atla"];
    let zaman = [], bitti = false;
    const ekle = (...s) => b.classList.add(...s);
    function temizle() { zaman.forEach(clearTimeout); zaman = []; }
    function son() { bitti = true; Kitap.onHazirla(); }
    function oynat(kisa) {
      temizle(); bitti = false;
      b.classList.remove(...SINIF);
      if (azHareket) { ekle("i-perde", "i-isik", "i-kitap", "i-parla", "i-hazir"); Kar.spot(1); son(); return; }
      const t = kisa ? { perde: 0, isik: 150, kitap: 450, parla: 2700, hazir: 2900 } : { soz: 250, perde: 2900, isik: 3150, kitap: 3450, parla: 5700, hazir: 5950 };
      if (!kisa) zaman.push(setTimeout(() => ekle("i-soz"), t.soz));
      zaman.push(setTimeout(() => ekle("i-perde"), t.perde));
      zaman.push(setTimeout(() => { ekle("i-isik"); Kar.spot(1); }, t.isik));
      zaman.push(setTimeout(() => ekle("i-kitap"), t.kitap));
      zaman.push(setTimeout(() => ekle("i-parla"), t.parla));
      zaman.push(setTimeout(() => { ekle("i-hazir"); son(); }, t.hazir));
    }
    function atla() {
      if (bitti) return;
      const kitapVar = b.classList.contains("i-kitap");
      temizle();
      ekle("i-atla", "i-soz", "i-perde", "i-isik"); Kar.spot(1);
      if (!kitapVar) ekle("i-kitap");
      zaman.push(setTimeout(() => ekle("i-parla"), 900));
      zaman.push(setTimeout(() => { ekle("i-hazir"); son(); }, 1100));
    }
    const atlaOlay = (e) => { if (!bitti && aktifSahne === "kapak" && b.classList.contains("intro")) { if (e.type === "keydown" && !/^(Enter| |Escape)$/.test(e.key)) return; atla(); } };
    addEventListener("pointerdown", atlaOlay, true);
    addEventListener("keydown", atlaOlay, true);
    return { oynat, bitti: () => bitti };
  })();

  /* ================= 1. KAPAK ================= */
  const kap3 = $("#kitap3d-kap"), k3 = $("#kitap3d"), k3kapak = $("#k3-kapak"), kapakAlan = $(".kapak-alan");
  function kapakSifirla() {
    k3.className = "kitap3d"; k3kapak.classList.remove("acik"); kapakAlan.classList.remove("aciliyor");
    kap3.classList.remove("dal", "ortala"); kap3.style.transform = "";
    $("#sahne-kapak").classList.remove("dalis");
  }
  sahneler.kapak = {
    giris() { kapakSifirla(); document.body.classList.add("intro"); Kar.yogun(1); Acilis.oynat(true); },
    cikis() { setTimeout(() => { if (aktifSahne !== "kapak") kapakSifirla(); }, 1400); },
  };
  // açılan 3B kitabın iç sayfalarına düz kitabın ilk sayfalarının birebir kopyası konur
  function klonla(kaynak, hedef, pw) {
    $$(".klon", hedef).forEach((e) => e.remove());
    const yazi = $(".k3-ic-yazi", hedef);
    if (!kaynak) { if (yazi) yazi.style.display = ""; return; }
    if (yazi) yazi.style.display = "none";
    const k = kaynak.cloneNode(true);
    k.removeAttribute("style");
    k.className = k.className.split(/\s+/).filter((c) => c && !/^(stf|--)/.test(c)).join(" ") + " klon";
    const W = hedef.clientWidth, H = hedef.clientHeight, f = W / pw;
    k.style.cssText = `width:${pw}px;height:${(H / f).toFixed(1)}px;transform:scale(${f.toFixed(4)});--sayfa-w:${pw}px`;
    hedef.appendChild(k);
  }
  let aciliyor = false;
  async function kitabiAc() {
    if (aciliyor || !Acilis.bitti()) return;
    aciliyor = true;
    Muzik.baslat();
    Efekt.hazirla();
    kapakAlan.classList.add("aciliyor");
    Kitap.hazirla();
    const h = Kitap.acilisHedefi();
    klonla(h.sag, $("#k3-ic"), h.pw);
    klonla(h.sol, $("#k3-kapak-ic"), h.pw);
    const r0 = kap3.getBoundingClientRect();
    k3.classList.add("duz");
    await bekle(850);
    const ortala = MOD === "masaustu";
    if (ortala) kap3.classList.add("ortala");
    k3kapak.classList.add("acik");
    setTimeout(() => Efekt.sayfa(1.3), 250);
    await bekle(1350);
    // kamera dalışı: açık kitabın ilk sayfası, düz kitaptaki aynı sayfanın yerine oturur
    $("#sahne-kapak").classList.add("dalis");
    document.body.classList.remove("intro");
    Kar.spot(0);
    const s = MOD === "masaustu" ? h.rect.height / r0.height : Math.sqrt((h.rect.height / r0.height) * (h.rect.width / r0.width));
    const off = ortala ? r0.width / 2 : 0;
    const dx = (h.rect.left + h.rect.width / 2) - (r0.left + r0.width / 2) - s * off;
    const dy = (h.rect.top + h.rect.height / 2) - (r0.top + r0.height / 2);
    kap3.classList.add("dal");
    kap3.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
    await bekle(1250);
    sahneGec("kitap", "dal-kitap");
    aciliyor = false;
  }

  /* ================= 2. KİTAP ================= */
  const Kitap = (() => {
    let pf = null, kurulanMod = null, sonIndeks = 0, toplam = 0, sayfaListesi = [], olcu = { pw: 0, ph: 0 };
    const tasiyici = $("#kitap-tasiyici"), cerceve = $("#kitap-cerceve");
    const KALP = '<svg class="minik-kalp" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20c-5-3.6-8.5-6.6-8.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 8.5 2.2C20.5 13.4 17 16.4 12 20z" fill="currentColor"/></svg>';
    const BUYUT = '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const egim = (i) => [-1.6, 1.1, -.7, 1.7, -1.2, .6][i % 6];
    cerceve.insertAdjacentHTML("afterbegin", '<span class="yigin sol" aria-hidden="true"></span><span class="yigin sag" aria-hidden="true"></span>');

    function sayfa(sinif, ic, no) {
      const s = el("div", "sayfa " + sinif);
      s.appendChild(el("div", "sayfa-ic", ic));
      if (no) s.appendChild(el("div", "sayfa-no", no));
      return s;
    }
    function tutturucu(i) { // fotoğrafı sayfaya tutan şey: bant, çapraz bantlar ya da köşebentler
      const tur = i % 3;
      if (tur === 0) return `<span class="bant b${(i % 9) / 3 + 1 | 0}" style="--bant-egim:${[-3, 2, -1.5][i % 3]}deg"></span>`;
      if (tur === 1) return '<span class="bant b2 capraz sl"></span><span class="bant b1 capraz sg"></span>';
      return '<span class="kosebent ks1"></span><span class="kosebent ks2"></span><span class="kosebent ks3"></span><span class="kosebent ks4"></span>';
    }
    function gorselHTML(k, i) {
      return `<div class="gorsel-yer"><figure class="yapistirilmis" style="--egim:${egim(i)}deg">
        ${tutturucu(i)}
        <img data-src="${k.img}" width="${k.w}" height="${k.h}" alt="Kural ${k.no} ekran görüntüsü" draggable="false">
        <button class="buyut" type="button" data-buyut="${i}" aria-label="Büyüt">${BUYUT}</button>
      </figure></div>`;
    }
    const noHTML = (k) => `<div class="kural-no"><span class="kn-isaret">№</span>${k.no}</div>`;
    function notHTML(k) {
      return `<div class="kural-blok">
        <div class="kural-etiket canlan" style="--s:0"><span>Kural</span><i></i></div>
        ${noHTML(k)}
        ${k.baslik ? `<h3 class="kural-baslik canlan" style="--s:1">${kacis(k.baslik)}</h3>` : ""}
        <p class="kural-not canlan" style="--s:2">${kacis(k.not)}</p>
        ${FLEURON}
      </div>`;
    }
    const ithafHTML = () => `<span class="ithaf-ust">ithaf</span>
      <div class="ithaf-ad">${kacis(V.arayuz.ithaf_baslik)}</div>${SUS}
      <p class="ithaf-metin">${kacis(V.arayuz.ithaf_metin)}</p>
      <div class="ithaf-imza">${kacis(V.arayuz.ithaf_imza)}</div>`;
    const girisHTML = () => `<span class="ithaf-ust">${kacis(V.arayuz.kapak_ust)}</span>
      <h2 class="giris-baslik">${kacis(V.arayuz.kapak_baslik)}</h2>
      <div class="giris-alt">${kacis(V.arayuz.kapak_alt)}</div>
      <ol class="icindekiler">
        <li><span>Kurallar</span><span></span><span>1–${V.kurallar.length}</span></li>
        <li><span>Fotoğraflar</span><span></span><span>${V.fotolar.length}</span></li>
        <li><span>Pano</span><span></span><span>${kacis(V.arayuz.pano_yil)}</span></li>
        <li><span>Bir mektup</span><span></span><span>♥</span></li>
      </ol>`;
    const sonHTML = () => `${KALP}<p class="son-yazi">${kacis(V.arayuz.son_sayfa)}</p>
      <button class="dugme-ikincil" type="button" data-git="foto">${kacis(V.arayuz.son_dugme)} →</button>`;
    const kosu = (y) => `<div class="kosu"><span>${kacis(y)}</span></div>`;

    function sayfalariYap(mobil) {
      const s = [];
      const K = V.kurallar;
      if (!mobil) {
        s.push(sayfa("sol ithaf", ithafHTML()), sayfa("sag giris", girisHTML()));
        K.forEach((k, i) => {
          s.push(sayfa("sol gorsel-sayfa", kosu(V.arayuz.kapak_baslik)
            + gorselHTML(k, i).replace(/<\/div>$/, `${k.tarih ? `<span class="el-not yaz">${tarihYaz(k.tarih)}</span>` : ""}</div>`), String(i * 2 + 3)));
          s.push(sayfa("sag not-sayfa", kosu(V.arayuz.kapak_alt) + notHTML(k), String(i * 2 + 4)));
        });
        s.push(sayfa("sol son", sonHTML()), sayfa("sag forza", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20c-5-3.6-8.5-6.6-8.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 8.5 2.2C20.5 13.4 17 16.4 12 20z" fill="none" stroke="currentColor" stroke-width="1"/></svg>'));
        s[s.length - 1].insertBefore(el("div", "desen"), s[s.length - 1].firstChild);
      } else {
        s.push(sayfa("tek ithaf", ithafHTML()));
        K.forEach((k, i) => {
          const ic = `<div class="m-ust"><div class="m-no"><span class="kural-etiket">Kural</span>${noHTML(k)}</div>${k.tarih ? `<span class="el-not yaz">${tarihYaz(k.tarih)}</span>` : ""}</div>`
            + gorselHTML(k, i)
            + `<div class="m-metin">${k.baslik ? `<h3 class="kural-baslik canlan" style="--s:0">${kacis(k.baslik)}</h3>` : ""}<p class="kural-not canlan" style="--s:1">${kacis(k.not)}</p></div>`;
          s.push(sayfa("tek tek-sayfa", ic, String(i + 2)));
        });
        s.push(sayfa("tek son", sonHTML()));
      }
      return s;
    }

    // Sayfaları ekran dışında ölçüp yazıyı/görseli sığdır (ayarlar sayfanın iç kutusunda durur)
    function sigdir(sayfalar, pw, ph, mobil) {
      const olc = el("div", "olculuyor");
      olc.style.cssText = `position:fixed;left:-99999px;top:0;width:${pw}px;height:${ph}px;visibility:hidden;--sayfa-w:${pw}px`;
      document.body.appendChild(olc);
      for (const s of sayfalar) {
        s.style.cssText = `position:relative;width:${pw}px;height:${ph}px;`;
        olc.appendChild(s);
        const ic = $(".sayfa-ic", s), yer = $(".gorsel-yer", s);
        if (mobil && yer) {
          let olcek = 1;
          while (yer.clientHeight < ph * .36 && olcek > .74) { olcek -= .04; ic.style.setProperty("--olcek", olcek.toFixed(2)); }
        } else if (!yer) {
          let olcek = 1;
          while (ic.scrollHeight > ic.clientHeight + 1 && olcek > .62) { olcek -= .04; ic.style.setProperty("--olcek", olcek.toFixed(2)); }
        }
        if (yer) {
          const ust = mobil ? 26 : 30 + ($(".el-not", yer) ? 62 : 0);
          ic.style.setProperty("--img-max", Math.max(120, yer.clientHeight - ust) + "px");
          ic.style.setProperty("--img-maxw", Math.max(120, yer.clientWidth - 22) + "px");
        }
        olc.removeChild(s);
        s.style.removeProperty("position"); s.style.removeProperty("width"); s.style.removeProperty("height");
      }
      olc.remove();
    }

    function gorselleriYukle(merkez) {
      for (let i = Math.max(0, merkez - 4); i < Math.min(sayfaListesi.length, merkez + 7); i++) {
        $$("img[data-src]", sayfaListesi[i]).forEach((im) => {
          im.addEventListener("load", () => im.classList.add("yuklendi"), { once: true });
          im.src = im.dataset.src; im.removeAttribute("data-src");
          if (im.complete) im.classList.add("yuklendi");
        });
      }
    }
    // açık duran sayfaların yazıları belirir (bir kez görülen sayfa açık kalır)
    function gorunur(i) {
      const mobil = kurulanMod === "mobil";
      const ilk = mobil ? i : i - (i % 2);
      const son = mobil ? i : ilk + 1;
      for (let j = ilk; j <= son; j++) if (sayfaListesi[j]) sayfaListesi[j].classList.add("gor");
    }

    function sayacYaz(i) {
      const mobil = kurulanMod === "mobil";
      let yazi;
      const n = V.kurallar.length;
      let kural = 0;
      if (mobil) {
        kural = Math.min(n, i);
        yazi = i === 0 ? "İthaf" : i <= n ? `Kural ${i} / ${n}` : "Son";
      } else {
        const sol = i - (i % 2);
        kural = Math.min(n, sol / 2);
        yazi = sol === 0 ? "Önsöz" : sol <= n * 2 ? `Kural ${sol / 2} / ${n}` : "Son";
      }
      $("#sayac").textContent = yazi;
      $("#ilerleme").style.setProperty("--ilerleme", (toplam > 1 ? i / (toplam - (mobil ? 1 : 2)) : 0).toFixed(3));
      $("#onceki").disabled = i <= 0;
      $("#sonraki").disabled = mobil ? i >= toplam - 1 : i >= toplam - 2;
      const p = Math.max(0, Math.min(1, toplam > 1 ? i / (toplam - 1) : 0));
      cerceve.style.setProperty("--sol-k", (1 + p * 6).toFixed(1) + "px");
      cerceve.style.setProperty("--sag-k", (1 + (1 - p) * 6).toFixed(1) + "px");
      return kural;
    }

    function kur() {
      const mobil = MOD === "mobil";
      if (pf) { sonIndeks = pf.getCurrentPageIndex(); try { pf.destroy(); } catch (e) { /* */ } pf = null; }
      // mod değişince aynı kurala denk gelen sayfaya git
      let baslangic = 0;
      if (kurulanMod && kurulanMod !== MOD) {
        const kural = kurulanMod === "mobil" ? sonIndeks : Math.floor(sonIndeks / 2);
        baslangic = mobil ? kural : kural * 2;
      } else baslangic = sonIndeks;
      kurulanMod = MOD;
      tasiyici.innerHTML = "";
      const kok = el("div", "kitap-kok");
      tasiyici.appendChild(kok);

      const alanW = innerWidth, alanH = innerHeight - (mobil ? 66 : 76);
      let pw, ph;
      if (mobil) {
        pw = Math.min(alanW - 34, 470);
        ph = Math.min(alanH - 34, Math.round(pw * 1.72));
      } else {
        ph = Math.min(alanH - 60, 820);
        pw = ph * .72;
        if (pw * 2 > alanW - 150) { pw = (alanW - 150) / 2; ph = pw / .72; }
      }
      pw = Math.floor(pw); ph = Math.floor(ph);
      olcu = { pw, ph };
      tasiyici.style.setProperty("--sayfa-w", pw + "px");
      tasiyici.style.width = (mobil ? pw : pw * 2) + "px";
      tasiyici.style.height = ph + "px";

      const sayfalar = sayfalariYap(mobil);
      sigdir(sayfalar, pw, ph, mobil);
      sayfalar.forEach((s) => kok.appendChild(s));
      sayfaListesi = sayfalar;
      toplam = sayfalar.length;
      baslangic = Math.max(0, Math.min(baslangic, toplam - 1));

      pf = new St.PageFlip(kok, {
        width: pw, height: ph, size: "fixed",
        usePortrait: mobil, showCover: false, autoSize: true,
        drawShadow: true, maxShadowOpacity: .45,
        flippingTime: azHareket ? 380 : 1050,
        mobileScrollSupport: false, swipeDistance: 22,
        showPageCorners: inceIsaretci, clickEventForward: true,
        startPage: baslangic,
      });
      pf.loadFromHTML(sayfalar);
      pf.on("flip", (e) => { sayacYaz(e.data); gorselleriYukle(e.data); gorunur(e.data); if (e.data > 0) $("#kaydir-ipucu").classList.add("gizli"); });
      pf.on("changeState", (e) => {
        if (e.data === "flipping" || e.data === "user_fold") gorselleriYukle(pf.getCurrentPageIndex());
        if (e.data === "flipping") Efekt.sayfa();
      });
      gorselleriYukle(baslangic);
      sayacYaz(baslangic);
      gorunur(baslangic);
    }

    // tıklamalar (sayfa içindeki düğmeler)
    tasiyici.addEventListener("click", (e) => {
      const b = e.target.closest("[data-buyut]");
      if (b) { const k = V.kurallar[+b.dataset.buyut]; Buyutec.ac(k.img, `Kural #${k.no}${k.baslik ? " · " + k.baslik : ""}`); return; }
      const g = e.target.closest("[data-git]");
      if (g) sahneGec(g.dataset.git, "asagi");
    });
    $("#onceki").addEventListener("click", () => pf && pf.flipPrev("top"));
    $("#sonraki").addEventListener("click", () => pf && pf.flipNext("top"));
    $("#atla-foto").addEventListener("click", () => sahneGec("foto", "asagi"));
    addEventListener("keydown", (e) => {
      if (aktifSahne !== "kitap" || !pf || !$("#buyutec").hidden) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); pf.flipNext("top"); }
      if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); pf.flipPrev("top"); }
    });

    // fare paralaksı (yalnız bilgisayar)
    let hx = 0, hy = 0, x = 0, y = 0, dongu = false;
    const bokeh = $(".bokeh");
    function paralaks() {
      x += (hx - x) * .06; y += (hy - y) * .06;
      cerceve.style.setProperty("--ry", (x * 2.2).toFixed(3) + "deg");
      cerceve.style.setProperty("--rx", (-y * 1.6).toFixed(3) + "deg");
      bokeh.style.transform = `translate3d(${(-x * 14).toFixed(1)}px, ${(-y * 10).toFixed(1)}px, 0)`;
      if (Math.abs(hx - x) > .001 || Math.abs(hy - y) > .001) requestAnimationFrame(paralaks); else dongu = false;
    }
    if (inceIsaretci && !azHareket) {
      $("#sahne-kitap").addEventListener("mousemove", (e) => {
        if (MOD !== "masaustu" || e.buttons) return;
        hx = e.clientX / innerWidth * 2 - 1; hy = e.clientY / innerHeight * 2 - 1;
        if (!dongu) { dongu = true; requestAnimationFrame(paralaks); }
      });
    }

    let onHazirZaman = null;
    return {
      hazirla() { if (!pf || kurulanMod !== MOD) kur(); },
      // açılış bitince boşta kitabı önceden kur (kitabı aç'a basınca takılmasın)
      onHazirla() {
        clearTimeout(onHazirZaman);
        onHazirZaman = setTimeout(() => { if (aktifSahne === "kapak" && !aciliyor && (!pf || kurulanMod !== MOD)) kur(); }, 600);
      },
      // 3B kitabın açıldığında oturacağı yer: bilgisayarda sağ sayfa, telefonda tek sayfa
      acilisHedefi() {
        const r = tasiyici.getBoundingClientRect(), mobil = kurulanMod === "mobil";
        const i = pf ? pf.getCurrentPageIndex() : 0;
        if (mobil) return { rect: r, sag: sayfaListesi[i], sol: null, pw: olcu.pw };
        const sol = i - (i % 2);
        return { rect: { left: r.left + olcu.pw, top: r.top, width: olcu.pw, height: olcu.ph }, sag: sayfaListesi[sol + 1], sol: sayfaListesi[sol], pw: olcu.pw };
      },
      yenidenKur() { if (pf || kurulanMod) kur(); },
      sonaGit() { if (!pf) kur(); pf.turnToPage(toplam - 1); sayacYaz(toplam - 1); gorselleriYukle(toplam - 1); gorunur(toplam - 1); },
      sayfaya(i) { if (!pf) kur(); pf.turnToPage(i); sayacYaz(i); gorselleriYukle(i); gorunur(i); },
      basaGit() { if (pf) { pf.turnToPage(0); sayacYaz(0); gorselleriYukle(0); gorunur(0); } },
    };
  })();

  /* ================= BÜYÜTEÇ ================= */
  const Buyutec = (() => {
    const kutu = $("#buyutec"), img = $("#buyutec-img"), yazi = $("#buyutec-yazi");
    let onceki = null;
    function kapat() {
      kutu.classList.remove("acik");
      setTimeout(() => { kutu.hidden = true; img.removeAttribute("src"); kutu.classList.remove("bilet"); }, 400);
      if (onceki) onceki.focus({ preventScroll: true });
    }
    kutu.addEventListener("click", (e) => { if (e.target === kutu || e.target.closest(".buyutec-kapat")) kapat(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !kutu.hidden) kapat(); });
    return {
      ac(src, metin, sinif) {
        onceki = document.activeElement;
        kutu.classList.toggle("bilet", sinif === "bilet");
        img.src = src; img.alt = metin || ""; yazi.textContent = sinif === "bilet" ? "" : (metin || "");
        kutu.hidden = false; void kutu.offsetWidth; kutu.classList.add("acik");
        $("#buyutec-kapat").focus({ preventScroll: true });
      },
    };
  })();

  /* ================= 3. FOTOĞRAFLAR ================= */
  const ilkCumle = (t) => {
    const m = String(t).match(/^.+?[.!?…](?=\s|$)/);
    return m ? m[0] : t;
  };
  const Fotolar = (() => {
    const kap = $("#ipler"), sahne = $("#sahne-foto");
    let kurulanMod = null, gozlemci = null, zamanlar = [];
    function egri(t, w, sarkma, ust) { // ikinci dereceden Bezier: (0,ust) (w/2, ust+2*sarkma) (w,ust)
      const x = w * t, y = ust + 2 * sarkma * 2 * t * (1 - t);
      return { x, y };
    }
    function kur() {
      kurulanMod = MOD;
      kap.innerHTML = "";
      const mobil = MOD === "mobil";
      const W = kap.clientWidth || Math.min(1340, innerWidth * .94);
      const satirBasi = mobil ? 1 : 6;
      const pw = mobil ? Math.min(W * .8, 330) : Math.min(196, (W / satirBasi) * .78);
      const sarkma = mobil ? 14 : 28, ust = 18;
      const F = V.fotolar;
      for (let s = 0; s < Math.ceil(F.length / satirBasi); s++) {
        const satir = el("div", "ip-satir");
        const grup = F.slice(s * satirBasi, s * satirBasi + satirBasi);
        const fotoY = pw * 1.25 + 9 + (mobil ? 92 : 78);
        satir.style.height = (ust + sarkma * 2 + fotoY + (mobil ? 34 : 22)) + "px";
        const svg = `<svg class="ip" height="${ust + sarkma * 2 + 10}" viewBox="0 0 ${W} ${ust + sarkma * 2 + 10}" preserveAspectRatio="none"><path d="M0 ${ust} Q ${W / 2} ${ust + sarkma * 4} ${W} ${ust}"/><path class="ip-ikinci" d="M0 ${ust + 2} Q ${W / 2} ${ust + sarkma * 4 - 6} ${W} ${ust + 3}"/></svg>`;
        satir.insertAdjacentHTML("beforeend", svg);
        const ampulSay = mobil ? 7 : 22;
        for (let a = 0; a < ampulSay; a++) {
          const t = (a + .5) / ampulSay, p = egri(t, W, sarkma, ust);
          const b = el("span", "ampul" + (a % 4 === 2 ? " pembe" : ""));
          b.style.left = p.x + "px"; b.style.top = p.y + "px";
          b.style.setProperty("--gec", (t * (mobil ? .5 : .9) + Math.random() * .08).toFixed(2) + "s");
          b.style.animationDuration = ".7s, " + (2.4 + Math.random() * 2).toFixed(2) + "s";
          satir.appendChild(b);
        }
        grup.forEach((f, i) => {
          const t = mobil ? .5 : (i + .5) / satirBasi;
          const p = egri(t, W, sarkma, ust);
          const r = mobil ? [-2.2, 1.8, -1.2, 2.4][(s) % 4] : [-3, 2, -1.5, 3.2, -2.4, 1.4][(i + s) % 6];
          const kapEl = el("div", "polaroid-kap");
          kapEl.style.cssText = `left:${p.x}px;top:${p.y - 6}px;--pw:${pw}px;--r:${r}deg;--pfs:${mobil ? "1.3rem" : "1.06rem"}`;
          const indeks = s * satirBasi + i;
          kapEl.innerHTML = `<div class="sallanan" style="--sure:${(5 + Math.random() * 2.5).toFixed(2)}s;--gecikme:${(-Math.random() * 5).toFixed(2)}s">
            <span class="mandal"></span>
            <button class="polaroid" type="button" data-foto="${indeks}" aria-label="Fotoğraf ${f.no}">
              <div class="foto"><img src="${f.img}" alt="" loading="lazy" style="object-position:${f.poz}" draggable="false"></div>
              <figcaption><span>${kacis(ilkCumle(f.not))}</span>${ilkCumle(f.not).length < f.not.length || f.not.length > 95 ? '<i class="devam">devamı ♥</i>' : ""}</figcaption>
            </button></div>`;
          satir.appendChild(kapEl);
        });
        kap.appendChild(satir);
      }
      if (gozlemci) gozlemci.disconnect();
    }
    kap.addEventListener("click", (e) => {
      const b = e.target.closest("[data-foto]");
      if (b) { const f = V.fotolar[+b.dataset.foto]; Buyutec.ac(f.img, f.not); }
    });
    $("#panoya-gec").addEventListener("click", () => sahneGec("pano", "asagi"));
    function goster(tur) {
      zamanlar.forEach(clearTimeout); zamanlar = [];
      const ogeler = $$(".polaroid-kap", kap), satirlar = $$(".ip-satir", kap);
      const bas = tur === "asagi" ? 700 : 250;
      zamanlar.push(setTimeout(() => sahne.classList.add("isiklar-yandi"), bas));
      if (MOD === "mobil") {
        gozlemci = new IntersectionObserver((girdiler) => {
          girdiler.forEach((g) => {
            if (!g.isIntersecting) return;
            const satir = g.target.closest(".ip-satir");
            satir.classList.add("yanik");
            const o = g.target;
            zamanlar.push(setTimeout(() => o.classList.add("asili"), azHareket ? 0 : 420));
            gozlemci.unobserve(o);
          });
        }, { root: sahne, threshold: .18 });
        zamanlar.push(setTimeout(() => ogeler.forEach((o) => gozlemci.observe(o)), bas));
      } else {
        satirlar.forEach((s, i) => zamanlar.push(setTimeout(() => s.classList.add("yanik"), bas + i * 350)));
        ogeler.forEach((o, i) => zamanlar.push(setTimeout(() => o.classList.add("asili"), azHareket ? 0 : bas + 900 + i * 150)));
      }
    }
    return {
      giris(tur) { if (kurulanMod !== MOD || !kap.children.length) kur(); requestAnimationFrame(() => goster(tur)); },
      cikis() {
        zamanlar.forEach(clearTimeout); zamanlar = [];
        setTimeout(() => { if (aktifSahne === "foto") return; sahne.classList.remove("isiklar-yandi"); $$(".polaroid-kap", kap).forEach((o) => o.classList.remove("asili")); $$(".ip-satir", kap).forEach((o) => o.classList.remove("yanik")); }, 1300);
      },
      yenidenKur() { if (kurulanMod) { kur(); if (aktifSahne === "foto") goster(); } },
    };
  })();
  sahneler.foto = Fotolar;

  /* ================= 4. PANO ================= */
  const Pano = (() => {
    const notlar = $("#pano-notlar"), pano = $("#pano"), zarf = $("#zarf-kucuk");
    // bilgisayarda yerleşim (yüzde): x, y, genişlik, eğim
    const YER = [
      [3.5, 23, 180, -4], [20, 26, 250, 2], [66.5, 22, 170, 5], [41.5, 25, 250, -3],
      [2.5, 59, 235, 3], [79, 60, 180, -5], [22, 67, 250, -2], [62, 70, 160, 4], [84, 27, 0, 3],
    ];
    const PIN = ["#c0283f", "#d8b36a", "#3e6e8e", "#c0283f", "#6b8f71", "#d8b36a", "#c0283f", "#8a5aa0", "#d8b36a"];
    const KALP = '<svg viewBox="0 0 24 24"><path d="M12 21c-5.4-3.9-9.2-7.2-9.2-11.1a4.7 4.7 0 0 1 9.2-1.6 4.7 4.7 0 0 1 9.2 1.6c0 3.9-3.8 7.2-9.2 11.1z" fill="currentColor"/></svg>';
    const YILDIZ = '<svg viewBox="0 0 24 24"><path d="M12 2l2.6 6.9 7.4.4-5.8 4.6 2 7.1L12 17l-6.2 4 2-7.1L2 9.3l7.4-.4z" fill="currentColor"/></svg>';
    const DAL = `<svg viewBox="0 0 160 70"><g stroke="#2f5a3e" stroke-width="2" stroke-linecap="round" fill="none"><path d="M6 52 C50 40 100 34 154 18"/>${Array.from({ length: 16 }, (_, i) => { const x = 14 + i * 8.6, y = 50 - i * 2.05; return `<path d="M${x} ${y} l-6 -11 M${x} ${y} l7 9"/>`; }).join("")}</g><g fill="#a8243a"><circle cx="40" cy="50" r="4.5"/><circle cx="48" cy="55" r="4"/><circle cx="35" cy="57" r="3.6"/></g><g fill="#fff" opacity=".5"><circle cx="39" cy="48.6" r="1.2"/><circle cx="47" cy="53.6" r="1"/></g></svg>`;
    let kuruldu = false, zamanlar = [];
    function kur() {
      kuruldu = true;
      notlar.innerHTML = "";
      V.pano.forEach((n, i) => {
        const y = YER[i % YER.length];
        const d = el("div", "pnot " + (n.tur === "polaroid" ? "polaroid-not" : n.tur));
        const w = n.tur === "polaroid" ? 150 : y[2];
        d.style.cssText = `--x:${y[0]}%;--y:${y[1]}%;--w:${w}px;--r:${y[3]}deg;--pin:${PIN[i % PIN.length]}`;
        const ic = n.tur === "polaroid"
          ? `<div class="pnot-ic"><img src="${V.fotolar[10] ? V.fotolar[10].img : ""}" alt=""><span>${kacis(n.not)}</span></div>`
          : `<div class="pnot-ic">${kacis(n.not)}</div>`;
        d.innerHTML = `<span class="raptiye"></span>${ic}`;
        notlar.appendChild(d);
      });
      const sus = [
        ["kalp", KALP, "left:63%;top:50%;transform:rotate(-12deg)"],
        ["kalp k-pembe", KALP, "left:15%;top:49%;transform:rotate(14deg)"],
        ["kalp k-pembe", KALP, "left:47%;top:86%;transform:rotate(-8deg)"],
        ["yildiz mobil-de", YILDIZ, "left:93%;top:80%"],
        ["yildiz", YILDIZ, "left:2.5%;top:88%;transform:rotate(18deg)"],
        ["dal", DAL, "left:-1%;top:4%;transform:rotate(-14deg)"],
        ["dal", DAL, "right:-1%;top:3%;transform:scaleX(-1) rotate(-14deg)"],
      ];
      $$(".susleme", pano).forEach((s) => s.remove());
      sus.forEach(([s, svg, stil]) => { const e = el("span", "susleme " + s, svg); e.style.cssText += stil; pano.appendChild(e); });
      // üstte ışık zinciri
      const isik = $("#pano-isiklar");
      isik.innerHTML = '<svg viewBox="0 0 1000 70" preserveAspectRatio="none"><path d="M0 8 Q 250 60 500 18 T 1000 8" fill="none" stroke="#3a2a1c" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>';
      for (let a = 0; a < 18; a++) {
        const t = (a + .5) / 18;
        const x = t * 100;
        const yy = t < .5 ? (1 - Math.pow(Math.abs(t - .25) * 4, 2)) * 26 + 9 : (1 - Math.pow(Math.abs(t - .75) * 4, 2)) * -6 + 12;
        const b = el("span", "ampul" + (a % 3 === 1 ? " pembe" : ""));
        b.style.left = x + "%"; b.style.top = yy + "px";
        b.style.setProperty("--gec", (t * .9).toFixed(2) + "s");
        b.style.animationDuration = ".7s, " + (2.4 + Math.random() * 2).toFixed(2) + "s";
        isik.appendChild(b);
      }
    }
    function goster(tur) {
      zamanlar.forEach(clearTimeout); zamanlar = [];
      const ogeler = $$(".pnot", notlar), isik = $("#pano-isiklar");
      ogeler.forEach((o) => { o.classList.remove("takili"); o.classList.add("hazir"); });
      pano.classList.remove("susleme-acik", "yanik"); isik.classList.remove("yanik"); zarf.classList.remove("gorunur");
      const adim = azHareket ? 30 : 430, bas = tur === "asagi" ? 900 : 400;
      zamanlar.push(setTimeout(() => { isik.classList.add("yanik"); pano.classList.add("yanik"); }, bas));
      ogeler.forEach((o, i) => zamanlar.push(setTimeout(() => { o.classList.remove("hazir"); o.classList.add("takili"); }, bas + 900 + i * adim)));
      zamanlar.push(setTimeout(() => pano.classList.add("susleme-acik"), bas + 600 + ogeler.length * adim * .5));
      zamanlar.push(setTimeout(() => zarf.classList.add("gorunur"), bas + 1200 + ogeler.length * adim + 300));
    }
    zarf.addEventListener("click", () => {
      const r = zarf.getBoundingClientRect();
      sahneGec("kart", "dal", { x: r.left + r.width / 2, y: r.top + r.height / 2 });
    });
    return {
      giris(tur) { if (!kuruldu) kur(); requestAnimationFrame(() => goster(tur)); },
      cikis() { zamanlar.forEach(clearTimeout); zamanlar = []; },
    };
  })();
  sahneler.pano = Pano;

  /* ================= KUTLAMA: konfeti + havai fişek ================= */
  const Konfeti = (() => {
    const c = $("#konfeti"), ctx = c.getContext("2d");
    let parca = [], roket = [], kivilcim = [], calis = false, dpr = 1, papatyaResim = null;
    function papatyaCiz() { // bir kez çizilir, sonra resim olarak kullanılır
      const r = document.createElement("canvas"); r.width = r.height = 96;
      const x = r.getContext("2d"); x.translate(48, 48);
      for (let i = 0; i < 16; i++) {
        x.save(); x.rotate(i / 16 * Math.PI * 2 + (i % 2) * .06);
        const g = x.createLinearGradient(0, 0, 0, -44); g.addColorStop(0, "#efe6d6"); g.addColorStop(.35, "#fffdf8"); g.addColorStop(1, "#ffffff");
        x.fillStyle = g; x.beginPath(); x.ellipse(0, -25, 6.4, 19, 0, 0, Math.PI * 2); x.fill();
        x.strokeStyle = "rgba(160,140,110,.35)"; x.lineWidth = .8; x.stroke(); x.restore();
      }
      const m = x.createRadialGradient(-3, -3, 1, 0, 0, 13); m.addColorStop(0, "#ffe27a"); m.addColorStop(.6, "#f2b52e"); m.addColorStop(1, "#c98612");
      x.fillStyle = m; x.beginPath(); x.arc(0, 0, 12.5, 0, Math.PI * 2); x.fill();
      x.fillStyle = "rgba(150,90,10,.45)";
      for (let i = 0; i < 26; i++) { const a = i * 2.4, d = Math.sqrt(i / 26) * 10; x.beginPath(); x.arc(Math.cos(a) * d, Math.sin(a) * d, .9, 0, 7); x.fill(); }
      return r;
    }
    const RENK = ["#d8b36a", "#f3dca2", "#e9a7ae", "#a8243a", "#f7f0e3", "#c99a4c"];
    const ISIK = [["#f6c75a", "#e09a2c"], ["#f07a92", "#c8304e"], ["#ffe9b0", "#d8a640"], ["#e65a74", "#a8243a"], ["#f9d98a", "#e0607a"]];
    function boyut() { dpr = Math.min(devicePixelRatio || 1, 2); c.width = innerWidth * dpr; c.height = innerHeight * dpr; }
    function ekle(n, gecikmeMax) {
      for (let i = 0; i < n; i++) {
        const kalp = Math.random() < .22;
        parca.push({
          x: Math.random() * c.width, y: -20 * dpr - Math.random() * c.height * .25,
          vy: (.9 + Math.random() * 1.5) * dpr, vx: (Math.random() - .5) * .8 * dpr,
          boy: (kalp ? 7 + Math.random() * 6 : 4 + Math.random() * 5) * dpr,
          aci: Math.random() * 6.28, don: (Math.random() - .5) * .08, faz: Math.random() * 6.28,
          renk: kalp ? (Math.random() < .5 ? "#a8243a" : "#e9a7ae") : RENK[(Math.random() * RENK.length) | 0],
          kalp, bekle: Math.random() * gecikmeMax, omur: 1,
        });
      }
    }
    function kalpCiz(s) {
      ctx.beginPath();
      ctx.moveTo(0, s * .35);
      ctx.bezierCurveTo(-s, -s * .25, -s * .45, -s * .95, 0, -s * .4);
      ctx.bezierCurveTo(s * .45, -s * .95, s, -s * .25, 0, s * .35);
      ctx.fill();
    }
    function roketAt(gecikme) {
      const H = c.height, W = c.width, hedefY = H * (.12 + Math.random() * .28), T = 58 + Math.random() * 16; // ~1-1.2 sn'de tepeye
      const g = 2 * (H + 10 * dpr - hedefY) / (T * T);
      // bilgisayarda mektubun iki yanında, telefonda her yerde
      const x = innerWidth >= 760 ? (Math.random() < .5 ? W * (.05 + Math.random() * .17) : W * (.78 + Math.random() * .17)) : W * (.15 + Math.random() * .7);
      roket.push({ x, y: H + 10 * dpr, vx: (Math.random() - .5) * .9 * dpr, vy: -g * T, g, bekle: gecikme, iz: [] });
    }
    function patla(r) {
      const [ic, dis] = ISIK[(Math.random() * ISIK.length) | 0];
      const n = innerWidth < 760 ? 46 : 70, kalpMi = Math.random() < .3;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * .1;
        let h = (1.6 + Math.random() * 2.1) * dpr;
        let vx = Math.cos(a) * h, vy = Math.sin(a) * h;
        if (kalpMi) { // kalp biçimli patlama
          const t = a, kx = 16 * Math.pow(Math.sin(t), 3), ky = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          vx = kx * .2 * dpr; vy = ky * .2 * dpr;
        }
        kivilcim.push({ x: r.x, y: r.y, px: r.x, py: r.y, vx, vy, o: 1, d: .011 + Math.random() * .008, renk: Math.random() < .5 ? ic : dis });
      }
    }
    let onceki = 0;
    function kare(t) {
      const dt = Math.min(50, t - (onceki || t)) / 16.7; onceki = t;
      ctx.clearRect(0, 0, c.width, c.height);
      parca = parca.filter((p) => p.y < c.height + 30 * dpr && p.omur > 0);
      for (const p of parca) {
        if (p.bekle > 0) { p.bekle -= dt * 16.7; continue; }
        p.faz += .05 * dt; p.aci += p.don * dt;
        p.x += (p.vx + Math.sin(p.faz) * .6 * dpr) * dt; p.y += p.vy * dt;
        if (p.y > c.height * .8) p.omur -= .012 * dt;
        ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, p.omur)) * .92;
        ctx.translate(p.x, p.y); ctx.rotate(p.aci); ctx.fillStyle = p.renk;
        if (p.kalp) kalpCiz(p.boy);
        else if (p.papatya) { const s = p.boy; ctx.drawImage(papatyaResim, -s / 2, -s / 2, s, s); }
        else if (p.yaprak) { ctx.scale(1, Math.abs(Math.cos(p.faz * .9)) * .7 + .3); ctx.beginPath(); ctx.ellipse(0, 0, p.boy * .28, p.boy, 0, 0, Math.PI * 2); ctx.fill(); }
        else { ctx.scale(1, Math.abs(Math.cos(p.faz * 1.3)) * .8 + .2); ctx.fillRect(-p.boy / 2, -p.boy / 4, p.boy, p.boy / 2); }
        ctx.restore();
      }
      roket = roket.filter((r) => {
        if (r.bekle > 0) { r.bekle -= dt * 16.7; return true; }
        r.iz.push([r.x, r.y]); if (r.iz.length > 7) r.iz.shift();
        r.x += r.vx * dt; r.y += r.vy * dt; r.vy += r.g * dt;
        ctx.strokeStyle = "rgba(255,226,170,.8)"; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.moveTo(r.iz[0][0], r.iz[0][1]); ctx.lineTo(r.x, r.y); ctx.stroke();
        ctx.fillStyle = "#fff4dc"; ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(r.x, r.y, 1.8 * dpr, 0, 6.29); ctx.fill();
        if (r.vy >= -.6 * dpr) { patla(r); return false; }
        return true;
      });
      kivilcim = kivilcim.filter((k) => k.o > 0);
      for (const k of kivilcim) {
        k.px = k.x; k.py = k.y;
        k.vx *= Math.pow(.975, dt); k.vy = k.vy * Math.pow(.975, dt) + .028 * dpr * dt;
        k.x += k.vx * dt; k.y += k.vy * dt; k.o -= k.d * dt;
        ctx.globalAlpha = Math.max(0, Math.min(1, k.o * 1.3)); ctx.strokeStyle = k.renk; ctx.lineWidth = 2.2 * dpr; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(k.px - k.vx * 3, k.py - k.vy * 3); ctx.lineTo(k.x, k.y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (parca.length || roket.length || kivilcim.length) requestAnimationFrame(kare); else { calis = false; ctx.clearRect(0, 0, c.width, c.height); }
    }
    function dongu() { if (!calis) { calis = true; onceki = 0; requestAnimationFrame(kare); } }
    return {
      patlat() {
        if (azHareket) return;
        boyut();
        const n = innerWidth < 760 ? 80 : 140;
        ekle(n, 2600);
        setTimeout(() => ekle(Math.round(n * .35), 2000), 2800);
        dongu();
      },
      havaiFisek(buyuk) {
        if (azHareket) return;
        boyut();
        const n = buyuk ? 9 : 4;
        for (let i = 0; i < n; i++) roketAt(i * (buyuk ? 420 : 560) + Math.random() * 200);
        dongu();
      },
      // papatyalar ve beyaz yapraklar, yavaşça süzülür
      papatya(n) {
        if (azHareket) return;
        boyut();
        if (!papatyaResim) papatyaResim = papatyaCiz();
        for (let i = 0; i < n; i++) {
          const butun = i % 4 === 0;
          parca.push({
            x: Math.random() * c.width, y: -30 * dpr - Math.random() * c.height * .3,
            vy: (.45 + Math.random() * .7) * dpr, vx: (Math.random() - .5) * .5 * dpr,
            boy: (butun ? 20 + Math.random() * 14 : 6 + Math.random() * 4) * dpr,
            aci: Math.random() * 6.28, don: (Math.random() - .5) * (butun ? .025 : .06), faz: Math.random() * 6.28,
            renk: "#fffaf0", papatya: butun, yaprak: !butun, bekle: Math.random() * 5200, omur: 1,
          });
        }
        dongu();
      },
      boyut,
    };
  })();

  /* ================= 2027 GERİ SAYIM ================= */
  const Yilbasi = (() => {
    const kutu = $("#yilbasi");
    const HEDEF = new Date(2027, 0, 1, 0, 0, 0).getTime();
    const yil = V.arayuz.pano_yil || "2027";
    let t = null, durum = null, gorundu = false;
    const iki = (n) => String(n).padStart(2, "0");
    function yaz() {
      const kalan = HEDEF - Date.now();
      if (kalan <= 0) {
        if (durum !== "geldi") {
          const ilk = durum === "sayiyor";
          durum = "geldi";
          kutu.innerHTML = `<span class="yb-ust">${kacis(V.arayuz.pano_baslik || "")}</span><b class="yb-yil">${kacis(yil)}</b>`;
          kutu.setAttribute("aria-label", `${V.arayuz.pano_baslik} ${yil}`);
          if (ilk || gorundu) Konfeti.havaiFisek(true);
        }
        return;
      }
      const s = Math.floor(kalan / 1000);
      const deger = [Math.floor(s / 86400), iki(Math.floor(s / 3600) % 24), iki(Math.floor(s / 60) % 60), iki(s % 60)];
      if (durum !== "sayiyor") {
        durum = "sayiyor";
        kutu.innerHTML = `<span class="yb-ust">${kacis(yil)}'ye</span><div class="yb-sayac">${["gün", "saat", "dakika", "saniye"].map((a) => `<span><b>0</b><small>${a}</small></span>`).join("")}</div>`;
      }
      $$("b", kutu).forEach((b, i) => { if (b.textContent !== String(deger[i])) b.textContent = deger[i]; });
    }
    function kutla() { Konfeti.havaiFisek(durum === "geldi"); }
    kutu.addEventListener("click", kutla);
    kutu.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); kutla(); } });
    return {
      basla() { yaz(); clearInterval(t); t = setInterval(yaz, 1000); },
      dur() { clearInterval(t); },
      gorundu() { if (gorundu) return; gorundu = true; Konfeti.havaiFisek(durum === "geldi"); },
      sifirla() { gorundu = false; },
    };
  })();

  /* ================= 5. KART ================= */
  sahneler.kart = (() => {
    const zarf = $("#zarf"), kap = $("#mektup-kap"), ipucu = $("#zarf-ipucu"), mektup = $("#mektup");
    let acildi = false, zamanlar = [], gozlemci = null, dogrudanAcik = false;
    // her paragrafın kelimelerine satırına göre gecikme ver: satır satır, soldan sağa yazılır
    function satirlariHazirla() {
      $$("#mektup-metin p").forEach((p) => {
        let ust = -1e9, satir = -1, j = 0;
        $$(".k", p).forEach((k) => {
          if (k.offsetTop > ust + 4) { satir++; ust = k.offsetTop; j = 0; }
          k.style.transitionDelay = (satir * .26 + j * .02).toFixed(3) + "s";
          j++;
        });
      });
    }
    function gozlemle() {
      if (gozlemci) gozlemci.disconnect();
      gozlemci = new IntersectionObserver((girdiler) => {
        girdiler.forEach((g) => {
          if (!g.isIntersecting) return;
          g.target.classList.add("gor");
          if (g.target.id === "yilbasi") setTimeout(() => Yilbasi.gorundu(), 500);
          gozlemci.unobserve(g.target);
        });
      }, { root: mektup, threshold: .12, rootMargin: "0px 0px -6% 0px" });
      $$("#mektup-metin p, .mektup-imza, .mektup-video, .yilbasi, .indir-alan, .mektup-dugmeler", kap).forEach((e) => gozlemci.observe(e));
    }
    async function ac() {
      if (acildi) return;
      acildi = true;
      zamanlar.forEach(clearTimeout); zamanlar = [];
      ipucu.classList.remove("gorunur");
      Efekt.hazirla();
      zarf.classList.add("kiriliyor"); Efekt.catlak();
      await bekle(360);
      zarf.classList.add("kirik");
      await bekle(420);
      zarf.classList.add("acik");
      await bekle(1900);
      zarf.classList.add("gidiyor");
      await bekle(500);
      kap.classList.add("gorunur");
      await bekle(1500);
      kap.classList.add("acik");
      await bekle(500);
      if (!acildi) return;
      satirlariHazirla();
      sondaMi();
      kap.classList.add("yazili");
      setTimeout(gozlemle, azHareket ? 0 : 500);
      Kar.yogun(1.5);
      Konfeti.patlat();
    }
    zarf.addEventListener("click", ac);
    // mektubun altında devamı varsa alt kenar hafifçe solar
    const sondaMi = () => mektup.classList.toggle("sonda", mektup.scrollTop + mektup.clientHeight >= mektup.scrollHeight - 24);
    mektup.addEventListener("scroll", sondaMi, { passive: true });
    zarf.setAttribute("role", "button"); zarf.tabIndex = 0;
    zarf.setAttribute("aria-label", "Mührü kır, zarfı aç");
    zarf.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ac(); } });
    function sifirla() {
      acildi = false;
      zamanlar.forEach(clearTimeout); zamanlar = [];
      if (gozlemci) gozlemci.disconnect();
      zarf.classList.remove("acik", "gidiyor", "kiriliyor", "kirik");
      kap.classList.remove("gorunur", "acik", "yazili");
      $$(".gor", kap).forEach((e) => e.classList.remove("gor"));
      ipucu.classList.remove("gorunur");
      mektup.scrollTop = 0;
      zarf.style.animation = "none"; void zarf.offsetWidth; zarf.style.animation = "";
      Yilbasi.sifirla();
    }
    $("#bastan").addEventListener("click", bastanOku);
    $("#kitaba-don").addEventListener("click", () => { Kitap.hazirla(); Kitap.sonaGit(); sahneGec("kitap", "sis"); });
    return {
      // sürprizden "mektuba dön": zarf yeniden açılmaz, mektup açık ve sonunda gelir
      acikDon() { dogrudanAcik = true; },
      acikMi: () => kap.classList.contains("acik"),
      giris() {
        sifirla(); Video.kur(); Yilbasi.basla();
        if (dogrudanAcik) {
          dogrudanAcik = false; acildi = true;
          zarf.classList.add("kirik", "acik", "gidiyor");
          kap.classList.add("gorunur", "acik", "yazili");
          $$("#mektup-metin p, .mektup-imza, .mektup-video, .yilbasi, .indir-alan, .mektup-dugmeler", kap).forEach((e) => e.classList.add("gor"));
          requestAnimationFrame(() => { mektup.scrollTop = mektup.scrollHeight; sondaMi(); });
          return;
        }
        zamanlar.push(setTimeout(() => { if (!acildi) ipucu.classList.add("gorunur"); }, azHareket ? 100 : 2200));
        zamanlar.push(setTimeout(ac, azHareket ? 300 : 9000)); // dokunulmazsa kendiliğinden açılır
      },
      cikis() { Kar.yogun(1); Video.dur(); Yilbasi.dur(); acildi = true; zamanlar.forEach(clearTimeout); setTimeout(() => { if (aktifSahne !== "kart") sifirla(); }, 1200); },
    };
  })();

  function bastanOku() { Video.sifirla(); Muzik.sifirla(); Surpriz.sifirla(); Kitap.basaGit(); sahneGec("kapak", "karanlik"); }

  /* ================= 6. SON SÜRPRİZ ================= */
  // Best Friend çalmaya başlayınca 10 sn → üç kısa satır (ara an) → sahne kendiliğinden açılır, şarkı değişir.
  // Yedek giriş: mektubun altındaki küçük düğme. Sahnenin akışı sürpriz şarkısının zamanına bağlıdır
  // (şarkı yoksa ya da takılırsa duvar saatiyle sürer).
  const Surpriz = (() => {
    const S = V.surpriz;
    const sahne = $("#sahne-surpriz"), ara = $("#ara-an"), araSatir = $("#ara-satir");
    const gs = $("#geri-sayim"), gsSayi = $("#gs-sayi"), gsDolu = $("#gs-dolu");
    if (!S || !S.biletler || !S.biletler.length) {
      sahne.remove(); ara.remove(); gs.remove();
      return { sifirla() {}, ac() {}, durum: () => ({ yok: true }) };
    }
    const BEKLEME = 10000; // Best Friend başladıktan sonra
    // sahne adımları (sn, şarkının başlangıç satırından itibaren):
    // ışıklar · başlık · kadeh iner · 1. cümle · biletler · 2. cümle · final · not · düğmeler (önemli anlar şarkının satırlarına denk gelir)
    const ADIMLAR = [[.2, "a1"], [1.5, "a2"], [2.9, "a3"], [7.7, "a4"], [13.3, "a5"], [17, "a6"], [19.8, "a7"], [23.4, "a8"], [25.4, "a9"]];
    const biletKap = $("#sz-biletler");
    let sayac = null, sayacBasi = 0, bekleyen = false, denemeZ = null, sonUygunsuz = 0;
    let gorundu = false, araCalisiyor = false, araJeton = 0, tik = null, t = 0, i = 0, sonDuvar = 0, sonMuzik = null, sonIlerleme = 0;
    const olcum = { bfBasladi: null, araBasladi: null, sahneAcildi: null, kaynak: null };

    // ---- metinler ----
    const kelimeler = (e, metin) => {
      e.innerHTML = String(metin).split(/(\s+)/).map((w) => (/^\s+$/.test(w) || !w ? w : `<span class="kk">${kacis(w)}</span>`)).join("");
      $$(".kk", e).forEach((k, j) => k.style.setProperty("--i", j));
    };
    $("#sz-baslik").textContent = S.baslik;
    kelimeler($("#sz-c1"), S.cumle_1);
    kelimeler($("#sz-c2"), S.cumle_2);
    (() => { // final: baştaki küçük harfli kelimeler giriş, "~" sonrası kutlama satırı
      const f = $("#sz-final"), m = String(S.cumle_3).match(/^(.*?~)\s+(.+)$/);
      if (!m) { f.innerHTML = `<span class="szf-ana">${kacis(S.cumle_3)}</span>`; return; }
      const on = m[1].match(/^((?:[a-zçğıöşü][^\s]*\s+)+)(.+)$/);
      f.innerHTML = (on ? `<span class="szf-on">${kacis(on[1].trim())}</span> <span class="szf-ana">${kacis(on[2])}</span>` : `<span class="szf-ana">${kacis(m[1])}</span>`)
        + ` <span class="szf-kutla">${kacis(m[2])}</span>`;
    })();
    $("#sz-not").innerHTML = `<b>${kacis(S.not_on)}</b> ${kacis(S.not)}`;
    $("#sz-ipucu").textContent = S.bilet_ipucu;
    $("#sz-tekrar").textContent = S.tekrar_dugme;
    $("#sz-mektup").textContent = S.mektup_dugme;
    $("#sz-bastan").textContent = V.arayuz.kart_tekrar;
    const GLASS = '<svg viewBox="0 0 40 60" aria-hidden="true"><path d="M20 22c-7 .5-11.5 6-11 13 .3 6 1.6 11 2.3 15h17.4c.7-4 2-9 2.3-15 .5-7-4-12.5-11-13z" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M9.6 30h20.8c-.4-4.5-4-8-10.4-8.2-6.4.2-10 3.7-10.4 8.2z" fill="currentColor" opacity=".55"/><path d="M19.3 5h1.4l-.2 16.5h-1z" fill="currentColor"/><ellipse cx="20" cy="4.5" rx="9" ry="1.6" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M15 54.5c2-1.5 8-1.5 10 0" fill="none" stroke="currentColor" stroke-width=".9"/></svg>';
    biletKap.innerHTML = S.biletler.map((b, j) => `<button class="sz-bilet b${j + 1}" type="button" data-bilet="${j}" aria-label="Bilet ${j + 1}, büyüt" style="--j:${j}">
        <span class="szb-kagit" style="aspect-ratio:${b.w} / ${b.h}">
          <img src="${b.img}" width="${b.w}" height="${b.h}" alt="" draggable="false">
          <span class="szb-delik" aria-hidden="true"></span><span class="szb-sus" aria-hidden="true">${GLASS}</span><span class="szb-parilti" aria-hidden="true"></span>
        </span></button>`).join("");
    biletKap.addEventListener("click", (e) => {
      const b = e.target.closest("[data-bilet]");
      if (!b || !sahne.classList.contains("a5")) return;
      Buyutec.ac(S.biletler[+b.dataset.bilet].img, "Bilet " + (+b.dataset.bilet + 1), "bilet");
    });

    // ---- 10 sn sayacı (ekranda 10 → 1 geri sayım) ve ara an ----
    Muzik.dinle((id) => {
      if (id !== PARCALAR.ikinci || gorundu || araCalisiyor) return;
      clearTimeout(sayac); bekleyen = false;
      sayacBasi = performance.now(); olcum.bfBasladi = sayacBasi;
      sayac = setTimeout(() => { sayac = null; bekleyen = true; sonUygunsuz = 0; dene(); }, BEKLEME);
      sayimBaslat();
    });
    // geri sayım aynı saate bağlı: kalan = BEKLEME - (şimdi - sayacBasi)
    let gsKare = null, gsSon = null, gsGizleZ = null;
    function sayimBaslat() {
      cancelAnimationFrame(gsKare); clearTimeout(gsGizleZ);
      gsSon = null; olcum.sayim = [];
      gs.hidden = false; gs.classList.remove("acik", "bitti"); void gs.offsetWidth; gs.classList.add("acik");
      // sayım görünsün: mektup açıksa ve sayım ekranda değilse ona doğru kaydır
      if (aktifSahne === "kart") {
        const r = gs.getBoundingClientRect();
        if (r.top < 0 || r.bottom > innerHeight) gs.scrollIntoView({ block: "center", behavior: azHareket ? "auto" : "smooth" });
      }
      const kare = () => {
        if (Muzik.durum().durduruldu) { clearTimeout(sayac); sayac = null; sayimGizle(); return; } // video yeniden oynuyor: şarkı dönünce yeniden başlar
        const gecen = performance.now() - sayacBasi, kalan = Math.max(0, BEKLEME - gecen);
        gsDolu.style.strokeDashoffset = (100 * (1 - kalan / BEKLEME)).toFixed(2);
        if (kalan <= 0) { sayimGizle(); return; }
        const n = Math.ceil(kalan / 1000);
        if (n !== gsSon) {
          gsSon = n; gsSayi.textContent = n; olcum.sayim.push([n, Math.round(gecen)]);
          gsSayi.classList.remove("vur"); void gsSayi.offsetWidth; gsSayi.classList.add("vur");
        }
        gsKare = requestAnimationFrame(kare);
      };
      kare();
    }
    function sayimGizle(hemen) {
      cancelAnimationFrame(gsKare); gsKare = null;
      if (gs.hidden) return;
      if (hemen) { gs.hidden = true; gs.classList.remove("acik", "bitti"); return; }
      gs.classList.add("bitti");
      clearTimeout(gsGizleZ);
      gsGizleZ = setTimeout(() => { gs.hidden = true; gs.classList.remove("acik", "bitti"); }, 750);
    }
    function dene() {
      clearTimeout(denemeZ);
      if (!bekleyen || gorundu || araCalisiyor) return;
      if (Muzik.durum().durduruldu) { bekleyen = false; return; } // video yeniden oynuyor: şarkı dönünce sayaç yeniden kurulur
      const uygun = aktifSahne === "kart" && sahneler.kart.acikMi() && !document.hidden && $("#buyutec").hidden;
      const simdi = performance.now();
      if (!uygun) { sonUygunsuz = simdi; denemeZ = setTimeout(dene, 1000); return; }
      if (sonUygunsuz && simdi - sonUygunsuz < 3000) { denemeZ = setTimeout(dene, 600); return; } // mektuba yeni döndüyse biraz bekle
      bekleyen = false;
      araAn();
    }
    document.addEventListener("visibilitychange", () => { if (!document.hidden && bekleyen) dene(); });

    async function araAn() {
      araCalisiyor = true;
      const jeton = ++araJeton;
      olcum.araBasladi = performance.now();
      const iptal = () => jeton !== araJeton;
      ara.hidden = false; void ara.offsetWidth; ara.classList.add("acik");
      await bekle(1300);
      const satirlar = [S.ara_1, S.ara_2, S.ara_3], sure = [2300, 1700, 2700];
      for (let j = 0; j < 3; j++) {
        if (iptal()) return;
        araSatir.className = "ara-satir s" + (j + 1);
        araSatir.textContent = satirlar[j];
        void araSatir.offsetWidth; araSatir.classList.add("gor");
        if (j === 1) Muzik.surprizHazirla(1400); // ikinci satırda şarkı kısılır, sürpriz şarkısı sessizce hazırlanır (ortasına sarmaya vakit kalsın)
        await bekle(sure[j]);
        if (iptal()) return;
        araSatir.classList.add("git");
        await bekle(j === 2 ? 700 : 850);
      }
      if (iptal()) return;
      gec("oto");
    }
    ara.addEventListener("click", () => { if (araCalisiyor && !gorundu) gec("oto"); }); // dokunan beklemeden geçer

    // ---- sahneye geçiş ----
    function gec(kaynak) {
      clearTimeout(sayac); clearTimeout(denemeZ); sayac = null; bekleyen = false;
      gorundu = true; araJeton++;
      olcum.kaynak = kaynak; olcum.sahneAcildi = null;
      sayimGizle(true);
      ara.hidden = false; ara.classList.add("acik", "tam");
      Muzik.surprizCal();
      setTimeout(() => {
        sahneGec("surpriz", "sade");
        setTimeout(() => {
          ara.classList.remove("acik", "tam");
          setTimeout(() => { ara.hidden = true; araSatir.className = "ara-satir"; araSatir.textContent = ""; araCalisiyor = false; }, 1500);
        }, 350);
      }, 650);
    }

    // ---- sahnenin zaman çizelgesi ----
    function sifirlaSahne() {
      clearInterval(tik); tik = null;
      sahne.classList.remove(...ADIMLAR.map((a) => a[1]), "bitti");
      t = 0; i = 0; sonMuzik = null;
    }
    function uygula(ad) {
      sahne.classList.add(ad);
      if (ad === "a3" && !azHareket) setTimeout(() => { if (sahne.classList.contains("a3") && !sahne.classList.contains("a5")) Efekt.tin(); }, 1660);
      if (ad === "a5") Kar.spot(.55);
      if (ad === "a7") { Kar.yogun(1.5); Konfeti.patlat(); Konfeti.papatya(innerWidth < 760 ? 26 : 40); setTimeout(() => Konfeti.havaiFisek(true), 500); }
    }
    function kare() {
      const simdi = performance.now(), dt = Math.min(.5, (simdi - sonDuvar) / 1000); sonDuvar = simdi;
      const m = Muzik.surprizZamani();
      if (m != null && m > -1 && m < 120) {
        if (sonMuzik == null || m > sonMuzik + .01) { sonIlerleme = simdi; if (m > t) t = m; } // şarkı ilerliyor: sahne şarkıya uyar
        else if (simdi - sonIlerleme > 1500) t += dt; // şarkı takıldı: duvar saatiyle sür
        sonMuzik = m;
      } else t += dt;
      while (i < ADIMLAR.length && t >= ADIMLAR[i][0]) uygula(ADIMLAR[i++][1]);
      if (i >= ADIMLAR.length) { clearInterval(tik); tik = null; sahne.classList.add("bitti"); }
    }
    function oynat() {
      sifirlaSahne();
      sahne.scrollTop = 0;
      Konfeti.boyut();
      if (azHareket) { ADIMLAR.forEach((a) => sahne.classList.add(a[1])); sahne.classList.add("bitti"); return; }
      sonDuvar = performance.now(); sonIlerleme = sonDuvar;
      tik = setInterval(kare, 100);
    }
    $("#sz-tekrar").addEventListener("click", () => { Muzik.surprizBastan(); oynat(); });
    $("#sz-mektup").addEventListener("click", () => { sahneler.kart.acikDon(); sahneGec("kart", "sis"); });
    $("#sz-bastan").addEventListener("click", bastanOku);

    sahneler.surpriz = {
      giris() { olcum.sahneAcildi = performance.now(); document.body.classList.add("sz-acik"); Kar.spot(1); Kar.yogun(.75); oynat(); },
      cikis() { clearInterval(tik); tik = null; document.body.classList.remove("sz-acik"); Kar.spot(0); Kar.yogun(1); setTimeout(() => { if (aktifSahne !== "surpriz") sifirlaSahne(); }, 1300); },
    };
    return {
      ac: gec,
      sifirla() {
        clearTimeout(sayac); clearTimeout(denemeZ); sayac = null; bekleyen = false;
        araJeton++; araCalisiyor = false; gorundu = false;
        sayimGizle(true);
        ara.classList.remove("acik", "tam"); ara.hidden = true; araSatir.className = "ara-satir"; araSatir.textContent = "";
      },
      durum: () => ({ gorundu, bekleyen, araCalisiyor, sayacKalan: sayac ? Math.max(0, BEKLEME - (performance.now() - sayacBasi)) : null, t, adim: i, olcum }),
    };
  })();

  /* ---------- düğmelerde ışığın imleci izlemesi ---------- */
  if (inceIsaretci) {
    addEventListener("pointermove", (e) => {
      const b = e.target.closest && e.target.closest(".dugme-ana");
      if (!b) return;
      const r = b.getBoundingClientRect();
      b.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
    }, { passive: true });
  }

  /* ================= BAŞLAT ================= */
  function modGuncelle() {
    const yeni = modBul();
    document.documentElement.classList.toggle("mobil", yeni === "mobil");
    document.documentElement.classList.toggle("masaustu", yeni === "masaustu");
    const degisti = MOD && MOD !== yeni;
    MOD = yeni;
    return degisti;
  }
  let boyutZaman = null, sonGenislik = innerWidth;
  addEventListener("resize", () => {
    vhAyarla(); Kar.boyut();
    clearTimeout(boyutZaman);
    boyutZaman = setTimeout(() => {
      const degisti = modGuncelle();
      // telefonda adres çubuğu yüksekliği değişince kitabı yeniden kurma
      if (!degisti && MOD === "mobil" && Math.abs(innerWidth - sonGenislik) < 2) return;
      sonGenislik = innerWidth;
      Kitap.yenidenKur();
      Fotolar.yenidenKur();
    }, 280);
  });

  vhAyarla();
  modGuncelle();
  muhurAyarla();
  metinleriDoldur();
  Kar.baslat();
  Muzik.yukle();
  $("#kitabi-ac").addEventListener("click", kitabiAc);

  window.__playbook = { sahneGec, Kitap, Buyutec, Muzik, Video, Konfeti, Yilbasi, Acilis, Surpriz, sayfaya: (i) => Kitap.sayfaya(i), aktif: () => aktifSahne };
  // test/önizleme kolaylığı: adres sonuna #kitap, #foto, #pano, #kart, #surpriz
  const dogrudan = location.hash.replace("#", "");
  if (["kitap", "foto", "pano", "kart", "surpriz"].includes(dogrudan) && $("#sahne-" + dogrudan)) {
    document.body.classList.remove("intro");
    document.body.classList.add("i-perde", "i-isik", "i-kitap", "i-parla", "i-hazir");
    if (dogrudan === "kitap") Kitap.hazirla();
    sahneGec(dogrudan, "sade");
  } else {
    Acilis.oynat(false);
  }
})();
