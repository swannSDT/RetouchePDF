// Font matcher: finds a substitute for the fonts used in a PDF so that
// characters missing from an embedded (subset) font are drawn with the same
// font — or a metric-compatible twin — instead of a generic fallback.
//
// Three levels, tried in order:
//   1. "equivalent": a free font with identical metrics shipped with the site
//      (Calibri -> Carlito, Arial -> Arimo, Times -> Tinos, ...).
//   2. "identical":  the very same font downloaded from Google Fonts
//      (via the Fontsource CDN), for fonts such as Roboto or Open Sans.
//   3. "approx":     nothing found; the engine uses its generic fallback.

import { PdfEngine, sfntCovers } from './core.js';

const BASE = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/');
const METRIC_URL = BASE + 'fonts/metric/';
const FONTSOURCE_URL = 'https://cdn.jsdelivr.net/fontsource/fonts/';

// normalized PDF family name -> bundled metric-compatible font
const METRIC_TWINS = {
  calibri: 'Carlito',
  carlito: 'Carlito',
  cambria: 'Caladea',
  caladea: 'Caladea',
  arial: 'Arimo',
  helvetica: 'Arimo',
  liberationsans: 'Arimo',
  arimo: 'Arimo',
  timesnewroman: 'Tinos',
  times: 'Tinos',
  timesroman: 'Tinos',
  liberationserif: 'Tinos',
  tinos: 'Tinos',
  couriernew: 'Cousine',
  courier: 'Cousine',
  liberationmono: 'Cousine',
  cousine: 'Cousine',
  georgia: 'Gelasio',
  gelasio: 'Gelasio',
};

const STYLE_WORDS =
  /(bolditalic|boldoblique|semibold|demibold|extrabold|ultrabold|black|heavy|medium|light|thin|regular|roman|book|normal|bold|italic|oblique|it)$/i;

/** "ABCDEF+Arial-BoldMT" -> "arial", "TimesNewRomanPSMT" -> "timesnewroman" */
export function normalizeFamily(name) {
  let s = String(name || '').replace(/^[A-Z]{6}\+/, '');
  s = s.split(/[-,]/)[0];
  s = s.replace(/(PSMT|MT|PS)$/, '');
  let low = s.toLowerCase().replace(/[^a-z0-9]+/g, '');
  // strip trailing style words glued to the name ("ArialBold")
  for (let i = 0; i < 3; i++) {
    const next = low.replace(STYLE_WORDS, '');
    if (next === low || next.length < 3) break;
    low = next;
  }
  return low;
}

/** Candidate Fontsource ids: "OpenSans" -> ["open-sans", "opensans"] */
function fontsourceIds(name) {
  let s = String(name || '').replace(/^[A-Z]{6}\+/, '');
  s = s.split(/[-,]/)[0].replace(/(PSMT|MT|PS)$/, '');
  const spaced = s
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/[_\s]+/g, ' ')
    .trim();
  const ids = new Set();
  const kebab = spaced.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if (kebab) ids.add(kebab.replace(/^-|-$/g, ''));
  const flat = spaced.toLowerCase().replace(/[^a-z0-9]+/g, '');
  if (flat) ids.add(flat);
  return [...ids].filter((id) => id.length >= 3);
}

const styleKey = (bold, italic) => (bold ? '1' : '0') + (italic ? '1' : '0');

// family|styleKey -> Promise<result>
const cache = new Map();
// family -> { kind, name } (best known substitute for the family)
const familyInfo = new Map();
// family -> 'approx' | 'equivalent' | 'identical' (what the engine really used)
const served = new Map();
const origins = new WeakMap(); // bytes -> { kind, name }
const listeners = new Set();
let cssSeq = 0;
const cssFamilies = new Map(); // pdf family -> css family name

function notify() {
  for (const fn of listeners) {
    try {
      fn();
    } catch {}
  }
}

export function onFontStatusChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

async function fetchFont(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const bytes = new Uint8Array(await res.arrayBuffer());
    return bytes.length > 1000 ? bytes : null;
  } catch {
    return null;
  }
}

async function fromMetric(norm, sk) {
  const twin = METRIC_TWINS[norm];
  if (!twin) return null;
  const bytes = await fetchFont(`${METRIC_URL}${twin}-${sk}.ttf`);
  return bytes ? { bytes, kind: 'equivalent', name: twin } : null;
}

const googleMiss = new Set();
async function fromGoogle(family, bold, italic) {
  const style = italic ? 'italic' : 'normal';
  for (const id of fontsourceIds(family)) {
    if (googleMiss.has(id)) continue;
    const weights = bold ? [700, 600] : [400];
    for (const w of weights) {
      const bytes = await fetchFont(
        `${FONTSOURCE_URL}${id}@latest/latin-${w}-${style}.ttf`
      );
      if (bytes) return { bytes, kind: 'identical', name: id };
    }
    if (!bold && !italic) googleMiss.add(id);
  }
  return null;
}

function registerCss(family, sk, bytes) {
  if (typeof FontFace === 'undefined' || typeof document === 'undefined')
    return;
  let css = cssFamilies.get(family);
  if (!css) {
    css = 'ecsub' + cssSeq++;
    cssFamilies.set(family, css);
  }
  try {
    const face = new FontFace(css, bytes.slice().buffer, {
      weight: sk[0] === '1' ? '700' : '400',
      style: sk[1] === '1' ? 'italic' : 'normal',
    });
    face
      .load()
      .then(() => document.fonts.add(face))
      .catch(() => {});
  } catch {}
}

