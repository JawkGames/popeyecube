// Oyun mantığı + çizim (Phaser sahnesi).
// Küp (r, c): r = kat (0 en üst), c = 0..r. Yönler: 0 sol-üst, 1 sağ-üst, 2 sol-alt, 3 sağ-alt.
import { C, stageSpec } from './config.js';
import { SHEETS, F, cubeCanvas, CUBE_ORIGIN, background } from './art.js';

const DIRS = [
  [-1, -1],
  [-1, 0],
  [1, 0],
  [1, 1],
];
const STEP = C.cube * 0.75;
const onBoard = (r, c) => r >= 0 && r < C.rows && c >= 0 && c <= r;
const HOSTILE = { ball: 1, barrel: 1, pirate: 1 };
// Ekrandaki boyut (px, karakter boyu) — sprite hücresi 256
const UNIT = 220; // tools/sprites.py: en büyük karenin boyu
const ROUND = { ball: 1, barrel: 1 };
const SIZE = { hero: 102, ball: 42, spinach: 46, barrel: 50, buoy: 78, pirate: 90, gull: 60, coin: 30 };

export class GameScene extends Phaser.Scene {
  constructor(hooks) {
    super('game');
    this.hooks = hooks; // { input, audio, save, ui(state), hud() }
    this.state = 'menu';
    this.score = 0;
    this.stage = 1;
    this.lives = C.lives;
  }

  // ---------- kurulum ----------
  create() {
    const { images } = this.hooks;
    for (const k of Object.keys(SHEETS))
      if (images[k] && !this.textures.exists(k))
        this.textures.addSpriteSheet(k, images[k], { frameWidth: SHEETS[k].cell, frameHeight: SHEETS[k].cell });
    this.bg = this.add.image(0, 0, this.bgTexture()).setDepth(-100);
    this.cubes = [];
    for (let r = 0; r < C.rows; r++)
      for (let c = 0; c <= r; c++) {
        const img = this.add.image(0, 0, '__DEFAULT').setOrigin(CUBE_ORIGIN.x, CUBE_ORIGIN.y).setDepth(r * 10);
        this.cubes.push({ r, c, s: 0, img, flash: 0 });
      }
    this.hero = this.actorSprite('hero');
    this.enemies = [];
    this.buoys = [];
    this.fx = [];
    this.layout();
    this.scale.on('resize', () => this.layout());
    this.hooks.ready(this);
  }

  bgTexture() {
    if (!this.textures.exists('bg')) this.textures.addCanvas('bg', background(1800, 720));
    return 'bg';
  }

  layout() {
    this.cx = this.scale.width / 2;
    this.bg.setPosition(this.cx, 360);
    for (const k of this.cubes) {
      const p = this.pos(k.r, k.c);
      k.img.setPosition(p.x, p.y);
    }
  }

  pos(r, c) {
    return { x: this.cx + (c - r / 2) * C.cube, y: C.top + r * STEP };
  }

  actorSprite(kind) {
    const sheet = kind === 'hero' ? 'hero' : 'items';
    const img = this.add.image(0, 0, this.textures.exists(sheet) ? sheet : '__DEFAULT');
    if (ROUND[kind]) img.setOrigin(0.5, 0.5);
    else img.setOrigin(0.5, SHEETS[sheet].base / SHEETS[sheet].cell);
    img.setScale(SIZE[kind] / UNIT);
    return img;
  }

  cubeKey(s, glow = 0) {
    const pal = this.spec.palette;
    const top = this.spec.steps === 1 ? pal.tops[s === 0 ? 0 : 2] : pal.tops[s];
    const key = `cube_${top}_${pal.left}_${pal.right}_${glow}`;
    if (!this.textures.exists(key)) this.textures.addCanvas(key, cubeCanvas(top, pal.left, pal.right, glow));
    return key;
  }
  targetColor() {
    return this.spec.palette.tops[2];
  }

  // ---------- oyun akışı ----------
  start() {
    this.score = 0;
    this.lives = C.lives;
    this.stage = 1;
    this.nextLife = C.extraLifeEvery;
    this.used = false; // reklamla devam hakkı kullanıldı mı
    this.beginStage();
  }
  next() {
    this.stage++;
    this.beginStage();
  }
  continueGame() {
    this.used = true;
    this.lives = 1;
    this.respawn(true);
    this.mode('play');
  }

