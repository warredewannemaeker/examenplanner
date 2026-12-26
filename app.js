/* ===== App: tekenen, navigatie en acties ===== */
let pop = '';
const $ = id => document.getElementById(id);
const main = $('main'), zij = $('dagelijks');
const ROUTES = { home: 'home', planning: 'planning', vakken: 'vakken', voortgang: 'voortgang', hoofdstukken: 'voortgang', herhalen: 'voortgang', inzichten: 'voortgang', deadlines: 'deadlines', taken: 'taken', chat: 'chat', instellingen: 'instellingen' };
let huidig = '';

/* ---- Vloeiende ringen en balken: start vanaf de vorige waarde ---- */
const vorigeWaarde = {};
function beeld(root) {
  const l = [...root.querySelectorAll('[data-boog]')].map(el => {
    const k = el.dataset.boog, w = +(el.dataset.p ?? el.dataset.w ?? el.dataset.h), o = +el.getAttribute('stroke-dasharray');
    const zet = x => { if (el.dataset.p !== undefined) { el.style.strokeDashoffset = o * (1 - x / 100); el.style.opacity = x ? 1 : 0; } else if (el.dataset.w !== undefined) el.style.width = x + '%'; else el.style.height = x + '%'; };
    zet(vorigeWaarde[k] ?? 0); vorigeWaarde[k] = w; return () => zet(w);
  });
  if (l.length) { root.getBoundingClientRect(); l.forEach(f => f()); }
}
function teken(nieuw) {
  let r = location.hash.slice(1) || 'home', vakId = '';
  if (r.startsWith('vak-')) { vakId = r.slice(4); r = 'vak'; } else if (!ROUTES[r]) r = 'home';
  const f = document.activeElement, fid = f && main.contains(f) && f.id, sel = fid && 'selectionStart' in f && f.type !== 'date' ? safe(() => [f.selectionStart, f.selectionEnd]) : null;
  const houd = {}; if (!nieuw) main.querySelectorAll('[data-houd]').forEach(e => houd[e.id] = e.value);
  const dicht = [...main.querySelectorAll('details')].map(d => d.open), bs = $('berichten')?.scrollTop;
  main.innerHTML = r === 'vak' ? P.vak(vakId) : P[r]();
  main.dataset.p = r; main.classList.toggle('in', !!nieuw);
  for (const id in houd) { const e = $(id); if (e) e.value = houd[id]; }
  if (!nieuw) { main.querySelectorAll('details').forEach((d, i) => d.open = dicht[i]); if (bs !== undefined && $('berichten')) $('berichten').scrollTop = bs; }
  if (fid && $(fid)) { $(fid).focus({ preventScroll: true }); if (sel && sel[0] !== null) safe(() => $(fid).setSelectionRange(...sel)); }
  document.querySelectorAll('#nav a, .kn2 a').forEach(a => { const aan = a.hash === '#' + (r === 'vak' ? 'vakken' : ROUTES[r]); aan ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (aan && nieuw && a.closest('#nav')) $('nav').scrollTo({ left: a.offsetLeft - $('nav').clientWidth / 2 + a.offsetWidth / 2 }); });
  beeld(main); klok(); tekenZij(); syncTeken(); pop = '';
}
const safe = f => { try { return f(); } catch { return null; } };
function tekenZij() {
  if (!zij.classList.contains('open')) return;
  const y = zij.scrollTop, f = document.activeElement, in_ = f && zij.contains(f), fid = in_ && f.id, idx = in_ && !fid ? [...zij.querySelectorAll('button')].indexOf(f) : -1, houd = {};
  zij.querySelectorAll('[data-houd]').forEach(e => houd[e.id] = e.value);
  zij.innerHTML = dagelijks(); zij.scrollTop = y;
  for (const id in houd) if ($(id)) $(id).value = houd[id];
  if (fid) $(fid)?.focus({ preventScroll: true }); else if (idx >= 0) zij.querySelectorAll('button')[idx]?.focus({ preventScroll: true });
}
function zijpaneel(aan) {
  const o = aan ?? !zij.classList.contains('open');
  zij.classList.toggle('open', o); $('sluier').hidden = !o; zij.inert = !o; $('dgk').setAttribute('aria-expanded', o);
  if (o) { dagD = null; tekenZij(); zij.querySelector('header .ik')?.focus(); } else $('dgk').focus();
}
function syncTeken() { const e = $('sync'); e.className = 'sync ' + (S.opslagFout && Sync.status !== 'ok' ? 'fout' : Sync.status); e.title = SYNCTEKST[Sync.status]; e.setAttribute('aria-label', 'Opslag: ' + SYNCTEKST[Sync.status]); }
function alles() { const p = pop; teken(); pop = p; ['hoofdstuk'].forEach(ververs); pop = ''; }
S.luister.push(alles);
Sync.bij = data => { if (data) { $('laden').hidden = true; alles(); } else { syncTeken(); if (huidig === 'instellingen') teken(); if (Sync.status === 'lokaal' || Sync.status === 'fout') $('laden').hidden = true; } };

