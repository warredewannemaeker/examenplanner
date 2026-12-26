/* ===== Kern: datums, opslag, berekeningen (geen DOM) ===== */
const p2 = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const klokNu = () => window.__nu ? new Date(window.__nu) : new Date();   // __nu: enkel voor tests
const vandaag = () => iso(klokNu());
const nuUur = () => { const d = klokNu(); return p2(d.getHours()) + ':' + p2(d.getMinutes()); };
const datumObj = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const plusDagen = (s, n) => { const d = datumObj(s); d.setDate(d.getDate() + n); return iso(d); };
const dagenTussen = (a, b) => {
  const u = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((u(b) - u(a)) / 864e5);
};
const isDatum = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(datumObj(s)) === s;
const isUur = s => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const fmt = (s, o) => datumObj(s).toLocaleDateString('nl-BE', o);
const datumLang = s => fmt(s, { weekday: 'long', day: 'numeric', month: 'long' });
const datumKort = s => fmt(s, { weekday: 'short', day: 'numeric', month: 'short' });
const dagNaam = s => { const n = dagenTussen(vandaag(), s); return n === 0 ? 'Vandaag' : n === 1 ? 'Morgen' : n === -1 ? 'Gisteren' : hoofdl(fmt(s, { weekday: 'long' })); };
const hoofdl = s => s.charAt(0).toUpperCase() + s.slice(1);
const nogDagen = s => { const n = dagenTussen(vandaag(), s); return n === 0 ? 'vandaag' : n === 1 ? 'nog 1 dag' : n > 1 ? `nog ${n} dagen` : n === -1 ? '1 dag te laat' : `${-n} dagen te laat`; };
const maandagVan = s => plusDagen(s, -((datumObj(s).getDay() + 6) % 7));
const mins = u => { const [h, m] = u.split(':').map(Number); return h * 60 + m; };
const uurVan = m => p2(Math.floor(m / 60) % 24) + ':' + p2(m % 60);
const duurTekst = m => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? h + ' u' + (r ? ' ' + p2(r) : '') : r + ' min'; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nieuwId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const mv = (n, e, m) => n + ' ' + (n === 1 ? e : m);

