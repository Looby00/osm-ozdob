// Osm ozdob pro Rakovník – logika hry
import { HRA, INFO, TIPY, UVOD, OZDOBY, PATRA, STANOVISTE, FINALE, MISTA, RAK_MISTO, SPATNE, ZDROJE, HUDBA, TRASA } from "./data.js";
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
  return { zacatek: null, konec: null, penalizace: 0, pocetNapoved: 0, napovedy: {}, reseni: {}, prubeh: {}, hotovo: [], tym: "", zvuk: true, tipMapa: false, finale: { visi: {}, otevreno: false } };
}
function nactiStav() {
  try {
    const d = JSON.parse(localStorage.getItem(KLIC) || "null");
    if (!d) return vychoziStav();
    const v = vychoziStav();
    return { ...v, ...d, finale: { ...v.finale, ...(d.finale || {}) } };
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
function pridejPenalizaci(min) {
  S.penalizace += min;
  S.pocetNapoved += 1;
  uloz();
  const p = document.createElement("span");
  p.className = "plus";
  p.textContent = `+${min} min`;
  $("#cas").append(p);
  setTimeout(() => p.remove(), 2300);
  tik();
}
const pfRok = () => { const d = new Date(); return d.getMonth() >= 9 ? d.getFullYear() + 1 : d.getFullYear(); };

/* ---------- Zvuk: smyčky přes Web Audio, aby hrály bez mezery ---------- */
const Zvuk = {
  ctx: null, master: null, zdroj: null, aktualni: null, chtene: null, cache: {},
  odemkni() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = S.zvuk ? 1 : 0;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state !== "running") this.ctx.resume().catch(() => {});
    if (this.chtene && !this.zdroj) this.hraj(this.chtene);
  },
  buffer(id) {
    if (!this.cache[id]) {
      this.cache[id] = fetch(`audio/${id}.mp3`)
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then((b) => new Promise((ok, ko) => this.ctx.decodeAudioData(b, ok, ko)))
        .catch((e) => { delete this.cache[id]; throw e; });
    }
    return this.cache[id];
  },
  async hraj(id, znovu = false) {
    this.chtene = id;
    if (!this.ctx) return;
    if (this.aktualni === id && this.zdroj && !znovu) return;
    this.aktualni = id;
    let buf;
    try { buf = await this.buffer(id); } catch { this.aktualni = null; return; }
    if (this.chtene !== id) return;
    const t = this.ctx.currentTime;
    this.ztlum(1.2);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.9, t + 1.5);
    g.connect(this.master);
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
    if (this.master) this.master.gain.setTargetAtTime(zap ? 1 : 0, this.ctx.currentTime, 0.08);
    ikonaZvuku();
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
  b.setAttribute("aria-label", S.zvuk ? "Vypnout hudbu" : "Zapnout hudbu");
}
document.addEventListener("visibilitychange", () => {
  if (!Zvuk.ctx) return;
  if (document.hidden) Zvuk.ctx.suspend().catch(() => {});
  else Zvuk.ctx.resume().catch(() => {});
});