/* ---- Aftelklok ---- */
function klok() {
  const e = $('klok'); if (!e) return;
  const [d, u] = e.dataset.tot.split('T'), doel = datumObj(d); doel.setHours(...u.split(':').map(Number));
  let s = Math.floor((doel - klokNu()) / 1000);
  if (s <= 0) { if (!e.dataset.klaar) { e.dataset.klaar = 1; e.innerHTML = '<p><b>Vandaag</b><small>is je examen</small></p>'; } return; }
  const w = [[Math.floor(s / 86400), 'dagen', 'dag'], [Math.floor(s / 3600) % 24, 'uur', 'uur'], [Math.floor(s / 60) % 60, 'min', 'min'], [s % 60, 'sec', 'sec']];
  if (e.children.length !== 4) e.innerHTML = w.map(() => '<p><b></b><small></small></p>').join('');
  w.forEach(([n, m, een], i) => { const [b, l] = e.children[i].children, t = i ? p2(n) : String(n); if (b.textContent !== t) b.textContent = t; const lt = n === 1 ? een : m; if (l.textContent !== lt) l.textContent = lt; });
}
let merk = '';
setInterval(() => {
  klok();
  const m = vandaag() + gemiste().length + supplementOpen().length;
  if (merk && merk !== m && !slp) { merk = m; alles(); } merk = m;
}, 1000);

/* ---- Meldingen ---- */
function meld(t, knoppen = [], undo) {
  const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status');
  const p = document.createElement('span'); p.textContent = t; e.append(p);
  const k = [...knoppen]; if (undo) k.push(['Ongedaan maken', () => S.herstel(undo)]);
  k.forEach(([n, f]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => { e.remove(); f(); }; e.append(b); });
  const bak = $('toasts'); while (bak.children.length > 1) bak.firstChild.remove();
  bak.append(e); if (safe(() => bak.showPopover)) { safe(() => bak.hidePopover()); safe(() => bak.showPopover()); }
  setTimeout(() => e.remove(), k.length ? 9000 : 4500);
}
const doe = (lijst, t, knoppen) => { const v = S.wijzig(lijst); if (t) meld(t, knoppen, v); return v; };

/* ---- Inhoudelijke acties ---- */
function inhalen(b, datum) {
  const f = verplaatsVelden(b, datum || volgendeVrijeDag(plusDagen(vandaag(), 1)));
  doe([['blok', b.id, f]], `${blokTitel(b)} staat nu op ${datumKort(f.datum)}${f.start ? ' om ' + f.start : ''}.`, [['Andere dag', () => toonDlg('verplaats', { id: b.id })]]);
}
function blokKlaar(b) {
  const klaar = b.status !== 'afgerond', h = hstVan(b.hst); pop = klaar ? 'b' + b.id : '';
  const k = [];
  if (klaar && h && b.soort === 'studie') {
    if (b.type === 'Herhalen' && h.status >= 2) { if (!h.herhaal.includes(vandaag())) k.push(['Herhaling noteren', () => toonDlg('herhaling', { id: h.id })]); }
    else if (h.status < 2) k.push([`${h.naam} is geleerd`, () => zetStatus(h.id, 2)]);
  }
  doe([['blok', b.id, { status: klaar ? 'afgerond' : 'gepland', gemist: false }]], klaar ? `${blokTitel(b)} afgerond.` : `${blokTitel(b)} staat weer open.`, k);
}
function zetStatus(id, s) { const h = hstVan(id); if (!h || h.status === s) return; pop = id + s; doe([['hst', id, statusVelden(h, s)]], `${h.naam}: ${CONFIG.statussen[s].toLowerCase()}.`); }
const WEG = {
  blok: b => ['Blok verwijderen?', `"${blokTitel(b)}" op ${datumLang(b.datum)} wordt uit je planning gehaald.`],
  taak: t => ['Taak verwijderen?', `"${t.titel}" wordt verwijderd.`], dl: d => ['Deadline verwijderen?', `"${d.naam}" wordt verwijderd.`],
  gew: g => ['Verwijderen?', `"${g.naam}" verdwijnt uit je checklist.`],
  hst: h => ['Hoofdstuk verwijderen?', `"${h.naam}" van ${vakVan(h.vak).naam} wordt verwijderd, met leerstatus en herhalingen.`],
  vak: v => ['Vak verwijderen?', `"${v.naam}" en alle ${hoofdstukken(v.id).length} onderdelen worden verwijderd. Geplande blokken blijven staan zonder vak.`],
};
function verwijder(k, id) {
  const r = S.een(k, id); if (!r) return;
  bevestig(...WEG[k](r), () => {
    const l = [[k, id, null]];
    if (k === 'vak') hoofdstukken(id).forEach(h => l.push(['hst', h.id, null]));
    if (k === 'dl') S.alles('taak').filter(t => t.dl === id).forEach(t => l.push(['taak', t.id, { dl: '', deadline: t.deadline || r.datum }]));
    sluitAlles(); if (k === 'vak' && location.hash === '#vak-' + id) location.hash = 'vakken';
    doe(l, 'Verwijderd.');
  });
}
const stdLijst = d => inst().std.map(b => ['blok', nieuwId(), { ...b, datum: d, status: 'gepland' }]).concat(inst().stdAvond ? [['dag', d, { avond: inst().stdAvond }]] : []);
function stdToepassen(d) {
  if (isExamendag(d)) return meld('Op een examendag wordt niets vooraf ingevuld.');
  const b = blokkenOp(d);
  if (!b.length) return doe(stdLijst(d), `Standaarddag ingevuld op ${datumKort(d)}.`);
  bevestig('Er staat al iets op deze dag', `${hoofdl(datumLang(d))} heeft al ${mv(b.length, 'blok', 'blokken')}.`, i => doe([...(i ? b.map(x => ['blok', x.id, null]) : []), ...stdLijst(d)], `Standaarddag ingevuld op ${datumKort(d)}.`), { knoppen: [['Erbij zetten', ''], ['Dag vervangen', 'rood']] });
}
function vakReset(id) { const v = vakVan(id); if (!v) return; bevestig(`${v.naam} resetten?`, `Alle leerstatussen, moeilijkheden en herhalingen van ${v.naam} (${hoofdstukken(id).length} onderdelen) gaan terug naar het begin. Namen, planning, andere vakken en deadlines blijven zoals ze zijn.`, () => doe(hoofdstukken(id).map(h => ['hst', h.id, { ...beginHst }]), `${v.naam} is gereset.`), { ja: v.kort + ' resetten' }); }
function hstReset(id) { const h = hstVan(id); if (!h) return; bevestig(`${h.naam} resetten?`, `Leerstatus, moeilijkheid en herhalingen van ${vakVan(h.vak).naam}, ${h.naam} gaan terug naar het begin. Andere hoofdstukken veranderen niet.`, () => doe([['hst', id, { ...beginHst }]], `${h.naam} is gereset.`), { ja: 'Resetten' }); }