/* ---- Schema: elk veld heeft een type; alles wat binnenkomt wordt hiertegen gecontroleerd ---- */
const T = {
  tekst: (max = 200) => ({ std: '', ok: v => typeof v === 'string' && v.length <= max }),
  datum: { std: '', ok: v => v === '' || isDatum(v) },
  uur: { std: '', ok: v => v === '' || isUur(v) },
  id: { std: '', ok: v => typeof v === 'string' && /^[\w.\-]{0,60}$/.test(v) },
  ja: { std: false, ok: v => typeof v === 'boolean' },
  getal: (a, b, std = a) => ({ std, ok: v => Number.isFinite(v) && v >= a && v <= b }),
  keuze: (...k) => ({ std: k[0], ok: v => k.includes(v) }),
  kleur: { std: '#5b6f64', ok: v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) },
  datums: { std: [], ok: v => Array.isArray(v) && v.length <= 200 && v.every(isDatum) },
};
const SOORTEN = { studie: 'Studie', pauze: 'Pauze', activiteit: 'Activiteit' };
const SCHEMA = {
  vak: { naam: T.tekst(), kort: T.tekst(), eenheid: T.tekst(30), datum: T.datum, uur: T.uur, kleur: T.kleur, optioneel: T.ja, volg: T.getal(-1e9, 1e9, 0) },
  hst: { vak: T.id, naam: T.tekst(), volg: T.getal(-1e9, 1e9, 0), status: T.getal(0, 3), moeilijk: T.getal(0, 4), geleerdOp: T.datum, herhaal: T.datums, autoH: T.datum, volgende: T.datum },
  blok: { datum: T.datum, start: T.uur, eind: T.uur, duur: T.getal(0, 1440), soort: T.keuze('studie', 'pauze', 'activiteit'), vak: T.id, hst: T.id, type: T.tekst(60), titel: T.tekst(), status: T.keuze('gepland', 'bezig', 'afgerond'), note: T.tekst(2000), gemist: T.ja },
  dag: { avond: T.keuze('', 'gym', 'chill', 'vrij'), avondNote: T.tekst(), gestudeerd: T.keuze('', 'ja', 'nee') },
  taak: { titel: T.tekst(300), vak: T.id, dag: T.datum, deadline: T.datum, dl: T.id, belangrijk: T.ja, klaar: T.ja, klaarOp: T.datum, volg: T.getal(0, 1e15, 0) },
  dl: { naam: T.tekst(), beschr: T.tekst(2000), datum: T.datum, vak: T.id, prio: T.getal(1, 3, 2), klaar: T.ja, klaarOp: T.datum },
  gew: { lijst: T.keuze('ochtend', 'avond', 'supplement'), naam: T.tekst(), extra: T.tekst(), volg: T.getal(0, 1e15, 0) },
  vink: { aan: T.ja },
  gym: { note: T.tekst(300) },
  inst: { weekdoel: T.getal(1, 14, CONFIG.gymWeekdoel), herinnerUur: { std: CONFIG.supplementUur, ok: T.uur.ok }, stdAvond: T.keuze('', 'gym', 'chill', 'vrij'), std: { std: [], ok: v => Array.isArray(v) && v.length <= 40 && v.every(b => b && typeof b === 'object') } },
};
const SOORT_NAMEN = { vak: 'vakken', hst: 'hoofdstukken', blok: 'planningsblokken', dag: 'dagkeuzes', taak: 'taken', dl: 'deadlines', gew: 'gewoontes en supplementen', vink: 'afgevinkte gewoontes', gym: 'gymsessies', inst: 'instellingen' };
const normStd = b => { const r = {}; for (const k of ['start', 'eind', 'soort', 'vak', 'type', 'titel', 'note']) { const f = SCHEMA.blok[k]; r[k] = f.ok(b[k]) ? b[k] : f.std; } return r; };
/** Maakt van willekeurige invoer een geldig record; `fouten` vangt afgekeurde velden op. */
function norm(kind, id, o, fouten) {
  const r = { id };
  for (const [k, f] of Object.entries(SCHEMA[kind])) {
    if (o && o[k] !== undefined && f.ok(o[k])) r[k] = o[k];
    else { if (o && o[k] !== undefined && fouten) fouten.push(`${SOORT_NAMEN[kind]}: "${k}" is ongeldig (${id})`); r[k] = Array.isArray(f.std) ? [] : f.std; }
  }
  if (kind === 'inst') r.std = r.std.map(normStd);
  if (kind === 'hst') { r.status = Math.round(r.status); r.moeilijk = Math.round(r.moeilijk); r.herhaal = [...new Set(r.herhaal)].sort(); }
  return r;
}

/* ---- Beginwaarden uit CONFIG ---- */
const BASIS = {};
CONFIG.vakken.forEach((v, i) => {
  BASIS['vak:' + v.id] = norm('vak', v.id, { ...v, uur: v.uur || '', optioneel: !!v.optioneel, volg: (i + 1) * 10 });
  for (let n = 1; n <= v.aantal; n++) BASIS[`hst:${v.id}-${n}`] = norm('hst', `${v.id}-${n}`, { vak: v.id, naam: `${v.eenheid} ${n}`, volg: n * 10 });
});
CONFIG.gewoontes.forEach((g, i) => { BASIS['gew:g' + i] = norm('gew', 'g' + i, { extra: '', ...g, volg: i }); });
BASIS['inst:app'] = norm('inst', 'app', { std: CONFIG.standaarddag });

