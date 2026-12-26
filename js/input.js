// Girdi: dört çapraz düğme (dokunmatik), sahnede Popeye'ye göre dokunma, klavye.
// Yönler: 0 sol-üst, 1 sağ-üst, 2 sol-alt, 3 sağ-alt.
import { platform } from './platform.js';

const KEYS = {
  ArrowLeft: 0, KeyQ: 0, Numpad7: 0, KeyW: 0,
  ArrowUp: 1, KeyE: 1, Numpad9: 1,
  ArrowDown: 2, KeyZ: 2, KeyA: 2, Numpad1: 2, KeyS: 2,
  ArrowRight: 3, KeyC: 3, KeyD: 3, Numpad3: 3,
};

export async function fullscreen() {
  if (platform.isNativeApp()) return;
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      screen.orientation?.unlock?.();
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else {
      const root = document.documentElement;
      await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
      await screen.orientation?.lock?.('landscape');
    }
  } catch {}
}

export class Input {
  /** buttons: [sol-üst, sağ-üst, sol-alt, sağ-alt] DOM düğmeleri */
  constructor(buttons, back, unlock) {
    this.buttons = buttons;
    this.queued = -1;
    this.held = new Map(); // pointerId|tuş -> yön
    buttons.forEach((el, dir) => {
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        unlock();
        el.setPointerCapture?.(e.pointerId);
        this.press('p' + e.pointerId, dir);
      });
    });
    const up = (e) => this.release('p' + e.pointerId);
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) window.addEventListener(n, up);
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const k = e.code;
      if (k in KEYS || k === 'Space') e.preventDefault();
      if (e.repeat) return;
      unlock();
      if (k === 'KeyO') fullscreen();
      if (k === 'Escape' || k === 'KeyP') back();
      if (k in KEYS) this.press(k, KEYS[k]);
    });
    window.addEventListener('keyup', (e) => this.release(e.code));
  }
  press(id, dir) {
    this.held.set(id, dir);
    this.queued = dir;
    this.sync();
  }
  release(id) {
    if (this.held.delete(id)) this.sync();
  }
  /** Sahneye tek dokunuş (Popeye'ye göre yön) */
  tap(dir) {
    this.queued = dir;
  }
  /** Sıradaki yön: önce bekleyen basış, yoksa basılı tutulan */
  take() {
    let d = this.queued;
    this.queued = -1;
    if (d < 0 && this.held.size) d = [...this.held.values()].at(-1);
    return d;
  }
  reset() {
    this.queued = -1;
    this.held.clear();
    this.sync();
  }
  sync() {
    const on = new Set(this.held.values());
    this.buttons.forEach((el, i) => el.classList.toggle('pressed', on.has(i)));
  }
}