/** CSS family name holding the substitute for `family`, if any. */
export function substituteCssFamily(family) {
  return cssFamilies.get(family) || null;
}

/**
 * Makes sure a substitute for (family, bold, italic) is registered in the
 * engine. Safe to call often; results are cached.
 */
export function ensureSubstitute(family, bold = false, italic = false) {
  if (!family) return Promise.resolve(null);
  const sk = styleKey(bold, italic);
  const key = family + '|' + sk;
  if (cache.has(key)) return cache.get(key);
  const promise = (async () => {
    const norm = normalizeFamily(family);
    if (!norm) return null;
    const found =
      (await fromMetric(norm, sk)) ||
      (await fromGoogle(family, bold, italic)) ||
      (sk !== '00'
        ? ((await fromMetric(norm, '00')) ??
          (await fromGoogle(family, false, false)))
        : null);
    if (!found) {
      if (!familyInfo.has(family)) familyInfo.set(family, { kind: 'approx' });
      notify();
      return null;
    }
    origins.set(found.bytes, { kind: found.kind, name: found.name });
    const local = PdfEngine.localFonts;
    if (!local.has(key)) local.set(key, found.bytes);
    if (sk === '00' && !local.has(family)) local.set(family, found.bytes);
    registerCss(family, sk, found.bytes);
    const prev = familyInfo.get(family);
    if (!prev || prev.kind === 'approx')
      familyInfo.set(family, { kind: found.kind, name: found.name });
    notify();
    return found;
  })();
  cache.set(key, promise);
  return promise;
}

/** Prefetches substitutes for every run of the given paragraphs. */
export function prewarmSubstitutes(paragraphs) {
  const seen = new Set();
  for (const para of paragraphs || []) {
    for (const run of para.runs || []) {
      if (!run.family) continue;
      const k = run.family + '|' + styleKey(run.bold, run.italic);
      if (seen.has(k)) continue;
      seen.add(k);
      ensureSubstitute(run.family, !!run.bold, !!run.italic);
    }
  }
}

/** Called by the engine's font provider each time it needs glyphs. */
export function noteProvided(family, bytes) {
  const origin = bytes ? origins.get(bytes) : null;
  const kind = origin ? origin.kind : bytes ? 'identical' : 'approx';
  const before = served.get(family);
  // keep the worst outcome seen for the family
  const rank = { identical: 0, equivalent: 1, approx: 2 };
  if (!before || rank[kind] > rank[before]) {
    served.set(family, kind);
    notify();
  }
}

/**
 * Status for the format panel:
 *   { level: 'ok' | 'warn', text }
 */
export function fontStatus(family) {
  if (!family) return null;
  const used = served.get(family);
  const info = familyInfo.get(family);
  if (used === 'approx') {
    return {
      level: 'warn',
      text: `Police approchante : certaines lettres absentes du PDF utilisent une autre police que « ${family} ». La différence peut se voir.`,
    };
  }
  if (!info) {
    return { level: 'pending', text: `Police reprise : ${family}` };
  }
  if (info.kind === 'equivalent') {
    return {
      level: 'ok',
      text: `Police reprise : ${family}. Lettres manquantes complétées par ${info.name}, son équivalent aux dimensions identiques.`,
    };
  }
  if (info.kind === 'identical') {
    return {
      level: 'ok',
      text: `Police reprise : ${family}. Lettres manquantes complétées avec la même police (Google Fonts).`,
    };
  }
  return {
    level: 'warn',
    text: `Police reprise : ${family}. Si vous tapez une lettre absente du PDF, une police approchante sera utilisée.`,
  };
}

// ---------------------------------------------------------------------------
// Detaching runs: when the user types characters that the run's embedded
// (subset) font does not contain, the run is re-shaped as new text so the
// engine asks for a font by family name — and gets our substitute.

const coverCache = new Map(); // engine-session|para|run -> Uint8Array|false

function sourceFont(engine, paraId, sourceIndex) {
  const key =
    engine.session + '|' + engine.pageIndex + '|' + paraId + '|' + sourceIndex;
  if (coverCache.has(key)) return coverCache.get(key);
  if (coverCache.size > 2000) coverCache.clear();
  let bytes = false;
  try {
    const synth = engine.synthRunFont(paraId, sourceIndex);
    if (synth && synth !== 'dishonest' && synth.length) bytes = synth;
  } catch {}
  coverCache.set(key, bytes);
  return bytes;
}

function substituteReady(run) {
  const key = run.family + '|' + styleKey(run.bold, run.italic);
  const local = PdfEngine.localFonts;
  const bytes = local.get(key) || local.get(run.family);
  return bytes && origins.has(bytes);
}

export function shouldDetachRun(engine, paraId, run) {
  if (!run || !run.family || !run.text) return false;
  if (!substituteReady(run)) return false;
  const font = sourceFont(engine, paraId, run.sourceIndex);
  if (!font) return false;
  const cps = [];
  for (const ch of run.text) {
    const cp = ch.codePointAt(0);
    if (cp > 0x20 && cp !== 0xa0) cps.push(cp);
  }
  if (!cps.length) return false;
  return !sfntCovers(font, [...new Set(cps)]);
}

PdfEngine.shouldDetachRun = shouldDetachRun;
PdfEngine.onFontProvided = noteProvided;
