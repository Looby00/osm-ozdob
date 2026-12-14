// Skleněné ozdoby jako SVG. Každá má viewBox 0 0 100 120 a vlastní barvy.
// Použití: ozdobaSVG('kun') vrátí řetězec <svg>…</svg>.

const LESK = `<ellipse cx="38" cy="46" rx="9" ry="14" fill="#fff" opacity=".35" transform="rotate(-20 38 46)"/>`;

const CAP = (x = 50, y = 18) => `
  <path d="M${x - 5} ${y - 8} a5 5 0 1 1 10 0" fill="none" stroke="#d9b45a" stroke-width="2.2"/>
  <rect x="${x - 7}" y="${y - 8}" width="14" height="9" rx="2" fill="url(#zlato)"/>
  <rect x="${x - 7}" y="${y - 4}" width="14" height="1.6" fill="#8a6a1e" opacity=".6"/>`;

const DEFS = `
  <defs>
    <linearGradient id="zlato" x1="0" x2="1"><stop offset="0" stop-color="#8a6420"/><stop offset=".45" stop-color="#f7dc84"/><stop offset="1" stop-color="#9c7425"/></linearGradient>
    <radialGradient id="cervena" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff7a6a"/><stop offset=".55" stop-color="#c8231f"/><stop offset="1" stop-color="#6e0e0c"/></radialGradient>
    <radialGradient id="bronz" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#f0c58a"/><stop offset=".5" stop-color="#b37a3e"/><stop offset="1" stop-color="#5c3818"/></radialGradient>
    <radialGradient id="zlata" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff3b8"/><stop offset=".5" stop-color="#e9b73c"/><stop offset="1" stop-color="#8f6512"/></radialGradient>
    <radialGradient id="stribro" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c9d2de"/><stop offset="1" stop-color="#6f7c8e"/></radialGradient>
    <radialGradient id="modra" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#d9f0ff"/><stop offset=".5" stop-color="#5d9bd6"/><stop offset="1" stop-color="#1d3f72"/></radialGradient>
    <radialGradient id="zar"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>
    <radialGradient id="bila" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f3ead2"/><stop offset="1" stop-color="#c9b27a"/></radialGradient>
  </defs>`;