/* ---------- Poloha ---------- */
const Poloha = {
  pos: null, chyba: null, id: null, posluchaci: new Set(),
  start() {
    if (this.id !== null) return;
    if (!("geolocation" in navigator)) { this.chyba = { code: 0 }; return; }
    this.id = navigator.geolocation.watchPosition(
      (p) => { this.pos = { lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }; this.chyba = null; this.posluchaci.forEach((f) => f()); },
      (e) => { if (e.code === 3 && this.pos) return; this.chyba = e; this.posluchaci.forEach((f) => f()); },
      { enableHighAccuracy: true, maximumAge: 4000, timeout: 30000 },
    );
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
  hlaskaCas = setTimeout(() => hlaskaEl.classList.remove("videt"), ms);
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

  uklid.forEach((f) => { try { f(); } catch { /* nic */ } });
  uklid = [];
  aktualni = { obr, param };
  const hash = `#${obr}${param ? "-" + param : ""}`;
  if (historie === "push") history.pushState({ obr, param }, "", hash);
  else if (historie === "replace") history.replaceState({ obr, param }, "", hash);

  const hra = ["mapa", "stanoviste", "finale"].includes(obr);
  const sKrabici = ["mapa", "stanoviste"].includes(obr);
  lista.hidden = !hra;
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

/* ---------- Úvod ---------- */
function obrUvod() {
  const rozehrano = S.zacatek && !S.finale.otevreno;
  const ikony = ["darecek", "ptacek", "zvonecek", "andel"];
  obsah.innerHTML = `<section class="obrazovka uvod">
    <div class="uvod-hero">${video("radnice")}</div>
    <div class="uvod-titul">
      <span class="stitek">Vánoční únikovka</span>
      <h1>${HRA.nazev}</h1>
      <p>Najděte osm ozdob a rozsviťte strom na Husově náměstí</p>
    </div>
    <div class="fakta">
      <div class="fakt"><b>1,9 km</b><span>pěšky po centru</span></div>
      <div class="fakt"><b>60–70 min</b><span>i s úlohami</span></div>
      <div class="fakt"><b>8 úloh</b><span>a finále u stromu</span></div>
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
  obsah.innerHTML = `<section class="obrazovka">
    <span class="stitek">Prolog</span>
    <h2>Strom bez ozdob</h2>
    <div class="pribeh">${odstavce(UVOD)}</div>
    <div class="karta">
      <label for="tym"><h3>Jak se jmenuje váš tým?</h3></label>
      <p class="tlumeny mensi">Nepovinné. Jméno se objeví na obrázku, který na konci můžete sdílet.</p>
      <input id="tym" class="pole" maxlength="28" autocomplete="off" placeholder="Třeba Rakovničtí raci" value="${esc(S.tym)}">
    </div>
    <p class="tlumeny mensi">Čas se začne počítat, jakmile klepnete na tlačítko.</p>
    <button class="btn plny" data-akce="start">Jdeme na to</button>
  </section>`;
}
function startHry() {
  S.tym = ($("#tym")?.value || "").trim().slice(0, 28);
  if (!S.zacatek) S.zacatek = Date.now();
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
  return { id: null, nazev: "Vánoční strom", misto: "Husovo náměstí, kousek od radnice", ...HRA.strom };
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
        <div><span class="stitek">${cil.id ? `Stanoviště ${cil.id} z 8` : "Finále"}</span><h3>${cil.nazev}</h3><p class="misto">${cil.misto}</p></div>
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
async function naMiste() {
  const cil = cilTrasy();
  if (Poloha.pos) {
    const d = vzdalenost(Poloha.pos, cil);
    if (d > 120 + Math.min(Poloha.pos.acc, 100)) {
      const ok = await potvrd({
        nadpis: "Jste opravdu na místě?",
        text: `Podle GPS zbývá do cíle ještě asi ${zaokrouhli(d)} m. Odpověď se hledá přímo na místě, proto je lepší nejdřív dojít.`,
        ano: "Přesto otevřít", ne: "Ještě jdeme",
      });
      if (!ok) return;
    }
  }
  zobraz(cil.id ? "stanoviste" : "finale", cil.id);
}

/* ---------- Stanoviště ---------- */
function obrStanoviste(param) {
  const id = Number(param), st = STANOVISTE[id - 1];
  Zvuk.hraj(st.hudba);
  obsah.innerHTML = `<section class="obrazovka">
    <div class="st-hlava">${video(st.video)}</div>
    <div class="st-titul"><span class="stitek">${id}/8 · ${st.nazev}</span><h2>${st.titul}</h2><p class="misto">${cap(st.misto)}</p></div>
    <div class="pribeh">${odstavce(st.pribeh)}</div>
    <div id="uloha"></div>
  </section>`;
  pustVidea();
  if (S.hotovo.includes(id)) vykresliUspech(st, false);
  else vykresliUlohu(st);
  predNacti(id + 1);
}
function vykresliUlohu(st) {
  const u = st.uloha;
  $("#uloha").innerHTML = `<div class="karta uloha" id="uloha-karta">
    <span class="stitek">Úloha</span>
    <h3>${u.popis}</h3>
    ${u.typ === "volba" ? "" : `<div class="zadani ${st.id === 3 ? "verse" : ""}">${odstavce(u.zadani)}</div>`}
    <div id="interakce"></div>
    <p class="zprava" id="zprava" role="status" aria-live="polite"></p>
    <div class="napovedy" id="napovedy"></div>
  </div>`;
  TYPY[u.typ](st, $("#interakce"));
  vykresliNapovedy(st.id, u.napovedy.map((t) => ({ text: () => t })), { text: u.reseni, akce: () => vyreseno(st) });
}
function spatne(text) {
  const z = $("#zprava"), k = $("#uloha-karta");
  if (z) { z.className = "zprava"; z.textContent = text || SPATNE[Math.floor(Math.random() * SPATNE.length)]; }
  if (k) { k.classList.remove("chyba-tres"); void k.offsetWidth; k.classList.add("chyba-tres"); }
  navigator.vibrate?.(80);
  Zvuk.bum();
}
const normalizuj = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
function mulberry(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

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
      else spatne(n === 0 ? "Nejdřív nastavte číslo tlačítky plus a minus." : null);
    });
  },

  volba(st, el) {
    const u = st.uloha;
    const TVAR = { Vydra: "🦦", Nutrie: "🦫", Kapybara: "🐹" };
    let vyber = null;
    el.innerHTML = `<div class="zvirata">${u.vyroky.map(([kdo, co]) => `
        <button type="button" class="zvire" data-kdo="${kdo}">
          <span class="tvar" aria-hidden="true">${TVAR[kdo] || "?"}</span>
          <span><b>${kdo}</b><span class="bublina">„${co}“</span></span>
        </button>`).join("")}</div>
      <p class="otazka">${u.zadani[0]} Klepněte na zvíře a pak na tlačítko.</p>
      <button class="btn plny" type="button" id="over" disabled>Vyberte zvíře</button>`;
    el.addEventListener("click", (e) => {
      const z = e.target.closest(".zvire");
      if (!z) return;
      vyber = z.dataset.kdo;
      $$(".zvire", el).forEach((x) => x.classList.toggle("vybrane", x === z));
      const b = $("#over", el);
      b.disabled = false;
      b.textContent = `Rybku má ${vyber.toLowerCase()}`;
    });
    $("#over", el).addEventListener("click", () => (vyber === u.spravne ? vyreseno(st) : spatne(`${vyber} rybku nemá. Zkuste spočítat, kolik zvířat by pak mluvilo pravdu.`)));
  },

  chyby(st, el) {
    const u = st.uloha;
    const nalez = new Set(S.prubeh[st.id] || []);
    el.innerHTML = `<div class="chyby-obal"><div class="chyby-plocha" id="plocha">
        <img src="${u.obrazek}" alt="Ptáčkova kresba Pražské brány" draggable="false"></div></div>
      <div class="chyby-stav">
        <span class="tecky" id="tecky" aria-label="Nalezené chyby">${u.chyby.map(() => "<i></i>").join("")}</span>
        <button type="button" class="btn druhy maly" id="zoom">Přiblížit</button>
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
      if (i >= 0) {
        nalez.add(i);
        S.prubeh[st.id] = [...nalez];
        uloz();
        krouzek(i);
        tecky();
        Zvuk.cink(1 + nalez.size * 0.12);
        navigator.vibrate?.(40);
        if (nalez.size === u.chyby.length) { hlaska("Všechny tři chyby jsou venku!"); setTimeout(() => vyreseno(st), 900); }
        else hlaska(`Správně, ${u.chyby[i].nazev}. Zbývá ${u.chyby.length - nalez.size}.`);
        return;
      }
      if (u.chyby.some((c, j) => nalez.has(j) && blizko(c.body, c.r))) { hlaska("Tuhle chybu už máte."); return; }
      const o = u.ostatni.find((o) => blizko(o.body, o.r));
      if (o) { hlaska(o.text, 3800); return; }
      const v = document.createElement("div");
      v.className = "vedle";
      v.style.left = `${(x / u.sirka) * 100}%`;
      v.style.top = `${(y / u.vyska) * 100}%`;
      plocha.append(v);
      setTimeout(() => v.remove(), 650);
    });
    $("#zoom", el).addEventListener("click", (e) => {
      const z = plocha.classList.toggle("zoom");
      e.currentTarget.textContent = z ? "Oddálit" : "Přiblížit";
    });
  },

  pismena(st, el) {
    const u = st.uloha, n = u.pismena.length, rnd = mulberry(11);
    const slovo = [];
    el.innerHTML = `<div class="sloty" id="sloty">${u.pismena.map((_, i) => `<button type="button" class="slot" data-s="${i}" aria-label="Pozice ${i + 1}"></button>`).join("")}</div>
      <div class="snih-pismena">${u.pismena.map((p, i) => {
        const sl = i % 4, rd = Math.floor(i / 4);
        return `<button type="button" class="pismeno" data-p="${i}" style="left:${sl * 24 + 1 + rnd() * 6}%;top:${rd * 48 + 4 + rnd() * 12}%;--r:${Math.round(rnd() * 28 - 14)}deg">${p}</button>`;
      }).join("")}</div>
      <button type="button" class="btn druhy maly" id="vratit">Vrátit všechna písmena</button>`;
    const prekresli = () => {
      $$(".slot", el).forEach((s, i) => { const p = slovo[i]; s.textContent = p != null ? u.pismena[p] : ""; s.classList.toggle("plny", p != null); });
      $$(".pismeno", el).forEach((b) => b.classList.toggle("pouzite", slovo.includes(Number(b.dataset.p))));
    };
    el.addEventListener("click", (e) => {
      const p = e.target.closest(".pismeno"), s = e.target.closest(".slot");
      if (p && slovo.length < n) {
        slovo.push(Number(p.dataset.p));
        prekresli();
        if (slovo.length === n) {
          if (slovo.map((i) => u.pismena[i]).join("") === u.spravne) setTimeout(() => vyreseno(st), 350);
          else spatne("Takové slovo knížka nezná. Klepnutím na písmeno v řádku ho vrátíte do sněhu.");
        }
      } else if (s && slovo[Number(s.dataset.s)] != null) {
        slovo.splice(Number(s.dataset.s), 1);
        prekresli();
      } else if (e.target.closest("#vratit")) {
        slovo.length = 0;
        prekresli();
      }
    });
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
    <div class="pribeh-text">${odstavce(st.po)}</div>
    <div class="prani"><b>Kde chce viset</b>${st.prani}</div>
    <p class="cestou">${st.cestou}</p>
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
      <button class="btn druhy plny" data-m="zvuk">${S.zvuk ? "Vypnout hudbu" : "Zapnout hudbu"}</button>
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
    else if (m === "zvuk") { Zvuk.nastav(!S.zvuk); b.textContent = S.zvuk ? "Vypnout hudbu" : "Zapnout hudbu"; if (S.zvuk) Zvuk.hraj(Zvuk.chtene || hudbaNaMape()); }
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
    <p class="tlumeny mensi">Hra nesbírá žádné osobní údaje. Postup, čas i fotka zůstávají jen ve vašem telefonu. Polohu aplikace používá jen k tomu, aby ukázala vzdálenost k dalšímu stanovišti, a nikam ji neposílá.</p>`);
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
let vybrana = null, posledniHacek = null;
const proc = (h) => `left:${(h.x / 864) * 100}%;top:${(h.y / 1152) * 100}%`;
function obrFinale() {
  Zvuk.hraj(FINALE.hudba);
  const otevreno = S.finale.otevreno;
  obsah.innerHTML = `<section class="obrazovka finale">
    <div class="st-titul" style="margin-top:0"><span class="stitek">Finále</span><h2>Rozsviťte strom</h2></div>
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
  posledniHacek = null;
  vykresliStrom();
  if (otevreno) {
    pridejRaka(true);
    const v = $("#strom video");
    v.muted = true;
    v.play().catch(() => {});
    konecText(false);
    return;
  }
  vykresliNapovedy("strom", [
    { text: () => PORADI.map((o) => `<br><b>${cap(OZDOBY[o].nazev)}:</b> „${PRANI[o]}“`).join("") },
    { text: () => "Jednu ozdobu jsme pověsili za vás.", akce: povesJednu },
  ], null);
  nastavTahani();
  $("#strom").addEventListener("click", (e) => {
    if (e.target.closest(".darek-pulz")) { otevritDarek(); return; }
    const h = e.target.closest(".hacek");
    if (!h) return;
    if (!vybrana) { hlaska("Nejdřív vyberte ozdobu v krabici pod stromem."); return; }
    zkusPovesit(vybrana, Number(h.dataset.h));
  });
  if (Object.keys(S.finale.visi).length === 8) vseVisi(false);
}
function vykresliStrom() {
  const visi = S.finale.visi;
  $("#na-strome").innerHTML = Object.entries(visi).map(([i, o]) => `<div class="na-strome ${o === "hvezda" ? "hvezda" : ""} ${Number(i) === posledniHacek ? "nova" : ""}" data-o="${o}" style="${proc(HACKY[i])}">${ozdobaSVG(o)}</div>`).join("");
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
  const fk = $("#fk");
  let tah = null;
  fk.addEventListener("pointerdown", (e) => {
    const b = e.target.closest("button[data-o]");
    if (!b || b.classList.contains("prazdna")) return;
    tah = { o: b.dataset.o, x: e.clientX, y: e.clientY, el: null, id: e.pointerId };
    try { fk.setPointerCapture(e.pointerId); } catch { /* nic */ }
  });
  fk.addEventListener("pointermove", (e) => {
    if (!tah || e.pointerId !== tah.id) return;
    if (!tah.el && Math.hypot(e.clientX - tah.x, e.clientY - tah.y) > 10) {
      tah.el = document.createElement("div");
      tah.el.className = "tazena";
      tah.el.innerHTML = ozdobaSVG(tah.o);
      document.body.append(tah.el);
      vybrana = tah.o;
      zvyrazni();
    }
    if (tah.el) { tah.el.style.left = `${e.clientX}px`; tah.el.style.top = `${e.clientY}px`; }
  });
  const pust = (e) => {
    if (!tah || e.pointerId !== tah.id) return;
    const t = tah;
    tah = null;
    if (t.el) {
      t.el.remove();
      const h = hacekNa(e.clientX, e.clientY);
      if (h != null) zkusPovesit(t.o, h);
      else { vybrana = null; vykresliStrom(); }
    } else {
      vybrana = vybrana === t.o ? null : t.o;
      zvyrazni();
      if (vybrana) hlaska(`${cap(OZDOBY[vybrana].nazev)}: teď klepněte na místo na stromě.`, 2200);
    }
  };
  fk.addEventListener("pointerup", pust);
  fk.addEventListener("pointercancel", () => { tah?.el?.remove(); tah = null; });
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
function zkusPovesit(o, h) {
  const visi = S.finale.visi;
  if (visi[h] != null) { hlaska("Tady už něco visí. Zkuste jiné místo."); return; }
  if (OZDOBY[o].patro === HACKY[h].patro) {
    visi[h] = o;
    vybrana = null;
    posledniHacek = h;
    uloz();
    Zvuk.cink(1 + Object.keys(visi).length * 0.07);
    navigator.vibrate?.(30);
    vykresliStrom();
    if (Object.keys(visi).length === 8) vseVisi(true);
  } else {
    vybrana = null;
    vykresliStrom();
    const b = $(`#fk button[data-o="${o}"]`);
    if (b) {
      b.classList.add("zpet");
      b.insertAdjacentHTML("beforeend", `<span class="rika">„${PRANI[o]}“</span>`);
      setTimeout(() => { b.classList.remove("zpet"); b.querySelector(".rika")?.remove(); }, 4200);
    }
    hlaska(`${cap(OZDOBY[o].nazev)} sklouzne zpátky do krabice: „${PRANI[o]}“`, 5200);
    Zvuk.bum();
    navigator.vibrate?.(80);
  }
}
function povesJednu() {
  const visi = S.finale.visi, naStrome = Object.values(visi);
  const o = PORADI.find((x) => !naStrome.includes(x));
  if (!o) return;
  const h = HACKY.findIndex((k, i) => k.patro === OZDOBY[o].patro && visi[i] == null);
  if (h >= 0) zkusPovesit(o, h);
}
function vseVisi(ted) {
  if (!S.konec) { S.konec = Date.now(); uloz(); tik(); }
  $("#f-ovladani").hidden = true;
  $(`.na-strome[data-o="darecek"]`)?.classList.add("darek-pulz");
  $("#f-dal").innerHTML = `<div class="karta"><div class="pribeh-text"><p>${FINALE.otevrit}</p></div>
    <button class="btn plny cerveny" type="button" data-akce="otevrit-darek">Otevřít dáreček</button></div>`;
  if (ted) setTimeout(() => $("#f-dal").scrollIntoView({ behavior: "smooth", block: "end" }), 500);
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
      <p class="cas-rozpis">Čas na trase ${Math.round(cistyCas() / 60000)} min · ${S.penalizace ? `nápovědy +${S.penalizace} min` : "bez nápověd"}</p>
    </div>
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
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      foto = await obrazek(URL.createObjectURL(f));
      await obnovNahled();
      $("#nahled").scrollIntoView({ behavior: "smooth", block: "center" });
      hlaska("Fotka je v rámečku. Teď ji můžete sdílet.");
    } catch {
      hlaska("Fotku se nepodařilo načíst. Zkuste jinou.");
    }
  });
  obnovNahled();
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
};
function snih() {
  let h = "";
  for (let i = 0; i < 34; i++) {
    const s = 2 + Math.random() * 4;
    h += `<i style="left:${Math.random() * 100}%;--s:${s.toFixed(1)}px;--o:${(0.25 + Math.random() * 0.5).toFixed(2)};--t:${(9 + Math.random() * 12).toFixed(1)}s;--d:${(-Math.random() * 20).toFixed(1)}s;--x:${Math.round(-30 + Math.random() * 60)}px"></i>`;
  }
  $("#snih").innerHTML = h;
}
function init() {
  document.body.insertAdjacentHTML("afterbegin", prechodySVG());
  $("#cas").innerHTML = `<span id="cas-text">0:00</span>`;
  $("#btn-menu").innerHTML = IKONA_MENU;
  ikonaZvuku();
  snih();
  $("#btn-menu").addEventListener("click", otevriMenu);
  $("#btn-zvuk").addEventListener("click", () => { Zvuk.nastav(!S.zvuk); if (S.zvuk) Zvuk.hraj(Zvuk.chtene || hudbaNaMape()); });
  krabice.setAttribute("role", "button");
  krabice.tabIndex = 0;
  krabice.addEventListener("click", otevriKrabici);
  krabice.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); otevriKrabici(); } });
  obsah.addEventListener("click", (e) => {
    const b = e.target.closest("[data-akce]");
    if (b && AKCE[b.dataset.akce]) AKCE[b.dataset.akce](b);
  });
  document.addEventListener("pointerdown", () => { if (S.zacatek && S.zvuk) Zvuk.odemkni(); }, { capture: true });
  setInterval(tik, 1000);
  zobraz(vychoziObrazovka(), null, "replace");
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
init();
