// Görseller: sprite sayfaları (assets/sprites), kodla çizilen küpler, arka plan ve küçük HUD küpü.
import { C } from './config.js';

// Sprite sayfaları: hepsi 4 sütun x 3 satır, kare hücre (tools/sprites.py üretir)
export const SHEETS = {
  hero: { file: 'hero.webp', cell: 256, base: 244 },
  items: { file: 'items.webp', cell: 256, base: 244 },
};
// Kare numaraları
export const F = {
  hero: { front: [0, 1, 2, 3], back: [4, 5, 6, 7], fall: 8, dizzy: 9, spinach: 10, win: 11 },
  ball: 0, spinach: 1, barrel: 2, buoy: 3,
  pirate: { front: [4, 5, 6, 6], back: [7, 7, 7, 7] },
  gull: { front: [8, 9, 9, 8], back: [10, 10, 10, 10] },
  coin: 11,
};

const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

/** Tek küp çizimi. (cx, cy) = üst yüz merkezi, s = küp eni */
export function drawCube(g, cx, cy, s, top, left, right, glow = 0) {
  const h = s / 2,
    q = s / 4,
    side = s / 2;
  g.save();
  g.translate(cx, cy);
  g.lineJoin = 'round';
  // sol yüz
  let gr = g.createLinearGradient(-h, 0, 0, q + side);
  gr.addColorStop(0, shade(left, 0.12));
  gr.addColorStop(1, shade(left, -0.25));
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(-h, 0);
  g.lineTo(0, q);
  g.lineTo(0, q + side);
  g.lineTo(-h, side);
  g.closePath();
  g.fill();
  // sağ yüz
  gr = g.createLinearGradient(h, 0, 0, q + side);
  gr.addColorStop(0, shade(right, 0.18));
  gr.addColorStop(1, shade(right, -0.2));
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(h, 0);
  g.lineTo(0, q);
  g.lineTo(0, q + side);
  g.lineTo(h, side);
  g.closePath();
  g.fill();
  // yan yüzlerde tahta sandık çıtaları
  g.strokeStyle = 'rgba(0,0,0,0.16)';
  g.lineWidth = Math.max(1, s * 0.02);
  for (const k of [0.36, 0.68]) {
    g.beginPath();
    g.moveTo(-h, side * k);
    g.lineTo(0, q + side * k);
    g.lineTo(h, side * k);
    g.stroke();
  }
  // üst yüz
  gr = g.createRadialGradient(-s * 0.1, -q * 0.3, s * 0.05, 0, 0, s * 0.62);
  gr.addColorStop(0, shade(top, 0.38 + glow * 0.4));
  gr.addColorStop(0.55, shade(top, glow * 0.3));
  gr.addColorStop(1, shade(top, -0.18));
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(0, -q);
  g.lineTo(h, 0);
  g.lineTo(0, q);
  g.lineTo(-h, 0);
  g.closePath();
  g.fill();
  // üst yüz iç çerçevesi (kabartma)
  g.strokeStyle = 'rgba(255,255,255,0.45)';
  g.lineWidth = Math.max(1.2, s * 0.025);
  g.beginPath();
  g.moveTo(0, -q * 0.74);
  g.lineTo(-h * 0.74, 0);
  g.lineTo(0, q * 0.74);
  g.stroke();
  g.strokeStyle = 'rgba(0,0,0,0.22)';
  g.beginPath();
  g.moveTo(0, -q * 0.74);
  g.lineTo(h * 0.74, 0);
  g.lineTo(0, q * 0.74);
  g.stroke();
  // dış çizgiler
  g.strokeStyle = 'rgba(12,18,34,0.85)';
  g.lineWidth = Math.max(1.5, s * 0.03);
  g.beginPath();
  g.moveTo(0, -q);
  g.lineTo(h, 0);
  g.lineTo(h, side);
  g.lineTo(0, q + side);
  g.lineTo(-h, side);
  g.lineTo(-h, 0);
  g.closePath();
  g.moveTo(-h, 0);
  g.lineTo(0, q);
  g.lineTo(h, 0);
  g.moveTo(0, q);
  g.lineTo(0, q + side);
  g.stroke();
  g.restore();
}

/** Bir küp dokusu için tuval (üst yüz merkezi: (w/2, pad + s/4)) */
export function cubeCanvas(top, left, right, glow = 0) {
  const s = C.cube,
    pad = 4,
    cv = document.createElement('canvas');
  cv.width = s + pad * 2;
  cv.height = s + pad * 2;
  drawCube(cv.getContext('2d'), cv.width / 2, pad + s / 4, s, top, left, right, glow);
  return cv;
}
export const CUBE_ORIGIN = { x: 0.5, y: (4 + C.cube / 4) / (C.cube + 8) };

