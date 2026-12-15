// Osm ozdob pro Rakovník – logika hry
import { HRA, INFO, TIPY, UVOD, OZDOBY, PATRA, STANOVISTE, FINALE, MISTA, RAK_MISTO, SPATNE, ZDROJE, HUDBA, TRASA, PREKVAPENI } from "./data.js";
import { ozdobaSVG, siskaSVG, prechodySVG, ozdobaSamostatne } from "./ozdoby.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const obsah = $("#obsah"), lista = $("#lista"), krabice = $("#krabice"), vrstva = $("#vrstva"), hlaskaEl = $("#hlaska");
const PORADI = STANOVISTE.map((s) => s.ozdoba);
const HACKY = Object.entries(MISTA).flatMap(([patro, body]) => body.map(([x, y]) => ({ patro, x, y })));
const cekej = (ms) => new Promise((ok) => setTimeout(ok, ms));
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const odstavce = (pole) => pole.map((p) => `<p>${p}</p>`).join("");
const pad = (n) => String(n).padStart(2, "0");
const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

const AKUZATIV = { darecek: "dáreček", kun: "koníka", andel: "anděla", rybka: "rybku", ptacek: "ptáčka", kniha: "knížku", hvezda: "hvězdu", zvonecek: "zvoneček" };
const PRANI = Object.fromEntries(STANOVISTE.map((s) => [s.ozdoba, s.prani]));
const IKONA_STROM = `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 1.5l1 2.2 2.4.2-1.8 1.6.6 2.4L12 6.6 9.8 7.9l.6-2.4-1.8-1.6 2.4-.2z" fill="#ffd96b"/><path d="M12 7l4 5h-2.2l4.2 5h-3l3.5 4.5H5.5L9 17H6l4.2-5H8z" fill="#fff"/><rect x="11" y="21" width="2" height="2.5" fill="#fff"/></svg>`;
const IKONA_JA = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3"/></svg>`;
const IKONA_TRASA = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>`;
const IKONA_MENU = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>`;
const IKONA_ZVUK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>`;
const IKONA_TICHO = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>`;

/* ---------- Stav hry (ukládá se do telefonu) ---------- */
const KLIC = "osm-ozdob-v1";
function vychoziStav() {
  return {
    zacatek: null, konec: null, penalizace: 0, pocetNapoved: 0, napovedy: {}, reseni: {}, prubeh: {}, hotovo: [], tym: "", zvuk: true, tipMapa: false,
    trest: { napoveda: 0, chyba: 0, poloha: 0 }, chyby: 0, poloha: {}, prekvapeni: [], hraId: null, zapis: null, ulohy: {},
    finale: { visi: {}, otevreno: false },
  };
}
function nactiStav() {
  try {
    const d = JSON.parse(localStorage.getItem(KLIC) || "null");
    if (!d) return vychoziStav();
    const v = vychoziStav();
    return { ...v, ...d, trest: { ...v.trest, ...(d.trest || {}) }, finale: { ...v.finale, ...(d.finale || {}) } };
  } catch {
    return vychoziStav();
  }
}
let S = nactiStav();
function uloz() {
  try { localStorage.setItem(KLIC, JSON.stringify(S)); } catch { /* soukromý režim */ }
}
const dalsiId = () => STANOVISTE.find((s) => !S.hotovo.includes(s.id))?.id ?? null;

/* ---------- Čas ---------- */
const cistyCas = () => (S.zacatek ? (S.konec || Date.now()) - S.zacatek : 0);
const celkovyCas = () => cistyCas() + S.penalizace * 60000;
function formatCas(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h ? `${h}:${pad(m)}:${pad(x)}` : `${m}:${pad(x)}`;
}
const minutAk = (n) => (n === 1 ? "1 minutu" : n >= 2 && n <= 4 ? `${n} minuty` : `${n} minut`);
function tik() {
  const t = $("#cas-text");
  if (t) t.textContent = formatCas(celkovyCas());
}
// druh: napoveda (nápověda i řešení), chyba (špatná odpověď), poloha (otevření úlohy bez GPS).
function pridejPenalizaci(min, druh = "napoveda") {
  S.penalizace += min;
  S.trest[druh] = (S.trest[druh] || 0) + min;
  if (druh === "napoveda") S.pocetNapoved += 1;
  if (druh === "chyba") {
    S.chyby = (S.chyby || 0) + 1;
    const k = ulohaTed();
    if (k) { const u = zaznamUlohy(k); u.chyby = (u.chyby || 0) + 1; }
  }
  uloz();
  const p = document.createElement("span");
  p.className = "plus";
  p.textContent = `+${min} min`;
  $("#cas").append(p);
  $("#cas").classList.remove("trest");
  void $("#cas").offsetWidth;
  $("#cas").classList.add("trest");
  setTimeout(() => p.remove(), 2300);
  tik();
}
const pfRok = () => { const d = new Date(); return d.getMonth() >= 9 ? d.getFullYear() + 1 : d.getFullYear(); };

