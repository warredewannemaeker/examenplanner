/* ===== Synchronisatie met de databaseopslag van het artifact =====
   Elk toestel werkt eerst lokaal; per record wint de jongste wijziging.
   De gegevens staan in het privédeel van de ingelogde gebruiker. */
const Sync = {
  status: 'lokaal', coll: null, bestaat: {}, bevestigd: false, bezig: false, timer: 0, pogingen: 0, bij: () => {},
  zet(s) { if (this.status !== s) { this.status = s; this.bij(); } },
  async start() {
    const c = window.claude; if (!c || !c.use) return;
    this.zet('verbinden');
    try {
      const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
      const id = db && user ? await user.id() : null;
      if (!id) { this.zet('lokaal'); return; }
      this.coll = db.collection('data/users/' + id);
      this.coll.onSnapshot(s => this.ontvang(s), () => { this.coll = null; this.bevestigd = false; this.zet('fout'); });
    } catch { this.zet('lokaal'); }
  },
  ontvang(snap) {
    const recs = {}, ver = {}; let resetVer = 0;
    snap.docs.forEach(d => {
      const o = d.data() || {}; this.bestaat[d.id] = true;
      if (d.id === 'meta') { resetVer = Number(o.resetAt) || 0; return; }
      for (const [k, w] of Object.entries(o.recs || {})) if (Array.isArray(w) && w[0]) { recs[k] = w[0]; ver[k] = w[0].u; }
    });
    let anders = false;
    if (resetVer > S.resetAt) {
      S.resetAt = resetVer; S.klok = Math.max(S.klok, resetVer);
      for (const k in S.recs) if (S.recs[k].u <= resetVer) { delete S.recs[k]; S.dirty.delete(k); }
      S.undo = []; S.versie++; anders = true;
    }
    anders = S.neemOver(recs) || anders;
    if (!snap.metadata.fromCache) {
      const eerste = !this.bevestigd; this.bevestigd = true; S.synced = true; this.pogingen = 0;
      for (const k in S.recs) if (S.recs[k].u > (ver[k] || 0)) S.dirty.add(k); else S.dirty.delete(k);
      if (S.resetAt > resetVer) S.wis = new Set([...S.wis, 'meta']);
      if (eerste) anders = true;
      this.plan(eerste ? 0 : 400);
      if (!S.dirty.size && !S.wis.size && !this.bezig) this.zet('ok');
    }
    S.bewaar();
    if (anders) this.bij(true);
  },
  plan(ms = 500) { if (!this.coll) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.duw(), ms); },
  async duw() {
    if (this.bezig || !this.bevestigd || !this.coll) return;
    if (!S.dirty.size && !S.wis.size) { this.zet('ok'); return; }
    this.bezig = true; this.zet('bezig');
    try {
      if (S.wis.size) {
        await this.coll.doc('meta').set({ resetAt: S.resetAt }); S.wis.delete('meta');
        for (const e of [...S.wis]) { if (this.bestaat[e]) await this.schrijf(e, true); S.wis.delete(e); }
      }
      for (const e of new Set([...S.dirty].map(emmerVan))) await this.schrijf(e, false);
      this.pogingen = 0;
    } catch (err) {
      this.bezig = false; S.bewaar(); this.zet('fout');
      if (err && ['revoked', 'not_granted', 'capability_disabled', 'capability_removed', 'quota_exceeded', 'invalid_argument'].includes(err.code)) return;
      if (this.pogingen++ < 5) this.plan(4000 * 2 ** this.pogingen);
      return;
    }
    this.bezig = false; S.bewaar();
    if (S.dirty.size || S.wis.size) this.plan(300); else this.zet('ok');
  },
  async schrijf(e, leeg) {
    const mee = [...S.dirty].filter(k => emmerVan(k) === e && S.recs[k]), recs = {}, us = {};
    mee.forEach(k => { recs[k] = [S.recs[k]]; us[k] = S.recs[k].u; });
    const doc = this.coll.doc(e);
    if (leeg || !this.bestaat[e]) await doc.set({ recs }); else await doc.update({ recs });
    this.bestaat[e] = true;
    mee.forEach(k => { if (S.recs[k] && S.recs[k].u === us[k]) S.dirty.delete(k); });
  },
};
S.luister.push(() => Sync.plan());
addEventListener('online', () => { Sync.pogingen = 0; Sync.plan(0); });
// Ander tabblad in dezelfde browser: neem de wijzigingen over
addEventListener('storage', e => {
  if (e.key !== LS || !e.newValue) return;
  try {
    const o = JSON.parse(e.newValue);
    if (o.resetAt > S.resetAt) { S.resetAt = o.resetAt; for (const k in S.recs) if (S.recs[k].u <= o.resetAt) delete S.recs[k]; S.undo = []; S.versie++; }
    S.neemOver(o.recs || {}); Sync.bij(true);
  } catch { /* onleesbaar: negeren */ }
});