/* ---- Back-up ---- */
const VORIGE = 'mep.vorige', heeftVorige = () => !!safe(() => localStorage.getItem(VORIGE));
async function exporteer() {
  const naam = `examenplanner-${vandaag()}.json`, data = JSON.stringify(maakBackup(), null, 1);
  const dl = await safe(() => window.claude?.use?.('downloads'));
  if (dl) {
    try { await dl.save({ filename: naam, data }); meld('Back-up bewaard.'); }
    catch (e) { if (e?.code === 'declined') meld('Export geannuleerd.'); else if (e?.code === 'rate_limited') meld('Er staat al een bewaarvenster open.'); else toonDlg('tekst', { uitleg: 'Bewaren als bestand lukt hier niet. Kopieer deze tekst en bewaar hem in een notitie of bestand.' }); }
  } else if (window.top === window) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = naam; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); meld('Back-up gedownload.');
  } else toonDlg('tekst', { uitleg: 'Bewaren als bestand kan hier niet. Kopieer deze tekst en bewaar hem in een notitie of bestand.' });
}

/* ---- Klikacties ---- */
const A = {
  sluit: () => sluit(), dagelijks: () => zijpaneel(),
  dlg: d => { const { act, dlg, ...a } = d; toonDlg(dlg, a); },
  'bevestig-ja': d => { const f = bevestigDoe; sluit(); f && f(+d.i); },
  status: d => zetStatus(d.id, +d.s),
  moeilijk: d => { const h = hstVan(d.id), m = h.moeilijk === +d.m ? 0 : +d.m; doe([['hst', h.id, { moeilijk: m }]], `${h.naam}: moeilijkheid ${m ? CONFIG.moeilijkheden[m].naam.toLowerCase() : 'gewist'}.`); },
  'hst-schuif': d => { const h = hstVan(d.id), l = hoofdstukken(h.vak), i = l.findIndex(x => x.id === h.id), j = i + +d.r; if (!l[j]) return; [l[i], l[j]] = [l[j], l[i]]; doe(l.map((x, n) => [x, (n + 1) * 10]).filter(([x, n]) => x.volg !== n).map(([x, n]) => ['hst', x.id, { volg: n }])); main.querySelector(`[data-act="hst-schuif"][data-id="${CSS.escape(h.id)}"][data-r="${d.r}"]`)?.focus(); },
  'herh-weg': d => { const h = hstVan(d.id); doe([['hst', h.id, { herhaal: h.herhaal.filter(x => x !== d.d) }]], 'Herhaling verwijderd.'); },
  'blok-vink': d => blokKlaar(S.een('blok', d.id)),
  'blok-bezig': d => { const b = S.een('blok', d.id); doe([['blok', b.id, { status: b.status === 'bezig' ? 'gepland' : 'bezig' }]]); },
  'blok-kopie': d => { const b = S.een('blok', d.id), n = minuten(b), s = b.start && b.eind ? vrijePlek(b.datum, b.eind, n) : b.start; sluitAlles(); const { id, u, ...r } = b, nid = nieuwId(); doe([['blok', nid, { ...r, start: s, eind: s && b.eind ? uurVan(mins(s) + n) : b.eind, status: 'gepland', gemist: false }]], 'Blok gedupliceerd.', [['Aanpassen', () => toonDlg('blok', { id: nid })]]); },
  inhalen: d => inhalen(S.een('blok', d.id)),
  weg: d => verwijder(d.k, d.id),
  avond: d => { const nu = (S.een('dag', d.d) || {}).avond; doe([['dag', d.d, { avond: nu === d.k ? '' : d.k }]]); },
  gestudeerd: d => { const nu = (S.een('dag', d.d) || {}).gestudeerd; doe([['dag', d.d, { gestudeerd: nu === d.k ? '' : d.k }]]); },
  week: d => { planVan = +d.r ? plusDagen(planVan || vandaag(), +d.r) : null; teken(); },
  'naar-dag': d => $('dag-' + d.d)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }),
  'std-toepas': d => stdToepassen(d.datum),
  'vak-opt': d => { const v = vakVan(d.id); doe([['vak', v.id, { optioneel: false }]], `${v.naam} telt nu mee als verplicht vak.`); },
  'filter-weg': () => { filters.status = filters.moeilijk = filters.vak = ''; teken(); },
  'filter-moeilijk': () => { filters.moeilijk = moeilijksteHst().some(h => h.moeilijk === 4) ? '4' : '3'; filters.status = ''; teken(); },
  'taak-vink': d => { const t = S.een('taak', d.id); pop = t.klaar ? '' : 't' + t.id; doe([['taak', t.id, { klaar: !t.klaar, klaarOp: t.klaar ? '' : vandaag() }]], t.klaar ? 'Taak staat weer open.' : 'Taak afgerond.'); },
  'taak-ster': d => { const t = S.een('taak', d.id); doe([['taak', t.id, { belangrijk: !t.belangrijk }]]); },
  taakzicht: d => { taakZicht.m = d.m; teken(); },
  taakdag: d => { taakZicht.d = plusDagen(taakZicht.d || vandaag(), +d.r); teken(); },
  'dl-vink': d => { const t = S.een('dl', d.id); pop = t.klaar ? '' : 'd' + t.id; doe([['dl', t.id, { klaar: !t.klaar, klaarOp: t.klaar ? '' : vandaag() }]], t.klaar ? 'Deadline staat weer open.' : 'Deadline afgerond.'); },
  dagd: d => { const n = plusDagen(dagD || vandaag(), +d.r); dagD = n >= vandaag() ? null : n; tekenZij(); },
  gew: d => { const aan = !isVink(d.d, d.id); pop = aan ? 'g' + d.id : ''; S.wijzig([['vink', d.d + '_' + d.id, { aan }]]); },
  'gew-idee': d => S.wijzig([['gew', nieuwId(), { lijst: d.l, naam: d.n, volg: Date.now() }]]),
  'gym-plus': d => { if (S.een('gym', d.d)) return meld(`Je gymsessie van ${dagNaam(d.d).toLowerCase()} staat er al.`); doe([['gym', d.d, {}]], 'Gymsessie geregistreerd.'); },
  'gym-dag': d => { if (S.een('gym', d.d)) bevestig('Gymsessie verwijderen?', `De sessie van ${datumLang(d.d)} wordt verwijderd.`, () => doe([['gym', d.d, null]], 'Gymsessie verwijderd.')); else doe([['gym', d.d, {}]], `Gymsessie toegevoegd op ${datumKort(d.d)}.`); },
  doel: d => { const w = Math.max(1, Math.min(14, inst().weekdoel + +d.r)); if (w !== inst().weekdoel) S.wijzig([['inst', 'app', { weekdoel: w }]]); },
  duur: d => { const f = open[open.length - 1].el.querySelector('form'); if (!f.start.value) f.start.value = nieuwBlokTijd(f.datum.value || vandaag()); f.eind.value = uurVan(mins(f.start.value) + +d.m); },
  'de-plus': d => { const l = DE.rijen[DE.rijen.length - 1], s = l && l.eind ? l.eind : '09:00'; DE.rijen.push({ start: s, eind: uurVan(Math.min(1439, mins(s) + (d.s === 'pauze' ? 15 : 60))), soort: d.s, vak: '', type: d.s === 'studie' ? 'Studeren' : '', titel: d.s === 'pauze' ? 'Pauze' : '' }); ververs('dagedit'); },
  'de-weg': d => { DE.rijen.splice(+d.i, 1); ververs('dagedit'); },
  'de-schuif': d => { const m = +d.m, r = DE.rijen.filter(b => b.start && b.eind); if (r.some(b => mins(b.start) + m < 0 || mins(b.start) + minuten(b) + m > 1439)) return fout('Dan valt er een blok buiten de dag.'); r.forEach(b => { const n = minuten(b); b.start = uurVan(mins(b.start) + m); b.eind = uurVan(mins(b.start) + n); }); ververs('dagedit'); },
  'de-std': () => { const e = deFout(true); if (e) return fout(e); const l = DE.rijen.map(normStd); const door = () => doe([['inst', 'app', { std: l, stdAvond: (S.een('dag', DE?.d) || {}).avond || '' }]], 'Bewaard als standaarddag.'); if (inst().std.length) bevestig('Standaarddag vervangen?', 'Je huidige standaarddag wordt vervangen door deze indeling.', door, { ja: 'Vervangen', zacht: true }); else door(); },
  'sync-nu': () => { Sync.pogingen = 0; Sync.coll ? Sync.plan(0) : Sync.start(); },
  export: () => exporteer(),
  kopieer: async () => { try { await navigator.clipboard.writeText($('ex-t').value); meld('Gekopieerd.'); } catch { $('ex-t').select(); meld('Selecteer de tekst en kopieer hem zelf.'); } },
  'import-doe': () => { if (!importKlaar) return; const nu = JSON.stringify(maakBackup()); safe(() => localStorage.setItem(VORIGE, nu)); const r = importKlaar.recs; importKlaar = null; zetBackup(r); sluitAlles(); meld('Back-up teruggezet.', [['Terugdraaien', A['import-terug']]]); },
  'import-terug': () => { const r = leesBackup(safe(() => localStorage.getItem(VORIGE)) || ''); if (r.fout) return meld('De vorige versie is niet meer beschikbaar.'); bevestig('Import ongedaan maken?', 'Je planner gaat terug naar hoe hij was vlak voor de laatste import. Wat je daarna wijzigde, gaat verloren.', () => { safe(() => localStorage.removeItem(VORIGE)); zetBackup(r.recs); meld('De vorige versie staat terug.'); }, { ja: 'Terugzetten' }); },
  'vraag-hstreset': d => hstReset(d.id || $('r-hst').value), 'vraag-vakreset': d => vakReset(d.id || $('r-vak2').value),
  reset2: () => { sluit(); toonDlg('reset2'); },
  'chat-vb': d => chatStuur(d.t), 'chat-stop': () => CH.ctl && CH.ctl.abort(),
  'chat-ja': () => { const w = CH.wacht; CH.wacht = null; if (w) voerUit(w); teken(); chatOnder(); },
  'chat-nee': () => { CH.wacht = null; zeg('ai', 'Oké, er is niets aangepast.'); teken(); chatOnder(); },
  'chat-leeg': () => bevestig('Gesprek wissen?', 'Alleen de berichten verdwijnen; je planner verandert niet.', () => { CH.log = []; CH.wacht = null; chatBewaar(); teken(); }, { ja: 'Wissen' }),
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  if (b.tagName === 'A' && b.dataset.act === 'naar-dag') e.preventDefault();
  if (A[b.dataset.act]) A[b.dataset.act]({ ...b.dataset });
});