/* ---------- Zvuk: smyčky přes Web Audio, aby hrály bez mezery ---------- */
const HUDBA_PRI_CTENI = 0.2;   // hlasitost hudby, zatímco běží vyprávění
const Zvuk = {
  ctx: null, master: null, hudba: null, pozadi: null, zdroj: null, aktualni: null, chtene: null, cache: new Map(), efekty: {}, tiche: null, uspano: false,
  odemkni() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      // iPhone: hrát i v tichém režimu, stejně jako video.
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* starší Safari */ }
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = S.zvuk ? 1 : 0;
      this.master.connect(this.ctx.destination);
      this.hudba = this.ctx.createGain();
      // Přes tenhle uzel se hudba ztiší do pozadí, když běží vyprávění.
      this.pozadi = this.ctx.createGain();
      this.pozadi.gain.value = Vypraveni.bezi ? HUDBA_PRI_CTENI : 1;
      this.hudba.connect(this.pozadi);
      this.pozadi.connect(this.master);
    }
    if (iOS && !navigator.audioSession) this.tichaSmycka();
    if (this.ctx.state !== "running") this.ctx.resume().then(() => this.navaz(), () => {});
    this.navaz();
  },
  // Starší iPhony přepne do režimu přehrávání až tichá smyčka v prvku <audio>.
  tichaSmycka() {
    if (!this.tiche) {
      this.tiche = new Audio("audio/ticho.mp3");
      this.tiche.loop = true;
      this.tiche.setAttribute("playsinline", "");
    }
    if (this.tiche.paused && !document.hidden && S.zvuk) this.tiche.play().catch(() => {});
  },
  navaz() {
    if (this.chtene && !this.zdroj && this.aktualni !== this.chtene) this.hraj(this.chtene);
  },
  // Hraje hudba opravdu? Po přepnutí do jiné aplikace ji telefon mohl uspat.
  hraje() {
    return !!(this.ctx && this.ctx.state === "running" && (this.zdroj || this.aktualni));
  },
  // Volá se z klepnutí. Rozjede uspaný zvuk, a když se probudit nedá, postaví ho znovu.
  obnov() {
    if (!S.zvuk) return;
    const ctx = this.ctx;
    if (ctx && (ctx.state === "interrupted" || ctx.state === "closed")) { this.postavZnovu(); return; }
    this.odemkni();
    if (ctx && ctx.state === "suspended" && !document.hidden) {
      setTimeout(() => { if (this.ctx === ctx && ctx.state !== "running" && !document.hidden) this.postavZnovu(); }, 600);
    }
  },
  postavZnovu() {
    Vypraveni.zastav();
    const id = this.chtene;
    try { this.ctx?.close().catch(() => {}); } catch { /* už je zavřený */ }
    this.ctx = this.master = this.hudba = this.pozadi = this.zdroj = this.aktualni = null;
    this.cache.clear();
    this.efekty = {};
    this.chtene = id;
    this.uspano = false;
    this.odemkni();
  },
  ztisitHudbu(ano) {
    if (this.pozadi) this.pozadi.gain.setTargetAtTime(ano ? HUDBA_PRI_CTENI : 1, this.ctx.currentTime, 0.25);
  },
  nacti(adresa) {
    return fetch(adresa)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then((b) => new Promise((ok, ko) => this.ctx.decodeAudioData(b, ok, ko)));
  },
  buffer(id) {
    let p = this.cache.get(id);
    if (p) this.cache.delete(id);
    else {
      p = this.nacti(`audio/${id}.mp3`);
      p.catch(() => { if (this.cache.get(id) === p) this.cache.delete(id); });
    }
    this.cache.set(id, p);
    // Rozbalená hudba zabírá v telefonu hodně paměti, proto držíme jen dvě poslední skladby.
    while (this.cache.size > 2) this.cache.delete(this.cache.keys().next().value);
    return p;
  },
  async hraj(id, znovu = false) {
    this.chtene = id;
    if (!this.ctx) return;
    if (this.aktualni === id && !znovu) return;
    this.aktualni = id;
    let buf;
    try { buf = await this.buffer(id); } catch { if (this.aktualni === id) this.aktualni = null; return; }
    if (this.chtene !== id || this.aktualni !== id) return;
    const t = this.ctx.currentTime;
    this.ztlum(1.2);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.9, t + 1.5);
    g.connect(this.hudba);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    let od = 0;
    const delka = HUDBA[id];
    if (delka && buf.duration - delka > 0.005) {
      // Prohlížeč nechal na začátku tichou mezeru kodéru, smyčku proto vymezíme ručně.
      od = Math.min(buf.duration - delka, 1105 / buf.sampleRate);
      src.loopStart = od;
      src.loopEnd = od + delka;
    }
    src.connect(g);
    src.start(t, od);
    this.zdroj = { src, g };
  },
  ztlum(cas = 1) {
    if (!this.zdroj) return;
    const { src, g } = this.zdroj;
    const t = this.ctx.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(g.gain.value, t);
    g.gain.linearRampToValueAtTime(0, t + cas);
    try { src.stop(t + cas + 0.05); } catch { /* už stojí */ }
    this.zdroj = null;
  },
  nastav(zap) {
    S.zvuk = zap;
    uloz();
    if (zap) this.odemkni();
    else { this.tiche?.pause(); Vypraveni.zastav(); }
    if (this.master) this.master.gain.setTargetAtTime(zap ? 1 : 0, this.ctx.currentTime, 0.08);
    ikonaZvuku();
  },
  // Krátký zvuk z audio/efekty. Hudba se na tu chvíli ztiší.
  async efekt(nazev, hlasitost = 1) {
    if (!this.ctx || !S.zvuk) return 0;
    let p = this.efekty[nazev];
    if (!p) {
      p = this.efekty[nazev] = this.nacti(`audio/efekty/${nazev}.mp3`);
      p.catch(() => { delete this.efekty[nazev]; });
    }
    let buf;
    try { buf = await p; } catch { return 0; }
    const t = this.ctx.currentTime, src = this.ctx.createBufferSource(), g = this.ctx.createGain();
    g.gain.value = hlasitost;
    src.buffer = buf;
    src.connect(g);
    g.connect(this.master);
    const h = this.hudba.gain;
    h.cancelScheduledValues(t);
    h.setTargetAtTime(0.3, t, 0.06);
    h.setTargetAtTime(1, t + buf.duration, 0.4);
    src.start(t);
    return buf.duration;
  },
  predNacti(nazvy) {
    nazvy.forEach((n) => fetch(`audio/efekty/${n}.mp3`).catch(() => {}));
  },
  cink(vyska = 1) {
    if (!this.ctx || !S.zvuk || this.ctx.state !== "running") return;
    const t = this.ctx.currentTime;
    [1, 2.76, 5.4].forEach((k, i) => {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = "sine";
      o.frequency.value = 1046.5 * vyska * k;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16 / (i + 1), t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1 / (i + 1));
      o.connect(g); g.connect(this.master);
      o.start(t); o.stop(t + 1.2);
    });
  },
  tuk(vyska = 1) {
    if (!this.ctx || !S.zvuk || this.ctx.state !== "running") return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(560 * vyska, t);
    o.frequency.exponentialRampToValueAtTime(280 * vyska, t + 0.06);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.2, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.1);
  },
  bum() {
    if (!this.ctx || !S.zvuk || this.ctx.state !== "running") return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(220, t);
    o.frequency.exponentialRampToValueAtTime(110, t + 0.22);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.25, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.32);
  },
};
function ikonaZvuku() {
  const b = $("#btn-zvuk");
  b.innerHTML = S.zvuk ? IKONA_ZVUK : IKONA_TICHO;
  b.setAttribute("aria-label", S.zvuk ? "Vypnout zvuk" : "Zapnout zvuk");
}
/* ---------- Vyprávění: namluvené příběhy, hudba mezitím hraje potichu ---------- */
const IKONA_CIST = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path class="vlna" d="M16.5 8.5a5 5 0 0 1 0 7"/><path class="vlna druha" d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>`;
const Vypraveni = {
  bezi: null,       // tlačítko, jehož vyprávění právě hraje nebo se načítá
  relace: null,     // značka právě běžícího vyprávění, ať staré události nezasahují do nového
  zdroj: null,
  buffery: new Map(),
  nacti(soubor) {
    let p = this.buffery.get(soubor);
    if (!p) {
      p = Zvuk.nacti(`audio/vypraveni/${soubor}.mp3`);
      p.catch(() => { if (this.buffery.get(soubor) === p) this.buffery.delete(soubor); });
      this.buffery.set(soubor, p);
      // Rozbalený zvuk zabírá paměť, stačí poslední dvě vyprávění.
      while (this.buffery.size > 2) this.buffery.delete(this.buffery.keys().next().value);
    }
    return p;
  },
  async pust(tlacitko, soubor) {
    const stejne = this.bezi === tlacitko;
    this.zastav();
    if (stejne) return;
    // Kdo si pustí vyprávění, chce ho slyšet: vypnutý zvuk se zapne.
    if (!S.zvuk) Zvuk.nastav(true);
    else Zvuk.obnov();
    if (!Zvuk.ctx) { hlaska("Tento prohlížeč neumí přehrát zvuk."); return; }
    const relace = (this.relace = {});
    this.bezi = tlacitko;
    this.oznac(tlacitko, "nacita");
    Zvuk.ztisitHudbu(true);
    let buf;
    try { buf = await this.nacti(soubor); } catch {
      if (this.relace !== relace) return;
      this.zastav();
      hlaska("Vyprávění se nepodařilo načíst. Zkuste to znovu, až budete mít signál.", 4500);
      return;
    }
    const ctx = Zvuk.ctx;
    if (this.relace !== relace || !ctx || ctx.state === "closed") return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(Zvuk.master);
    src.onended = () => { if (this.relace === relace) this.dokonceno(); };
    src.start(ctx.currentTime + 0.05);
    this.zdroj = src;
    this.oznac(tlacitko, "hraje");
    Zvuk.ztisitHudbu(true);
  },
  dokonceno() {
    const b = this.bezi;
    this.bezi = this.relace = this.zdroj = null;
    if (b) this.oznac(b, false);
    Zvuk.ztisitHudbu(false);
  },
  zastav() {
    if (!this.bezi && !this.zdroj) return;
    const src = this.zdroj;
    this.dokonceno();
    try { src?.stop(); } catch { /* už dohrálo */ }
  },
  oznac(b, stav) {
    b.classList.toggle("cte", stav === "hraje");
    b.classList.toggle("nacita", stav === "nacita");
    b.setAttribute("aria-pressed", String(!!stav));
    const t = $("span", b);
    if (t) t.textContent = stav === "nacita" ? "Načítám vyprávění…" : stav ? "Zastavit vyprávění" : "Přehrát vyprávění";
  },
};
// Které vyprávění patří ke kterému tlačítku (soubory v audio/vypraveni).
const tlacitkoVypraveni = (co) =>
  `<button class="cist" type="button" data-akce="vypravet" data-co="${co}" aria-pressed="false">${IKONA_CIST}<span>Přehrát vyprávění</span></button>`;
function prehrajVypraveni(b) {
  const [co, id] = (b.dataset.co || "").split(":");
  Vypraveni.pust(b, id ? `${co}-${id}` : co);
}

// Při přepnutí do jiné aplikace se zvuk uspí. Vyprávění se tím jen pozastaví a po návratu pokračuje.
document.addEventListener("visibilitychange", () => {
  if (!Zvuk.ctx) return;
  if (document.hidden) {
    Zvuk.uspano = true;
    Zvuk.ctx.suspend().catch(() => {});
    Zvuk.tiche?.pause();
  } else {
    Zvuk.ctx.resume().catch(() => {});
    if (Zvuk.tiche && S.zvuk) Zvuk.tiche.play().catch(() => {});
  }
});
// Návrat na stránku z mezipaměti prohlížeče (tlačítko Zpět).
window.addEventListener("pageshow", (e) => { if (e.persisted && S.zvuk) Zvuk.ctx?.resume().catch(() => {}); });

/* ---------- Poloha ---------- */
const Poloha = {
  pos: null, chyba: null, id: null, posluchaci: new Set(),
  start() {
    if (this.id !== null) return;
    if (!("geolocation" in navigator)) { this.chyba = { code: 0 }; return; }
    this.id = navigator.geolocation.watchPosition(
      (p) => { this.pos = { lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy, t: Date.now() }; this.chyba = null; this.posluchaci.forEach((f) => f()); },
      (e) => { if (e.code === 3 && this.pos) return; this.chyba = e; this.posluchaci.forEach((f) => f()); },
      { enableHighAccuracy: true, maximumAge: 4000, timeout: 30000 },
    );
  },
  // Počká na čerstvou polohu (nejdéle ms). Vrátí poslední známou, nebo null.
  cekej(ms) {
    this.start();
    const cerstva = () => this.pos && Date.now() - this.pos.t < 15000;
    const konec = () => cerstva() || (this.chyba && this.chyba.code !== 3);
    if (konec()) return Promise.resolve(this.pos);
    return new Promise((ok) => {
      const hotovo = () => { clearTimeout(cas); this.posluchaci.delete(f); ok(this.pos); };
      const f = () => { if (konec()) hotovo(); };
      const cas = setTimeout(hotovo, ms);
      this.posluchaci.add(f);
    });
  },
};
function vzdalenost(a, b) {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const zaokrouhli = (m) => (m < 100 ? Math.max(10, Math.round(m / 5) * 5) : Math.round(m / 10) * 10);

/* ---------- Hláška, okna, potvrzení ---------- */
let hlaskaCas;
function hlaska(text, ms = 2800) {
  hlaskaEl.textContent = text;
  hlaskaEl.classList.add("videt");
  clearTimeout(hlaskaCas);
  // Delší hláška zůstane déle, aby se dala v klidu dočíst.
  hlaskaCas = setTimeout(() => hlaskaEl.classList.remove("videt"), Math.max(ms, 1800 + text.length * 65));
}

let oknoVHistorii = false, ignorujPop = false, cekamPop = null, priZavreni = null;
function otevriOkno(html) {
  vrstva.innerHTML = `<div class="okno" role="dialog" aria-modal="true">${html}</div>`;
  if (vrstva.hidden) {
    vrstva.hidden = false;
    history.pushState({ okno: true, ...aktualni }, "");
    oknoVHistorii = true;
  }
  const el = vrstva.firstElementChild;
  el.addEventListener("click", (e) => { if (e.target.closest("[data-zavrit]")) zavriOkno(); });
  return el;
}
function zavriOkno(zPopstate = false) {
  if (vrstva.hidden) return Promise.resolve();
  vrstva.hidden = true;
  vrstva.innerHTML = "";
  let p = Promise.resolve();
  if (oknoVHistorii && !zPopstate) {
    ignorujPop = true;
    p = new Promise((ok) => {
      cekamPop = ok;
      setTimeout(() => { if (cekamPop === ok) { ignorujPop = false; cekamPop = null; ok(); } }, 450);
    });
    history.back();
  }
  oknoVHistorii = false;
  const f = priZavreni;
  priZavreni = null;
  f?.();
  return p;
}
vrstva.addEventListener("click", (e) => { if (e.target === vrstva) zavriOkno(); });
function zOknaNa(obr, param) {
  const bylo = oknoVHistorii;
  priZavreni = null;
  vrstva.hidden = true;
  vrstva.innerHTML = "";
  oknoVHistorii = false;
  zobraz(obr, param, bylo ? "replace" : "push");
}
function potvrd({ nadpis, text, ano = "Ano", ne = "Zpět", nebezpecne = false }) {
  return new Promise((res) => {
    const el = otevriOkno(`<h2>${nadpis}</h2><p>${text}</p>
      <div class="tlacitka"><button class="btn plny ${nebezpecne ? "cerveny" : ""}" data-a="1">${ano}</button>
      <button class="btn druhy plny" data-a="0">${ne}</button></div>`);
    priZavreni = () => res(false);
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-a]");
      if (!b) return;
      priZavreni = null;
      zavriOkno().then(() => res(b.dataset.a === "1"));
    });
  });
}

/* ---------- Tahání prstem a přelety (písmena, ozdoby) ---------- */
// Krátké klepnutí zavolá klik(el). Posun o pár pixelů vytáhne „ducha“, který jede kousek nad prstem,
// aby byl vidět. Po puštění dostane pust(el, duch, bod). U okraje obrazovky se stránka sama posouvá.
function tahatelne(koren, selektor, { klik, zacni, nad, pust }) {
  let t = null, raf = 0;
  const bodDucha = (e) => ({ x: e.clientX, y: e.clientY - (e.pointerType === "mouse" ? 0 : 38) });
  const posouvej = () => {
    if (!t?.duch) return;
    const okraj = 80, h = innerHeight;
    const v = t.y < okraj + 50 ? -(okraj + 50 - t.y) / 5 : t.y > h - okraj ? (t.y - (h - okraj)) / 5 : 0;
    if (v) { scrollBy(0, v); nad?.(t.el, t.bod); }
    raf = requestAnimationFrame(posouvej);
  };
  koren.addEventListener("pointerdown", (e) => {
    if (t || (e.pointerType === "mouse" && e.button !== 0)) return;
    const el = e.target.closest(selektor);
    if (!el || !koren.contains(el) || el.disabled) return;
    t = { el, id: e.pointerId, x0: e.clientX, y0: e.clientY, y: e.clientY, duch: null, bod: null };
    try { el.setPointerCapture(e.pointerId); } catch { /* nic */ }
  });
  koren.addEventListener("pointermove", (e) => {
    if (!t || e.pointerId !== t.id) return;
    if (!t.duch) {
      if (Math.hypot(e.clientX - t.x0, e.clientY - t.y0) < 8) return;
      t.duch = zacni(t.el);
      if (!t.duch) { t = null; return; }
      raf = requestAnimationFrame(posouvej);
    }
    t.y = e.clientY;
    t.bod = bodDucha(e);
    t.duch.style.left = `${t.bod.x}px`;
    t.duch.style.top = `${t.bod.y}px`;
    nad?.(t.el, t.bod);
  });
  const konec = (e, zruseno) => {
    if (!t || e.pointerId !== t.id) return;
    const { el, duch, bod } = t;
    t = null;
    cancelAnimationFrame(raf);
    if (!duch) { if (!zruseno) klik(el); return; }
    pust(el, duch, zruseno ? null : bod);
  };
  koren.addEventListener("pointerup", (e) => konec(e, false));
  koren.addEventListener("pointercancel", (e) => konec(e, true));
  // Klávesnice: Enter a mezerník posílají click bez pointer událostí.
  koren.addEventListener("click", (e) => {
    if (e.detail !== 0) return;
    const el = e.target.closest(selektor);
    if (el && koren.contains(el) && !el.disabled) klik(el);
  });
}
// Střed a velikost prvku na obrazovce. U natočených písmen bereme skutečnou šířku, ne obal.
function obdelnik(el, rozmerPodleRozlozeni = false) {
  const r = el.getBoundingClientRect();
  return {
    cx: r.left + r.width / 2, cy: r.top + r.height / 2,
    w: rozmerPodleRozlozeni ? el.offsetWidth || r.width : r.width,
    h: rozmerPodleRozlozeni ? el.offsetHeight || r.height : r.height,
  };
}
// Kopie prvku přeletí z jednoho místa na druhé. Skutečný prvek mezitím počká skrytý.
// pismo = [velikost písma na začátku, na konci] v px, aby písmeno dosedlo ve správné velikosti.
function preletni(html, z, na, { ms = 380, trida = "", rotZ = 0, rotNa = 0, krivka = "cubic-bezier(.3,.8,.3,1)", pismo = null } = {}) {
  if (!z || !na || !document.body.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
  const el = document.createElement("div");
  el.className = `letec ${trida}`;
  el.innerHTML = html;
  Object.assign(el.style, { left: `${z.cx - z.w / 2}px`, top: `${z.cy - z.h / 2}px`, width: `${z.w}px`, height: `${z.h}px` });
  document.body.append(el);
  const m = na.w / z.w, a = { transform: `rotate(${rotZ}deg)` }, b = { transform: `translate(${na.cx - z.cx}px, ${na.cy - z.cy}px) scale(${m}) rotate(${rotNa}deg)` };
  if (pismo?.[0] && pismo?.[1]) { a.fontSize = `${pismo[0]}px`; b.fontSize = `${pismo[1] / m}px`; }
  const anim = el.animate([a, b], { duration: ms, easing: krivka, fill: "forwards" });
  return anim.finished.catch(() => {}).then(() => el.remove());
}
// Rámeček nakreslené ozdoby (SVG 100 × 120 je v prvku vycentrované), aby přelet dosedl přesně.
function ramOzdoby(el) {
  const o = obdelnik(el), k = Math.min(o.w / 5, o.h / 6);
  return { cx: o.cx, cy: o.cy, w: 5 * k, h: 6 * k };
}

/* ---------- Navigace mezi obrazovkami ---------- */
let aktualni = { obr: "uvod", param: null };
let uklid = [];
function zobraz(obr, param = null, historie = "push") {
  if (["mapa", "stanoviste", "finale"].includes(obr) && !S.zacatek) obr = "uvod";
  if (obr === "stanoviste") {
    const id = Number(param), dalsi = dalsiId();
    if (!(id >= 1 && id <= 8) || (!S.hotovo.includes(id) && id !== dalsi)) obr = "mapa";
  }
  if (obr === "finale" && S.hotovo.length < 8) obr = "mapa";
  if (obr === "vysledek" && !S.finale.otevreno) obr = S.zacatek ? "mapa" : "uvod";
  if (obr !== "stanoviste") param = null;

  Vypraveni.zastav();
  uklid.forEach((f) => { try { f(); } catch { /* nic */ } });
  uklid = [];
  aktualni = { obr, param };
  const hash = `#${obr}${param ? "-" + param : ""}`;
  if (historie === "push") history.pushState({ obr, param }, "", hash);
  else if (historie === "replace") history.replaceState({ obr, param }, "", hash);

  const hra = ["mapa", "stanoviste", "finale"].includes(obr);
  const sKrabici = ["mapa", "stanoviste"].includes(obr);
  lista.hidden = false;
  lista.classList.toggle("jen-zvuk", !hra);
  krabice.hidden = !sKrabici;
  document.body.classList.toggle("hra", sKrabici);
  document.body.dataset.obr = obr;
  OBRAZOVKY[obr](param);
  if (sKrabici) vykresliKrabici();
  window.scrollTo(0, 0);
  tik();
}
window.addEventListener("popstate", (e) => {
  if (ignorujPop) {
    ignorujPop = false;
    const f = cekamPop;
    cekamPop = null;
    f?.();
    return;
  }
  if (!vrstva.hidden) { zavriOkno(true); return; }
  const st = e.state;
  if (st && st.obr) zobraz(st.obr, st.param, false);
  else zobraz(vychoziObrazovka(), null, "replace");
});
function vychoziObrazovka() {
  if (S.finale.otevreno) return "vysledek";
  if (Object.keys(S.finale.visi).length || S.hotovo.length === 8) return "finale";
  if (S.zacatek) return "mapa";
  return "uvod";
}