  beginStage() {
    this.spec = stageSpec(this.stage);
    for (const k of this.cubes) {
      k.s = 0;
      k.flash = 0;
      k.img.setTexture(this.cubeKey(0));
    }
    for (const b of this.buoys) b.img.destroy();
    this.buoys = this.spec.buoys.map((b) => {
      const c = b.side < 0 ? -1 : b.row + 1;
      const img = this.actorSprite('buoy').setFrame(F.buoy);
      return { r: b.row, c, img, ride: false, phase: Math.random() * 6 };
    });
    this.stageStart = this.score;
    this.clearEnemies();
    this.respawn(true);
    this.mode('intro');
    this.timer = C.intro;
  }

  mode(s) {
    this.state = s;
    this.hooks.ui(s);
  }

  respawn(top) {
    const h = (this.p = this.p || {});
    Object.assign(h, { r: 0, c: 0, fr: 0, fc: 0, t: 0, hopping: false, dir: 3, falling: false, vy: 0, fy: 0, behind: false, ride: null, drop: 1, rest: 0, pose: null });
    if (top) h.drop = 0; // yukarıdan iniş
    this.freeze = 0;
    this.spawnT = 2.8;
    this.pirateT = this.spec.pirateDelay;
  }

  clearEnemies() {
    for (const e of this.enemies) e.img.destroy();
    this.enemies.length = 0;
  }

  addScore(n, x, y) {
    if (!n) return;
    this.score += n;
    if (this.score >= this.nextLife) {
      this.nextLife += C.extraLifeEvery;
      this.lives++;
      this.hooks.audio.play('life');
      this.popup(this.hooks.t('extraLife'), this.cx, 80, '#9cff8a');
    }
    if (x !== undefined) this.popup('+' + n, x, y);
  }

  popup(text, x, y, color = '#ffe27a') {
    const tx = this.add
      .text(x, y, text, { fontFamily: 'Lilita, Arial', fontSize: '30px', color, stroke: '#102040', strokeThickness: 6 })
      .setOrigin(0.5)
      .setDepth(500);
    this.tweens.add({ targets: tx, y: y - 50, alpha: 0, duration: 900, ease: 'Cubic.easeOut', onComplete: () => tx.destroy() });
  }

  // ---------- her kare ----------
  update(_, delta) {
    const dt = Math.min(delta / 1000, 0.05);
    const live = this.state === 'intro' || this.state === 'play' || this.state === 'dying' || this.state === 'clearing';
    if (live && this.spec) this.tick(dt);
    if (this.spec) this.draw(dt);
  }

  tick(dt) {
    const p = this.p;
    if (this.state === 'intro') {
      this.timer -= dt;
      p.drop = Math.min(1, p.drop + dt / 0.5);
      if (this.timer <= 0) this.mode('play');
      return;
    }
    if (this.state === 'dying') {
      this.timer -= dt;
      if (p.falling) this.fall(p, dt);
      if (this.timer <= 0) this.afterDeath();
      return;
    }
    if (this.state === 'clearing') {
      this.timer -= dt;
      for (const k of this.cubes) k.flash += dt;
      if (this.timer <= 0) {
        this.hooks.save.setHiScore(this.score);
        this.mode('clear');
      }
      return;
    }
    // --- oynanış ---
    if (this.freeze > 0) this.freeze -= dt;
    this.heroTick(dt);
    if (this.state !== 'play') return;
    this.spawnTick(dt);
    for (const e of this.enemies) this.enemyTick(e, dt);
    this.enemies = this.enemies.filter((e) => {
      if (e.gone) e.img.destroy();
      return !e.gone;
    });
    this.collide();
  }

  heroTick(dt) {
    const p = this.p,
      inp = this.hooks.input;
    p.rest += dt;
    if (p.drop < 1) {
      p.drop = Math.min(1, p.drop + dt / 0.4);
      if (p.drop >= 1) this.heroLand();
      return;
    }
    if (p.ride) {
      p.ride.t += dt / C.buoyRide;
      if (p.ride.t >= 1) {
        p.ride.b.img.destroy();
        this.buoys = this.buoys.filter((b) => b !== p.ride.b);
        p.ride = null;
        p.r = p.c = p.fr = p.fc = 0;
        p.drop = 0;
        p.dir = 3;
      }
      return;
    }
    if (p.falling) {
      this.fall(p, dt);
      return;
    }
    if (!p.hopping) {
      const d = inp.take();
      if (d >= 0) this.hop(p, d, C.hop);
      return;
    }
    p.t += dt / p.dur;
    if (p.t < 1) return;
    p.hopping = false;
    p.t = 0;
    if (onBoard(p.r, p.c)) return this.heroLand();
    const b = this.buoys.find((b) => b.r === p.r && b.c === p.c && !b.ride);
    if (b) {
      b.ride = true;
      p.ride = { b, t: 0, from: this.pos(p.r, p.c) };
      this.hooks.audio.play('warp');
      this.lure = { r: p.fr, c: p.fc, dir: p.dir };
      return;
    }
    // piramitten düştü
    p.falling = true;
    p.behind = p.dir < 2;
    p.vy = -120;
    this.hooks.audio.play('die', 0.9, 0.8);
    this.lose('fall');
  }