/* ---- Formulieren ---- */
const fout = t => { const f = open[open.length - 1]?.el.querySelector('.fout'); if (f) f.textContent = t; return false; };
const eindFout = (s, e) => !!s !== !!e ? 'Vul zowel het begin- als het einduur in, of laat beide leeg.' : s && e === s ? 'Het einduur is gelijk aan het startuur.' : s && e < s && e !== '00:00' ? 'Het einduur ligt voor het startuur.' : '';
const deFout = std => { for (const b of DE.rijen) { const f = eindFout(b.start, b.eind) || (std && !b.start ? 'Geef elk blok een begin- en einduur.' : ''); if (f) return f; } return ''; };
const F = {
  'taak-snel': (o, f) => { const t = o.titel.trim(); if (!t) return false; S.wijzig([['taak', nieuwId(), { titel: t, vak: o.vak || '', dag: o.dag || '', volg: Date.now() }]]); main.querySelectorAll('form[data-form="taak-snel"] [data-houd]').forEach(e => e.value = ''); return false; },
  'hst-nieuw': o => { const n = o.naam.trim() || `${vakVan(o.vak).eenheid} ${hoofdstukken(o.vak).length + 1}`, l = hoofdstukken(o.vak); $('hn').value = ''; doe([['hst', nieuwId(), { vak: o.vak, naam: n, volg: (l.length ? l[l.length - 1].volg : 0) + 10 }]], `${n} toegevoegd.`); return false; },
  'hst-naam': (o, f) => { const n = o.naam.trim(); if (!n) return false; doe([['hst', f.dataset.id, { naam: n }]], 'Naam bewaard.'); return false; },
  blok: (o, f) => {
    const id = f.dataset.id, e = eindFout(o.start, o.eind); if (e) return fout(e);
    if (o.soort === 'studie' && !o.vak) return fout('Kies een vak voor dit studieblok.');
    if (o.soort === 'activiteit' && !o.titel.trim()) return fout('Geef de activiteit een omschrijving.');
    const oud = id ? S.een('blok', id) : null, st = o.soort === 'studie', duur = o.start ? 0 : oud ? minuten(oud) : 0;
    const v = { datum: o.datum, start: o.start, eind: o.eind, duur, soort: o.soort, vak: st ? o.vak : '', hst: st ? o.hst : '', type: st ? o.type.trim() || 'Studeren' : '', titel: o.titel.trim(), status: o.status, note: o.note.trim() };
    if (!oud || oud.datum !== v.datum || oud.start !== v.start || v.status !== 'gepland') v.gemist = false;
    const nid = id || nieuwId(), b = { ...v, id: nid }, bots = overlapt(b, blokkenOp(v.datum));
    doe([['blok', nid, v]], (id ? 'Blok aangepast.' : `${blokTitel(b)} gepland op ${datumKort(v.datum)}.`) + (bots ? ' Let op: het overlapt met een ander blok.' : ''));
  },
  verplaats: (o, f) => { const b = S.een('blok', f.dataset.id), v = o.start && o.start !== b.start ? verplaatsVelden(b, o.datum, o.start) : verplaatsVelden(b, o.datum); doe([['blok', b.id, v]], `${blokTitel(b)} staat nu op ${datumKort(o.datum)}${v.start ? ' om ' + v.start : ''}.`); },
  studietijd: o => { const m = +o.u * 60 + +o.m; if (!o.vak) return fout('Kies een vak.'); if (!(m > 0)) return fout('Vul in hoe lang je gestudeerd hebt.'); if (o.datum > vandaag()) return fout('Kies vandaag of een eerdere dag.'); const k = hstVan(o.hst); doe([['blok', nieuwId(), { datum: o.datum, duur: m, soort: 'studie', vak: o.vak, hst: o.hst, type: 'Studeren', status: 'afgerond' }]], `${duurTekst(m)} toegevoegd.`, k && k.status < 2 ? [[`${k.naam} is geleerd`, () => zetStatus(k.id, 2)]] : []); },
  herhaling: (o, f) => { const h = hstVan(f.dataset.id); if (o.datum > vandaag()) return fout('Kies vandaag of een eerdere dag.'); if (h.herhaal.includes(o.datum) && h.status === +o.st) return fout('Deze herhaling staat er al.'); pop = h.id + o.st; doe([['hst', h.id, herhaalVelden(h, o.datum, +o.st)]], 'Herhaling genoteerd.'); },
  vak: (o, f) => { const id = f.dataset.id, nid = id || nieuwId(), l = [['vak', nid, { naam: o.naam.trim(), kort: o.kort.trim() || o.naam.trim(), eenheid: o.eenheid.trim() || 'Hoofdstuk', datum: o.datum, uur: o.uur, kleur: o.kleur, optioneel: o.opt === '1', ...(id ? {} : { volg: Date.now() / 1e6 }) }]]; if (!o.naam.trim()) return false; if (!id) for (let n = 1; n <= Math.min(99, +o.n || 0); n++) l.push(['hst', `${nid}-${n}`, { vak: nid, naam: `${o.eenheid.trim() || 'Hoofdstuk'} ${n}`, volg: n * 10 }]); doe(l, id ? 'Vak aangepast.' : `${o.naam.trim()} toegevoegd.`); },
  deadline: (o, f) => { const oud = S.een('dl', f.dataset.id), k = o.klaar === '1'; doe([['dl', f.dataset.id || nieuwId(), { naam: o.naam.trim(), beschr: o.beschr.trim(), datum: o.datum, vak: o.vak, prio: +o.prio, klaar: k, klaarOp: k ? (oud && oud.klaarOp) || vandaag() : '' }]], 'Deadline bewaard.'); },
  taak: (o, f) => { doe([['taak', f.dataset.id || nieuwId(), { titel: o.titel.trim(), dag: o.dag, deadline: o.deadline, vak: o.vak, dl: o.dl || '', belangrijk: !!o.belangrijk, ...(f.dataset.id ? {} : { volg: Date.now() }) }]], 'Taak bewaard.'); },
  'gew-nieuw': o => { const n = o.naam.trim(); if (!n) return false; if (gewoontes(o.lijst).some(g => g.naam.toLowerCase() === n.toLowerCase())) { meld(`"${n}" staat er al.`); return false; } $('gn-' + o.lijst).value = ''; S.wijzig([['gew', nieuwId(), { lijst: o.lijst, naam: n, volg: Date.now() }]]); return false; },
  gewoonte: (o, f) => { doe([['gew', f.dataset.id, { naam: o.naam.trim(), extra: o.extra.trim() }]], 'Aangepast.'); },
  dagedit: (o, f) => {
    const std = f.dataset.d === 'std', e = deFout(std); if (e) return fout(e);
    if (std) { doe([['inst', 'app', { std: DE.rijen.map(normStd).sort((a, b) => a.start.localeCompare(b.start)), stdAvond: o.avond || '' }]], 'Standaarddag bewaard.'); return; }
    const d = f.dataset.d, nu = blokkenOp(d), l = [];
    nu.filter(b => !DE.rijen.some(r => r.id === b.id)).forEach(b => l.push(['blok', b.id, null]));
    DE.rijen.forEach(r => { const oud = r.id && S.een('blok', r.id); const v = { datum: d, start: r.start || '', eind: r.eind || '', soort: r.soort, vak: r.soort === 'studie' ? r.vak || '' : '', type: r.soort === 'studie' ? r.type || 'Studeren' : '', titel: r.titel || '' }; if (oud && oud.vak !== v.vak) v.hst = ''; if (!oud || Object.keys(v).some(k => oud[k] !== v[k])) l.push(['blok', r.id || nieuwId(), v]); });
    if (l.length) doe(l, 'Dag bewaard.');
  },
  inst: o => { doe([['inst', 'app', { weekdoel: Math.max(1, Math.min(14, Math.round(+o.weekdoel) || 3)), herinnerUur: o.herinnerUur }]], 'Instellingen bewaard.'); return false; },
  import: () => { const klaar = t => { const r = leesBackup(t); if (r.fout) return fout(r.fout + ' Je huidige gegevens zijn niet gewijzigd.'); importKlaar = r; sluit(); toonDlg('importok'); }; const f = $('im-f').files[0]; if (f) { if (f.size > 2e7) return fout('Dit bestand is te groot voor een back-up.'); f.text().then(klaar, () => fout('Het bestand kon niet gelezen worden.')); } else if ($('im-t').value.trim()) klaar($('im-t').value); else fout('Kies een bestand of plak de inhoud.'); return false; },
  reset: () => { if ($('rs-t').value.trim() !== 'RESET') return false; sluitAlles(); S.allesWissen(); safe(() => localStorage.removeItem(VORIGE)); CH.log = []; CH.wacht = null; chatBewaar(); Sync.plan(0); planVan = null; Object.keys(vorigeWaarde).forEach(k => delete vorigeWaarde[k]); location.hash = 'home'; alles(); meld('Je planner is volledig gereset.'); return false; },
  chat: o => { $('ci').value = ''; chatStuur(o.t || ''); return false; },
};
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target, o = Object.fromEntries(new FormData(f)); const h = F[f.dataset.form]; if (h && h(o, f) !== false) sluit(); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.reset !== undefined) $('rs-k').disabled = t.value.trim() !== 'RESET';
  if (t.dataset.de !== undefined && t.dataset.v) { DE.rijen[+t.dataset.de][t.dataset.v] = t.value; }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'b-vak') $('b-hst').innerHTML = hstOpties(t.value); if (t.id === 's-vak') $('s-hst').innerHTML = hstOpties(t.value);
  if (t.name === 'soort' && t.type === 'radio') { t.form.className = 'vorm soort-' + t.value; }
  if (t.dataset.v === 'soort') { const r = DE.rijen[+t.dataset.de]; if (r.soort !== 'studie') { r.vak = ''; r.type = ''; } ververs('dagedit'); }
  if (t.name === 'avond' && DE) DE.avond = t.value;
  if (t.dataset.filter) { filters[t.dataset.filter] = t.value; teken(); }
  if (t.dataset.kies && isDatum(t.value)) { if (t.dataset.kies === 'planVan') planVan = t.value; else taakZicht.d = t.value; teken(); }
  if (t.dataset.hst && (t.value === '' || isDatum(t.value))) { if (t.dataset.hst === 'geleerdOp' && t.value > vandaag()) { t.value = hstVan(t.dataset.id).geleerdOp; return meld('Die dag ligt in de toekomst.'); } S.wijzig([['hst', t.dataset.id, { [t.dataset.hst]: t.value }]]); }
  if (t.dataset.veld) S.wijzig([['dag', t.dataset.d, { [t.dataset.veld]: t.value.trim() }]]);
  if (t.dataset.rvak !== undefined) $('r-hst').innerHTML = hoofdstukken(t.value).map(h => `<option value="${esc(h.id)}">${esc(h.naam)}</option>`).join('');
});
addEventListener('keydown', e => { if (e.key === 'Escape' && !open.length && zij.classList.contains('open')) zijpaneel(false); });