function pustVidea(koren = obsah) {
  $$("video:not([data-pozdeji])", koren).forEach((v) => {
    v.muted = true;
    v.playsInline = true;
    v.play().catch(() => {});
  });
}
const video = (nazev) => `<video src="media/${nazev}.mp4" poster="media/${nazev}.jpg" autoplay muted loop playsinline preload="auto" aria-hidden="true"></video>`;
function predNacti(id) {
  if (!navigator.serviceWorker?.controller) return;
  const st = STANOVISTE[id - 1];
  const adresy = st ? [`media/${st.video}.mp4`, `audio/${st.hudba}.mp3`] : ["media/strom.mp4", "audio/09-narodil.mp3"];
  adresy.forEach((u) => fetch(u).catch(() => {}));
}

/* ---------- Skrytá překvapení v obrázcích ---------- */
const POCET_PREKVAPENI = Object.values(PREKVAPENI).reduce((a, p) => a + p.length, 0);
// Klepnutí převede na procenta obrázku 3 : 4, i když je obrázek oříznutý (object-fit: cover).
function bodVObrazku(el, e) {
  const r = el.getBoundingClientRect(), k = Math.max(r.width / 3, r.height / 4);
  const dw = 3 * k, dh = 4 * k, ox = (r.width - dw) / 2, oy = (r.height - dh) / 2;
  return { x: ((e.clientX - r.left - ox) / dw) * 100, y: ((e.clientY - r.top - oy) / dh) * 100, r, dw, dh, ox, oy };
}
function zkusPrekvapeni(el, sada, e) {
  const seznam = PREKVAPENI[sada];
  if (!seznam) return false;
  const b = bodVObrazku(el, e), tolerance = (22 / b.dw) * 100;
  // Místo může mít víc kruhů (navic), třeba anděl: trumpeta, šaty a křídlo.
  let nej = -1, nd = Infinity, kde = null;
  seznam.forEach((p, i) => {
    [[p.x, p.y, p.r], ...(p.navic || [])].forEach(([x, y, r]) => {
      const d = Math.hypot(x - b.x, ((y - b.y) * 4) / 3);
      if (d <= Math.max(r, tolerance) && d < nd) { nd = d; nej = i; kde = { x, y }; }
    });
  });
  if (nej < 0) return false;
  const p = seznam[nej];
  Zvuk.efekt(Array.isArray(p.zvuk) ? p.zvuk[Math.floor(Math.random() * p.zvuk.length)] : p.zvuk);
  bublina(el, { x: ((b.ox + (kde.x / 100) * b.dw) / b.r.width) * 100, y: ((b.oy + (kde.y / 100) * b.dh) / b.r.height) * 100 }, p.text);
  navigator.vibrate?.(20);
  const klic = `${sada}:${nej}`;
  if (!S.prekvapeni.includes(klic)) {
    S.prekvapeni.push(klic);
    uloz();
    if (S.prekvapeni.length === 1) setTimeout(() => hlaska(`První skryté překvapení! V obrázcích jich je celkem ${POCET_PREKVAPENI}.`, 4200), 700);
  }
  return true;
}
// Citoslovce, které vyskočí nad místem v obrázku.
function bublina(el, bod, text) {
  if (!text) return;
  const d = document.createElement("div");
  d.className = "citoslovce";
  d.textContent = text;
  d.style.left = `${Math.min(86, Math.max(14, bod.x))}%`;
  d.style.top = `${Math.max(6, bod.y)}%`;
  el.append(d);
  setTimeout(() => d.remove(), 1900);
}
const zvukySady = (sada) => [...new Set((PREKVAPENI[sada] || []).flatMap((p) => [].concat(p.zvuk)))];

/* ---------- Úvod ---------- */
// Prohlížeč uvnitř Messengeru, Facebooku nebo Instagramu. Postup se tam ztrácí a zvuk se po přepnutí aplikace uspí.
const vAplikaci = /FBAN|FBAV|FB_IAB|FB4A|FBIOS|Messenger|Orca-Android|Instagram/i.test(navigator.userAgent);
const android = /Android/i.test(navigator.userAgent);
function upozorneniProhlizec() {
  if (!vAplikaci) return "";
  return `<div class="karta upozorneni">
    <h3>Otevřete hru v prohlížeči</h3>
    <p>Hru máte otevřenou uvnitř Messengeru nebo Facebooku. Tady se postup nemusí uložit a hudba se po přepnutí aplikace vypne. ${android
      ? "Otevřete ji v Chrome."
      : "Klepněte na tři tečky nahoře a zvolte Otevřít v Safari. Nebo odkaz zkopírujte a vložte do Safari."}</p>
    <div class="tlacitka">
      ${android ? `<a class="btn plny" href="intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end">Otevřít v Chrome</a>` : ""}
      <button class="btn druhy plny" type="button" data-akce="kopirovat-odkaz">Zkopírovat odkaz na hru</button>
    </div>
  </div>`;
}
function kopirovatOdkaz() {
  const url = location.origin + location.pathname;
  const hotovo = () => hlaska("Odkaz je zkopírovaný. Vložte ho do Chrome nebo Safari.");
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(hotovo, () => hlaska(url, 8000));
  else hlaska(url, 8000);
}
function obrUvod() {
  Zvuk.hraj("10-prejeme");
  const rozehrano = S.zacatek && !S.finale.otevreno;
  const ikony = ["darecek", "ptacek", "zvonecek", "andel"];
  obsah.innerHTML = `<section class="obrazovka uvod">
    <div class="uvod-hero">${video("radnice")}</div>
    <div class="uvod-titul">
      <span class="stitek">Vánoční únikovka</span>
      <h1>${HRA.nazev}</h1>
      <p>Najděte osm ozdob a rozsviťte strom na Husově náměstí</p>
    </div>
    ${upozorneniProhlizec()}
    <div class="fakta">
      <div class="fakt"><b>1,9 km</b><span>pěšky po centru</span></div>
      <div class="fakt"><b>60–70 min</b><span>i s úlohami</span></div>
      <div class="fakt"><b>8 úloh</b><span>a finále u stromu</span></div>
    </div>
    <div class="fakta dve">
      <div class="fakt"><b>od 7 let</b><span>pro děti i dospělé</span></div>
      <div class="fakt"><b>i v týmu</b><span>stačí jeden telefon</span></div>
    </div>
    ${INFO.map((b, i) => `<div class="karta info-karta"><div class="ozd">${ozdobaSVG(ikony[i])}</div><div><h3>${b.nadpis}</h3><p>${b.text}</p></div></div>`).join("")}
    <div class="karta"><h3>Než vyrazíte</h3><ul class="tipy">${TIPY.map((t) => `<li>${t}</li>`).join("")}</ul></div>
    <div class="tlacitka">
      ${S.finale.otevreno
        ? `<button class="btn plny" data-akce="vysledek">Zobrazit náš výsledek</button>`
        : rozehrano
          ? `<button class="btn plny" data-akce="pokracovat">Pokračovat ve hře</button>`
          : `<button class="btn plny" data-akce="pribeh">Začít hru</button>`}
      ${S.zacatek ? `<button class="btn druhy plny" data-akce="znovu">Začít úplně znovu</button>` : ""}
    </div>
    <div class="paticka"><button class="odkaz" data-akce="zdroje">Zdroje a licence</button></div>
  </section>`;
  pustVidea();
}

function obrPribeh() {
  Zvuk.hraj("11-snih");
  obsah.innerHTML = `<section class="obrazovka prolog">
    <div class="uvod-hero">${video("radnice")}</div>
    <div class="uvod-titul">
      <span class="stitek">Prolog</span>
      <h2>Strom bez ozdob</h2>
      ${tlacitkoVypraveni("prolog")}
    </div>
    <div class="pribeh">${odstavce(UVOD)}</div>
    <div class="karta">
      <label for="tym"><h3>Jak se jmenuje váš tým?</h3></label>
      <p class="tlumeny mensi">Nepovinné. Jméno se objeví na obrázku, který na konci můžete sdílet, a v tabulce výsledků, pokud se do ní zapíšete.</p>
      <input id="tym" class="pole" maxlength="28" autocomplete="off" placeholder="Třeba Rakovničtí raci" value="${esc(S.tym)}">
    </div>
    <p class="tlumeny mensi">Čas se začne počítat, jakmile klepnete na tlačítko.</p>
    <button class="btn plny" data-akce="start">Jdeme na to</button>
  </section>`;
  pustVidea();
}
function startHry() {
  S.tym = ($("#tym")?.value || "").trim().slice(0, 28);
  if (!S.zacatek) S.zacatek = Date.now();
  if (!S.hraId) S.hraId = novyId();
  uloz();
  Zvuk.odemkni();
  Zvuk.hraj("01-nesem");
  zobraz("mapa");
}