  hop(a, d, dur) {
    a.fr = a.r;
    a.fc = a.c;
    a.r += DIRS[d][0];
    a.c += DIRS[d][1];
    a.dir = d;
    a.t = 0;
    a.dur = dur;
    a.hopping = true;
    if (a === this.p) this.hooks.audio.play('pump', 0.45, 1.25);
  }

  fall(a, dt) {
    a.vy += 2200 * dt;
    a.fy += a.vy * dt;
  }

  heroLand() {
    const p = this.p;
    p.rest = 0;
    const k = this.cube(p.r, p.c);
    const s = this.spec;
    if (k.s < s.steps) {
      k.s++;
      this.addScore(C.scores.color);
      this.hooks.audio.play('gem', 0.32, 0.9 + k.s * 0.15);
      this.sparkle(k);
    } else if (s.toggle) {
      k.s--;
      this.hooks.audio.play('crash', 0.35);
    }
    k.img.setTexture(this.cubeKey(k.s));
    if (this.cubes.every((q) => q.s === s.steps)) this.stageClear();
  }

  cube(r, c) {
    return this.cubes[(r * (r + 1)) / 2 + c];
  }

  sparkle(k) {
    const p = this.pos(k.r, k.c);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const dot = this.add.circle(p.x, p.y, 4, 0xffffff).setDepth(k.r * 10 + 6);
      this.tweens.add({
        targets: dot,
        x: p.x + Math.cos(a) * 34,
        y: p.y + Math.sin(a) * 17,
        alpha: 0,
        scale: 0.3,
        duration: 380,
        onComplete: () => dot.destroy(),
      });
    }
  }

  // ---------- düşmanlar ----------
  spawnTick(dt) {
    const s = this.spec;
    this.spawnT -= dt;
    this.pirateT -= dt;
    if (this.spawnT > 0 || this.p.ride || this.p.drop < 1) return;
    this.spawnT = s.spawnEvery * (0.8 + Math.random() * 0.4);
    if (this.enemies.length >= s.maxEnemies) return;
    const hasPirate = this.enemies.some((e) => e.kind === 'pirate' || e.kind === 'barrel');
    let kind = 'ball';
    if (!hasPirate && this.pirateT <= 0) kind = 'barrel';
    else if (s.gulls && Math.random() < 0.26 && !this.enemies.some((e) => e.kind === 'gull')) kind = 'gull';
    else if (Math.random() < 0.14 && !this.enemies.some((e) => e.kind === 'spinach')) kind = 'spinach';
    this.spawn(kind);
  }

  spawn(kind) {
    const c = Math.random() < 0.5 ? 0 : 1;
    const e = { kind, r: 1, c, fr: 1, fc: c, t: 0, dur: 0.3, hopping: false, dir: 3, falling: false, vy: 0, fy: 0, behind: false, drop: 0, wait: 0.4 };
    e.img = this.actorSprite(kind === 'barrel' ? 'barrel' : kind);
    this.enemies.push(e);
    return e;
  }

  enemyTick(e, dt) {
    if (e.falling) {
      this.fall(e, dt);
      if (e.fy > 900) e.gone = true;
      return;
    }
    if (this.freeze > 0) return;
    if (e.drop < 1) {
      e.drop = Math.min(1, e.drop + dt / 0.45);
      if (e.drop >= 1) this.enemyLand(e);
      return;
    }
    if (e.hopping) {
      e.t += dt / e.dur;
      if (e.t < 1) return;
      e.hopping = false;
      e.t = 0;
      if (onBoard(e.r, e.c)) return this.enemyLand(e);
      e.falling = true;
      e.behind = e.dir < 2;
      e.vy = -100;
      if (e.kind === 'pirate') {
        this.hooks.audio.play('wobble');
        const p = this.pos(e.fr, e.fc);
        this.addScore(C.scores.pirateFall, p.x, p.y - 60);
        for (const o of this.enemies) if (o !== e && !o.falling) o.gone = true;
        this.pirateT = this.spec.pirateDelay;
      }
      return;
    }
    e.wait -= dt;
    if (e.wait > 0) return;
    const s = this.spec;
    if (e.kind === 'barrel' && e.r === C.rows - 1) {
      // fıçı kırılır, korsan çıkar
      e.kind = 'pirate';
      e.img.destroy();
      e.img = this.actorSprite('pirate');
      e.wait = 0.5;
      this.hooks.audio.play('crash', 0.7, 0.7);
      return;
    }
    let d;
    if (e.kind === 'pirate') d = this.chase(e);
    else d = Math.random() < 0.5 ? 2 : 3;
    const slow = e.kind === 'pirate' ? 1.15 : e.kind === 'gull' ? 0.9 : 1;
    this.hop(e, d, 0.32 * slow);
    e.wait = s.enemyHop * slow;
  }

  enemyLand(e) {
    e.landT = 0;
    if (e.kind === 'gull') {
      const k = this.cube(e.r, e.c);
      if (k.s > 0) {
        k.s--;
        k.img.setTexture(this.cubeKey(k.s));
      }
    }
    if (e.kind === 'ball' || e.kind === 'barrel') this.hooks.audio.play('pump', 0.18, 0.6);
  }

  /** Korsan Popeye'ye en yakın kareye zıplar; Popeye simitteyse onun atladığı kenardan aşağı atlar */
  chase(e) {
    const p = this.p;
    let tr = p.r,
      tc = p.c,
      lure = false;
    if (p.ride || p.falling) {
      if (this.lure) {
        if (e.r === this.lure.r && e.c === this.lure.c) return this.lure.dir;
        tr = this.lure.r;
        tc = this.lure.c;
        lure = true;
      }
    } else if (p.hopping) {
      tr = p.r;
      tc = p.c;
    }
    const goal = this.pos(tr, tc);
    let best = -1,
      bd = Infinity;
    for (let d = 0; d < 4; d++) {
      const r = e.r + DIRS[d][0],
        c = e.c + DIRS[d][1];
      if (!onBoard(r, c)) continue;
      const q = this.pos(r, c);
      const dist = Math.hypot(q.x - goal.x, q.y - goal.y) + (lure ? 0 : Math.random() * 6);
      if (dist < bd) {
        bd = dist;
        best = d;
      }
    }
    return best < 0 ? 3 : best;
  }

  collide() {
    const p = this.p;
    if (p.falling || p.ride || p.drop < 1) return;
    const hp = this.actorPos(p);
    for (const e of this.enemies) {
      if (e.falling || e.drop < 0.8 || e.gone) continue;
      const ep = this.actorPos(e);
      if (Math.hypot(ep.x - hp.x, ep.y - hp.y) > C.cube * 0.42) continue;
      if (e.kind === 'spinach') {
        e.gone = true;
        this.freeze = C.freeze;
        this.addScore(C.scores.spinach, ep.x, ep.y - 50);
        this.hooks.audio.play('pickup');
        p.pose = { f: F.hero.spinach, t: 0.7 };
      } else if (e.kind === 'gull') {
        e.gone = true;
        this.addScore(C.scores.gull, ep.x, ep.y - 50);
        this.hooks.audio.play('treat');
      } else if (HOSTILE[e.kind] && this.freeze <= 0) {
        this.hooks.audio.play('squash');
        this.hooks.audio.play('die', 0.8);
        this.lose('hit');
        return;
      }
    }
  }

  lose(why) {
    this.deathWhy = why;
    this.state = 'dying';
    this.timer = why === 'fall' ? 1.3 : C.deathPause;
    if (why === 'hit') this.p.pose = { f: F.hero.dizzy, t: 99 };
  }

  afterDeath() {
    this.lives--;
    this.clearEnemies();
    this.lure = null;
    if (this.lives <= 0) {
      this.hooks.save.setHiScore(this.score);
      this.p.pose = null;
      this.mode('over');
      return;
    }
    if (this.deathWhy === 'fall') this.respawn(true);
    else {
      this.p.pose = null;
      this.p.hopping = false;
      this.p.t = 0;
      this.freeze = 0;
      this.spawnT = 2.4;
      this.pirateT = this.spec.pirateDelay;
    }
    this.state = 'play';
  }

  stageClear() {
    this.clearEnemies();
    const bonus = C.scores.clearBase + C.scores.clearStep * (this.stage - 1);
    const left = this.buoys.filter((b) => !b.ride).length * C.scores.buoyLeft;
    this.clearBonus = bonus + left;
    this.addScore(this.clearBonus, this.cx, C.top - 40);
    this.p.pose = { f: F.hero.win, t: 99 };
    this.state = 'clearing';
    this.timer = 1.9;
    this.hooks.audio.play('clear');
  }

  // ---------- çizim ----------
  actorPos(a) {
    const from = this.pos(a.fr, a.fc),
      to = this.pos(a.r, a.c);
    let x = to.x,
      y = to.y;
    if (a.hopping) {
      const t = a.t;
      x = from.x + (to.x - from.x) * t;
      y = from.y + (to.y - from.y) * t - Math.sin(t * Math.PI) * C.hopHigh;
    }
    if (a.drop < 1) y -= (1 - a.drop) * (1 - a.drop) * 260;
    if (a.falling) y += a.fy;
    if (a.ride) {
      const t = a.ride.t,
        top = this.pos(0, 0),
        f = a.ride.from;
      x = f.x + (top.x - f.x) * t;
      y = f.y + (top.y - 150 - f.y) * t - Math.sin(t * Math.PI) * 60;
    }
    return { x, y: y + C.cube * 0.04 };
  }

  depthOf(a) {
    if (a.behind) return -5;
    if (a.falling) return 400;
    if (a.ride) return 300;
    // zıplarken iki katın büyüğü (öndeki küp karakteri örtmesin)
    const r = a.hopping ? Math.max(a.r, a.fr) : a.r;
    return r * 10 + 5;
  }

  frameOf(a, set) {
    const back = a.dir < 2;
    const fr = back ? set.back : set.front;
    if (a.hopping) return a.t < 0.18 ? fr[1] : a.t > 0.86 ? fr[3] : fr[2];
    if (a.drop < 1) return fr[2];
    return fr[0];
  }

  draw(dt) {
    const p = this.p;
    if (!p) return;
    // küpler (bitişte yanıp söner)
    if (this.state === 'clearing') {
      for (const k of this.cubes) {
        const on = Math.floor(k.flash * 8 + (k.r + k.c) * 0.5) % 2 === 0;
        k.img.setTexture(this.cubeKey(k.s, on ? 1 : 0));
      }
    }
    // simitler
    for (const b of this.buoys) {
      b.phase += dt * 3;
      let q;
      if (b.ride && p.ride && p.ride.b === b) {
        q = this.actorPos(p);
        q.y += 8;
      } else {
        q = this.pos(b.r, b.c);
        q.y += 10 + Math.sin(b.phase) * 4;
      }
      b.img.setPosition(q.x, q.y).setDepth(b.ride ? 299 : b.r * 10 + 4);
      b.img.setAngle(Math.sin(b.phase * 0.7) * 4);
    }
    // Popeye
    const hp = this.actorPos(p);
    let f;
    if (p.pose && p.pose.t > 0) {
      p.pose.t -= dt;
      f = p.pose.f;
    } else if (p.falling) f = F.hero.fall;
    else if (p.ride) f = F.hero.win;
    else f = this.frameOf(p, F.hero);
    const flipHero = p.dir === 0 || p.dir === 2;
    this.hero.setFrame(f).setFlipX(flipHero && !(p.pose && p.pose.t > 0)).setPosition(hp.x, hp.y).setDepth(this.depthOf(p) + 1);
    const squash = !p.hopping && p.rest < 0.1 && !p.falling ? 1 - (0.1 - p.rest) * 1.2 : 1;
    this.hero.setScale((SIZE.hero / UNIT) * (2 - squash), (SIZE.hero / UNIT) * squash);
    this.hero.setVisible(this.state !== 'menu' && this.state !== 'over');
    // düşmanlar
    for (const e of this.enemies) {
      const q = this.actorPos(e);
      let fr;
      if (e.kind === 'pirate') fr = this.frameOf(e, F.pirate);
      else if (e.kind === 'gull') fr = this.frameOf(e, F.gull);
      else fr = F[e.kind];
      e.img.setFrame(fr).setPosition(q.x, q.y - (ROUND[e.kind] ? SIZE[e.kind] / 2 : 0)).setDepth(this.depthOf(e));
      if (e.kind === 'pirate' || e.kind === 'gull') e.img.setFlipX(e.dir === 0 || e.dir === 2);
      if (e.kind === 'ball' || e.kind === 'barrel') {
        e.spin = (e.spin || 0) + dt * (e.hopping ? 520 : 0) * (e.dir === 2 ? -1 : 1);
        e.img.setAngle(e.spin);
      }
      if (this.freeze > 0 && !e.falling) e.img.setTint(0x9fdcff);
      else e.img.clearTint();
    }
  }
}