/* ---- Slepen met muis of vinger ---- */
let slp = null;
document.addEventListener('pointerdown', e => {
  const g = e.target.closest('[data-greep]'); if (!g || e.button) return; e.preventDefault();
  const el = g.closest('.blok'), r = el.getBoundingClientRect(), gh = el.cloneNode(true);
  gh.classList.add('geest'); gh.style.width = r.width + 'px'; document.body.append(gh);
  slp = { id: g.dataset.greep, el, gh, dx: e.clientX - r.left, dy: e.clientY - r.top, x: e.clientX, y: e.clientY, pid: e.pointerId }; el.classList.add('weg'); sleep();
  slp.raf = requestAnimationFrame(function rol() { if (!slp) return; const v = slp.y < 90 ? -10 : slp.y > innerHeight - 70 ? 10 : 0; if (v) { scrollBy(0, v); sleep(); } slp.raf = requestAnimationFrame(rol); });
});
function sleep() {
  slp.gh.style.transform = `translate(${slp.x - slp.dx}px,${slp.y - slp.dy}px) rotate(1deg)`;
  document.querySelectorAll('.doelw,.ervoor,.erna').forEach(x => x.classList.remove('doelw', 'ervoor', 'erna'));
  const o = document.elementFromPoint(slp.x, slp.y), z = o && o.closest('[data-drop]'), b = o && o.closest('.dag .blok'); slp.naar = z; slp.bij = null;
  if (z) z.classList.add('doelw');
  if (b && b !== slp.el) { const r = b.getBoundingClientRect(), na = slp.y > r.top + r.height / 2; b.classList.add(na ? 'erna' : 'ervoor'); slp.bij = { id: b.dataset.blok, na }; }
}
addEventListener('pointermove', e => { if (!slp || e.pointerId !== slp.pid) return; slp.x = e.clientX; slp.y = e.clientY; sleep(); });
function sleepKlaar(e, af) {
  if (!slp || e.pointerId !== slp.pid) return; const s = slp; slp = null; s.gh.remove(); s.el.classList.remove('weg');
  document.querySelectorAll('.doelw,.ervoor,.erna').forEach(x => x.classList.remove('doelw', 'ervoor', 'erna'));
  const b = S.een('blok', s.id); if (af || !s.naar || !b) return;
  const d = s.naar.dataset.drop; let start = '';
  if (s.bij && b.start && b.eind) {
    // Losgelaten naast een ander blok: sluit daarop aan
    const x = S.een('blok', s.bij.id), n = minuten(b);
    if (x && x.start && x.eind) start = s.bij.na ? x.eind : uurVan(Math.max(0, mins(x.start) - n));
    if (start && mins(start) + n > 1440) start = '';
  } else if (d === b.datum) return;
  if (d === b.datum && (!start || start === b.start)) return;
  const v = verplaatsVelden(b, d, start), nieuw = { ...b, ...v }, na = blokkenOp(d).filter(x => x.id !== b.id && x.start && x.eind && x.start >= v.start), k = [];
  if (overlapt(nieuw, blokkenOp(d)) && na.length) k.push(['Rest opschuiven', () => schuifOp(d, nieuw)]);
  doe([['blok', b.id, v]], `${blokTitel(b)}: ${datumKort(d)}${v.start ? ' om ' + v.start : ''}.${k.length ? ' Dit overlapt.' : ''}`, k);
}
addEventListener('pointerup', e => sleepKlaar(e)); addEventListener('pointercancel', e => sleepKlaar(e, true));
function schuifOp(d, b) {
  let eind = mins(b.start) + minuten(b); const l = [];
  for (const x of blokkenOp(d).filter(x => x.id !== b.id && x.start && x.eind && mins(x.start) + minuten(x) > mins(b.start))) { if (mins(x.start) >= eind) break; const n = minuten(x); if (eind + n > 1439) return meld('Er is niet genoeg ruimte om alles op te schuiven.'); l.push(['blok', x.id, { start: uurVan(eind), eind: uurVan(eind + n) }]); eind += n; }
  if (l.length) doe(l, `${mv(l.length, 'blok', 'blokken')} opgeschoven.`);
}