/* ---- Opslag: elk record heeft `u` (tijdstempel); het nieuwste wint, op elk toestel ---- */
const LS = 'mep.v1';
const S = {
  recs: {}, resetAt: 0, dirty: new Set(), wis: new Set(), synced: false, klok: 0, versie: 0, undo: [], opslagFout: false,
  luister: [],
  laad() {
    try {
      const o = JSON.parse(localStorage.getItem(LS) || 'null');
      if (o && o.recs) { this.resetAt = o.resetAt || 0; this.synced = !!o.synced; this.dirty = new Set(o.dirty || []); this.wis = new Set(o.wis || []); this.neemOver(o.recs); }
    } catch { this.opslagFout = true; }
    this.versie++;
  },
  bewaar() {
    try { localStorage.setItem(LS, JSON.stringify({ recs: this.recs, resetAt: this.resetAt, synced: this.synced, dirty: [...this.dirty], wis: [...this.wis] })); this.opslagFout = false; }
    catch { this.opslagFout = true; }
  },
  stempel() { return this.klok = Math.max(Date.now(), this.klok + 1); },
  /** Voegt records samen: per record wint de jongste wijziging. Geeft true als er iets veranderde. */
  neemOver(recs) {
    let anders = false;
    for (const [key, ruw] of Object.entries(recs)) {
      const i = key.indexOf(':'), kind = key.slice(0, i), id = key.slice(i + 1);
      if (!SCHEMA[kind] || !id || !T.id.ok(id) || !ruw || !Number.isFinite(ruw.u) || ruw.u <= this.resetAt) continue;
      this.klok = Math.max(this.klok, Math.min(ruw.u, Date.now() + 6e5));
      if (this.recs[key] && this.recs[key].u >= ruw.u) continue;
      this.recs[key] = ruw.del ? { id, u: ruw.u, del: true } : { ...norm(kind, id, ruw), u: ruw.u };
      anders = true;
    }
    if (anders) this.versie++;
    return anders;
  },
  _cache: {}, _cv: -1,
  alles(kind) {
    if (this._cv !== this.versie) { this._cache = {}; this._cv = this.versie; }
    if (this._cache[kind]) return this._cache[kind];
    const m = {}, pre = kind + ':';
    for (const k in BASIS) if (k.startsWith(pre)) m[k] = BASIS[k];
    for (const k in this.recs) if (k.startsWith(pre)) m[k] = this.recs[k];
    return this._cache[kind] = Object.values(m).filter(r => !r.del);
  },
  een(kind, id) { const r = this.recs[kind + ':' + id] || BASIS[kind + ':' + id]; return r && !r.del ? r : null; },
  /** wijzig([[kind,id,velden|null], …]) – null verwijdert. Bewaart meteen en onthoudt hoe het was. */
  wijzig(lijst, { ongedaan = true } = {}) {
    const vorig = [];
    for (const [kind, id, velden] of lijst) {
      const key = kind + ':' + id, nu = this.een(kind, id);
      vorig.push([kind, id, nu]);
      this.recs[key] = velden ? { ...norm(kind, id, { ...(nu || {}), ...velden }), u: this.stempel() } : { id, u: this.stempel(), del: true };
      this.dirty.add(key);
    }
    if (ongedaan) { this.undo.push(vorig); if (this.undo.length > 30) this.undo.shift(); }
    this.versie++; this.bewaar(); this.luister.forEach(f => f());
    return vorig;
  },
  herstel(vorig) {
    vorig = vorig || this.undo.pop(); if (!vorig) return false;
    this.undo = this.undo.filter(v => v !== vorig);
    this.wijzig([...vorig].reverse().map(([k, id, r]) => [k, id, r]), { ongedaan: false });
    return true;
  },
  /** Alles leeg; records van vóór dit moment tellen op geen enkel toestel nog mee. */
  allesWissen() {
    this.resetAt = this.stempel(); this.recs = {}; this.undo = []; this.dirty = new Set(); this.wis = new Set(EMMERS);
    this.versie++; this.bewaar();
  },
};
const EMMERS = ['vakken', 'basis', 'lijst', 'vinkjes', 'blok0', 'blok1', 'blok2', 'blok3'];
const emmerVan = key => {
  const [kind] = key.split(':');
  if (kind === 'vak' || kind === 'hst') return 'vakken';
  if (kind === 'taak' || kind === 'dl') return 'lijst';
  if (kind === 'vink') return 'vinkjes';
  if (kind === 'blok') { let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 'blok' + h % 4; }
  return 'basis';
};