const TVARY = {
  darecek: `
    <rect x="18" y="52" width="64" height="56" rx="3" fill="url(#cervena)"/>
    <rect x="14" y="42" width="72" height="14" rx="3" fill="url(#cervena)"/>
    <rect x="45" y="42" width="10" height="66" fill="url(#zlato)"/>
    <rect x="14" y="47" width="72" height="5" fill="url(#zlato)" opacity=".9"/>
    <path d="M50 42 C38 24 22 30 30 40 C34 44 44 43 50 42 Z" fill="url(#zlato)"/>
    <path d="M50 42 C62 24 78 30 70 40 C66 44 56 43 50 42 Z" fill="url(#zlato)"/>
    <circle cx="50" cy="42" r="4.5" fill="#f7dc84" stroke="#8a6420" stroke-width="1"/>
    <rect x="22" y="58" width="8" height="40" rx="3" fill="#fff" opacity=".22"/>`,

  kun: `${CAP(52, 20)}
    <path d="M30 108 L74 108 L70 96 C66 84 70 74 75 66 C82 54 84 44 78 35 C72 26 62 21 54 21
             L50 13 L45 23 C37 27 31 35 27 45 L19 59 C17 64 20 68 25 67 L35 63 C40 61 44 62 45 66
             C46 77 38 88 30 108 Z" fill="url(#bronz)" stroke="#4a2c12" stroke-width="1.2"/>
    <path d="M56 24 C66 30 70 40 68 52 C66 62 62 70 62 80" fill="none" stroke="#5c3818" stroke-width="3" stroke-linecap="round" opacity=".55"/>
    <circle cx="40" cy="38" r="3.2" fill="#2a1606"/><circle cx="39" cy="37" r="1" fill="#fff"/>
    <circle cx="23" cy="60" r="1.6" fill="#2a1606"/>
    <rect x="26" y="104" width="52" height="7" rx="2" fill="url(#zlato)"/>
    ${LESK}`,

  andel: `${CAP(50, 16)}
    <ellipse cx="50" cy="20" rx="11" ry="3.2" fill="none" stroke="#f2c94c" stroke-width="2"/>
    <path d="M44 48 C24 36 10 48 14 66 C22 62 32 62 42 66 Z" fill="url(#bila)" stroke="#c9b27a" stroke-width="1"/>
    <path d="M56 48 C76 36 90 48 86 66 C78 62 68 62 58 66 Z" fill="url(#bila)" stroke="#c9b27a" stroke-width="1"/>
    <path d="M50 40 C40 40 38 52 36 62 C33 80 26 96 22 108 L78 108 C74 96 67 80 64 62 C62 52 60 40 50 40 Z" fill="url(#bila)" stroke="#c9b27a" stroke-width="1"/>
    <circle cx="50" cy="33" r="10" fill="#f8e3c4" stroke="#c9a77a" stroke-width="1"/>
    <path d="M40 31 C40 20 60 20 60 31 C57 26 43 26 40 31 Z" fill="#e9b73c"/>
    <path d="M58 56 L84 44 L86 52 L60 62 Z" fill="url(#zlato)"/>
    <path d="M84 40 C92 42 93 54 86 56 Z" fill="url(#zlato)"/>
    <rect x="22" y="104" width="56" height="5" rx="2" fill="url(#zlato)"/>
    ${LESK}`,

  rybka: `${CAP(48, 30)}
    <path d="M14 66 C24 40 60 34 76 60 C60 86 24 90 14 66 Z" fill="url(#zlata)" stroke="#8f6512" stroke-width="1.2"/>
    <path d="M74 60 L94 42 C90 54 90 66 94 80 Z" fill="url(#zlata)" stroke="#8f6512" stroke-width="1.2"/>
    <path d="M40 46 C46 34 56 34 62 44" fill="url(#zlata)" stroke="#8f6512" stroke-width="1"/>
    <path d="M42 80 C46 90 54 90 58 82" fill="url(#zlata)" stroke="#8f6512" stroke-width="1"/>
    <circle cx="28" cy="60" r="3.4" fill="#3a2400"/><circle cx="27" cy="59" r="1.1" fill="#fff"/>
    <path d="M40 56 C44 62 44 70 40 76 M50 54 C54 62 54 70 50 78 M60 56 C63 62 63 70 60 76" fill="none" stroke="#8f6512" stroke-width="1.2" opacity=".6"/>
    <path d="M18 68 C21 70 23 70 25 68" fill="none" stroke="#6b4a08" stroke-width="1.4"/>
    ${LESK}`,

  ptacek: `${CAP(46, 30)}
    <path d="M70 66 L96 50 L94 60 L98 64 L92 70 L96 78 L70 74 Z" fill="#f4f8ff" stroke="#9fb6d4" stroke-width="1"/>
    <path d="M22 64 C22 46 40 38 56 44 C70 50 76 64 70 76 C62 90 34 92 24 80 C21 75 22 70 22 64 Z" fill="url(#modra)" stroke="#1d3f72" stroke-width="1.2"/>
    <circle cx="30" cy="50" r="12" fill="url(#modra)" stroke="#1d3f72" stroke-width="1.2"/>
    <path d="M19 50 L8 54 L19 56 Z" fill="#f2b233"/>
    <circle cx="27" cy="47" r="2.8" fill="#102038"/><circle cx="26" cy="46" r=".9" fill="#fff"/>
    <path d="M40 62 C50 56 62 60 66 70 C56 74 46 72 40 62 Z" fill="#c8231f" opacity=".85"/>
    <rect x="34" y="90" width="26" height="8" rx="2" fill="url(#zlato)"/>
    <path d="M38 98 L36 110 M56 98 L58 110" stroke="#8a6420" stroke-width="2.4" stroke-linecap="round"/>
    ${LESK}`,

  kniha: `${CAP(50, 22)}
    <path d="M26 28 L74 28 L74 106 L26 106 Z" fill="#f4dc8a" stroke="#8f6512" stroke-width="1"/>
    <path d="M22 26 L70 26 C72 26 72 28 72 30 L72 102 C72 104 70 104 68 104 L22 104 Z" fill="url(#cervena)" stroke="#6e0e0c" stroke-width="1.2"/>
    <rect x="22" y="26" width="9" height="78" fill="#7d1210" opacity=".75"/>
    <rect x="72" y="30" width="4" height="74" fill="url(#zlato)"/>
    <rect x="38" y="44" width="26" height="3" rx="1" fill="#f7dc84"/>
    <rect x="42" y="52" width="18" height="2.4" rx="1" fill="#f7dc84" opacity=".8"/>
    <path d="M38 80 l13 -8 l13 8" fill="none" stroke="#f7dc84" stroke-width="2"/>
    ${LESK}`,

  hvezda: `
    <circle cx="50" cy="62" r="46" fill="url(#zar)"/>
    <path d="M50 14 L61 46 L95 47 L68 67 L78 100 L50 80 L22 100 L32 67 L5 47 L39 46 Z" fill="url(#zlata)" stroke="#8f6512" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M50 26 L56 48 L50 64 L44 48 Z" fill="#fff6c8" opacity=".55"/>
    <path d="M46 10 a4 4 0 1 1 8 0" fill="none" stroke="#d9b45a" stroke-width="2"/>`,

  zvonecek: `
    <path d="M50 30 C46 22 36 20 34 26 C32 32 42 34 50 30 C58 34 68 32 66 26 C64 20 54 22 50 30 Z" fill="#c8231f"/>
    <path d="M50 30 L44 42 M50 30 L57 42" stroke="#c8231f" stroke-width="3" stroke-linecap="round"/>
    <path d="M50 30 C33 30 29 48 29 64 C29 80 23 88 16 96 L84 96 C77 88 71 80 71 64 C71 48 67 30 50 30 Z" fill="url(#stribro)" stroke="#55606f" stroke-width="1.3"/>
    <rect x="16" y="94" width="68" height="6" rx="3" fill="url(#stribro)" stroke="#55606f" stroke-width="1"/>
    <circle cx="50" cy="106" r="7" fill="url(#zlato)"/>
    <path d="M32 72 C42 76 58 76 68 72" fill="none" stroke="#55606f" stroke-width="1.2" opacity=".5"/>
    ${LESK}`,

  rak: `${CAP(50, 18)}
    <path d="M44 30 C34 22 26 12 22 4 M56 30 C66 22 74 12 78 4" fill="none" stroke="#8f1a12" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M38 44 C30 38 22 30 20 20 C26 18 30 22 32 26 C30 20 32 14 38 14 C38 24 40 34 44 42 Z" fill="url(#cervena)" stroke="#5e0d08" stroke-width="1"/>
    <path d="M62 44 C70 38 78 30 80 20 C74 18 70 22 68 26 C70 20 68 14 62 14 C62 24 60 34 56 42 Z" fill="url(#cervena)" stroke="#5e0d08" stroke-width="1"/>
    <ellipse cx="50" cy="52" rx="15" ry="17" fill="url(#cervena)" stroke="#5e0d08" stroke-width="1.2"/>
    <path d="M37 54 L24 60 M37 60 L24 68 M37 66 L26 76 M63 54 L76 60 M63 60 L76 68 M63 66 L74 76" stroke="#8f1a12" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M38 68 C38 74 62 74 62 68 L60 76 C58 80 42 80 40 76 Z" fill="url(#cervena)" stroke="#5e0d08" stroke-width="1"/>
    <path d="M40 78 C40 84 60 84 60 78 L58 86 C56 90 44 90 42 86 Z" fill="url(#cervena)" stroke="#5e0d08" stroke-width="1"/>
    <path d="M42 88 C42 93 58 93 58 88 L56 95 C54 98 46 98 44 95 Z" fill="url(#cervena)" stroke="#5e0d08" stroke-width="1"/>
    <path d="M50 96 L36 112 L50 106 L64 112 Z" fill="url(#cervena)" stroke="#5e0d08" stroke-width="1"/>
    <circle cx="44" cy="40" r="2.2" fill="#1a0402"/><circle cx="56" cy="40" r="2.2" fill="#1a0402"/>
    ${LESK}`,
};