/* ---------- Mapa ---------- */
function hudbaNaMape() {
  const posledni = S.hotovo[S.hotovo.length - 1];
  return posledni ? STANOVISTE[posledni - 1].hudba : "01-nesem";
}
function cilTrasy() {
  const id = dalsiId();
  if (id) return { id, ...STANOVISTE[id - 1] };
  return { id: null, nazev: "Vánoční strom", kam: "k vánočnímu stromu", misto: "Husovo náměstí, kousek od radnice", ...HRA.strom };
}
let vibrovanoU = null;
function obrMapa() {
  Zvuk.hraj(hudbaNaMape());
  const cil = cilTrasy();
  obsah.innerHTML = `<div class="mapa-obal">
    <div id="mapa" aria-label="Mapa trasy"></div>
    <div class="mapa-ovladani">
      <button id="btn-ja" aria-label="Ukázat mou polohu">${IKONA_JA}</button>
      <button id="btn-trasa" aria-label="Ukázat celou trasu">${IKONA_TRASA}</button>
    </div>
    <div class="mapa-karta" id="mapa-karta">
      <div class="radek">
        <div class="cislo ${cil.id ? "" : "strom"}">${cil.id || IKONA_STROM}</div>
        <div><span class="stitek">${cil.id ? `Stanoviště ${cil.id} z 8 · ${cil.nazev}` : "Finále"}</span><h3>Dojděte ${cil.kam}</h3><p class="misto">${cil.misto}</p></div>
      </div>
      <p class="vzdalenost" id="vzd" style="margin:10px 0">Hledáme vaši polohu…</p>
      <button class="btn plny" data-akce="na-miste">${cil.id ? "Jsme na místě" : "Jsme u stromu"}</button>
    </div>
  </div>`;
  predNacti(cil.id ?? 9);

  if (!window.L) {
    $("#mapa").innerHTML = `<p style="padding:24px;color:#13234a">Mapu se nepodařilo načíst. Hrát se dá i bez ní, stačí jít podle čísel stanovišť.</p>`;
    return;
  }
  const m = L.map("mapa", { zoomControl: false, attributionControl: true });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    crossOrigin: true,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(m);
  const trasa = L.polyline(TRASA, { color: "#c8231f", weight: 5, opacity: 0.75, dashArray: "1 10", lineCap: "round" }).addTo(m);
  STANOVISTE.forEach((s) => {
    const stav = S.hotovo.includes(s.id) ? "hotovo" : s.id === cil.id ? "aktivni" : "";
    const ikona = L.divIcon({ className: "", html: `<div class="znacka ${stav}">${stav === "hotovo" ? ozdobaSVG(s.ozdoba) : s.id}</div>`, iconSize: [38, 38], iconAnchor: [19, 19] });
    L.marker([s.lat, s.lng], { icon: ikona, title: s.nazev, zIndexOffset: stav === "aktivni" ? 1000 : 0 }).addTo(m).on("click", () => klikZnacka(s.id));
  });
  const ikonaStromu = L.divIcon({ className: "", html: `<div class="znacka strom ${cil.id ? "" : "aktivni"}">${IKONA_STROM}</div>`, iconSize: [44, 44], iconAnchor: [22, 22] });
  L.marker([HRA.strom.lat, HRA.strom.lng], { icon: ikonaStromu, title: "Vánoční strom", zIndexOffset: cil.id ? 500 : 1000 }).addTo(m).on("click", () => klikZnacka(null));

  const ukazCil = () => m.fitBounds(L.latLng(cil.lat, cil.lng).toBounds(140), { paddingTopLeft: [20, 20], paddingBottomRight: [20, 200], maxZoom: 18 });
  ukazCil();
  setTimeout(() => m.invalidateSize(), 60);

  let ja = null, jaKruh = null;
  const aktualizuj = () => {
    const vzd = $("#vzd"), karta = $("#mapa-karta");
    if (!vzd) return;
    if (Poloha.pos) {
      const ll = [Poloha.pos.lat, Poloha.pos.lng];
      if (!ja) {
        jaKruh = L.circle(ll, { radius: Poloha.pos.acc, color: "#2b7bff", weight: 1, fillOpacity: 0.08, interactive: false }).addTo(m);
        ja = L.marker(ll, { icon: L.divIcon({ className: "", html: '<div class="ja"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }), interactive: false, zIndexOffset: 2000 }).addTo(m);
      } else {
        ja.setLatLng(ll);
        jaKruh.setLatLng(ll).setRadius(Poloha.pos.acc);
      }
      const d = vzdalenost(Poloha.pos, cil);
      const blizko = d < 30;
      karta.classList.toggle("blizko", blizko);
      vzd.textContent = blizko ? "Jste na místě!" : `Ještě asi ${zaokrouhli(d)} m${Poloha.pos.acc > 60 ? " (GPS je zatím nepřesná)" : ""}`;
      const klic = cil.id ?? 9;
      if (blizko && vibrovanoU !== klic) { vibrovanoU = klic; navigator.vibrate?.(200); }
    } else if (Poloha.chyba) {
      vzd.textContent = Poloha.chyba.code === 1 ? "Polohu jste nepovolili. Řiďte se mapou." : "Polohu se nedaří zjistit. Řiďte se mapou.";
    }
  };
  Poloha.posluchaci.add(aktualizuj);
  Poloha.start();
  aktualizuj();
  $("#btn-ja").addEventListener("click", () => {
    if (Poloha.pos) m.setView([Poloha.pos.lat, Poloha.pos.lng], 18);
    else hlaska("Polohu zatím nevidíme. Povolte prohlížeči přístup k poloze.", 4000);
  });
  $("#btn-trasa").addEventListener("click", () => m.fitBounds(trasa.getBounds(), { paddingTopLeft: [20, 20], paddingBottomRight: [20, 200] }));
  uklid.push(() => { Poloha.posluchaci.delete(aktualizuj); m.remove(); });

  if (!S.tipMapa) {
    S.tipMapa = true;
    uloz();
    setTimeout(() => hlaska("Mapa ukazuje, kam jít dál. Až tam budete, klepněte na tlačítko dole.", 6000), 700);
  }
}
function klikZnacka(id) {
  const st = id ? STANOVISTE[id - 1] : null;
  const dalsi = dalsiId();
  let text, tlacitko = "";
  if (!st) {
    text = dalsi ? "Ke stromu se vrátíte, až budete mít všech osm ozdob." : "Všechny ozdoby máte. Strom čeká.";
    if (!dalsi) tlacitko = `<button class="btn plny" data-jit="9">Jsme u stromu</button>`;
  } else if (S.hotovo.includes(id)) {
    text = `Tady jste už byli. ${cap(OZDOBY[st.ozdoba].nazev)} je v krabici.`;
    tlacitko = `<button class="btn druhy plny" data-jit="${id}">Přečíst znovu</button>`;
  } else if (id === dalsi) {
    text = st.misto;
    tlacitko = `<button class="btn plny" data-jit="${id}">Jsme na místě</button>`;
  } else {
    text = "Na tohle stanoviště přijde řada později. Postupujte podle čísel.";
  }
  const el = otevriOkno(`<div class="okno-hlava"><h2>${st ? `${id}. ${st.nazev}` : "Vánoční strom"}</h2><button class="zavrit" data-zavrit aria-label="Zavřít">×</button></div>
    <p>${text}</p>${tlacitko}`);
  el.addEventListener("click", (e) => {
    const b = e.target.closest("[data-jit]");
    if (!b) return;
    const cil = Number(b.dataset.jit);
    if (cil === 9 || cil === dalsi) zavriOkno().then(naMiste);
    else zOknaNa("stanoviste", cil);
  });
}
async function naMiste(tlacitko) {
  const cil = cilTrasy(), klic = cil.id ?? 9;
  if (!S.poloha[klic]) {
    const b = tlacitko instanceof HTMLElement ? tlacitko : null, popisek = b?.textContent;
    if (b) { b.disabled = true; b.textContent = "Ověřujeme polohu…"; }
    const pos = await Poloha.cekej(6000);
    if (b) { b.disabled = false; b.textContent = popisek; }
    const d = pos ? vzdalenost(pos, cil) : null;
    if (d != null && d <= 120 + Math.min(pos.acc, 100)) S.poloha[klic] = "gps";
    else {
      const ok = await potvrd({
        nadpis: "Jste opravdu na místě?",
        text: (d != null
          ? `Podle GPS zbývá do cíle ještě asi ${zaokrouhli(d)} m.`
          : "Polohu se nepodařilo ověřit.") + ` Odpověď najdete jen přímo na místě. Když úlohu otevřete už teď, přidá vám to k času ${minutAk(HRA.trestPoloha)}.`,
        ano: `Otevřít (+${HRA.trestPoloha} min)`, ne: "Ještě jdeme",
      });
      if (!ok) return;
      S.poloha[klic] = "rucne";
      pridejPenalizaci(HRA.trestPoloha, "poloha");
    }
    uloz();
  }
  zobraz(cil.id ? "stanoviste" : "finale", cil.id);
}

/* ---------- Průběh jednotlivých úloh ----------
   Kdy tým úlohu otevřel, kdy ji vyřešil a kolikrát chyboval. Posílá se s výsledkem,
   aby tvůrce hry viděl, kterou úlohu zjednodušit. Klíč: číslo stanoviště, finále je „strom“. */
function zaznamUlohy(k) {
  if (!S.ulohy) S.ulohy = {};
  if (!S.ulohy[k]) S.ulohy[k] = {};
  return S.ulohy[k];
}
const ulohaTed = () => (aktualni.obr === "stanoviste" ? Number(aktualni.param) || null : aktualni.obr === "finale" ? "strom" : null);
function zacniUlohu(k) {
  const u = zaznamUlohy(k);
  if (!u.zacatek) { u.zacatek = Date.now(); uloz(); }
}
function dokonciUlohu(k) {
  const u = zaznamUlohy(k);
  if (!u.konec) { u.konec = Date.now(); uloz(); }
}
function prubehUloh() {
  return [...STANOVISTE.map((s) => s.id), "strom"].map((k) => {
    const u = (S.ulohy || {})[k] || {};
    return {
      napovedy: S.napovedy[k] || 0,
      reseni: !!S.reseni[k],
      chyby: u.chyby || 0,
      poloha: S.poloha[k === "strom" ? 9 : k] || "",
      s: u.zacatek && u.konec >= u.zacatek ? Math.round((u.konec - u.zacatek) / 1000) : null,
    };
  });
}

/* ---------- Stanoviště ---------- */
function obrStanoviste(param) {
  const id = Number(param), st = STANOVISTE[id - 1];
  Zvuk.hraj(st.hudba);
  obsah.innerHTML = `<section class="obrazovka">
    <div class="st-hlava">${video(st.video)}</div>
    <div class="st-titul"><span class="stitek">${id}/8 · ${st.nazev}</span><h2>${st.titul}</h2><p class="misto">${cap(st.misto)}</p>${tlacitkoVypraveni(`stanoviste:${id}`)}</div>
    <div class="pribeh">${odstavce(st.pribeh)}</div>
    <div id="uloha"></div>
  </section>`;
  pustVidea();
  const hlava = $(".st-hlava");
  hlava.addEventListener("click", (e) => zkusPrekvapeni(hlava, st.video, e));
  Zvuk.predNacti(zvukySady(st.video));
  if (S.hotovo.includes(id)) vykresliUspech(st, false);
  else { zacniUlohu(id); vykresliUlohu(st); }
  predNacti(id + 1);
}
function vykresliUlohu(st) {
  const u = st.uloha;
  $("#uloha").innerHTML = `<div class="karta uloha" id="uloha-karta">
    <span class="stitek">Úloha</span>
    <h3>${u.popis}</h3>
    <div class="zadani ${st.id === 3 ? "verse" : ""}">${odstavce(u.zadani)}</div>
    <div id="interakce"></div>
    <p class="zprava" id="zprava" role="status" aria-live="polite"></p>
    <div class="napovedy" id="napovedy"></div>
  </div>`;
  TYPY[u.typ](st, $("#interakce"));
  vykresliNapovedy(st.id, u.napovedy.map((t) => ({ text: () => t })), { text: u.reseni, akce: () => vyreseno(st) });
}
function spatne(text, trest = true) {
  const z = $("#zprava"), k = $("#uloha-karta");
  if (trest) pridejPenalizaci(HRA.trestChyba, "chyba");
  if (z) {
    z.className = "zprava";
    z.innerHTML = esc(text || SPATNE[Math.floor(Math.random() * SPATNE.length)]) + (trest ? ` <span class="trest-stitek">+${HRA.trestChyba} min</span>` : "");
  }
  if (k) { k.classList.remove("chyba-tres"); void k.offsetWidth; k.classList.add("chyba-tres"); }
  navigator.vibrate?.(80);
  Zvuk.bum();
}
const normalizuj = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
function mulberry(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

let vedleVysvetleno = false;
const TYPY = {
  text(st, el) {
    const u = st.uloha;
    el.innerHTML = `<form class="odpoved" autocomplete="off">
      <input class="pole" id="odp" type="text" enterkeyhint="done" autocapitalize="none" autocorrect="off" spellcheck="false"
        placeholder="${st.id === 3 ? "Dokončete verš" : "Vaše odpověď"}" aria-label="Odpověď">
      <button class="btn" type="submit">Ověřit</button></form>`;
    $("form", el).addEventListener("submit", (e) => {
      e.preventDefault();
      const pole = $("#odp"), v = normalizuj(pole.value);
      if (!v) { pole.focus(); return; }
      if (u.obsahuje.every((skupina) => skupina.some((s) => v.includes(s)))) { pole.blur(); vyreseno(st); }
      else spatne();
    });
  },

  cislo(st, el) {
    let n = S.prubeh[st.id] ?? 0;
    el.innerHTML = `<div class="pocitadlo">
        <button type="button" data-d="-1" aria-label="Méně">−</button>
        <output id="cislo" aria-live="polite">${n}</output>
        <button type="button" data-d="1" aria-label="Více">+</button>
      </div>
      <button class="btn plny" type="button" id="over">Ověřit</button>`;
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-d]");
      if (!b) return;
      n = Math.max(0, Math.min(30, n + Number(b.dataset.d)));
      $("#cislo").textContent = n;
      S.prubeh[st.id] = n;
      uloz();
    });
    $("#over", el).addEventListener("click", () => {
      if (n === st.uloha.spravne) vyreseno(st);
      else if (n === 0) spatne("Nejdřív nastavte číslo tlačítky plus a minus.", false);
      else spatne();
    });
  },

  volba(st, el) {
    const u = st.uloha;
    let vyber = null;
    el.innerHTML = `<div class="volby">${u.moznosti.map((m, i) => `
        <button type="button" class="volba" data-i="${i}" aria-pressed="false">
          <span class="tvar" aria-hidden="true">${m.ikona || "?"}</span>
          <span><b>${m.text}</b>${m.rika ? `<span class="bublina">„${m.rika}“</span>` : ""}</span>
        </button>`).join("")}</div>
      <p class="otazka">${u.otazka}</p>
      <button class="btn plny" type="button" id="over" disabled>Vyberte odpověď</button>`;
    el.addEventListener("click", (e) => {
      const z = e.target.closest(".volba");
      if (!z) return;
      vyber = u.moznosti[Number(z.dataset.i)];
      $$(".volba", el).forEach((x) => { x.classList.toggle("vybrane", x === z); x.setAttribute("aria-pressed", String(x === z)); });
      const b = $("#over", el);
      b.disabled = false;
      b.textContent = u.tlacitko || "Potvrdit";
    });
    $("#over", el).addEventListener("click", () => (vyber?.text === u.spravne ? vyreseno(st) : spatne(vyber?.spatne || u.spatne)));
  },

  chyby(st, el) {
    const u = st.uloha;
    const nalez = new Set(S.prubeh[st.id] || []);
    el.innerHTML = `<div class="chyby-obal"><div class="chyby-plocha" id="plocha">
        <img src="${u.obrazek}" alt="Ptáčkova kresba Pražské brány" draggable="false"></div></div>
      <div class="chyby-stav">
        <span class="tecky" id="tecky" aria-label="Nalezené chyby">${u.chyby.map(() => "<i></i>").join("")}</span>
      </div>`;
    const plocha = $("#plocha", el);
    const tecky = () => $$("#tecky i", el).forEach((t, i) => t.classList.toggle("ano", i < nalez.size));
    const krouzek = (i) => {
      const c = u.chyby[i];
      const x = c.body.reduce((a, b) => a + b[0], 0) / c.body.length, y = c.body.reduce((a, b) => a + b[1], 0) / c.body.length;
      const roz = Math.max(...c.body.map((b) => Math.hypot(b[0] - x, b[1] - y)));
      const d = document.createElement("div");
      d.className = "krouzek";
      d.style.cssText = `left:${(x / u.sirka) * 100}%;top:${(y / u.vyska) * 100}%;width:${((c.r + roz) * 2 / u.sirka) * 100}%;aspect-ratio:1`;
      plocha.append(d);
    };
    nalez.forEach(krouzek);
    tecky();
    plocha.addEventListener("click", (e) => {
      const r = plocha.getBoundingClientRect(), k = r.width / u.sirka;
      const x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k;
      const blizko = (body, rr) => body.some(([bx, by]) => Math.hypot(bx - x, by - y) <= Math.max(rr, 24 / k));
      const i = u.chyby.findIndex((c, j) => !nalez.has(j) && blizko(c.body, c.r));
      const bod = { x: (x / u.sirka) * 100, y: (y / u.vyska) * 100 };
      if (i >= 0) {
        nalez.add(i);
        S.prubeh[st.id] = [...nalez];
        uloz();
        krouzek(i);
        tecky();
        Zvuk.cink(1 + nalez.size * 0.12);
        const c = u.chyby[i];
        if (c.zvuk) { Zvuk.efekt(c.zvuk); bublina(plocha, bod, c.citoslovce); }
        navigator.vibrate?.(40);
        if (nalez.size === u.chyby.length) { hlaska("Všechny tři chyby jsou venku!"); setTimeout(() => vyreseno(st), 900); }
        else hlaska(`Správně, ${u.chyby[i].nazev}. Zbývá ${u.chyby.length - nalez.size}.`);
        return;
      }
      if (u.chyby.some((c, j) => nalez.has(j) && blizko(c.body, c.r))) { hlaska("Tuhle chybu už máte."); return; }
      const o = u.ostatni.find((o) => blizko(o.body, o.r));
      if (o?.zvuk) { Zvuk.efekt(o.zvuk); bublina(plocha, bod, o.citoslovce); }
      if (o?.vtip) { hlaska(o.text, 3800); return; }
      // Ťuknutí vedle je špatná odpověď, stojí minutu.
      const v = document.createElement("div");
      v.className = "vedle";
      v.style.left = `${bod.x}%`;
      v.style.top = `${bod.y}%`;
      v.innerHTML = `<b>+${HRA.trestChyba}</b>`;
      plocha.append(v);
      setTimeout(() => v.remove(), 1100);
      pridejPenalizaci(HRA.trestChyba, "chyba");
      Zvuk.bum();
      if (o) hlaska(`${o.text} Stojí to minutu.`, 3800);
      else if (!vedleVysvetleno) { vedleVysvetleno = true; hlaska("Tady chyba není. Každé klepnutí vedle přidá minutu.", 4200); }
    });
  },

  pismena(st, el) {
    const u = st.uloha, n = u.pismena.length, rnd = mulberry(11);
    const ulozeno = S.prubeh[st.id];
    // okna[i] = index písmene v okénku i, null = prázdné okénko
    const okna = Array.isArray(ulozeno) && ulozeno.length === n ? ulozeno.slice() : Array(n).fill(null);
    const misto = u.pismena.map((_, i) => ({ x: (i % 4) * 24 + 1 + rnd() * 6, y: Math.floor(i / 4) * 48 + 4 + rnd() * 12, r: Math.round(rnd() * 28 - 14) }));
    el.innerHTML = `<div class="sloty" id="sloty">${u.pismena.map((_, i) => `<div class="slot" data-s="${i}" aria-label="Okénko ${i + 1}"></div>`).join("")}</div>
      <div class="snih-pismena" id="snih-p">${u.pismena.map((p, i) => `<button type="button" class="pismeno dlazdice" data-p="${i}" style="--x:${misto[i].x}%;--y:${misto[i].y}%;--r:${misto[i].r}deg" aria-label="Písmeno ${p}">${p}</button>`).join("")}</div>
      <div class="pismena-ovladani">
        <button type="button" class="btn druhy maly" id="vratit">Vrátit písmena</button>
        <button type="button" class="btn maly" id="over-slovo" disabled>Ověřit slovo</button>
      </div>`;
    const sloty = $$(".slot", el), snih = $("#snih-p", el), dlazdice = $$(".pismeno", el), over = $("#over-slovo", el);
    okna.forEach((p, i) => { if (p != null) sloty[i].append(dlazdice[p]); });
    const kde = (p) => okna.indexOf(p);
    const ulozOkna = () => {
      S.prubeh[st.id] = okna.slice();
      uloz();
      sloty.forEach((s, i) => s.classList.toggle("plny", okna[i] != null));
      over.disabled = okna.includes(null);
      const z = $("#zprava");
      if (z && !z.classList.contains("ok")) z.textContent = "";
    };
    const tvar = (p) => {
      const o = obdelnik(dlazdice[p], true);
      o.rot = kde(p) >= 0 ? 0 : misto[p].r;
      o.f = parseFloat(getComputedStyle(dlazdice[p]).fontSize);
      return o;
    };
    // Přesune písmeno p do okénka cil (nebo do sněhu, když je cil null) a nechá ho tam přeletět.
    const presun = (p, cil, z = null, ms = 340) => {
      const b = dlazdice[p], odkud = z || tvar(p);
      if (kde(p) >= 0) okna[kde(p)] = null;
      if (cil == null) snih.append(b);
      else { okna[cil] = p; sloty[cil].append(b); }
      b.style.visibility = "hidden";
      const na = tvar(p);
      return preletni(u.pismena[p], odkud, na, { ms, trida: "dlazdice", rotZ: odkud.rot || 0, rotNa: na.rot, pismo: [odkud.f, na.f] })
        .then(() => { b.style.visibility = ""; });
    };
    const okenkoNa = (bod) => {
      let nej = null, nd = Infinity;
      sloty.forEach((s) => {
        const r = s.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - bod.x, r.top + r.height / 2 - bod.y);
        if (d < nd) { nd = d; nej = s; }
      });
      return nej && nd < Math.max(44, nej.offsetWidth * 0.9) ? Number(nej.dataset.s) : null;
    };
    tahatelne(el, ".pismeno", {
      klik(b) {
        const p = Number(b.dataset.p);
        if (kde(p) >= 0) presun(p, null);
        else {
          const volne = okna.indexOf(null);
          if (volne < 0) { hlaska("Okénka jsou plná. Klepnutím na písmeno v okénku ho vrátíte do sněhu."); return; }
          presun(p, volne);
        }
        Zvuk.tuk();
        ulozOkna();
      },
      zacni(b) {
        const d = document.createElement("div");
        d.className = "duch dlazdice";
        d.textContent = b.textContent;
        document.body.append(d);
        b.style.visibility = "hidden";
        Zvuk.tuk(0.8);
        return d;
      },
      nad(b, bod) {
        const i = okenkoNa(bod);
        sloty.forEach((s, j) => s.classList.toggle("nad", j === i));
      },
      pust(b, duch, bod) {
        sloty.forEach((s) => s.classList.remove("nad"));
        const p = Number(b.dataset.p), odkud = kde(p), z = obdelnik(duch);
        z.w = 52 * 1.15; z.h = 56 * 1.15; z.f = parseFloat(getComputedStyle(duch).fontSize) * 1.15;
        duch.remove();
        b.style.visibility = "";
        const cil = bod ? okenkoNa(bod) : null;
        if (cil == null) presun(p, null, z, 300);
        else if (cil !== odkud) {
          const q = okna[cil];
          if (q != null) presun(q, odkud >= 0 ? odkud : null);
          presun(p, cil, z, 260);
        } else presun(p, cil, z, 220);
        Zvuk.tuk(1.2);
        ulozOkna();
      },
    });
    $("#vratit", el).addEventListener("click", () => {
      okna.forEach((p) => { if (p != null) presun(p, null); });
      ulozOkna();
    });
    over.addEventListener("click", () => {
      if (okna.includes(null)) return;
      if (okna.map((i) => u.pismena[i]).join("") === u.spravne) {
        sloty.forEach((s, i) => setTimeout(() => s.classList.add("hura"), i * 70));
        setTimeout(() => vyreseno(st), 700);
      } else spatne("Takové slovo knížka nezná. Písmena můžete přeházet tažením.");
    });
    ulozOkna();
  },
};

function vykresliNapovedy(klic, polozky, reseni) {
  const el = $("#napovedy");
  if (!el) return;
  const pouzito = S.napovedy[klic] || 0;
  let h = `<div class="napovedy-radek">${polozky.map((p, i) => `
    <button type="button" class="btn-siska" data-n="${i}" ${i !== pouzito ? "disabled" : ""}>
      ${siskaSVG()}<span>Nápověda ${i + 1} <small>${i < pouzito ? "použita" : `+${HRA.penalizace[i]} min`}</small></span>
    </button>`).join("")}</div>`;
  for (let i = 0; i < pouzito; i++) h += `<div class="napoveda-text"><b>Nápověda ${i + 1}:</b> ${polozky[i].text()}</div>`;
  if (reseni && S.reseni[klic]) {
    h += `<div class="napoveda-text"><b>Řešení:</b> ${reseni.text}</div><button class="btn plny" type="button" style="margin-top:12px" data-pokracovat>Pokračovat</button>`;
  } else if (reseni && pouzito >= polozky.length) {
    h += `<p style="margin:10px 0 0"><button type="button" class="odkaz" data-reseni>Pořád nic? Ukázat řešení (+${HRA.reseniPenalizace} min)</button></p>`;
  }
  el.innerHTML = h;
  el.onclick = async (e) => {
    const b = e.target.closest("[data-n]");
    if (b && !b.disabled) {
      const i = Number(b.dataset.n), min = HRA.penalizace[i];
      const ok = await potvrd({ nadpis: `Nápověda ${i + 1}`, text: `Nápověda přidá k vašemu času ${minutAk(min)}.`, ano: "Ukázat nápovědu", ne: "Ještě zkusíme" });
      if (!ok) return;
      S.napovedy[klic] = i + 1;
      pridejPenalizaci(min);
      polozky[i].akce?.();
      vykresliNapovedy(klic, polozky, reseni);
      $$(".napoveda-text", el).pop()?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }
    if (e.target.closest("[data-reseni]")) {
      const ok = await potvrd({ nadpis: "Ukázat řešení?", text: `Řešení přidá k vašemu času ${minutAk(HRA.reseniPenalizace)}. Ozdobu pak dostanete i tak.`, ano: "Ukázat řešení", ne: "Ještě zkusíme" });
      if (!ok) return;
      S.reseni[klic] = true;
      pridejPenalizaci(HRA.reseniPenalizace);
      vykresliNapovedy(klic, polozky, reseni);
      return;
    }
    if (e.target.closest("[data-pokracovat]")) reseni.akce();
  };
}

function vyreseno(st) {
  dokonciUlohu(st.id);
  if (!S.hotovo.includes(st.id)) {
    S.hotovo.push(st.id);
    S.hotovo.sort((a, b) => a - b);
  }
  uloz();
  navigator.vibrate?.([40, 60, 120]);
  Zvuk.cink(1);
  setTimeout(() => Zvuk.cink(1.26), 140);
  setTimeout(() => Zvuk.cink(1.5), 280);
  vykresliUspech(st, true);
}
function vykresliUspech(st, animace) {
  const o = OZDOBY[st.ozdoba];
  const posledni = st.id === 8;
  $("#uloha").innerHTML = `<div class="karta uspech" id="uspech">
    <span class="stitek">${animace ? "Vyřešeno" : "Hotovo"}</span>
    <div class="velka-ozdoba" id="velka">${ozdobaSVG(st.ozdoba, o.nazev)}</div>
    <h3>Máte ${AKUZATIV[st.ozdoba]}!</h3>
    ${tlacitkoVypraveni(`uspech:${st.id}`)}
    <div class="pribeh-text">${odstavce(st.po)}</div>
    <div class="prani"><b>Kde chce viset</b>${st.prani}</div>
    <button class="btn plny" type="button" data-akce="mapa">${posledni ? "Na mapu, ke stromu" : "Na mapu, k další ozdobě"}</button>
  </div>`;
  if (animace) {
    $("#uspech").scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => letDoKrabice(st.ozdoba), 1200);
  }
}
function vykresliKrabici() {
  const n = S.hotovo.length;
  krabice.innerHTML = `<div class="popis"><b>${n}/8</b>krabice</div>
    <div class="prihradky">${PORADI.map((o, i) => `<div class="prihradka">${S.hotovo.includes(i + 1) ? ozdobaSVG(o) : ""}</div>`).join("")}</div>`;
  krabice.setAttribute("aria-label", `Krabice s ozdobami: ${n} z 8. Otevřít.`);
}
function letDoKrabice(oz) {
  const zdroj = $("#velka"), cil = $$("#krabice .prihradka")[PORADI.indexOf(oz)];
  if (!zdroj || !cil || krabice.hidden) { vykresliKrabici(); return; }
  const a = zdroj.getBoundingClientRect(), b = cil.getBoundingClientRect();
  const k = document.createElement("div");
  k.className = "letici";
  k.innerHTML = ozdobaSVG(oz);
  Object.assign(k.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px` });
  document.body.append(k);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.width * 0.6);
    k.style.transform = `translate(${dx}px, ${dy}px) scale(${(b.height * 0.8) / (a.width * 1.2)})`;
  }));
  setTimeout(() => {
    k.remove();
    vykresliKrabici();
    krabice.classList.remove("ted");
    void krabice.offsetWidth;
    krabice.classList.add("ted");
    Zvuk.cink(0.75);
  }, 900);
}

/* ---------- Krabice, menu, zdroje ---------- */
function otevriKrabici() {
  const n = S.hotovo.length;
  const el = otevriOkno(`<div class="okno-hlava"><h2>Krabice s ozdobami</h2><button class="zavrit" data-zavrit aria-label="Zavřít">×</button></div>
    <p class="tlumeny mensi">${n === 8 ? "Máte všech osm. Teď je čas vrátit je na strom." : `Zatím ${n} z 8. Klepněte na ozdobu a uvidíte, kde jste ji našli.`}</p>
    <div class="mrizka">${PORADI.map((o, i) => {
      const ma = S.hotovo.includes(i + 1);
      return `<button type="button" class="policko" data-o="${o}" ${ma ? "" : "disabled"} aria-label="${ma ? OZDOBY[o].nazev : `Prázdná přihrádka, stanoviště ${i + 1}`}">
        ${ma ? ozdobaSVG(o) : `<span class="otaznik">?</span>`}<span>${ma ? cap(OZDOBY[o].nazev) : `stanoviště ${i + 1}`}</span></button>`;
    }).join("")}</div>
    <div id="detail"></div>`);
  el.addEventListener("click", (e) => {
    const p = e.target.closest(".policko");
    if (p) {
      $$(".policko", el).forEach((x) => x.classList.toggle("vybrane", x === p));
      ukazDetail(p.dataset.o, el);
      return;
    }
    const z = e.target.closest("[data-znovu]");
    if (z) zOknaNa("stanoviste", Number(z.dataset.znovu));
  });
}
function ukazDetail(o, el) {
  const i = PORADI.indexOf(o), st = STANOVISTE[i];
  const darek = o === "darecek";
  $("#detail", el).innerHTML = `<div class="detail">
    <div class="${darek ? "darek-pulz-ikona" : ""}">${ozdobaSVG(o)}</div>
    <div><h3 style="margin-bottom:.2em">${cap(OZDOBY[o].nazev)}</h3>
      <p class="tlumeny mensi">Stanoviště ${st.id}: ${st.nazev}</p>
      <p style="margin-top:6px">${darek ? "Když s ním zatřesete, uvnitř něco chrastí. Otevřít ho můžete až u stromu." : st.titul}</p>
      <button type="button" class="odkaz" style="padding:8px 0" data-znovu="${st.id}">Přečíst příběh znovu</button>
    </div></div>`;
  if (darek) navigator.vibrate?.([30, 40, 30]);
}
function otevriMenu() {
  const el = otevriOkno(`<div class="okno-hlava"><h2>Menu</h2><button class="zavrit" data-zavrit aria-label="Zavřít">×</button></div>
    <div class="menu-polozky">
      ${S.zacatek && !S.finale.otevreno ? `<button class="btn druhy plny" data-m="mapa">Mapa</button><button class="btn druhy plny" data-m="krabice">Krabice s ozdobami</button>` : ""}
      ${S.finale.otevreno ? `<button class="btn druhy plny" data-m="vysledek">Náš výsledek</button>` : ""}
      <button class="btn druhy plny" data-m="navod">Jak se hraje</button>
      <button class="btn druhy plny" data-m="zvuk">${S.zvuk ? "Vypnout zvuk" : "Zapnout zvuk"}</button>
      <button class="btn druhy plny" data-m="zdroje">Zdroje a licence</button>
      ${S.zacatek ? `<button class="btn druhy plny" data-m="znovu">Začít hru znovu</button>` : ""}
    </div>`);
  el.addEventListener("click", (e) => {
    const b = e.target.closest("[data-m]");
    if (!b) return;
    const m = b.dataset.m;
    if (m === "mapa" || m === "vysledek") zOknaNa(m);
    else if (m === "krabice") otevriKrabici();
    else if (m === "navod") otevriNavod();
    else if (m === "zdroje") otevriZdroje();
    else if (m === "zvuk") {
      Zvuk.nastav(!S.zvuk);
      b.textContent = S.zvuk ? "Vypnout zvuk" : "Zapnout zvuk";
      if (S.zvuk) { if (Zvuk.uspano) Zvuk.postavZnovu(); Zvuk.hraj(Zvuk.chtene || hudbaNaMape()); }
    }
    else if (m === "znovu") zavriOkno().then(resetHry);
  });
}
function otevriNavod() {
  otevriOkno(`<div class="okno-hlava"><h2>Jak se hraje</h2><button class="zavrit" data-zavrit aria-label="Zavřít">×</button></div>
    ${INFO.map((b) => `<h3 style="color:var(--zlata-2);margin-top:14px">${b.nadpis}</h3><p>${b.text}</p>`).join("")}
    <ul class="tipy">${TIPY.map((t) => `<li>${t}</li>`).join("")}</ul>`);
}
function otevriZdroje() {
  otevriOkno(`<div class="okno-hlava"><h2>Zdroje a licence</h2><button class="zavrit" data-zavrit aria-label="Zavřít">×</button></div>
    <ul class="zdroje">${ZDROJE.map((z) => `<li>${z}</li>`).join("")}</ul>
    <p class="tlumeny mensi">${HRA.databaze ? `Postup hry a čas zůstávají ve vašem telefonu. Do tabulky výsledků se dostane jen to, co na konci sami odešlete: název týmu, čas, trestné minuty, počet míst ověřených přes GPS a fotka, pokud ji se souhlasem přidáte. U každého stanoviště se uloží i počet nápověd a chyb a doba řešení. Výsledky a fotky spravuje tvůrce hry v Google Tabulce a na Google Disku a smaže je nejpozději ${esc(HRA.uchovani)}. Dřívější smazání si můžete vyžádat na adrese ${esc(HRA.kontakt)}.` : "Hra nesbírá žádné osobní údaje. Postup, čas i fotka zůstávají jen ve vašem telefonu."} Polohu aplikace potřebuje jen k tomu, aby ukázala vzdálenost k dalšímu stanovišti a ověřila, že jste na místě. Samotnou polohu nikam neposílá.</p>`);
}
async function resetHry() {
  const ok = await potvrd({ nadpis: "Začít znovu?", text: "Smaže se postup i čas a hra začne od začátku.", ano: "Ano, začít znovu", ne: "Ne, zpět", nebezpecne: true });
  if (!ok) return;
  const zvuk = S.zvuk;
  S = vychoziStav();
  S.zvuk = zvuk;
  uloz();
  Zvuk.ztlum(1);
  Zvuk.aktualni = null;
  Zvuk.chtene = null;
  vykresliKrabici();
  zobraz("uvod", null, "replace");
}

/* ---------- Finále u stromu ---------- */
let vybrana = null;
const proc = (h) => `left:${(h.x / 864) * 100}%;top:${(h.y / 1152) * 100}%`;
function obrFinale() {
  Zvuk.hraj(FINALE.hudba);
  const otevreno = S.finale.otevreno;
  obsah.innerHTML = `<section class="obrazovka finale">
    <div class="st-titul" style="margin-top:0"><span class="stitek">Finále</span><h2>Rozsviťte strom</h2>${otevreno ? "" : tlacitkoVypraveni("finale")}</div>
    <div class="pribeh" id="f-pred">${odstavce(FINALE.pred)}</div>
    <div class="finale-strom ${otevreno ? "sviti hned hotovo" : ""}" id="strom">
      <img class="zaklad" src="media/strom.jpg" alt="Vánoční strom s betlémem na Husově náměstí">
      <img class="vrstva-obr svetlo" src="media/strom.jpg" alt="">
      <video class="vrstva-obr video" data-pozdeji muted loop playsinline preload="auto" poster="media/strom.jpg" src="media/strom.mp4" aria-hidden="true"></video>
      ${HACKY.map((h, i) => `<button type="button" class="hacek" data-h="${i}" style="${proc(h)}" aria-label="Místo na stromě: ${PATRA[h.patro]}"></button>`).join("")}
      <div id="na-strome"></div>
    </div>
    <div id="f-ovladani" ${otevreno ? "hidden" : ""}>
      <p class="tlumeny mensi" style="margin-top:10px">${FINALE.navod}</p>
      <div class="finale-krabice" id="fk"></div>
      <div class="napovedy" id="napovedy"></div>
    </div>
    <div id="f-dal"></div>
  </section>`;
  vybrana = null;
  vykresliStrom();
  Zvuk.predNacti(zvukySady("strom"));
  $("#strom").addEventListener("click", (e) => {
    if (e.target.closest(".darek-pulz")) { otevritDarek(); return; }
    const h = !S.finale.otevreno && e.target.closest(".hacek");
    if (h && vybrana) { zkusPovesit(vybrana, Number(h.dataset.h)); return; }
    if (zkusPrekvapeni($("#strom"), "strom", e)) return;
    if (h && !h.classList.contains("plny")) hlaska("Nejdřív vyberte ozdobu v krabici pod stromem.");
  });
  if (otevreno) {
    pridejRaka(true);
    const v = $("#strom video");
    v.muted = true;
    v.play().catch(() => {});
    konecText(false);
    return;
  }
  if (!S.konec) zacniUlohu("strom");
  vykresliNapovedy("strom", [
    { text: () => PORADI.map((o) => `<br><b>${cap(OZDOBY[o].nazev)}:</b> „${PRANI[o]}“`).join("") },
    { text: () => "Jednu ozdobu jsme pověsili za vás.", akce: povesJednu },
  ], null);
  nastavTahani();
  if (Object.keys(S.finale.visi).length === 8) vseVisi(false);
}
function vykresliStrom() {
  const visi = S.finale.visi;
  $("#na-strome").innerHTML = Object.entries(visi).map(([i, o]) => `<div class="na-strome ${o === "hvezda" ? "hvezda" : ""}" data-o="${o}" data-h="${i}" style="${proc(HACKY[i])}">${ozdobaSVG(o)}</div>`).join("");
  $$(".hacek").forEach((b) => {
    const plny = visi[b.dataset.h] != null;
    b.classList.toggle("plny", plny);
    b.classList.toggle("cil", !!vybrana && !plny);
  });
  const fk = $("#fk");
  if (!fk) return;
  const naStrome = Object.values(visi);
  fk.innerHTML = PORADI.map((o) => `<button type="button" data-o="${o}" class="${naStrome.includes(o) ? "prazdna" : ""} ${vybrana === o ? "vybrana" : ""}" aria-label="${OZDOBY[o].nazev}">${ozdobaSVG(o)}</button>`).join("");
}
function nastavTahani() {
  tahatelne($("#fk"), "button[data-o]:not(.prazdna)", {
    klik(b) {
      vybrana = vybrana === b.dataset.o ? null : b.dataset.o;
      zvyrazni();
      if (vybrana) hlaska(`${cap(OZDOBY[vybrana].nazev)}: teď klepněte na místo na stromě.`, 2200);
    },
    zacni(b) {
      const d = document.createElement("div");
      d.className = "duch ozdoba-duch";
      d.innerHTML = ozdobaSVG(b.dataset.o);
      document.body.append(d);
      b.classList.add("ceka");
      vybrana = b.dataset.o;
      zvyrazni();
      Zvuk.tuk(0.8);
      return d;
    },
    nad(b, bod) {
      const h = hacekNa(bod.x, bod.y);
      $$(".hacek").forEach((x) => x.classList.toggle("nad", Number(x.dataset.h) === h));
    },
    pust(b, duch, bod) {
      $$(".hacek.nad").forEach((x) => x.classList.remove("nad"));
      const o = b.dataset.o, z = ramOzdoby(duch);
      duch.remove();
      const h = bod ? hacekNa(bod.x, bod.y) : null;
      if (h != null) { b.classList.remove("ceka"); zkusPovesit(o, h, z); return; }
      vybrana = null;
      zvyrazni();
      preletni(ozdobaSVG(o), z, ramOzdoby($("svg", b) || b), { ms: 320 }).then(() => b.classList.remove("ceka"));
    },
  });
}
function zvyrazni() {
  $$("#fk button").forEach((b) => b.classList.toggle("vybrana", b.dataset.o === vybrana));
  $$(".hacek").forEach((b) => b.classList.toggle("cil", !!vybrana && S.finale.visi[b.dataset.h] == null));
}
function hacekNa(x, y) {
  let nej = null, nd = Infinity;
  $$(".hacek").forEach((b) => {
    if (S.finale.visi[b.dataset.h] != null) return;
    const r = b.getBoundingClientRect();
    const d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y);
    if (d < nd) { nd = d; nej = Number(b.dataset.h); }
  });
  return nd < $("#strom").getBoundingClientRect().width * 0.12 ? nej : null;
}
// z = odkud ozdoba letí (duch pod prstem); bez něj letí z krabice.
function zkusPovesit(o, h, z = null) {
  const visi = S.finale.visi;
  const b = $(`#fk button[data-o="${o}"]`);
  const odkud = z || (b ? ramOzdoby($("svg", b) || b) : null);
  if (visi[h] != null) { hlaska("Tady už něco visí. Zkuste jiné místo."); vybrana = null; zvyrazni(); return; }
  if (OZDOBY[o].patro === HACKY[h].patro) {
    visi[h] = o;
    vybrana = null;
    uloz();
    vykresliStrom();
    const nova = $(`.na-strome[data-h="${h}"]`);
    nova.style.visibility = "hidden";
    preletni(ozdobaSVG(o), odkud, ramOzdoby($("svg", nova) || nova), { ms: 480, krivka: "cubic-bezier(.35,.75,.45,1)" }).then(() => {
      nova.style.visibility = "";
      nova.classList.add("houpe");
      Zvuk.cink(1 + Object.keys(visi).length * 0.07);
      navigator.vibrate?.(30);
      if (Object.keys(visi).length === 8 && !$("#f-ovladani").hidden) vseVisi(true);
    });
    return;
  }
  // Špatné místo: ozdoba doletí k háčku, sklouzne zpátky do krabice a řekne, kde chce viset.
  vybrana = null;
  zvyrazni();
  pridejPenalizaci(HRA.trestChyba, "chyba");
  const hacek = $(`.hacek[data-h="${h}"]`), u = obdelnik(hacek);
  const uHacku = { cx: u.cx, cy: u.cy, w: odkud ? odkud.w * 0.85 : u.w, h: odkud ? odkud.h * 0.85 : u.h };
  b?.classList.add("ceka");
  hacek.classList.add("odmita");
  Zvuk.bum();
  navigator.vibrate?.(80);
  preletni(ozdobaSVG(o), odkud, uHacku, { ms: 300 })
    .then(() => preletni(ozdobaSVG(o), uHacku, b ? ramOzdoby($("svg", b) || b) : uHacku, { ms: 520, krivka: "cubic-bezier(.5,0,.6,1)", rotNa: -12 }))
    .then(() => {
      hacek.classList.remove("odmita");
      const bb = $(`#fk button[data-o="${o}"]`);
      if (!bb) return;
      bb.classList.remove("ceka");
      bb.classList.add("zpet");
      setTimeout(() => bb.classList.remove("zpet"), 600);
    });
  hlaska(`${cap(OZDOBY[o].nazev)} tu viset nechce (+${HRA.trestChyba} min): „${PRANI[o]}“`, 5200);
}
function povesJednu() {
  const visi = S.finale.visi, naStrome = Object.values(visi);
  const o = PORADI.find((x) => !naStrome.includes(x));
  if (!o) return;
  const h = HACKY.findIndex((k, i) => k.patro === OZDOBY[o].patro && visi[i] == null);
  if (h >= 0) zkusPovesit(o, h);
}
function vseVisi(ted) {
  if (!S.konec) { S.konec = Date.now(); dokonciUlohu("strom"); uloz(); tik(); }
  if (ted) konfety();
  $("#f-ovladani").hidden = true;
  $(`.na-strome[data-o="darecek"]`)?.classList.add("darek-pulz");
  $("#f-dal").innerHTML = `<div class="karta"><div class="pribeh-text"><p>${FINALE.otevrit}</p></div>
    <button class="btn plny cerveny" type="button" data-akce="otevrit-darek">Otevřít dáreček</button></div>`;
  if (ted) setTimeout(() => $("#f-dal").scrollIntoView({ behavior: "smooth", block: "end" }), 500);
}
// Konfety se rozletí ze spodních rohů obrazovky a pomalu se snesou dolů.
function konfety() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("canvas");
  c.className = "konfety";
  c.setAttribute("aria-hidden", "true");
  document.body.append(c);
  const W = innerWidth, H = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
  c.width = W * dpr;
  c.height = H * dpr;
  const g = c.getContext("2d");
  g.scale(dpr, dpr);
  const barvy = ["#f2c94c", "#ffe08a", "#c8231f", "#2e8b57", "#fdf6e3", "#5aa9e6", "#f08cae"];
  const castice = [];
  const davka = (x, smer) => {
    for (let i = 0; i < 80; i++) {
      const uhel = smer + (Math.random() - 0.5) * 0.9, v = 13 + Math.random() * 13;
      castice.push({
        x, y: H * 0.8, vx: Math.cos(uhel) * v, vy: Math.sin(uhel) * v,
        w: 6 + Math.random() * 6, h: 4 + Math.random() * 5, r: Math.random() * 6.3, vr: (Math.random() - 0.5) * 0.3,
        f: Math.random() * 6.3, barva: barvy[i % barvy.length], kruh: Math.random() < 0.2,
      });
    }
  };
  davka(-10, -1.05);
  davka(W + 10, -Math.PI + 1.05);
  const zacatek = performance.now();
  let pred = zacatek;
  const krok = (t) => {
    const k = Math.min(3, (t - pred) / 16.7), cas = t - zacatek;
    pred = t;
    g.clearRect(0, 0, W, H);
    g.globalAlpha = cas > 4200 ? Math.max(0, 1 - (cas - 4200) / 900) : 1;
    let zive = 0;
    castice.forEach((p) => {
      const brzda = 0.955 ** k;
      p.vx *= brzda;
      p.vy = p.vy * brzda + 0.14 * k;
      p.f += 0.11 * k;
      p.r += p.vr * k;
      p.x += (p.vx + Math.sin(p.f) * 0.7) * k;
      p.y += p.vy * k;
      if (p.y > H + 20) return;
      zive++;
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.r);
      g.fillStyle = p.barva;
      if (p.kruh) { g.beginPath(); g.arc(0, 0, p.w / 2.6, 0, 6.3); g.fill(); }
      else g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.cos(p.f));
      g.restore();
    });
    if (zive && cas < 5100) requestAnimationFrame(krok);
    else c.remove();
  };
  requestAnimationFrame(krok);
}
function pridejRaka(hned) {
  const pod = HACKY.find((h) => h.patro === "pod");
  const rak = document.createElement("div");
  rak.className = "rak-na-strome";
  rak.innerHTML = ozdobaSVG("rak", "rak");
  const cil = { x: RAK_MISTO[0], y: RAK_MISTO[1] };
  rak.style.cssText = hned ? proc(cil) : `${proc({ x: pod.x, y: pod.y - 70 })};transform:translate(-50%,-50%) scale(0)`;
  $("#strom").append(rak);
  return rak;
}
function jiskry(x, y, pocet = 14) {
  const s = $("#strom");
  for (let i = 0; i < pocet; i++) {
    const j = document.createElement("i");
    j.className = "jiskra";
    const uhel = Math.random() * Math.PI * 2, d = 30 + Math.random() * 70;
    j.style.cssText = `${proc({ x, y })};--dx:${Math.cos(uhel) * d}px;--dy:${Math.sin(uhel) * d}px`;
    s.append(j);
    setTimeout(() => j.remove(), 1300);
  }
}
async function otevritDarek() {
  if (S.finale.otevreno) return;
  S.finale.otevreno = true;
  uloz();
  const pod = HACKY.find((h) => h.patro === "pod");
  $(`.na-strome[data-o="darecek"]`)?.classList.remove("darek-pulz");
  $("#f-dal").innerHTML = `<div class="karta"><div class="pribeh-text" id="rak-text"></div></div>`;
  $("#strom").scrollIntoView({ behavior: "smooth", block: "center" });
  const text = $("#rak-text");
  const rak = pridejRaka(false);
  jiskry(pod.x, pod.y - 40);
  Zvuk.cink(1.5);
  await cekej(80);
  rak.style.transition = "transform .7s cubic-bezier(.3,1.6,.5,1)";
  rak.style.transform = "translate(-50%,-50%) scale(1) rotate(180deg)";
  text.innerHTML = `<p>${FINALE.rak[0]}</p>`;
  await cekej(1800);
  text.innerHTML += `<p>${FINALE.rak[1]}</p>`;
  await cekej(2200);
  text.innerHTML += `<p>${FINALE.rak[2]}</p>`;
  rak.style.transition = "left 2.6s ease-in-out, top 2.6s ease-in-out";
  rak.style.left = `${(RAK_MISTO[0] / 864) * 100}%`;
  rak.style.top = `${(RAK_MISTO[1] / 1152) * 100}%`;
  await cekej(2700);
  rozsvit();
}
function rozsvit() {
  const s = $("#strom");
  if (!s) return;
  Zvuk.hraj(FINALE.hudba, true);
  s.classList.add("sviti");
  navigator.vibrate?.([60, 80, 60, 80, 200]);
  [0, 900, 1800, 2700].forEach((t, i) => setTimeout(() => jiskry(533, 760 - i * 170, 8), t));
  setTimeout(() => { jiskry(533, 130, 26); Zvuk.cink(1.5); }, 3400);
  setTimeout(() => {
    s.classList.add("hotovo");
    const v = $("video", s);
    v.muted = true;
    v.play().catch(() => {});
    konecText(true);
  }, 3900);
}
function konecText(animace) {
  const el = $("#f-dal");
  if (!el) return;
  el.insertAdjacentHTML("beforeend", `<div class="karta" id="f-konec">
    <span class="stitek">Hotovo</span><h3>Strom svítí</h3>
    ${tlacitkoVypraveni("konec")}
    <div class="pribeh-text">${odstavce(FINALE.konec)}</div>
    <button class="btn plny" type="button" data-akce="vysledek">Váš čas a poděkování</button></div>`);
  if (animace) setTimeout(() => $("#f-konec")?.scrollIntoView({ behavior: "smooth", block: "start" }), 1800);
}