/* ---- Vakken en hoofdstukken ---- */
const opVolg = (a, b) => a.volg - b.volg || (a.id < b.id ? -1 : 1);
const vakken = () => [...S.alles('vak')].sort((a, b) => (a.datum || '9').localeCompare(b.datum || '9') || opVolg(a, b));
const verplicht = () => vakken().filter(v => !v.optioneel);
const vakVan = id => id ? S.een('vak', id) : null;
const hstVan = id => id ? S.een('hst', id) : null;
const hoofdstukken = vakId => S.alles('hst').filter(h => vakId ? h.vak === vakId : S.een('vak', h.vak)).sort(opVolg);
const inst = () => S.een('inst', 'app') || norm('inst', 'app', {});
const pct = (a, n) => !n ? 0 : a === n ? 100 : Math.min(99, Math.round(a / n * 100));

function telling(hs) {
  const s = [0, 0, 0, 0]; let herhaald = 0;
  hs.forEach(h => { s[h.status]++; if (h.herhaal.length || h.status === 3) herhaald++; });
  const n = hs.length, geleerd = s[2] + s[3];
  return { n, s, geleerd, beheerst: s[3], herhaald, todo: s[0] + s[1], teHerhalen: s[2], pGeleerd: pct(geleerd, n), pBeheerst: pct(s[3], n), pHerhaald: pct(herhaald, n) };
}
const stat = id => telling(hoofdstukken(id));
const totaal = () => { const ids = new Set(verplicht().map(v => v.id)); return telling(S.alles('hst').filter(h => ids.has(h.vak))); };

/** Velden voor een nieuwe leerstatus. Moeilijkheid blijft altijd ongemoeid. */
function statusVelden(h, s) {
  const t = vandaag(), r = { status: s };
  if (s >= 2 && h.status < 2) r.geleerdOp = t;
  if (s < 2 && h.geleerdOp === t) r.geleerdOp = '';
  if (s === 3 && h.status < 3 && !h.herhaal.includes(t)) { r.herhaal = [...h.herhaal, t]; r.autoH = t; r.volgende = ''; }
  if (s < 3 && h.status === 3 && h.autoH === t) { r.herhaal = h.herhaal.filter(d => d !== t); r.autoH = ''; }
  return r;
}
const beginHst = { status: 0, moeilijk: 0, geleerdOp: '', herhaal: [], autoH: '', volgende: '' };
const laatste = h => h.herhaal[h.herhaal.length - 1] || '';
function voorstel(h) {
  if (h.volgende) return h.volgende;
  if (h.status !== 2) return '';
  const v = vakVan(h.vak), basis = laatste(h) || h.geleerdOp || vandaag();
  const d = CONFIG.herhaalDagen[Math.min(h.herhaal.length, CONFIG.herhaalDagen.length - 1)];
  let r = plusDagen(basis, Math.max(1, Math.round(d * CONFIG.herhaalFactor[h.moeilijk])));
  if (v && v.datum && v.datum > vandaag() && r >= v.datum) r = plusDagen(v.datum, -1);
  return r;
}
const teHerhalen = () => hoofdstukken().filter(h => h.status === 2 || h.volgende).sort((a, b) => voorstel(a).localeCompare(voorstel(b)) || b.moeilijk - a.moeilijk);

/* ---- Examens ---- */
const examenOp = d => vakken().filter(v => v.datum === d);
const isExamendag = d => examenOp(d).some(v => !v.optioneel);
const komendeExamens = () => verplicht().filter(v => v.datum && v.datum >= vandaag());