// Přechody barev se vloží do stránky jednou, sdílí je všechny ozdoby.
export function prechodySVG() {
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${DEFS}</svg>`;
}

export const OZDOBY_IDS = Object.keys(TVARY);

export function ozdobaSVG(id, popis = "") {
  return `<svg viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${popis}">${TVARY[id]}</svg>`;
}

// Samostatné SVG i s přechody, pro kreslení do obrázku (canvas).
export function ozdobaSamostatne(id, w = 200, h = 240) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120" width="${w}" height="${h}">${DEFS}${TVARY[id]}</svg>`;
}

export function siskaSVG() {
  return `<svg viewBox="0 0 40 52" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M20 4 C30 12 34 24 32 34 C30 44 24 49 20 49 C16 49 10 44 8 34 C6 24 10 12 20 4 Z" fill="#8a5a2b" stroke="#4a2e12" stroke-width="1.4"/>
    <path d="M12 18 Q20 24 28 18 M9 27 Q20 34 31 27 M9 36 Q20 43 31 36 M20 8 L20 46 M14 12 L26 44 M26 12 L14 44"
          fill="none" stroke="#4a2e12" stroke-width="1.2" opacity=".75"/>
    <path d="M20 4 C18 2 17 1 15 1" stroke="#3c6b3a" stroke-width="2" fill="none" stroke-linecap="round"/>
  </svg>`;
}