/* ---------- Výsledek, novoročenka, příspěvek ---------- */
let pfCanvas = null, foto = null;
function obrVysledek() {
  Zvuk.hraj(FINALE.hudba);
  const pf = pfRok();
  obsah.innerHTML = `<section class="obrazovka vysledek">
    <span class="stitek">Splněno</span>
    <h1>Strom svítí!</h1>
    <p>Splnili jste všech osm úkolů a ozdoby visí zpátky na stromě. Rakovník má rozsvíceno a je to vaše zásluha.</p>
    <div class="karta">
      <span class="stitek">${S.tym ? esc(S.tym) : "Váš čas"}</span>
      <div class="cas-velky">${formatCas(celkovyCas())}</div>
      <p class="cas-rozpis">${rozpisCasu()}</p>
      <p class="cas-rozpis">${S.prekvapeni.length ? `Objevená skrytá překvapení: ${S.prekvapeni.length} z ${POCET_PREKVAPENI}` : `Obrázky skrývají ${POCET_PREKVAPENI} zvukových překvapení. Pět jich najdete i u stromu.`}</p>
    </div>
    ${HRA.databaze ? htmlZebricku() : ""}
    <div class="karta" style="text-align:left">
      <div class="pribeh-text"><p>${FINALE.diky}</p></div>
      <p class="pf" style="text-align:center">PF ${pf}</p>
    </div>

    <h2 style="margin-top:28px">Líbila se vám hra?</h2>
    <div class="karta" style="text-align:left">
      <span class="stitek">Pochlubte se</span>
      <h3>Novoročenka s vaším časem</h3>
      <p>Vyfoťte se u rozsvíceného stromu. Aplikace k fotce přidá čas, jméno týmu a PF ${pf}. Obrázek pak můžete sdílet na Facebooku, Instagramu nebo ho poslat známým. Bez fotky použije obrázek stromu.</p>
      <img class="nahled-pf" id="nahled" alt="Náhled novoročenky">
      <div class="tlacitka">
        <label class="btn plny" for="foto">Vyfotit se u stromu</label>
        <input type="file" id="foto" class="skryte" accept="image/*">
        <button class="btn druhy plny" type="button" data-akce="sdilet">Sdílet obrázek</button>
        <button class="btn druhy plny" type="button" data-akce="ulozit">Uložit obrázek</button>
      </div>
    </div>
    <div class="karta">
      <span class="stitek">Podpořte tvůrce</span>
      <h3>Poděkování za hru</h3>
      <p style="text-align:left">${FINALE.prispevek}</p>
      <img class="qr" src="img/qr-prispevek.png" alt="QR kód pro platbu 50 Kč tvůrci hry">
      <p><span class="castka">${HRA.castka} Kč</span></p>
      <p class="tlumeny mensi" style="text-align:left">Platíte z tohoto telefonu? Uložte si QR kód do galerie a v aplikaci banky ho načtěte z obrázku. Nebo zadejte platbu ručně na číslo účtu:</p>
      <div class="ucet"><b>${HRA.ucet}</b><button class="btn druhy maly" type="button" data-akce="kopirovat">Zkopírovat</button></div>
      <div class="tlacitka"><button class="btn druhy plny" type="button" data-akce="ulozit-qr">Uložit QR kód</button></div>
    </div>
    <div class="tlacitka">
      <button class="btn druhy plny" type="button" data-akce="strom">Zpět k rozsvícenému stromu</button>
      <button class="btn druhy plny" type="button" data-akce="znovu">Hrát znovu</button>
    </div>
    <div class="paticka"><button class="odkaz" data-akce="zdroje">Zdroje a licence</button></div>
  </section>`;
  $("#foto").addEventListener("change", async (e) => {
    if (!(await nactiFotku(e.target))) return;
    $("#nahled").scrollIntoView({ behavior: "smooth", block: "center" });
    hlaska("Fotka je v rámečku. Teď ji můžete sdílet.");
  });
  obnovNahled();
  if (HRA.databaze) nastavZebricek();
}
// Jedna fotka pro novoročenku i pro tabulku výsledků.
async function nactiFotku(input) {
  const f = input.files?.[0];
  input.value = "";
  if (!f) return false;
  try {
    foto = await obrazek(URL.createObjectURL(f));
    await obnovNahled();
    ukazFotkuVeFormulari();
    return true;
  } catch {
    hlaska("Fotku se nepodařilo načíst. Zkuste jinou.");
    return false;
  }
}
function rozpisCasu() {
  const t = S.trest || {}, chyby = t.chyba || 0, poloha = t.poloha || 0, napovedy = Math.max(0, S.penalizace - chyby - poloha);
  const r = [`Čas na trase ${Math.round(cistyCas() / 60000)} min`];
  if (napovedy) r.push(`nápovědy +${napovedy} min`);
  if (chyby) r.push(`chyby +${chyby} min`);
  if (poloha) r.push(`bez ověření polohy +${poloha} min`);
  if (!S.penalizace) r.push("bez trestných minut");
  return r.join(" · ");
}