/* ---- Blokken ---- */
const minuten = b => b.start && b.eind ? (mins(b.eind) - mins(b.start) + 1440) % 1440 : b.duur;
const blokkenOp = d => S.alles('blok').filter(b => b.datum === d).sort((a, b) => (a.start || '99').localeCompare(b.start || '99') || (a.id < b.id ? -1 : 1));
function staat(b) {
  if (b.status === 'afgerond') return 'afgerond';
  if (b.soort !== 'studie') return 'gepland';
  const t = vandaag();
  if (b.gemist || b.datum < t) return 'gemist';
  if (b.datum === t && b.eind && b.eind !== '00:00' && b.eind <= nuUur() && b.status !== 'bezig') return 'gemist';
  return b.status;
}
const gemiste = () => S.alles('blok').filter(b => staat(b) === 'gemist').sort((a, b) => (a.datum + a.start).localeCompare(b.datum + b.start));
const studieMin = d => S.alles('blok').reduce((n, b) => n + (b.soort === 'studie' && b.status === 'afgerond' && b.datum === d ? minuten(b) : 0), 0);
const geleerdOpDag = d => S.alles('hst').filter(h => h.status >= 2 && h.geleerdOp === d && vakVan(h.vak));
function blokTitel(b) {
  const v = vakVan(b.vak), h = hstVan(b.hst);
  if (b.soort === 'pauze') return b.titel || 'Pauze';
  if (b.soort === 'activiteit') return b.titel || 'Activiteit';
  return b.titel || [v ? v.kort : '', h ? h.naam : ''].filter(Boolean).join(' · ') || 'Studieblok';
}
const overlapt = (b, dag) => !!(b.start && b.eind) && dag.some(x => x.id !== b.id && x.start && x.eind && mins(x.start) < mins(b.start) + minuten(b) && mins(b.start) < mins(x.start) + minuten(x));
/** Eerste vrije plek op of na `start`; geeft het gevraagde uur terug als de dag vol zit. */
function vrijePlek(datum, start, duur, zonder) {
  const dag = blokkenOp(datum).filter(b => b.id !== zonder && b.start && b.eind);
  let s = mins(start);
  for (let i = 0; i <= dag.length; i++) {
    const bots = dag.find(b => mins(b.start) < s + duur && s < mins(b.start) + minuten(b));
    if (!bots) return s + duur <= 1440 ? uurVan(s) : start;
    s = mins(bots.start) + minuten(bots);
    if (s + duur > 1440) return start;
  }
  return start;
}
function verplaatsVelden(b, datum, start) {
  const r = { datum, gemist: false, status: b.status === 'afgerond' ? 'afgerond' : 'gepland' };
  if (!b.start || !b.eind) return start ? { ...r, start, eind: uurVan(mins(start) + (b.duur || 60)) } : r;
  const d = minuten(b), s = start || vrijePlek(datum, b.start, d, b.id);
  return { ...r, start: s, eind: uurVan(mins(s) + d) };
}
/** Volgende dag zonder examen. */
const volgendeVrijeDag = van => { let d = van; for (let i = 0; i < 40 && isExamendag(d); i++) d = plusDagen(d, 1); return d; };

/* ---- Deadlines en taken ---- */
const deadlines = () => [...S.alles('dl')].sort((a, b) => (a.datum || '9').localeCompare(b.datum || '9') || b.prio - a.prio);
const taakDeadline = t => { const d = t.dl && S.een('dl', t.dl); return d ? d.datum : t.deadline; };
const taken = () => [...S.alles('taak')].sort((a, b) => b.belangrijk - a.belangrijk || (taakDeadline(a) || '9').localeCompare(taakDeadline(b) || '9') || a.volg - b.volg);
const taakDag = t => t.dag || taakDeadline(t) || '';
const takenVoor = d => taken().filter(t => t.klaar ? (t.klaarOp === d || t.dag === d) : taakDag(t) === d || (d === vandaag() && taakDag(t) && taakDag(t) < d));

/* ---- Dagelijks ---- */
const gewoontes = l => S.alles('gew').filter(g => g.lijst === l).sort(opVolg);
const isVink = (d, id) => !!S.een('vink', d + '_' + id)?.aan;
const gymWeek = d => { const m = maandagVan(d); return S.alles('gym').filter(g => g.id >= m && g.id <= plusDagen(m, 6)); };
const supplementOpen = () => { const s = gewoontes('supplement'), t = vandaag(); return s.length && nuUur() >= inst().herinnerUur ? s.filter(g => !isVink(t, g.id)) : []; };