/* ---- Uitleg bij grafieken ---- */
const tip = $('tip');
const toonTip = e => { const t = e.target.closest && e.target.closest('[data-tip]'); if (!t) { tip.hidden = true; return; } tip.textContent = t.dataset.tip; tip.hidden = false; const r = t.getBoundingClientRect(), b = tip.getBoundingClientRect(); tip.style.left = Math.max(8, Math.min(innerWidth - b.width - 8, r.left + r.width / 2 - b.width / 2)) + 'px'; tip.style.top = (r.top > b.height + 12 ? r.top - b.height - 8 : r.bottom + 8) + 'px'; };
addEventListener('pointerover', toonTip); addEventListener('focusin', toonTip); addEventListener('scroll', () => tip.hidden = true, true);

/* ---- Starten ---- */
addEventListener('hashchange', () => { const n = location.hash.slice(1) || 'home'; if (n !== huidig) { huidig = n; sluitAlles(); if (zij.classList.contains('open')) zijpaneel(false); teken(true); scrollTo(0, 0); chatOnder(); } });
const hot = window.claude && window.claude.hot;
function start(h) {
  S.laad(); huidig = location.hash.slice(1) || 'home';
  if (window.claude && window.claude.use && !S.synced) { $('laden').hidden = false; setTimeout(() => $('laden').hidden = true, 10000); }
  if (h) { Object.assign(filters, h.filters); Object.assign(taakZicht, h.taakZicht); planVan = h.planVan || null; }
  teken(true); Sync.start();
  if (h) {   // na een nieuwe versie van de app: zet terug wat er getypt was
    if (h.zij) zijpaneel(true);
    if (h.dlg && DLG[h.dlg.naam]) { const el = toonDlg(h.dlg.naam, h.dlg.args); if (h.DE) { DE = h.DE; ververs('dagedit'); } if (el && $('b-vak') && h.v['b-vak'] !== undefined) $('b-hst').innerHTML = hstOpties(h.v['b-vak']); }
    for (const [i, w] of Object.entries(h.v || {})) { const e = $(i); if (e) { if (typeof w === 'boolean') { e.checked = w; if (w && e.name === 'soort') e.form.className = 'vorm soort-' + e.value; } else e.value = w; } }
  }
}
$('laden').querySelector('button').onclick = () => $('laden').hidden = true;
safe(() => hot?.snapshot(() => {
  const o = open.find(x => !['bevestig', 'reset1', 'reset2', 'importok', 'import', 'tekst'].includes(x.naam)), v = {};
  document.querySelectorAll('[data-houd],dialog input[id],dialog select[id],dialog textarea[id]').forEach(e => { if (e.type !== 'file' && e.id !== 'rs-t') v[e.id] = /checkbox|radio/.test(e.type) ? e.checked : e.value; });
  return { v, dlg: o ? { naam: o.naam, args: o.args } : null, DE: o && o.naam === 'dagedit' ? DE : null, zij: zij.classList.contains('open'), filters: { ...filters }, taakZicht: { ...taakZicht }, planVan };
}));
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