/** Deniz / liman arka planı (geniş çizilir, sahne ortalar) */
export function background(width, height) {
  const cv = document.createElement('canvas');
  cv.width = width;
  cv.height = height;
  const g = cv.getContext('2d');
  let gr = g.createLinearGradient(0, 0, 0, height);
  gr.addColorStop(0, '#0b1a3d');
  gr.addColorStop(0.45, '#28356f');
  gr.addColorStop(0.68, '#c0607a');
  gr.addColorStop(0.74, '#f6a35c');
  gr.addColorStop(0.745, '#1c4f7c');
  gr.addColorStop(1, '#0a2440');
  g.fillStyle = gr;
  g.fillRect(0, 0, width, height);
  // yıldızlar
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 160; i++) {
    const x = rnd() * width,
      y = rnd() * height * 0.55,
      r = rnd() * 1.6 + 0.3;
    g.fillStyle = `rgba(255,245,220,${0.25 + rnd() * 0.7})`;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  // ay
  const mx = width * 0.83,
    my = height * 0.17;
  gr = g.createRadialGradient(mx, my, 10, mx, my, 120);
  gr.addColorStop(0, 'rgba(255,240,200,0.5)');
  gr.addColorStop(1, 'rgba(255,240,200,0)');
  g.fillStyle = gr;
  g.fillRect(mx - 130, my - 130, 260, 260);
  g.fillStyle = '#fff1c9';
  g.beginPath();
  g.arc(mx, my, 38, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#e6d3a5';
  for (const [dx, dy, r] of [[-12, -8, 7], [10, 6, 9], [-4, 16, 5]]) {
    g.beginPath();
    g.arc(mx + dx, my + dy, r, 0, Math.PI * 2);
    g.fill();
  }
  const horizon = height * 0.745;
  // uzak kıyı ve deniz feneri (sol)
  g.fillStyle = '#16284c';
  g.beginPath();
  g.moveTo(0, horizon);
  g.quadraticCurveTo(width * 0.08, horizon - 50, width * 0.2, horizon - 18);
  g.lineTo(width * 0.24, horizon);
  g.fill();
  const lx = width * 0.1,
    ly = horizon - 40;
  g.fillStyle = '#e9e1cf';
  g.beginPath();
  g.moveTo(lx - 14, ly);
  g.lineTo(lx - 8, ly - 120);
  g.lineTo(lx + 8, ly - 120);
  g.lineTo(lx + 14, ly);
  g.fill();
  g.fillStyle = '#c33b3b';
  for (const k of [0.22, 0.58]) g.fillRect(lx - 13 + k * 4, ly - 120 * k - 16, 26 - k * 8, 16);
  g.fillStyle = '#ffe58a';
  g.fillRect(lx - 9, ly - 140, 18, 18);
  g.fillStyle = '#2a2a3a';
  g.fillRect(lx - 12, ly - 146, 24, 6);
  gr = g.createRadialGradient(lx, ly - 131, 4, lx, ly - 131, 160);
  gr.addColorStop(0, 'rgba(255,230,140,0.45)');
  gr.addColorStop(1, 'rgba(255,230,140,0)');
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(lx, ly - 131);
  g.lineTo(lx + 260, ly - 190);
  g.lineTo(lx + 260, ly - 80);
  g.fill();
  // uzak yelkenli (sağ)
  const sx = width * 0.9,
    sy = horizon - 4;
  g.fillStyle = '#132447';
  g.beginPath();
  g.moveTo(sx - 46, sy - 14);
  g.lineTo(sx + 46, sy - 14);
  g.lineTo(sx + 32, sy);
  g.lineTo(sx - 34, sy);
  g.fill();
  g.fillRect(sx - 2, sy - 92, 4, 80);
  g.beginPath();
  g.moveTo(sx + 3, sy - 88);
  g.lineTo(sx + 38, sy - 22);
  g.lineTo(sx + 3, sy - 22);
  g.fill();
  g.beginPath();
  g.moveTo(sx - 3, sy - 76);
  g.lineTo(sx - 30, sy - 22);
  g.lineTo(sx - 3, sy - 22);
  g.fill();
  // dalga çizgileri
  for (let i = 0; i < 26; i++) {
    const y = horizon + 8 + i * i * 0.36 + i * 3;
    g.strokeStyle = `rgba(160,210,255,${0.05 + i * 0.006})`;
    g.lineWidth = 1 + i * 0.08;
    g.beginPath();
    for (let x = -20; x < width + 20; x += 18) {
      const yy = y + Math.sin(x * 0.03 + i * 1.7) * (1.5 + i * 0.2);
      x === -20 ? g.moveTo(x, yy) : g.lineTo(x, yy);
    }
    g.stroke();
  }
  // ay yansıması
  g.fillStyle = 'rgba(255,236,180,0.18)';
  for (let i = 0; i < 14; i++) {
    const y = horizon + 6 + i * 11,
      w = 60 - i * 2.5 + Math.sin(i) * 10;
    g.fillRect(mx - w / 2, y, w, 3);
  }
  return cv;
}

/** Resimleri indirir (onProgress 0..1) */
export async function loadSheets(onProgress) {
  const names = [...Object.keys(SHEETS), 'cover'];
  const out = {};
  let done = 0;
  await Promise.all(
    names.map(
      (n) =>
        new Promise((res) => {
          const img = new Image();
          const url = './assets/sprites/' + (SHEETS[n]?.file || 'scene.webp') + '?v=' + C.surum;
          const end = () => {
            if (img.naturalWidth) out[n] = img;
            done++;
            onProgress?.(done / names.length);
            res();
          };
          img.onload = end;
          // Test sunucusu (raw.githack) görselleri başka kökenden verir: CORS ile istenmezse tuval kirlenir ve sahne açılmaz.
          img.onerror = () => {
            if (img.crossOrigin) {
              img.crossOrigin = null;
              img.src = url;
            } else end();
          };
          img.crossOrigin = 'anonymous';
          img.src = url;
        }),
    ),
  );
  return out;
}

// Kapak (yükleme + ana menü): manzara resmi + Popeye + logo, tuvale bir kez çizilir.
// COVER.hero: Popeye'nin ayaklarının manzaradaki yeri (en/boy oranı olarak)
export const COVER = { hero: [0.263, 0.272], pirate: [0.392, 0.56], gull: [0.43, 0.33], heroH: 0.3 };
export function drawCover(width, height, images) {
  const cv = document.createElement('canvas');
  cv.width = width;
  cv.height = height;
  const g = cv.getContext('2d');
  const sc = images.cover;
  let ox = 0,
    oy = 0,
    w = width,
    h = height;
  if (sc) {
    const k = Math.max(width / sc.naturalWidth, height / sc.naturalHeight);
    w = sc.naturalWidth * k;
    h = sc.naturalHeight * k;
    ox = (width - w) / 2;
    oy = Math.max(height - h, Math.min(0, (height - h) * 0.15)); // üstü az kırp (Popeye'nin başı görünsün)
    g.drawImage(sc, ox, oy, w, h);
  } else {
    g.drawImage(background(width, height), 0, 0);
    // yedek: kodla küp piramidi
    const s = height * 0.11,
      cx = width * 0.27,
      top = height * 0.33;
    for (let r = 0; r < 6; r++)
      for (let c = 0; c <= r; c++)
        drawCube(g, cx + (c - r / 2) * s, top + r * s * 0.75, s, r + c < 6 ? '#3d8fd6' : '#ffd23f', '#2a4e7c', '#3f7db8');
  }
  const put = (img, frame, fx, fy, hh, flip = false) => {
    if (!img) return;
    const cell = 256,
      sx = (frame % 4) * cell,
      sy = Math.floor(frame / 4) * cell,
      k = (hh * height) / 220;
    const x = ox + fx * w,
      y = oy + fy * h;
    g.save();
    g.translate(x, y);
    if (flip) g.scale(-1, 1);
    g.drawImage(img, sx, sy, cell, cell, (-cell / 2) * k, -244 * k, cell * k, cell * k);
    g.restore();
  };
  put(images.items, F.gull.front[1], COVER.gull[0], COVER.gull[1], 0.16);
  put(images.items, F.pirate.front[0], COVER.pirate[0], COVER.pirate[1], 0.27, true);
  put(images.hero, F.hero.win, COVER.hero[0], COVER.hero[1], COVER.heroH);
  // logo
  const lx = width * 0.68,
    ly = height * 0.2,
    fs = height * 0.15;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  const word = (text, y, size, c1, c2) => {
    g.font = size + 'px Lilita, Arial';
    g.lineWidth = size * 0.22;
    g.strokeStyle = '#0a1835';
    g.fillStyle = '#a8301f';
    g.strokeText(text, lx, y + size * 0.08);
    g.fillText(text, lx, y + size * 0.08);
    g.strokeText(text, lx, y);
    const gr = g.createLinearGradient(0, y - size / 2, 0, y + size / 2);
    gr.addColorStop(0, c1);
    gr.addColorStop(1, c2);
    g.fillStyle = gr;
    g.fillText(text, lx, y);
  };
  word('POPEYE', ly, fs, '#fff3a6', '#ffb31f');
  word('CUBE', ly + fs * 0.98, fs * 1.08, '#9fe2ff', '#2e7fe0');
  const s = fs * 0.42;
  drawCube(g, lx - fs * 1.9, ly + fs * 0.98, s, '#ffd23f', '#7a2b33', '#b5404a');
  drawCube(g, lx + fs * 1.9, ly + fs * 0.98, s, '#7ed957', '#2a4e7c', '#3f7db8');
  return cv;
}