/* ---- Inzichten ---- */
const WERK = [1, .6, .3, 0], ZWAAR = [1, .8, 1, 1.4, 1.8];
function aandacht() {
  return komendeExamens().map(v => {
    const hs = hoofdstukken(v.id), st = telling(hs), dagen = Math.max(1, dagenTussen(vandaag(), v.datum));
    const werk = hs.reduce((n, h) => n + WERK[h.status] * ZWAAR[h.moeilijk], 0);
    return { v, st, dagen, score: werk / dagen, tempo: st.todo / dagen };
  }).filter(a => a.score > 0).sort((a, b) => b.score - a.score);
}
function moeilijksteVakken() {
  return vakken().map(v => { const r = hoofdstukken(v.id).filter(h => h.moeilijk); return { v, n: r.length, gem: r.length ? r.reduce((s, h) => s + h.moeilijk, 0) / r.length : 0 }; })
    .filter(x => x.n).sort((a, b) => b.gem - a.gem || b.n - a.n);
}
const moeilijksteHst = () => hoofdstukken().filter(h => h.moeilijk >= 3).sort((a, b) => b.moeilijk - a.moeilijk || a.status - b.status);

/* ---- Back-up ---- */
function maakBackup() {
  const data = {};
  for (const k of Object.keys(SCHEMA)) data[k] = S.alles(k).map(r => { const { u, ...rest } = r; return rest; });
  return { app: CONFIG.app, versie: CONFIG.versie, gemaakt: new Date().toISOString(), data };
}
/** Controleert een back-up volledig vóór er ook maar iets verandert. */
function leesBackup(tekst) {
  let o; try { o = JSON.parse(tekst); } catch { return { fout: 'Dit is geen geldig JSON-bestand.' }; }
  if (!o || typeof o !== 'object' || o.app !== CONFIG.app) return { fout: 'Dit bestand is geen back-up van deze planner.' };
  if (!(o.versie >= 1 && o.versie <= CONFIG.versie)) return { fout: 'Deze back-up komt van een andere versie van de planner.' };
  if (!o.data || typeof o.data !== 'object') return { fout: 'De back-up bevat geen gegevens.' };
  const fouten = [], recs = [], telt = {};
  for (const k of Object.keys(SCHEMA)) {
    const l = o.data[k];
    if (l === undefined && k !== 'vak' && k !== 'hst') continue;
    if (!Array.isArray(l)) { fouten.push(`${SOORT_NAMEN[k]} ontbreken of zijn beschadigd`); continue; }
    if (l.length > 5000) { fouten.push(`te veel ${SOORT_NAMEN[k]}`); continue; }
    const gezien = new Set();
    for (const r of l) {
      if (!r || typeof r !== 'object' || !r.id || !T.id.ok(r.id)) { fouten.push(`${SOORT_NAMEN[k]}: een regel heeft geen geldige id`); continue; }
      if (gezien.has(r.id)) { fouten.push(`${SOORT_NAMEN[k]}: "${r.id}" staat er dubbel in`); continue; }
      gezien.add(r.id); recs.push([k, r.id, norm(k, r.id, r, fouten)]);
    }
    telt[k] = l.length;
  }
  const vk = new Set(recs.filter(r => r[0] === 'vak').map(r => r[1]));
  recs.forEach(r => { if (r[0] === 'hst' && !vk.has(r[2].vak)) fouten.push(`hoofdstuk "${r[2].naam}" hoort bij geen enkel vak`); });
  if (!fouten.length && !vk.size) fouten.push('er staat geen enkel vak in');
  if (fouten.length) return { fout: 'De back-up is beschadigd: ' + fouten.slice(0, 3).join('; ') + (fouten.length > 3 ? ` en nog ${fouten.length - 3} fouten` : '') + '.' };
  return { recs, telt, gemaakt: o.gemaakt };
}
function zetBackup(recs) {
  S.allesWissen();
  const heeft = new Set(recs.map(r => r[0] + ':' + r[1]));
  const weg = Object.keys(BASIS).filter(k => !heeft.has(k)).map(k => { const i = k.indexOf(':'); return [k.slice(0, i), k.slice(i + 1), null]; });
  S.wijzig([...recs, ...weg], { ongedaan: false });
}
/** Registreert één herhaling op dag d; s = 2 (nog eens) of 3 (beheerst). */
const herhaalVelden = (h, d, s) => ({ status: s, geleerdOp: h.geleerdOp || d, herhaal: [...new Set([...h.herhaal, d])].sort(), autoH: '', volgende: '' });