/* ---------- Tabulka výsledků (Google Tabulka přes Apps Script) ---------- */
const testovaci = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname) || location.hostname.endsWith(".localhost");
function novyId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 10)}`;
}
async function databaze(data = null) {
  const nase = S.zapis && S.hraId ? `&id=${encodeURIComponent(S.hraId)}` : "";
  const url = data ? HRA.databaze : `${HRA.databaze}?top=1${testovaci ? "&test=1" : ""}${nase}`;
  const r = await fetch(url, {
    method: data ? "POST" : "GET",
    // text/plain = jednoduchý požadavek bez předběžného dotazu (CORS), Apps Script ho přijme
    body: data ? JSON.stringify({ ...data, test: testovaci }) : undefined,
    signal: AbortSignal.timeout ? AbortSignal.timeout(data ? 45000 : 15000) : undefined,
  });
  const j = await r.json();
  if (!j.ok) throw new Error(j.chyba || "Neznámá chyba");
  return j;
}
// Zmenší fotku do JPEG. pomer = ořez na poměr stran (šířka / výška).
function jpeg(img, maxStrana, kvalita, pomer = null) {
  let sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height, sx = 0, sy = 0;
  if (pomer) {
    if (sw / sh > pomer) { const n = sh * pomer; sx = (sw - n) / 2; sw = n; } else { const n = sw / pomer; sy = (sh - n) / 2; sh = n; }
  }
  const k = Math.min(1, maxStrana / Math.max(sw, sh)), c = document.createElement("canvas");
  c.width = Math.round(sw * k);
  c.height = Math.round(sh * k);
  c.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", kvalita);
}
function nahledFotky(img) {
  for (const [strana, q] of [[240, 0.72], [200, 0.62], [160, 0.55]]) {
    const d = jpeg(img, strana, q, 4 / 5);
    if (d.length < 40000) return d;
  }
  return "";
}
const tymu = (n) => (n === 1 ? "týmu" : "týmů");
function htmlZebricku() {
  return `<div class="karta zebricek" id="zebricek">
      <span class="stitek">Tabulka výsledků</span>
      <h3>Pět nejrychlejších týmů</h3>
      <ol class="top5" id="top5"><li class="info">Načítám tabulku…</li></ol>
      <p class="poradi" id="poradi"></p>
      ${S.zapis ? "" : `<form class="zapis" id="zapis" novalidate>
        <label class="zapis-popis" for="z-tym">Zapište se do tabulky</label>
        <input id="z-tym" class="pole" maxlength="28" autocomplete="off" placeholder="Název týmu" value="${esc(S.tym)}">
        <div class="zapis-foto">
          <img id="z-nahled" alt="Vaše fotka" hidden>
          <div>
            <label class="btn druhy maly" for="z-foto" id="z-foto-popis">Přidat fotku týmu</label>
            <input type="file" id="z-foto" class="skryte" accept="image/*">
            <p class="tlumeny mensi">Fotka je nepovinná a objeví se i na novoročence.</p>
          </div>
        </div>
        <label class="souhlas" id="z-souhlas-obal" hidden>
          <input type="checkbox" id="z-souhlas">
          <span>Souhlasím s uložením fotky a s jejím zveřejněním v tabulce nejrychlejších týmů. Všichni na fotce s tím souhlasí. Pokud jsou na ní děti, souhlasí za ně jejich rodiče.</span>
        </label>
        <button class="btn plny" type="submit" id="z-odeslat">Zapsat se do tabulky</button>
        <p class="zprava" id="z-chyba" role="alert"></p>
        <p class="tlumeny mensi">Uložíme název týmu, čas, trestné minuty a fotku, pokud ji se souhlasem přidáte. U každého stanoviště si zapíšeme i počet nápověd a chyb a dobu řešení, abychom věděli, kterou úlohu zjednodušit. Vaši polohu neposíláme, jen počet míst ověřených přes GPS. Fotku uvidí ostatní jen tehdy, když budete mezi pěti nejrychlejšími. Výsledky a fotky uchováme nejdéle do ${esc(HRA.uchovani)}. O dřívější smazání si napište na ${esc(HRA.kontakt)}.</p>
      </form>`}
      <button class="odkaz" type="button" id="z-obnovit" hidden>Načíst tabulku znovu</button>
    </div>`;
}
function popisOdeslani() {
  if (!foto) return "Zapsat se do tabulky";
  return $("#z-souhlas")?.checked ? "Zapsat se i s fotkou" : "Zapsat se bez fotky";
}
function ukazFotkuVeFormulari() {
  const img = $("#z-nahled");
  if (!img || !foto) return;
  img.src = jpeg(foto, 240, 0.8, 4 / 5);
  img.hidden = false;
  $("#z-foto-popis").textContent = "Vyměnit fotku";
  $("#z-souhlas-obal").hidden = false;
  $("#z-odeslat").textContent = popisOdeslani();
}
function nastavZebricek() {
  const form = $("#zapis");
  if (form) {
    ukazFotkuVeFormulari();
    $("#z-foto").addEventListener("change", (e) => nactiFotku(e.target));
    $("#z-souhlas").addEventListener("change", () => { $("#z-odeslat").textContent = popisOdeslani(); });
    form.addEventListener("submit", zapisVysledek);
  }
  $("#z-obnovit").addEventListener("click", nactiZebricek);
  nactiZebricek();
}
async function nactiZebricek() {
  const ol = $("#top5");
  if (!ol) return;
  $("#z-obnovit").hidden = true;
  try {
    vykresliZebricek(await databaze());
  } catch {
    if (!$("#top5")) return;
    $("#top5").innerHTML = `<li class="info">Tabulku teď nejde načíst. Zkontrolujte připojení.</li>`;
    $("#z-obnovit").hidden = false;
  }
}
const platnyNahled = (d) => typeof d === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d);
function vykresliZebricek(j) {
  const ol = $("#top5");
  if (!ol) return;
  const radek = (r, misto) => `<li class="${r.ja ? "nas" : ""}">
      <span class="misto">${misto}.</span>
      ${platnyNahled(r.nahled) ? `<img src="${r.nahled}" alt="">` : `<span class="bez-fotky">${ozdobaSVG(PORADI[(misto - 1) % PORADI.length])}</span>`}
      <span class="jmeno">${esc(r.tym)}</span>
      <span class="cas">${formatCas(r.cas * 1000)}</span>
    </li>`;
  let h = j.top.map((r, i) => radek(r, i + 1)).join("");
  if (!j.top.length) h = `<li class="info">Zatím je tabulka prázdná. Zapište se jako první.</li>`;
  const ja = S.zapis && j.poradi && j.poradi > 5;
  if (ja) h += `<li class="tecky" aria-hidden="true">⋯</li>` + radek({ tym: S.tym, cas: Math.round(celkovyCas() / 1000), ja: true }, j.poradi);
  ol.innerHTML = h;
  const p = $("#poradi");
  if (S.zapis && j.poradi) p.textContent = `Jste na ${j.poradi}. místě z ${j.celkem} ${tymu(j.celkem)}.`;
  else p.textContent = "";
}
async function zapisVysledek(e) {
  e.preventDefault();
  const tym = $("#z-tym").value.replace(/\s+/g, " ").trim().slice(0, 28);
  if (!tym) { $("#z-chyba").textContent = "Napište, prosím, název týmu."; $("#z-tym").focus(); return; }
  const sFotkou = !!foto && $("#z-souhlas").checked;
  const b = $("#z-odeslat");
  b.disabled = true;
  b.textContent = sFotkou ? "Odesílám i s fotkou…" : "Odesílám…";
  $("#z-chyba").textContent = "";
  try {
    if (!S.hraId) S.hraId = novyId();
    if (S.tym !== tym) { S.tym = tym; obnovNahled(); }
    uloz();
    const j = await databaze({
      id: S.hraId, tym, celkem: Math.round(celkovyCas() / 1000), trasa: Math.round(cistyCas() / 1000),
      trest: S.trest, gps: Object.values(S.poloha || {}).filter((v) => v === "gps").length,
      souhlas: sFotkou, foto: sFotkou ? jpeg(foto, 1600, 0.82) : "", nahled: sFotkou ? nahledFotky(foto) : "",
      ulohy: prubehUloh(),
    });
    S.zapis = { poradi: j.poradi, celkem: j.celkem, kdy: Date.now(), foto: sFotkou };
    uloz();
    $("#zapis")?.remove();
    vykresliZebricek(j);
    Zvuk.cink(1.2);
    hlaska(j.poradi && j.poradi <= 5 ? "Jste mezi pěti nejrychlejšími!" : "Výsledek je zapsaný v tabulce.", 3600);
  } catch {
    b.disabled = false;
    b.textContent = popisOdeslani();
    $("#z-chyba").textContent = "Výsledek se nepodařilo odeslat. Zkontrolujte připojení a zkuste to znovu.";
  }
}
const obrazek = (src) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
const obrazekOzdoby = (id) => obrazek("data:image/svg+xml;charset=utf-8," + encodeURIComponent(ozdobaSamostatne(id)));
async function obnovNahled() {
  try {
    pfCanvas = await vytvorPF();
    $("#nahled").src = pfCanvas.toDataURL("image/jpeg", 0.85);
  } catch (e) {
    console.error(e);
  }
}
function textNaSirku(g, text, max, velikost, rez) {
  let v = velikost;
  do { g.font = `${rez} ${v}px Georgia, "Times New Roman", serif`; v -= 2; } while (g.measureText(text).width > max && v > 18);
}
async function vytvorPF() {
  const W = 1080, H = 1350, c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  g.fillStyle = "#0d1830";
  g.fillRect(0, 0, W, H);
  const pozadi = foto || (await obrazek("media/strom.jpg"));
  const sk = Math.max(W / pozadi.width, H / pozadi.height), dw = pozadi.width * sk, dh = pozadi.height * sk, dx = (W - dw) / 2, dy = (H - dh) / 2;
  g.drawImage(pozadi, dx, dy, dw, dh);
  if (!foto) {
    for (const [i, o] of Object.entries(S.finale.visi)) {
      const h = HACKY[i], img = await obrazekOzdoby(o), w = (o === "hvezda" ? 0.16 : 0.12) * dw;
      g.drawImage(img, dx + (h.x / 864) * dw - w / 2, dy + (h.y / 1152) * dh - w * 1.2 * (o === "hvezda" ? 0.52 : 0.38), w, w * 1.2);
    }
    const rak = await obrazekOzdoby("rak"), w = 0.11 * dw;
    g.save();
    g.translate(dx + (RAK_MISTO[0] / 864) * dw, dy + (RAK_MISTO[1] / 1152) * dh);
    g.rotate(Math.PI);
    g.drawImage(rak, -w / 2, -w * 0.6, w, w * 1.2);
    g.restore();
  }
  const gr = g.createLinearGradient(0, H - 560, 0, H);
  gr.addColorStop(0, "rgba(13,24,48,0)");
  gr.addColorStop(0.42, "rgba(13,24,48,.82)");
  gr.addColorStop(1, "rgba(13,24,48,.97)");
  g.fillStyle = gr;
  g.fillRect(0, H - 560, W, 560);
  if (foto) {
    const ids = [...PORADI, "rak"], w = 78, mez = 16, x0 = (W - (ids.length * w + (ids.length - 1) * mez)) / 2;
    for (let i = 0; i < ids.length; i++) g.drawImage(await obrazekOzdoby(ids[i]), x0 + i * (w + mez), H - 470, w, w * 1.2);
  }
  g.textAlign = "center";
  g.shadowColor = "rgba(0,0,0,.55)";
  g.shadowBlur = 18;
  g.fillStyle = "#f2c94c";
  textNaSirku(g, `PF ${pfRok()}`, W - 120, 132, "700");
  g.fillText(`PF ${pfRok()}`, W / 2, H - 255);
  g.fillStyle = "#f6f1e4";
  textNaSirku(g, "Rozsvítili jsme vánoční strom v Rakovníku", W - 100, 46, "600");
  g.fillText("Rozsvítili jsme vánoční strom v Rakovníku", W / 2, H - 178);
  const radek = `${S.tym ? S.tym + " · " : ""}čas ${formatCas(celkovyCas())}`;
  g.fillStyle = "#cdd6e8";
  textNaSirku(g, radek, W - 100, 42, "400");
  g.fillText(radek, W / 2, H - 118);
  g.fillStyle = "#f2c94c";
  textNaSirku(g, "Osm ozdob pro Rakovník · vánoční únikovka", W - 100, 30, "400");
  g.fillText("Osm ozdob pro Rakovník · vánoční únikovka", W / 2, H - 52);
  return c;
}
const nazevPF = () => `osm-ozdob-pf${pfRok()}.jpg`;
const blobPF = () => new Promise((ok) => pfCanvas.toBlob(ok, "image/jpeg", 0.9));
function stahni(blob, nazev) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = nazev;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function sdilejSoubor(blob, nazev, text) {
  const soubor = new File([blob], nazev, { type: blob.type });
  if (navigator.canShare?.({ files: [soubor] })) {
    try {
      await navigator.share({ files: [soubor], title: HRA.nazev, text });
      return true;
    } catch (e) {
      if (e.name === "AbortError") return true;
    }
  }
  return false;
}
async function sdilet() {
  if (!pfCanvas) await obnovNahled();
  const blob = await blobPF();
  const adresa = location.origin + location.pathname;
  const text = `Rozsvítili jsme vánoční strom v Rakovníku! Hra ${HRA.nazev}, náš čas ${formatCas(celkovyCas())}. ${adresa}`;
  if (await sdilejSoubor(blob, nazevPF(), text)) return;
  stahni(blob, nazevPF());
  hlaska("Obrázek je stažený. Teď ho můžete nahrát na sociální síť.", 4500);
}
async function ulozit() {
  if (!pfCanvas) await obnovNahled();
  const blob = await blobPF();
  if (iOS && (await sdilejSoubor(blob, nazevPF()))) return;
  stahni(blob, nazevPF());
  hlaska("Obrázek je uložený ve stažených souborech.", 3500);
}
async function ulozitQR() {
  try {
    const blob = await (await fetch("img/qr-prispevek.png")).blob();
    if (iOS) hlaska("V nabídce zvolte Uložit obrázek.", 3500);
    if (iOS && (await sdilejSoubor(blob, "qr-platba-osm-ozdob.png"))) return;
    stahni(blob, "qr-platba-osm-ozdob.png");
    hlaska("QR kód je uložený. V bance ho načtěte z obrázku.", 4000);
  } catch {
    hlaska("QR kód se nepodařilo uložit.");
  }
}
function kopirovatUcet() {
  const hotovo = () => hlaska("Číslo účtu je zkopírované.");
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(HRA.ucet).then(hotovo, () => hlaska(HRA.ucet, 5000));
  else hlaska(HRA.ucet, 5000);
}

/* ---------- Spuštění ---------- */
const OBRAZOVKY = { uvod: obrUvod, pribeh: obrPribeh, mapa: obrMapa, stanoviste: obrStanoviste, finale: obrFinale, vysledek: obrVysledek };
const AKCE = {
  pribeh: () => zobraz("pribeh"),
  start: startHry,
  pokracovat: () => { Zvuk.odemkni(); zobraz(vychoziObrazovka()); },
  vysledek: () => zobraz("vysledek"),
  znovu: resetHry,
  zdroje: otevriZdroje,
  "na-miste": naMiste,
  mapa: () => zobraz("mapa"),
  "otevrit-darek": otevritDarek,
  strom: () => zobraz("finale"),
  sdilet, ulozit, "ulozit-qr": ulozitQR, kopirovat: kopirovatUcet,
  vypravet: prehrajVypraveni, "kopirovat-odkaz": kopirovatOdkaz,
};
function snih() {
  let h = "";
  for (let i = 0; i < 34; i++) {
    const s = 2 + Math.random() * 4;
    h += `<i style="left:${Math.random() * 100}%;--s:${s.toFixed(1)}px;--o:${(0.25 + Math.random() * 0.5).toFixed(2)};--t:${(9 + Math.random() * 12).toFixed(1)}s;--d:${(-Math.random() * 20).toFixed(1)}s;--x:${Math.round(-30 + Math.random() * 60)}px"></i>`;
  }
  $("#snih").innerHTML = h;
}
let hraloPredKlepnutim = false;
function init() {
  document.body.insertAdjacentHTML("afterbegin", prechodySVG());
  $("#cas").innerHTML = `<span id="cas-text">0:00</span>`;
  $("#btn-menu").innerHTML = IKONA_MENU;
  ikonaZvuku();
  snih();
  $("#btn-menu").addEventListener("click", otevriMenu);
  $("#btn-zvuk").addEventListener("click", () => {
    // Zvuk je zapnutý, ale nehraje (telefon ho uspal po přepnutí aplikace): klepnutí ho rozjede, ne vypne.
    if (S.zvuk && !hraloPredKlepnutim) { Zvuk.obnov(); Zvuk.hraj(Zvuk.chtene || hudbaNaMape()); return; }
    Zvuk.nastav(!S.zvuk);
    if (!S.zvuk) return;
    // Po přepnutí aplikací může iPhone hlásit, že zvuk běží, a přitom je potichu. Zapnutí ho proto postaví znovu.
    if (Zvuk.uspano) Zvuk.postavZnovu();
    Zvuk.hraj(Zvuk.chtene || hudbaNaMape());
  });
  krabice.setAttribute("role", "button");
  krabice.tabIndex = 0;
  krabice.addEventListener("click", otevriKrabici);
  krabice.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); otevriKrabici(); } });
  obsah.addEventListener("click", (e) => {
    const b = e.target.closest("[data-akce]");
    if (b && AKCE[b.dataset.akce]) AKCE[b.dataset.akce](b);
  });
  // Zvuk smí začít hrát jen po dotyku. Telefony za dotyk berou až zvednutí prstu (touchend, click).
  // Hrálo to, ještě než se prst dotkl? Podle toho tlačítko zvuku pozná, jestli má vypnout, nebo probudit.
  const zapamatujZvuk = () => { hraloPredKlepnutim = Zvuk.hraje(); };
  ["pointerdown", "keydown"].forEach((t) => document.addEventListener(t, zapamatujZvuk, { capture: true, passive: true }));
  const odemkniZvuk = (e) => {
    if (e.type === "pointerdown" && e.pointerType !== "mouse") return;
    if (S.zvuk) Zvuk.obnov();
  };
  ["pointerdown", "touchend", "click", "keydown"].forEach((t) => document.addEventListener(t, odemkniZvuk, { capture: true, passive: true }));
  setInterval(tik, 1000);
  zobraz(vychoziObrazovka(), null, "replace");
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
init();
