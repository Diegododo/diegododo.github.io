// Le son du salon : de vraies prises (écran de projection, projecteur 8 mm, platine), réunies dans un seul fichier
// par outils/sons.py et jouées en suivant les mouvements de la scène.
const FILE = 'media/son/salon.m4a', M = {descend: {t: 0.3, d: 2.37, choc: 1.4655}, claque: {t: 2.79, d: 0.9165}, remonte: {t: 3.8265, d: 2.0165, choc: 1.412}, roule: {t: 5.963, d: 0.74, boucle: [0.2, 0.62]}, projecteur: {t: 6.823, d: 13.5, boucle: [3.0, 13.0]}, arret: {t: 20.443, d: 3.42}, avance: {t: 23.983, d: 0.272}, pose: {t: 24.375, d: 0.27}, eteint: {t: 24.765, d: 0.3}, allume: {t: 25.185, d: 0.3}, disque: {t: 25.605, d: 5.7046, boucle: [0.3, 5.6246]}};
export class Salon {
  constructor(ctx, zb0, zb1) {
    Object.assign(this, { ctx, zb0, zb1, p: null, b: null, solo: 0, run: null, seen: false });
    const G = this.G = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
    this.lim = ctx.createDynamicsCompressor(); Object.entries({ threshold: -9, knee: 6, ratio: 8, attack: .002, release: .12 }).forEach(([k, v]) => this.lim[k].value = v); this.lim.connect(ctx.destination);
    this.out = G(0, this.lim); this.dry = G(1, this.out);
    // une petite réverbération mate réunit des prises faites dans des lieux différents
    const sr = ctx.sampleRate, n = Math.round(.38 * sr), ir = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const t = i / sr; l += (1 - Math.exp(-6.283 * (4200 * Math.exp(-t * 9) + 450) / sr)) * (Math.random() * 2 - 1 - l); x[i] = l * Math.exp(-t / .07) * Math.min(1, t / .004); } }
    const cv = ctx.createConvolver(); cv.buffer = ir; cv.connect(G(.34, this.out)); this.wet = G(1, cv);
    const bus = (pan, wet) => { const p = ctx.createStereoPanner(); p.pan.value = pan; p.connect(this.dry); p.connect(G(wet, this.wet)); return p; };
    this.right = bus(.34, .45); this.mid = bus(0, .5); this.left = bus(-.2, .35);
    fetch(FILE).then(r => { if (!r.ok) throw new Error('son introuvable'); return r.arrayBuffer(); }).then(a => new Promise((ok, no) => ctx.decodeAudioData(a, ok, no))).then(b => {
      // l'impulsion placée à 0,1 s donne le décalage ajouté par la compression
      const x = b.getChannelData(0), e = Math.round(.25 * sr); let k = 0; for (let i = 0; i < e; i++) if (Math.abs(x[i]) > Math.abs(x[k])) k = i; this.off = k / sr - .1; this.b = b;
      this.vinyl = this.play('disque', 0, this.left); this.roll = this.play('roule', 0, this.mid);
    }).catch(e => console.warn(e.message));
  }
  play(k, g, bus = this.mid, { rate = 1, from = 0 } = {}) {
    if (!this.b) return null; const m = M[k], s = this.ctx.createBufferSource(), v = this.G(g, bus); s.buffer = this.b; s.playbackRate.value = rate; s.connect(v); const o = this.off + m.t;
    if (m.boucle) { s.loop = true; [s.loopStart, s.loopEnd] = m.boucle.map(x => x + o); s.start(0, o + from); } else s.start(0, o + from, m.d - from);
    return { s, g: v };
  }
  // un geste complet : la prise est étirée pour que son choc tombe à la fin de l'animation
  move(k, ms, g) { if (this.play(k, g, this.mid, { rate: M[k].choc / (ms / 1000) })) this.solo = this.ctx.currentTime + ms / 1000 + 1; }
  // appelé à chaque image : le reste naît des mouvements
  update({ zb, on, lamps, reelV, shift, arm }, dt, level) {
    const t = this.ctx.currentTime, to = (p, v, k = .04) => p.setTargetAtTime(v, t, k), q = this.p; to(this.out.gain, level, .12); this.p = { zb, on, lamps, reelV, shift, arm }; if (!this.b) return;
    if (reelV > .0005 && !this.run && (!q || reelV >= q.reelV)) { const late = !this.seen && reelV > .3; this.run = this.play('projecteur', late ? 0 : .55, this.right, { from: late ? 3 : 0 }); if (late) to(this.run.g.gain, .55, .25); }
    else if (this.run && q && reelV < q.reelV && reelV < .95) { const r = this.run; this.run = null; to(r.g.gain, 0, .05); r.s.stop(t + .5); this.play('arret', .6, this.right); }
    if (this.run) to(this.run.s.playbackRate, reelV > 1 ? 1 + (reelV - 1) * .05 : 1);
    this.seen = true; to(this.vinyl.g.gain, arm > .985 ? .16 : 0, .08);   // le craquement du disque, seulement quand la pointe est dans le sillon
    if (!q || dt <= 0) return; const a = Math.abs(zb - q.zb) / dt, e = .003, solo = t < this.solo;
    to(this.roll.g.gain, solo ? 0 : Math.min(1, a / .9) ** .8, .03); to(this.roll.s.playbackRate, .45 + Math.min(1.2, a) * .6, .05);
    if (!solo && zb <= this.zb1 + e && q.zb > this.zb1 + e) this.play('claque', Math.min(1, (a / .8) ** 1.3));
    if (!solo && zb >= this.zb0 - e && q.zb < this.zb0 - e) this.play('claque', Math.min(.6, .1 + a * .6), this.mid, { rate: 1.12 });
    if (lamps < .995 && q.lamps >= .995) this.play('eteint', 1, this.left); if (lamps > .4 && q.lamps <= .4) this.play('allume', 1, this.left);
    if (arm > .985 && q.arm <= .985) this.play('pose', .5, this.left);
    if (shift !== 0 && q.shift === 0) this.play('avance', .5, this.right); if (shift === 0 && q.shift !== 0) this.play('pose', .6, this.right);
  }
}
