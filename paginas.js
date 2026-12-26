/* ===== Bouwstenen ===== */
const IC = {
  plus: 'M12 5v14M5 12h14', check: 'M5 12.5l4.5 4.5L19 7.5', x: 'M6 6l12 12M18 6L6 18', chat: 'M4 5h16v11H9l-5 4z',
  tand: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM10 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
  blad: 'M5 19C4 10 9 4 20 4c0 11-5 16-13 15M5 21c1-5 4-9 9-11', links: 'M15 5l-7 7 7 7', rechts: 'M9 5l7 7-7 7',
  kopie: 'M9 9h11v11H9zM5 15H4V4h11v1', start: 'M8 5l11 7-11 7z', stop: 'M7 7h10v10H7z', greep: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
  weg: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', pen: 'M4 20l1-4L16 5l3 3L8 19z', op: 'M12 19V5M6 11l6-6 6 6', neer: 'M12 5v14M6 13l6 6 6-6',
  opnieuw: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5', ster: 'M12 4l2.4 5.2 5.6.7-4.1 3.9 1 5.6L12 16.7 7.1 19.4l1-5.6L4 9.900l5.600-.7z',
  stuur: 'M5 12h14M13 6l6 6-6 6', dag: 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4', maan: 'M20 14A8 8 0 1 1 10 4a6.500 6.500 0 0 0 10 10z', kop: 'M5 9h11v5a5 5 0 0 1-11 0zM16 10h2a2 2 0 0 1 0 4h-2', let: 'M12 8v5M12 16.500h.01M12 3l10 18H2z',
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const knop = (act, label, { icon, cls = '', data = {}, vol } = {}) => `<button type="button" class="kn ${cls}" data-act="${act}"${attrs(data)}${vol ? ` aria-label="${esc(vol)}"` : ''}>${icon ? ic(icon) : ''}${label ? `<span>${esc(label)}</span>` : ''}</button>`;
const icKnop = (act, icon, vol, data = {}, cls = '') => `<button type="button" class="ik ${cls}" data-act="${act}"${attrs(data)} aria-label="${esc(vol)}" title="${esc(vol)}">${ic(icon)}</button>`;
const attrs = d => Object.entries(d).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('');
const stip = v => `<i class="stip" style="--k:${v ? v.kleur : 'var(--mute)'}"></i>`;
const vakChip = id => { const v = vakVan(id); return v ? `<span class="vk">${stip(v)}${esc(v.kort || v.naam)}</span>` : ''; };
const leeg = (t, sub, knoppen = '') => `<div class="leeg"><b>${esc(t)}</b>${sub ? `<p>${esc(sub)}</p>` : ''}${knoppen ? `<div class="rij">${knoppen}</div>` : ''}</div>`;

/** Ring met twee bogen: licht = geleerd, donker = beheerst. */
function ring(id, st, maat = 64, kleur = 'var(--sage-diep)', midden = '') {
  const r = 50 - (maat > 120 ? 5 : 7), o = 2 * Math.PI * r, w = maat > 120 ? 9 : 12;
  const boog = (k, p, cls) => `<circle class="boog ${cls}" data-boog="${esc(id)}-${k}" data-p="${p}" cx="50" cy="50" r="${r}" stroke-width="${w}" stroke-dasharray="${o}" stroke-dashoffset="${o}"/>`;
  return `<div class="ring" style="--m:${maat}px;--k:${kleur}" role="img" aria-label="${st.pGeleerd}% geleerd, ${st.pBeheerst}% beheerst"><svg viewBox="0 0 100 100"><circle class="spoor" cx="50" cy="50" r="${r}" stroke-width="${w}"/>${boog('g', st.pGeleerd, 'licht')}${boog('b', st.pBeheerst, 'vol')}</svg><div class="mid">${midden || `<b>${st.pGeleerd}%</b>`}</div></div>`;
}
/** Balk met de vier leerstatussen naast elkaar. */
const statusBalk = st => `<div class="sbalk" role="img" aria-label="${CONFIG.statussen.map((s, i) => st.s[i] + ' ' + s.toLowerCase()).join(', ')}">${[3, 2, 1, 0].map(i => st.s[i] ? `<i class="s${i}" style="flex:${st.s[i]}" data-tip="${esc(st.s[i] + ' × ' + CONFIG.statussen[i])}"></i>` : '').join('')}</div>`;
const statusIcoon = i => `<span class="sc s${i}">${i === 3 ? ic('check') : ''}</span>`;
const legende = () => `<div class="legende">${CONFIG.statussen.map((s, i) => `<span>${statusIcoon(i)}${esc(s)}</span>`).join('')}</div>`;
const moeiBar = n => `<span class="mb m${n}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;
const statusKnoppen = h => `<div class="skn" role="group" aria-label="Leerstatus van ${esc(h.naam)}">${CONFIG.statussen.map((s, i) => `<button type="button" class="${i === h.status ? 'aan' : ''} ${pop === h.id + i ? 'pop' : ''}" data-act="status" data-id="${esc(h.id)}" data-s="${i}" aria-pressed="${i === h.status}" aria-label="${esc(s)}" title="${esc(s)}">${statusIcoon(i)}</button>`).join('')}</div>`;
const moeiKnoppen = h => `<div class="mkn m${h.moeilijk}" role="group" aria-label="Moeilijkheid van ${esc(h.naam)}">${[1, 2, 3, 4].map(i => `<button type="button" class="${i <= h.moeilijk ? 'aan' : ''}" data-act="moeilijk" data-id="${esc(h.id)}" data-m="${i}" aria-pressed="${i === h.moeilijk}" aria-label="${esc(CONFIG.moeilijkheden[i].naam)}" title="${esc(CONFIG.moeilijkheden[i].naam)}"><i></i></button>`).join('')}<span>${h.moeilijk ? esc(CONFIG.moeilijkheden[h.moeilijk].naam) : 'Hoe moeilijk?'}</span></div>`;

function hstRij(h, { vak = false, volgorde = false } = {}) {
  const v = vakVan(h.vak), vs = voorstel(h);
  const info = [];
  if (vak && v) info.push(vakChip(v.id));
  if (h.herhaal.length) info.push(`${h.herhaal.length}× herhaald, laatst ${datumKort(laatste(h))}`);
  else if (h.status >= 2 && h.geleerdOp) info.push('geleerd ' + datumKort(h.geleerdOp));
  if (vs) info.push(`<span class="${vs <= vandaag() ? 'nu' : ''}">${h.volgende ? 'herhalen' : 'voorstel'}: ${vs <= vandaag() ? 'nu' : datumKort(vs)}</span>`);
  return `<li class="hst st${h.status}"><button type="button" class="naam" data-act="dlg" data-dlg="hoofdstuk" data-id="${esc(h.id)}"><b>${esc(h.naam)}</b><small>${info.join(' · ') || CONFIG.statussen[h.status]}</small></button>${statusKnoppen(h)}${moeiKnoppen(h)}<div class="hk">${h.status >= 2 ? icKnop('dlg', 'opnieuw', 'Herhaling registreren', { dlg: 'herhaling', id: h.id }) : ''}${volgorde ? icKnop('hst-schuif', 'op', h.naam + ' naar boven', { id: h.id, r: -1 }) + icKnop('hst-schuif', 'neer', h.naam + ' naar beneden', { id: h.id, r: 1 }) : ''}</div></li>`;
}

function blokKaart(b, { sleep = false, dag = [] } = {}) {
  const st = staat(b), v = vakVan(b.vak), klaar = b.status === 'afgerond';
  const tijd = b.start ? `${b.start}${b.eind ? '–' + b.eind : ''}` : 'Zonder uur';
  const sub = [b.soort === 'studie' ? b.type : '', minuten(b) ? duurTekst(minuten(b)) : '', b.titel && v ? v.kort : ''].filter(Boolean).map(esc).join(' · ');
  const label = st === 'gemist' ? '<em class="lab rood">Gemist</em>' : st === 'bezig' ? '<em class="lab">Bezig</em>' : '';
  const ov = overlapt(b, dag) ? '<em class="lab oker">Overlapt</em>' : '';
  return `<li class="blok ${b.soort} ${st} ${pop === 'b' + b.id ? 'pop' : ''}" data-blok="${esc(b.id)}" style="--k:${v ? v.kleur : 'var(--mute)'}">
    <button type="button" class="vink ${klaar ? 'aan' : ''}" data-act="blok-vink" data-id="${esc(b.id)}" aria-pressed="${klaar}" aria-label="${esc(blokTitel(b))} afvinken">${ic('check')}</button>
    <button type="button" class="kern" data-act="dlg" data-dlg="blok" data-id="${esc(b.id)}"><span class="tijd">${tijd}</span><b>${esc(blokTitel(b))}</b><small>${sub}</small>${b.note ? `<small class="note">${esc(b.note)}</small>` : ''}${label}${ov}</button>
    <span class="bk">${b.soort === 'studie' && !klaar && st !== 'gemist' ? icKnop('blok-bezig', b.status === 'bezig' ? 'stop' : 'start', b.status === 'bezig' ? 'Zet terug op gepland' : 'Markeer als bezig', { id: b.id }) : ''}${st === 'gemist' ? icKnop('inhalen', 'opnieuw', 'Opnieuw inplannen', { id: b.id }) : ''}${sleep ? icKnop('blok-kopie', 'kopie', 'Dupliceren', { id: b.id }) + `<span class="greep" data-greep="${esc(b.id)}" title="Versleep naar een andere plek of dag">${ic('greep')}</span>` : ''}</span></li>`;
}
const taakRij = t => {
  const d = taakDeadline(t), laat = d && d < vandaag() && !t.klaar;
  return `<li class="taak ${t.klaar ? 'klaar' : ''}"><button type="button" class="vink ${t.klaar ? 'aan' : ''} ${pop === 't' + t.id ? 'pop' : ''}" data-act="taak-vink" data-id="${esc(t.id)}" aria-pressed="${t.klaar}" aria-label="${esc(t.titel)} afvinken">${ic('check')}</button><button type="button" class="kern" data-act="dlg" data-dlg="taak" data-id="${esc(t.id)}"><b>${esc(t.titel)}</b><small>${[vakChip(t.vak), t.dag ? esc(datumKort(t.dag)) : '', d ? `<span class="${laat ? 'rood' : ''}">deadline ${esc(datumKort(d))}${laat ? ', te laat' : ''}</span>` : '', t.klaar && t.klaarOp ? 'afgerond ' + esc(datumKort(t.klaarOp)) : ''].filter(Boolean).join(' · ')}</small></button><button type="button" class="ik ster ${t.belangrijk ? 'aan' : ''}" data-act="taak-ster" data-id="${esc(t.id)}" aria-pressed="${t.belangrijk}" aria-label="Belangrijk" title="Belangrijk">${ic('ster')}</button>${icKnop('weg', 'weg', 'Taak verwijderen', { k: 'taak', id: t.id })}</li>`;
};
const dlRij = (d, kort) => {
  const n = dagenTussen(vandaag(), d.datum), laat = !d.klaar && n < 0;
  return `<li class="dl ${d.klaar ? 'klaar' : ''} ${laat ? 'laat' : ''}"><button type="button" class="vink ${d.klaar ? 'aan' : ''} ${pop === 'd' + d.id ? 'pop' : ''}" data-act="dl-vink" data-id="${esc(d.id)}" aria-pressed="${d.klaar}" aria-label="${esc(d.naam)} afronden">${ic('check')}</button><button type="button" class="kern" data-act="dlg" data-dlg="deadline" data-id="${esc(d.id)}"><b>${esc(d.naam)}</b><small>${[vakChip(d.vak), esc(datumKort(d.datum)), kort ? '' : 'prioriteit ' + CONFIG.prioriteiten[d.prio].toLowerCase()].filter(Boolean).join(' · ')}</small>${d.beschr && !kort ? `<small class="note">${esc(d.beschr)}</small>` : ''}</button><span class="rest ${laat ? 'rood' : n <= 3 && !d.klaar ? 'oker' : ''}">${d.klaar ? 'afgerond' : laat ? ic('let') + nogDagen(d.datum) : nogDagen(d.datum)}</span>${kort ? '' : icKnop('weg', 'weg', 'Deadline verwijderen', { k: 'dl', id: d.id })}</li>`;
};
const tabs = (l, nu) => `<nav class="tabs scroll" aria-label="Onderdelen">${l.map(([h, t]) => `<a href="#${h}"${h === nu ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
const VTABS = [['voortgang', 'Overzicht'], ['hoofdstukken', 'Hoofdstukken'], ['herhalen', 'Herhalen'], ['inzichten', 'Inzichten']];

/* ===== Salietak: elk blad is één dag tot het examen ===== */
function tak(totaalDagen, rest) {
  const n = Math.max(1, Math.min(22, totaalDagen)), over = Math.max(0, Math.min(n, rest)), W = 420, H = 330;
  const P = t => { const a = [40, 322], b = [130, 250], c = [215, 120], d = [392, 26], u = 1 - t; return [0, 1].map(i => u ** 3 * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t ** 3 * d[i]); };
  let bl = '';
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? .8 : .12 + .88 * i / (n - 1), [x, y] = P(t), [x2, y2] = P(Math.min(1, t + .01)), [x1, y1] = P(t - .01);
    const hoek = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, top = i === n - 1, kant = i % 2 ? 1 : -1;
    const s = (1.12 - .42 * t) * (n > 14 ? .84 : n < 6 ? 1.25 : 1), weg = i >= over;
    bl += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(hoek + (top ? 0 : kant * 52)).toFixed(1)}) scale(${s.toFixed(2)})" class="blad ${weg ? 'weg' : ''}" style="--i:${i}"><path d="M0 0C14 -22 52 -27 88 -4C60 20 18 20 0 0Z"/>${weg ? '' : '<path class="lic" d="M0 0C14 -22 52 -27 88 -4C58 -6 26 -4 0 0Z"/>'}<path class="nerf" d="M2 0C30 -3 56 -5 80 -4"/></g>`;
  }
  return `<svg class="tak" viewBox="0 0 ${W} ${H}" role="img" aria-label="Salietak: ${mv(over, 'blad', 'bladeren')} voor ${mv(rest, 'resterende dag', 'resterende dagen')}"><path class="steel" d="M40 322C130 250 215 120 392 26"/>${bl}</svg>`;
}

/* ===== Pagina's ===== */
const P = {};
P.home = () => {
  const t = vandaag(), ex = komendeExamens(), nx = ex[0], tot = totaal(), bl = blokkenOp(t), tk = takenVoor(t), gm = gemiste();
  const uur = klokNu().getHours(), dag = S.een('dag', t) || {}, sup = supplementOpen();
  let hero;
  if (nx) {
    const rest = dagenTussen(t, nx.datum), vorige = verplicht().filter(v => v.datum && v.datum < t).pop();
    const venster = Math.max(rest, vorige ? dagenTussen(vorige.datum, nx.datum) : 14);
    hero = `<div class="htekst"><h1>Hallo ${esc(CONFIG.naam)}!</h1><p class="datum">${hoofdl(datumLang(t))}</p><div class="nx"><p>Volgend examen</p><h2>${esc(nx.naam)}</h2><p>${datumLang(nx.datum)}${nx.uur ? ' om ' + nx.uur : ''}</p></div><div class="klok" id="klok" data-tot="${nx.datum}T${nx.uur || '00:00'}" role="timer"></div><p class="hint">${rest ? `Elk blad is een dag tot ${esc(nx.kort || nx.naam)}.` : 'Succes vandaag!'} ${nx.uur ? '' : `<button type="button" class="link" data-act="dlg" data-dlg="vak" data-id="${esc(nx.id)}">Startuur instellen</button>`}</p></div>${tak(venster, rest)}`;
  } else hero = `<div class="htekst"><h1>Hallo ${esc(CONFIG.naam)}!</h1><p class="datum">${hoofdl(datumLang(t))}</p><div class="nx"><h2>Geen examens meer gepland</h2><p>Alle verplichte examens zijn voorbij.</p></div></div>${tak(14, 14)}`;
  const st = bl.filter(b => b.soort === 'studie'), kl = st.filter(b => b.status === 'afgerond').length;
  const exVandaag = examenOp(t).filter(v => !v.optioneel);
  return `<div class="bento">
  <section class="kaart hero">${hero}</section>
  <section class="kaart totaal"><h2>Totale voortgang</h2>${ring('totaal', tot, 210, 'var(--sage-diep)', `<b>${tot.pGeleerd}%</b><span>afgewerkt</span>`)}<div class="cijfers"><p><b>${tot.pBeheerst}%</b> echt beheerst</p><p><b>${tot.todo}</b> nog te leren</p><p><b>${tot.teHerhalen}</b> nog te herhalen</p></div><p class="klein">${tot.geleerd} van ${tot.n} verplichte hoofdstukken geleerd.</p></section>
  <section class="kaart vandaag"><header><h2>Vandaag</h2>${st.length ? `<span class="tel">${kl} van ${st.length} studieblokken klaar</span>` : ''}</header>
    ${exVandaag.map(examenBalk).join('')}
    ${sup.length ? `<div class="herinner">${ic('let')}<span>Nog te nemen: ${sup.map(g => esc(g.naam)).join(', ')}</span>${knop('dagelijks', 'Afvinken', { cls: 'klein' })}</div>` : ''}
    ${bl.length ? `<ul class="blokken">${bl.map(b => blokKaart(b, { dag: bl })).join('')}</ul>` : leeg('Nog niets gepland', 'Je bepaalt zelf hoe je dag eruitziet.')}
    <div class="rij">${knop('dlg', 'Studieblok', { icon: 'plus', data: { dlg: 'blok', soort: 'studie', datum: t } })}${knop('dlg', 'Pauze', { cls: 'zacht', data: { dlg: 'blok', soort: 'pauze', datum: t } })}${knop('dlg', 'Activiteit', { cls: 'zacht', data: { dlg: 'blok', soort: 'activiteit', datum: t } })}${inst().std.length && !exVandaag.length && !bl.length ? knop('std-toepas', 'Standaarddag gebruiken', { cls: 'zacht', data: { datum: t } }) : ''}</div>
    ${avondKeuze(t, dag)}
    <h3>Taken voor vandaag</h3>${tk.length ? `<ul class="taken">${tk.map(taakRij).join('')}</ul>` : '<p class="stil">Geen taken voor vandaag.</p>'}
    <form class="snel" data-form="taak-snel"><input id="ht" name="titel" data-houd maxlength="300" placeholder="Taak voor vandaag toevoegen" aria-label="Nieuwe taak voor vandaag" autocomplete="off"><input type="hidden" name="dag" value="${t}"><button class="ik vol" aria-label="Taak toevoegen">${ic('plus')}</button></form>
  </section>
  <section class="kaart examens"><header><h2>Volgende examens</h2><a href="#vakken">Alle vakken</a></header>${ex.length ? `<ul>${ex.slice(0, 3).map(v => { const s = stat(v.id); return `<li><a href="#vak-${esc(v.id)}">${ring('h' + v.id, s, 62, v.kleur)}<span><b>${esc(v.naam)}</b><small>${datumKort(v.datum)} · nog ${s.todo} van ${s.n} te leren</small></span><span class="dagen"><b>${dagenTussen(t, v.datum)}</b><small>${dagenTussen(t, v.datum) === 1 ? 'dag' : 'dagen'}</small></span></a></li>`; }).join('')}</ul>` : leeg('Geen examens meer', '')}</section>
  <section class="kaart inhalen"><header><h2>In te halen</h2>${gm.length ? `<span class="tel rood">${mv(gm.length, 'blok', 'blokken')}, ${duurTekst(gm.reduce((n, b) => n + minuten(b), 0))}</span>` : ''}</header>${inhaalLijst(gm.slice(0, 4))}${gm.length > 4 ? `<a href="#planning">Nog ${gm.length - 4} bekijken in Planning</a>` : ''}${!gm.length ? `<p class="goed">${ic('check')} Je loopt niet achter op je planning.</p>` : ''}</section>
  <section class="kaart activiteit"><header><h2>Studieactiviteit</h2>${knop('dlg', 'Studietijd toevoegen', { cls: 'klein zacht', data: { dlg: 'studietijd' } })}</header>${activiteit()}</section>
  <section class="kaart hdl"><header><h2>Deadlines</h2><a href="#deadlines">Alle deadlines</a></header>${(l => l.length ? `<ul class="dls">${l.map(d => dlRij(d, 1)).join('')}</ul>` : leeg('Geen open deadlines', ''))(deadlines().filter(d => !d.klaar).slice(0, 3))}<div class="rij">${knop('dlg', 'Deadline', { icon: 'plus', cls: 'zacht', data: { dlg: 'deadline' } })}</div></section>
  <section class="kaart tip"><h2>Waar nu op inzetten</h2>${suggesties(2)}<a href="#inzichten">Alle inzichten</a></section>
  </div>`;
};
const examenBalk = v => `<div class="exbalk" style="--k:${v.kleur}">${ic('blad')}<span><b>Examen ${esc(v.naam)}</b><small>${datumLang(v.datum)}${v.uur ? ' om ' + v.uur : ''}${v.optioneel ? ' · optioneel' : ''}</small></span></div>`;
const avondKeuze = (d, r) => `<div class="avond"><span>${ic('maan')}Avond</span><div class="seg" role="group" aria-label="Avondplanning">${Object.entries(CONFIG.avond).map(([k, n]) => `<button type="button" data-act="avond" data-d="${d}" data-k="${k}" aria-pressed="${r.avond === k}">${n}</button>`).join('')}</div>${r.avond === 'vrij' ? `<input id="av-${d}" data-houd class="avn" data-veld="avondNote" data-d="${d}" maxlength="200" value="${esc(r.avondNote || '')}" placeholder="Wat ga je doen?" aria-label="Avondplan">` : ''}</div>`;
const inhaalLijst = l => l.length ? `<ul class="inh">${l.map(b => `<li style="--k:${vakVan(b.vak)?.kleur || 'var(--mute)'}"><button type="button" class="kern" data-act="dlg" data-dlg="blok" data-id="${esc(b.id)}"><b>${esc(blokTitel(b))}</b><small>${datumKort(b.datum)}${b.start ? ', ' + b.start : ''} · ${duurTekst(minuten(b))}</small></button><span class="rij">${knop('inhalen', 'Opnieuw inplannen', { icon: 'opnieuw', cls: 'klein', data: { id: b.id } })}${icKnop('dlg', 'dag', 'Andere dag kiezen', { dlg: 'verplaats', id: b.id })}${icKnop('weg', 'weg', 'Niet meer nodig, verwijderen', { k: 'blok', id: b.id })}</span></li>`).join('')}</ul>` : '';

function activiteit() {
  const t = vandaag(), d = [...Array(7)].map((_, i) => plusDagen(t, i - 6)).map(x => ({ d: x, m: studieMin(x), h: geleerdOpDag(x).length }));
  const max = Math.max(60, ...d.map(x => x.m)), best = d.reduce((a, b) => b.m > a.m ? b : a), som = d.reduce((n, x) => n + x.m, 0), hs = d.reduce((n, x) => n + x.h, 0);
  return `<p class="kopzin">${som || hs ? `<b>${duurTekst(som)}</b> gestudeerd en <b>${mv(hs, 'hoofdstuk', 'hoofdstukken')}</b> geleerd in zeven dagen.${best.m ? ` Productiefste dag: ${esc(fmt(best.d, { weekday: 'long' }))} (${duurTekst(best.m)}).` : ''}` : 'Vink een studieblok af en je uren verschijnen hier.'}</p>
  <div class="staaf">${d.map(x => `<div class="${x === best && best.m ? 'best' : ''}" tabindex="0" data-tip="${esc(`${datumKort(x.d)}: ${duurTekst(x.m)} gestudeerd, ${mv(x.h, 'hoofdstuk', 'hoofdstukken')} geleerd`)}"><span class="w">${x.m ? duurTekst(x.m) : ''}</span><i data-h="${x.m / max * 100}" data-boog="a${x.d}"></i><b>${esc(fmt(x.d, { weekday: 'short' }))}</b><span class="hs" aria-label="${mv(x.h, 'hoofdstuk', 'hoofdstukken')}">${x.h ? x.h + ' hst' : '–'}</span></div>`).join('')}</div>`;
}

let planVan = null;
P.planning = () => {
  const t = vandaag(), van = planVan || t, dg = [...Array(7)].map((_, i) => plusDagen(van, i)), gm = gemiste(), m = inst();
  return `<header class="kop"><div><h1>Planning</h1><p>${datumLang(dg[0])} tot ${datumLang(dg[6])}</p></div><div class="rij">${icKnop('week', 'links', 'Vorige zeven dagen', { r: -7 }, 'vol')}${knop('week', 'Vandaag', { cls: 'zacht', data: { r: 0 } })}${icKnop('week', 'rechts', 'Volgende zeven dagen', { r: 7 }, 'vol')}<input type="date" id="pv" value="${van}" data-kies="planVan" aria-label="Ga naar datum">${knop('dlg', 'Toevoegen', { icon: 'plus', data: { dlg: 'blok', datum: dg.includes(t) ? t : van } })}</div></header>
  <div class="strip kaart">${dg.map(d => { const b = blokkenOp(d), ex = examenOp(d).filter(v => !v.optioneel); return `<a href="#planning" data-act="naar-dag" data-d="${d}" data-drop="${d}" class="${d === t ? 'nu' : ''} ${ex.length ? 'ex' : ''}"><small>${esc(fmt(d, { weekday: 'short' }))}</small><b>${datumObj(d).getDate()}</b><span class="mini">${ex.length ? '<em>examen</em>' : b.filter(x => x.soort === 'studie').slice(0, 6).map(x => `<i class="${staat(x)}" style="--k:${vakVan(x.vak)?.kleur || 'var(--mute)'}"></i>`).join('')}</span></a>`; }).join('')}</div>
  ${gm.length ? `<section class="kaart"><header><h2>In te halen</h2><span class="tel rood">${mv(gm.length, 'gemist blok', 'gemiste blokken')}</span></header>${inhaalLijst(gm)}</section>` : ''}
  <div class="dagen">${dg.map(d => dagKolom(d)).join('')}</div>
  <section class="kaart std"><header><h2>Standaarddag</h2>${knop('dlg', m.std.length ? 'Aanpassen' : 'Samenstellen', { icon: 'pen', cls: 'zacht', data: { dlg: 'dagedit', d: 'std' } })}</header>${m.std.length ? `<p>${m.std.map(b => `${b.start}–${b.eind} ${esc(blokTitel(b))}`).join(' · ')}</p><p class="klein">Kies bij een dag "Standaarddag gebruiken". Er wordt niets vanzelf ingevuld.</p>` : '<p class="stil">Bewaar een dagindeling die je vaker gebruikt. Je kunt ze per dag toepassen en altijd aanpassen.</p>'}</section>`;
};
function dagKolom(d) {
  const b = blokkenOp(d), ex = examenOp(d), hard = ex.some(v => !v.optioneel), r = S.een('dag', d) || {}, m = b.filter(x => x.soort === 'studie').reduce((n, x) => n + minuten(x), 0), std = inst().std.length;
  return `<section class="kaart dag ${d === vandaag() ? 'nu' : ''}" id="dag-${d}" data-drop="${d}"><header><div><h2>${esc(dagNaam(d))}</h2><small>${datumKort(d)}${m ? ' · ' + duurTekst(m) + ' studie' : ''}</small></div>${icKnop('dlg', 'plus', 'Blok toevoegen op ' + datumLang(d), { dlg: 'blok', datum: d }, 'vol')}</header>
  ${ex.map(examenBalk).join('')}${hard ? `<div class="avond"><span>Nog gestudeerd?</span><div class="seg" role="group" aria-label="Nog gestudeerd op deze examendag">${[['ja', 'Ja'], ['nee', 'Nee']].map(([k, n]) => `<button type="button" data-act="gestudeerd" data-d="${d}" data-k="${k}" aria-pressed="${r.gestudeerd === k}">${n}</button>`).join('')}</div></div>` : ''}
  ${b.length ? `<ul class="blokken">${b.map(x => blokKaart(x, { sleep: true, dag: b })).join('')}</ul>` : `<p class="stil">${hard ? 'Examendag: niets vooraf ingevuld.' : 'Vrij in te delen.'}</p>`}
  ${avondKeuze(d, r)}<div class="rij onder">${knop('dlg', b.length ? 'Dag aanpassen' : 'Dag indelen', { cls: 'klein zacht', data: { dlg: 'dagedit', d } })}${std && !hard ? knop('std-toepas', 'Standaarddag gebruiken', { cls: 'klein zacht', data: { datum: d } }) : ''}</div></section>`;
}

P.vakken = () => `<header class="kop"><div><h1>Mijn vakken</h1><p>${verplicht().length} verplicht, ${vakken().length - verplicht().length} optioneel</p></div>${knop('dlg', 'Vak toevoegen', { icon: 'plus', data: { dlg: 'vak' } })}</header>${legende()}
  <div class="vakken">${vakken().map(v => { const s = stat(v.id), n = v.datum ? dagenTussen(vandaag(), v.datum) : null; return `<article class="kaart vakk ${v.optioneel ? 'opt' : ''}" style="--k:${v.kleur}"><a href="#vak-${esc(v.id)}"><div class="vkop"><div>${v.optioneel ? '<em class="lab">Optioneel, telt niet mee</em>' : ''}<h2>${esc(v.naam)}</h2><p>${v.datum ? datumLang(v.datum) : 'Nog geen datum'}</p></div>${ring('v' + v.id, s, 84, v.kleur)}</div><p class="groot"><b>${n === null ? '–' : n < 0 ? 'Voorbij' : n}</b>${n === null || n < 0 ? '' : n === 1 ? ' dag' : ' dagen'}</p>${statusBalk(s)}<small>${s.todo} van ${s.n} nog te leren, ${s.teHerhalen} te herhalen, ${s.beheerst} beheerst</small></a><div class="rij">${v.optioneel ? knop('vak-opt', 'Toch meedoen', { cls: 'klein', data: { id: v.id } }) : ''}${knop('dlg', 'Instellingen', { icon: 'pen', cls: 'klein zacht', data: { dlg: 'vak', id: v.id } })}</div></article>`; }).join('')}</div>`;

const filters = { status: '', moeilijk: '', vak: '' };
const filterRij = (metVak) => `<div class="filters">${metVak ? `<label>Vak<select id="f-vak" data-filter="vak"><option value="">Alle vakken</option>${vakken().map(v => `<option value="${esc(v.id)}" ${filters.vak === v.id ? 'selected' : ''}>${esc(v.naam)}</option>`).join('')}</select></label>` : ''}<label>Moeilijkheid<select id="f-moeilijk" data-filter="moeilijk"><option value="">Alles</option>${[4, 3, 2, 1, 0].map(i => `<option value="${i}" ${filters.moeilijk === '' + i ? 'selected' : ''}>${CONFIG.moeilijkheden[i].naam}</option>`).join('')}</select></label><label>Leerstatus<select id="f-status" data-filter="status"><option value="">Alles</option>${CONFIG.statussen.map((s, i) => `<option value="${i}" ${filters.status === '' + i ? 'selected' : ''}>${s}</option>`).join('')}</select></label>${filters.status || filters.moeilijk || (metVak && filters.vak) ? knop('filter-weg', 'Filters wissen', { cls: 'zacht klein' }) : ''}</div>`;
const filter = (l, metVak) => l.filter(h => (filters.status === '' || h.status === +filters.status) && (filters.moeilijk === '' || h.moeilijk === +filters.moeilijk) && (!metVak || !filters.vak || h.vak === filters.vak));

P.vak = id => {
  const v = vakVan(id); if (!v) return `<a class="terug" href="#vakken">${ic('links')}Vakken</a>` + leeg('Dit vak bestaat niet meer', '');
  const hs = hoofdstukken(id), s = telling(hs), l = filter(hs), f = filters.status !== '' || filters.moeilijk !== '';
  return `<a class="terug" href="#vakken">${ic('links')}Vakken</a><section class="kaart vakhero" style="--k:${v.kleur}"><div><h1>${esc(v.naam)}</h1><p>${v.datum ? `${hoofdl(datumLang(v.datum))}, ${v.datum < vandaag() ? 'voorbij' : nogDagen(v.datum)}` : 'Nog geen examendatum'}</p>${v.optioneel ? `<p><em class="lab">Optioneel, telt niet mee in je totaal</em></p>` : ''}<div class="cijfers"><p><b>${s.pGeleerd}%</b> geleerd</p><p><b>${s.pHerhaald}%</b> herhaald</p><p><b>${s.pBeheerst}%</b> beheerst</p><p><b>${s.todo}</b> te leren</p><p><b>${s.teHerhalen}</b> te herhalen</p></div>${statusBalk(s)}<div class="rij">${v.optioneel ? knop('vak-opt', 'Toch meedoen', { data: { id } }) : ''}${knop('dlg', 'Studieblok', { icon: 'plus', data: { dlg: 'blok', soort: 'studie', vak: id } })}${knop('dlg', 'Vak bewerken', { icon: 'pen', cls: 'zacht', data: { dlg: 'vak', id } })}</div></div>${ring('p' + id, s, 170, v.kleur, `<b>${s.pGeleerd}%</b><span>afgewerkt</span>`)}</section>
  <section class="kaart"><header><h2>${v.eenheid === 'Deel' ? 'Delen' : 'Hoofdstukken'}</h2>${filterRij()}</header>${legende()}${l.length ? `<ol class="hsts">${l.map(h => hstRij(h, { volgorde: !f })).join('')}</ol>` : leeg(hs.length ? 'Niets gevonden met deze filters' : 'Nog geen hoofdstukken', '')}<form class="snel" data-form="hst-nieuw"><input type="hidden" name="vak" value="${esc(id)}"><input id="hn" data-houd name="naam" maxlength="200" placeholder="${esc(v.eenheid)} toevoegen" aria-label="Naam nieuw onderdeel" autocomplete="off"><button class="ik vol" aria-label="Toevoegen">${ic('plus')}</button></form></section>
  <div class="rij gevaar">${knop('vraag-vakreset', 'Vak resetten', { cls: 'zacht', data: { id } })}</div>`;
};

P.voortgang = () => { const t = totaal(); return `<header class="kop"><h1>Voortgang</h1></header>${tabs(VTABS, 'voortgang')}
  <div class="twee"><section class="kaart totaal"><h2>Alle verplichte vakken</h2>${ring('totaal', t, 210, 'var(--sage-diep)', `<b>${t.pGeleerd}%</b><span>afgewerkt</span>`)}<p class="klein">Zachte kleur: minstens één keer geleerd. Volle kleur: herhaald en beheerst.</p></section>
  <section class="kaart"><h2>Waar je staat</h2><div class="cijfers raster"><p><b>${t.geleerd}</b> geleerd</p><p><b>${t.beheerst}</b> beheerst</p><p><b>${t.todo}</b> nog te leren</p><p><b>${t.teHerhalen}</b> nog te herhalen</p><p><b>${t.pHerhaald}%</b> minstens één keer herhaald</p><p><b>${t.n}</b> hoofdstukken in totaal</p></div>${statusBalk(t)}${legende()}</section></div>
  <section class="kaart"><h2>Elk hoofdstuk in één oogopslag</h2><p class="stil">Tik op een cirkel om het hoofdstuk te openen.</p><div class="matrix">${vakken().map(v => { const hs = hoofdstukken(v.id), s = telling(hs); return `<div style="--k:${v.kleur}"><a href="#vak-${esc(v.id)}"><b>${stip(v)}${esc(v.naam)}</b><small>${v.optioneel ? 'optioneel, ' : ''}${s.pGeleerd}% geleerd, ${s.pBeheerst}% beheerst</small></a><div class="cirkels">${hs.map(h => `<button type="button" data-act="dlg" data-dlg="hoofdstuk" data-id="${esc(h.id)}" aria-label="${esc(h.naam + ': ' + CONFIG.statussen[h.status])}" data-tip="${esc(h.naam + ': ' + CONFIG.statussen[h.status] + (h.moeilijk ? ', ' + CONFIG.moeilijkheden[h.moeilijk].naam.toLowerCase() : ''))}">${statusIcoon(h.status)}</button>`).join('')}</div></div>`; }).join('')}</div></section>`; };
P.hoofdstukken = () => { const l = filter(hoofdstukken(), true), vv = vakken().filter(v => l.some(h => h.vak === v.id)); return `<header class="kop"><h1>Voortgang</h1></header>${tabs(VTABS, 'hoofdstukken')}<section class="kaart"><header><h2>${mv(l.length, 'hoofdstuk', 'hoofdstukken')}</h2>${filterRij(true)}</header><div class="rij">${knop('filter-moeilijk', 'Toon mijn moeilijkste', { cls: 'klein zacht' })}</div>${legende()}${vv.map(v => `<h3>${stip(v)}${esc(v.naam)}</h3><ol class="hsts">${l.filter(h => h.vak === v.id).map(h => hstRij(h)).join('')}</ol>`).join('') || leeg('Niets gevonden met deze filters', '')}</section>`; };
P.herhalen = () => {
  const l = teHerhalen(), t = vandaag(), nu = l.filter(h => voorstel(h) <= t), later = l.filter(h => voorstel(h) > t), ok = hoofdstukken().filter(h => h.status === 3 && !h.volgende);
  const rij = h => { const v = vakVan(h.vak), vs = voorstel(h); return `<li style="--k:${v.kleur}"><button type="button" class="kern" data-act="dlg" data-dlg="hoofdstuk" data-id="${esc(h.id)}"><b>${esc(v.kort)} · ${esc(h.naam)}</b><small>Geleerd: ${h.geleerdOp ? datumKort(h.geleerdOp) : 'datum onbekend'} · Laatst herhaald: ${laatste(h) ? datumKort(laatste(h)) : 'nog niet'} · ${h.herhaal.length}× herhaald</small><small class="${vs <= t ? 'nu' : ''}">${h.volgende ? 'Zelf gekozen' : 'Voorstel'}: ${vs <= t ? 'nu herhalen' : datumLang(vs)}</small></button>${moeiBar(h.moeilijk)}<span class="rij">${knop('dlg', 'Herhaald', { icon: 'check', cls: 'klein', data: { dlg: 'herhaling', id: h.id } })}${knop('dlg', 'Inplannen', { cls: 'klein zacht', data: { dlg: 'blok', soort: 'studie', vak: h.vak, hst: h.id, type: 'Herhalen', datum: vs > t ? vs : t } })}</span></li>`; };
  return `<header class="kop"><h1>Voortgang</h1></header>${tabs(VTABS, 'herhalen')}<section class="kaart"><header><h2>Nu extra herhaling nodig</h2><span class="tel">${nu.length}</span></header>${nu.length ? `<ul class="inh">${nu.map(rij).join('')}</ul>` : leeg('Niets dringend te herhalen', 'Zodra je een hoofdstuk geleerd hebt, krijg je hier een voorstel. Jij beslist wanneer je herhaalt.')}</section>
  ${later.length ? `<section class="kaart"><header><h2>Later herhalen</h2><span class="tel">${later.length}</span></header><ul class="inh">${later.map(rij).join('')}</ul></section>` : ''}
  <section class="kaart"><header><h2>Beheers je goed</h2><span class="tel">${ok.length}</span></header>${ok.length ? `<div class="chips">${ok.map(h => `<button type="button" class="kn klein zacht" data-act="dlg" data-dlg="hoofdstuk" data-id="${esc(h.id)}">${stip(vakVan(h.vak))}<span>${esc(vakVan(h.vak).kort)} · ${esc(h.naam)}, ${h.herhaal.length}×</span></button>`).join('')}</div>` : '<p class="stil">Nog geen hoofdstukken beheerst.</p>'}</section>`;
};

function suggestieLijst() {
  const r = [], t = vandaag(), a = aandacht(), gm = gemiste();
  if (a[0] && a[0].st.todo) { const x = a[0], h = hoofdstukken(x.v.id).find(h => h.status < 2); r.push([`${x.v.naam} vraagt nu de meeste aandacht: nog ${mv(x.st.todo, 'hoofdstuk', 'hoofdstukken')} te leren in ${mv(x.dagen, 'dag', 'dagen')}, ongeveer ${x.tempo.toFixed(1).replace('.', ',')} per dag.`, 'Blok plannen', { dlg: 'blok', soort: 'studie', vak: x.v.id, hst: h ? h.id : '', datum: t }]); }
  const nu = teHerhalen().filter(h => voorstel(h) <= t)[0]; if (nu) r.push([`${vakVan(nu.vak).kort}, ${nu.naam} is aan herhaling toe.`, 'Herhaling plannen', { dlg: 'blok', soort: 'studie', vak: nu.vak, hst: nu.id, type: 'Herhalen', datum: t }]);
  if (gm.length) r.push([`Je hebt nog ${mv(gm.length, 'gemist blok', 'gemiste blokken')} open. Kies er één om opnieuw te plannen of schrap wat niet meer nodig is.`, 'Eerste verplaatsen', { dlg: 'verplaats', id: gm[0].id }]);
  const m = moeilijksteHst().find(h => h.status < 3 && vakVan(h.vak).datum >= t); if (m && m !== nu) r.push([`${vakVan(m.vak).kort}, ${m.naam} vind je ${CONFIG.moeilijkheden[m.moeilijk].naam.toLowerCase()}. Plan er een extra oefenmoment voor.`, 'Oefenmoment plannen', { dlg: 'blok', soort: 'studie', vak: m.vak, hst: m.id, type: 'Oefeningen maken', datum: t }]);
  if (a[1] && a[1].st.todo && a[1].tempo >= 1) r.push([`${a[1].v.naam} vraagt daarna het meest: nog ${mv(a[1].st.todo, "hoofdstuk", "hoofdstukken")} in ${mv(a[1].dagen, "dag", "dagen")}, ongeveer ${a[1].tempo.toFixed(1).replace(".", ",")} per dag.`, 'Blok plannen', { dlg: 'blok', soort: 'studie', vak: a[1].v.id, datum: t }]);
  return r;
}
const suggesties = n => { const l = suggestieLijst().slice(0, n); return l.length ? `<ul class="sug">${l.map(([tx, k, d]) => `<li><p>${esc(tx)}</p>${knop('dlg', k, { cls: 'klein zacht', data: d })}</li>`).join('')}</ul>` : '<p class="stil">Alles is bij. Geen suggesties op dit moment.</p>'; };
const balkRij = (label, w, tekst, kleur, tip) => `<li data-tip="${esc(tip || label + ': ' + tekst)}"><span>${label}</span><i><u data-w="${w}" data-boog="b${esc(label.replace(/<[^>]*>/g, ''))}" style="background:${kleur || 'var(--sage)'}"></u></i><b>${esc(tekst)}</b></li>`;
P.inzichten = () => {
  const mvk = moeilijksteVakken(), mh = moeilijksteHst(), a = aandacht(), wd = [0, 0, 0, 0, 0, 0, 0];
  S.alles('blok').forEach(b => { if (b.soort === 'studie' && b.status === 'afgerond') wd[(datumObj(b.datum).getDay() + 6) % 7] += minuten(b); });
  const wmax = Math.max(1, ...wd), m0 = maandagVan(vandaag()), weken = [...Array(5)].map((_, i) => plusDagen(m0, (i - 4) * 7)).map(m => ({ m, n: S.alles('hst').filter(h => vakVan(h.vak) && h.status >= 2 && h.geleerdOp >= m && h.geleerdOp <= plusDagen(m, 6)).length })), kmax = Math.max(1, ...weken.map(w => w.n)), smax = Math.max(.01, ...a.map(x => x.score));
  const dn = ['Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag', 'Zondag'];
  return `<header class="kop"><h1>Voortgang</h1></header>${tabs(VTABS, 'inzichten')}<div class="inz">
  <section class="kaart breed"><h2>Suggesties</h2><p class="stil">Je planning verandert alleen als jij iets toevoegt.</p>${suggesties(5)}</section>
  <section class="kaart"><h2>Meeste aandacht nodig</h2><p class="stil">Resterend werk, zwaarder geteld bij moeilijke hoofdstukken, gedeeld door de dagen tot het examen.</p>${a.length ? `<ul class="balken">${a.map(x => balkRij(esc(x.v.kort), x.score / smax * 100, `${x.st.todo} in ${x.dagen} d`, x.v.kleur, `${x.v.naam}: ${x.st.todo} te leren en ${x.st.teHerhalen} te herhalen in ${x.dagen} dagen`)).join('')}</ul>` : leeg('Alles beheerst', '')}</section>
  <section class="kaart"><h2>Richting elk examen</h2><ul class="balken dub">${komendeExamens().map(v => { const s = stat(v.id); return `<li data-tip="${esc(`${v.naam}: ${s.pGeleerd}% geleerd, ${s.pBeheerst}% beheerst`)}"><span>${esc(v.kort)}</span><i>${statusBalk(s)}</i><b>${s.pGeleerd}%</b></li>`; }).join('')}</ul>${legende()}</section>
  <section class="kaart"><h2>Moeilijkste vak</h2>${mvk.length ? `<p class="kopzin"><b>${esc(mvk[0].v.naam)}</b></p><ul class="balken">${mvk.map(x => balkRij(esc(x.v.kort), x.gem / 4 * 100, x.gem.toFixed(1).replace('.', ',') + ' / 4', x.v.kleur, `${x.v.naam}: gemiddeld ${x.gem.toFixed(1).replace('.', ',')} op 4 over ${mv(x.n, 'beoordeeld hoofdstuk', 'beoordeelde hoofdstukken')}`)).join('')}</ul>` : leeg('Nog niets beoordeeld', 'Geef hoofdstukken een moeilijkheidsgraad en je ziet hier welk vak het zwaarst weegt.')}</section>
  <section class="kaart"><h2>Moeilijkste hoofdstukken</h2>${mh.length ? `<ul class="inh">${mh.slice(0, 8).map(h => `<li style="--k:${vakVan(h.vak).kleur}"><button type="button" class="kern" data-act="dlg" data-dlg="hoofdstuk" data-id="${esc(h.id)}"><b>${esc(vakVan(h.vak).kort)} · ${esc(h.naam)}</b><small>${CONFIG.moeilijkheden[h.moeilijk].naam} · ${CONFIG.statussen[h.status].toLowerCase()}</small></button>${moeiBar(h.moeilijk)}</li>`).join('')}</ul>` : leeg('Geen moeilijke hoofdstukken aangeduid', '')}</section>
  <section class="kaart"><h2>Productiefste studiedagen</h2>${wd.some(x => x) ? `<ul class="balken">${wd.map((n, i) => balkRij(dn[i], n / wmax * 100, duurTekst(n))).join('')}</ul>` : leeg('Nog geen studietijd', 'Vink studieblokken af om je patroon te zien.')}</section>
  <section class="kaart"><h2>Geleerd per week</h2><ul class="balken">${weken.map((w, i) => balkRij(i === 4 ? 'Deze week' : 'Week van ' + fmt(w.m, { day: 'numeric', month: 'short' }), w.n / kmax * 100, String(w.n), '', mv(w.n, 'hoofdstuk', 'hoofdstukken'))).join('')}</ul><p class="kopzin"><b>${hoofdstukken().filter(h => h.status === 2).length}</b> hoofdstukken wachten nog op herhaling.</p></section></div>`;
};

P.deadlines = () => { const l = deadlines(), o = l.filter(d => !d.klaar), k = l.filter(d => d.klaar), laat = o.filter(d => d.datum < vandaag()).length; return `<header class="kop"><div><h1>Deadlines</h1><p>${o.length ? mv(o.length, 'open deadline', 'open deadlines') + (laat ? `, waarvan <span class="rood">${laat} te laat</span>` : '') : 'Niets open'}</p></div>${knop('dlg', 'Deadline toevoegen', { icon: 'plus', data: { dlg: 'deadline' } })}</header><section class="kaart">${o.length ? `<ul class="dls">${o.map(d => dlRij(d)).join('')}</ul>` : leeg('Geen open deadlines', 'Voeg een paper, verslag of opdracht toe en je ziet meteen hoeveel dagen je nog hebt.')}</section>${k.length ? `<details class="kaart"><summary>${mv(k.length, 'afgeronde deadline', 'afgeronde deadlines')}</summary><ul class="dls">${k.map(d => dlRij(d)).join('')}</ul></details>` : ''}`; };

const taakZicht = { m: 'open', d: '' };
P.taken = () => {
  const t = vandaag(), al = taken(), o = al.filter(x => !x.klaar), k = al.filter(x => x.klaar).sort((a, b) => b.klaarOp.localeCompare(a.klaarOp));
  let lijst;
  if (taakZicht.m === 'klaar') lijst = k.length ? `<ul class="taken">${k.map(taakRij).join('')}</ul>` : leeg('Nog geen afgeronde taken', '');
  else if (taakZicht.m === 'dag') { const d = taakZicht.d || t, l = takenVoor(d); lijst = `<div class="rij">${icKnop('taakdag', 'links', 'Vorige dag', { r: -1 }, 'vol')}<input type="date" id="td" value="${d}" data-kies="taakDag" aria-label="Dag">${icKnop('taakdag', 'rechts', 'Volgende dag', { r: 1 }, 'vol')}</div><h3>${hoofdl(datumLang(d))}</h3>${l.length ? `<ul class="taken">${l.map(taakRij).join('')}</ul>` : leeg('Geen taken op deze dag', '')}`; }
  else {
    const g = [['Te laat', x => taakDag(x) && taakDag(x) < t], ['Vandaag', x => taakDag(x) === t], ['Morgen', x => taakDag(x) === plusDagen(t, 1)], ['Later', x => taakDag(x) > plusDagen(t, 1)], ['Zonder datum', x => !taakDag(x)]];
    lijst = o.length ? g.map(([n, f]) => { const l = o.filter(f); return l.length ? `<h3 class="${n === 'Te laat' ? 'rood' : ''}">${n}</h3><ul class="taken">${l.map(taakRij).join('')}</ul>` : ''; }).join('') : leeg('Geen open taken', 'Typ hierboven wat je niet wilt vergeten.');
  }
  return `<header class="kop"><div><h1>Taken</h1><p>${o.length} open, ${k.length} afgerond</p></div>${knop('dlg', 'Uitgebreide taak', { cls: 'zacht', icon: 'plus', data: { dlg: 'taak' } })}</header><section class="kaart"><form class="snel breed" data-form="taak-snel"><input id="tn" data-houd name="titel" maxlength="300" placeholder="Nieuwe taak" aria-label="Nieuwe taak" autocomplete="off"><select id="tv" data-houd name="vak" aria-label="Vak"><option value="">Geen vak</option>${vakken().map(v => `<option value="${esc(v.id)}">${esc(v.kort)}</option>`).join('')}</select><input type="date" id="tdg" data-houd name="dag" aria-label="Dag"><button class="kn">${ic('plus')}<span>Toevoegen</span></button></form><div class="seg" role="group" aria-label="Weergave">${[['open', 'Open'], ['dag', 'Per dag'], ['klaar', 'Afgerond']].map(([m, n]) => `<button type="button" data-act="taakzicht" data-m="${m}" aria-pressed="${taakZicht.m === m}">${n}</button>`).join('')}</div>${lijst}</section>`;
};

const SYNCTEKST = { lokaal: 'Alleen op dit toestel bewaard', verbinden: 'Verbinden…', ok: 'Gesynchroniseerd', bezig: 'Synchroniseren…', fout: 'Synchroniseren lukt nu niet, lokaal bewaard' };
P.instellingen = () => { const m = inst(); return `<header class="kop"><h1>Instellingen</h1></header><div class="inz">
  <section class="kaart"><h2>Opslag</h2><p class="kopzin"><b>${S.opslagFout && Sync.status !== 'ok' ? 'Bewaren lukt niet in deze browser' : SYNCTEKST[Sync.status]}</b></p><p class="stil">${Sync.status === 'lokaal' ? 'Open de planner via je Claude-account om hem op verschillende toestellen te gebruiken.' : 'Je planner staat in je eigen privéopslag. Open dezelfde pagina op een ander toestel en je gaat verder waar je was.'}</p>${Sync.status === 'fout' ? knop('sync-nu', 'Opnieuw proberen', { cls: 'zacht' }) : ''}</section>
  <section class="kaart"><h2>Back-up</h2><p class="stil">Bewaar je volledige planner als JSON-bestand of zet een eerdere back-up terug.</p><div class="rij">${knop('export', 'Exporteren', {})}${knop('dlg', 'Importeren', { cls: 'zacht', data: { dlg: 'import' } })}${heeftVorige() ? knop('import-terug', 'Laatste import ongedaan maken', { cls: 'zacht' }) : ''}</div></section>
  <section class="kaart"><h2>Persoonlijk</h2><form class="vorm" data-form="inst"><label>Supplementen tonen vanaf<input id="i-uur" type="time" name="herinnerUur" value="${m.herinnerUur}" required></label><button class="kn">Bewaren</button></form><p class="klein">De herinnering verschijnt in de planner zelf, op Home en in Dagelijks. Meldingen buiten de app kan deze pagina niet sturen.</p></section>
  <section class="kaart"><h2>Vakken en standaarddag</h2><div class="rij">${vakken().map(v => `<button type="button" class="kn klein zacht" data-act="dlg" data-dlg="vak" data-id="${esc(v.id)}">${stip(v)}<span>${esc(v.kort)}</span></button>`).join('')}</div><div class="rij">${knop('dlg', 'Standaarddag aanpassen', { icon: 'pen', cls: 'zacht', data: { dlg: 'dagedit', d: 'std' } })}</div></section>
  <section class="kaart breed gevaarz"><h2>Resetten</h2><div class="resets"><div><h3>Eén hoofdstuk</h3><p class="stil">Leerstatus, moeilijkheid en herhalingen van één hoofdstuk.</p><label>Vak<select id="r-vak1" data-rvak>${vakken().map(v => `<option value="${esc(v.id)}">${esc(v.naam)}</option>`).join('')}</select></label><label>Hoofdstuk<select id="r-hst">${hoofdstukken(vakken()[0]?.id || '-').map(h => `<option value="${esc(h.id)}">${esc(h.naam)}</option>`).join('')}</select></label>${knop('vraag-hstreset', 'Hoofdstuk resetten', { cls: 'zacht' })}</div><div><h3>Eén vak</h3><p class="stil">Alle leerstatussen, moeilijkheden en herhalingen van één vak.</p><label>Vak<select id="r-vak2">${vakken().map(v => `<option value="${esc(v.id)}">${esc(v.naam)}</option>`).join('')}</select></label>${knop('vraag-vakreset', 'Vak resetten', { cls: 'zacht' })}</div><div><h3>Volledige planner</h3><p class="stil">Wist al je gegevens in twee bevestigingsstappen. Je krijgt eerst een back-up aangeboden.</p>${knop('dlg', 'Volledige planner resetten', { cls: 'roodrand', data: { dlg: 'reset1' } })}</div></div></section></div>`; };

/* ===== Zijpaneel Dagelijks ===== */
let dagD = null;
function dagelijks() {
  const t = vandaag(), d = dagD || t, m = inst(), sup = gewoontes('supplement');
  const lijst = l => gewoontes(l).map(g => `<li><button type="button" class="vinkrij ${isVink(d, g.id) ? 'aan' : ''}" data-act="gew" data-id="${esc(g.id)}" data-d="${d}" aria-pressed="${isVink(d, g.id)}"><span class="vink ${isVink(d, g.id) ? 'aan' : ''} ${pop === 'g' + g.id ? 'pop' : ''}">${ic('check')}</span><span><b>${esc(g.naam)}</b>${g.extra ? `<small>${esc(g.extra)}</small>` : ''}</span></button>${icKnop('dlg', 'pen', g.naam + ' aanpassen', { dlg: 'gewoonte', id: g.id })}</li>`).join('');
  const ideeen = l => { const h = gewoontes(l).map(g => g.naam), i = CONFIG.gewoonteIdeeen[l].filter(x => !h.includes(x)); return h.length < 3 && i.length ? `<div class="chips">${i.map(x => knop('gew-idee', x, { icon: 'plus', cls: 'klein zacht', data: { l, n: x } })).join('')}</div>` : ''; };
  const nieuw = (l, p) => `<form class="snel" data-form="gew-nieuw"><input type="hidden" name="lijst" value="${l}"><input id="gn-${l}" data-houd name="naam" maxlength="200" placeholder="${p}" aria-label="${p}" autocomplete="off"><button class="ik vol" aria-label="Toevoegen">${ic('plus')}</button></form>`;
  const af = l => { const g = gewoontes(l); return g.length ? `<span class="tel">${g.filter(x => isVink(d, x.id)).length}/${g.length}</span>` : ''; };
  const open = sup.filter(g => !isVink(d, g.id)).length;
  return `<header><h2 id="dgt">Dagelijks</h2>${icKnop('dagelijks', 'x', 'Sluiten', {}, 'vol')}</header>
  <div class="dnav">${icKnop('dagd', 'links', 'Vorige dag', { r: -1 }, 'vol')}<b>${dagNaam(d)}<small>${datumKort(d)}</small></b><button type="button" class="ik vol" data-act="dagd" data-r="1" aria-label="Volgende dag" ${d >= t ? 'disabled' : ''}>${ic('rechts')}</button></div>
  <section><h3>Ochtend ${af('ochtend')}</h3><ul class="gew">${lijst('ochtend')}</ul>${ideeen('ochtend')}${nieuw('ochtend', 'Eigen ochtendgewoonte')}</section>
  <section class="sup"><h3>Supplementen ${af('supplement')}</h3>${sup.length ? (open && d === t ? `<p class="herinner">${ic('let')}<span>Vergeet je supplementen niet, nog ${open} te nemen.</span></p>` : '') : '<p class="stil">Voeg toe wat je neemt. Vanaf ' + m.herinnerUur + ' herinnert Home je eraan.</p>'}<ul class="gew">${lijst('supplement')}</ul>${nieuw('supplement', 'Supplement toevoegen')}</section>
  <section><h3>Avond ${af('avond')}</h3><ul class="gew">${lijst('avond')}</ul>${ideeen('avond')}${nieuw('avond', 'Eigen avondgewoonte')}</section>`;
}
