// Popeye Cube — tüm ayarlar tek yerde.
import { deviceLanguage } from './lang/index.js';
export const DEFAULT_SETTINGS = { lang: deviceLanguage(), musicOff: false, muted: false };

// AdMob kimlikleri (tek merkez). appId Android manifestine scripts/hazirla.js ile yazılır.
export const AD_CONFIG = {
  appId: 'ca-app-pub-7983529419004158~2210797458',
  interstitialId: 'ca-app-pub-7983529419004158/6780597854',
  rewardedId: 'ca-app-pub-7983529419004158/4802824289',
  rewardedInterstitialId: 'ca-app-pub-7983529419004158/4411942047',
  isTestMode: false,
  interstitialCooldown: 100, // sn: iki geçiş reklamı arası en az
  afterRewardQuiet: 60, // sn: ödüllü reklamdan sonra geçiş reklamı yok
};

export const C = {
  surum: '0.02',
  W: 1280,
  H: 720,
  rows: 7, // piramit kat sayısı
  cube: 92, // küp üst yüzünün eni (px)
  top: 104, // en üst küpün üst yüzü merkezinin y'si
  lives: 3,
  hop: 0.27, // zıplama süresi (sn)
  hopHigh: 34, // zıplama yayı yüksekliği (px)
  intro: 1.3,
  deathPause: 1.6,
  freeze: 4.5, // ıspanak: düşmanlar donar (sn)
  buoyRide: 1.25, // can simidi yolculuğu (sn)
  extraLifeEvery: 8000,
  scores: { color: 25, buoyLeft: 50, gull: 300, spinach: 100, pirateFall: 500, clearBase: 1000, clearStep: 250 },
};

// Bölüm kuralı (klasik küp oyunlarındaki gibi): her 4 bölüm bir "aşama".
// steps: başlangıçtan hedefe kaç basış; toggle: hedefteki küpe basınca bir geri döner.
export const TIERS = [
  { steps: 1, toggle: false },
  { steps: 2, toggle: false },
  { steps: 1, toggle: true },
  { steps: 2, toggle: true },
];

// Küp renk takımları: [başlangıç, (ara), hedef] üst yüz renkleri + sol/sağ yan yüz
export const PALETTES = [
  { tops: ['#3d8fd6', '#ffd23f', '#ffd23f'], left: '#2a4e7c', right: '#3f7db8' },
  { tops: ['#e8574a', '#7ed957', '#3fbf5f'], left: '#7a2b33', right: '#b5404a' },
  { tops: ['#8e6bd8', '#ff9a3c', '#ffe066'], left: '#3d2d6e', right: '#5f48a8' },
  { tops: ['#2fb5a8', '#ff6fa3', '#ffffff'], left: '#1c5d63', right: '#2a8d8c' },
  { tops: ['#f2a03d', '#5bc0ff', '#2f6fff'], left: '#7a4a20', right: '#b7742f' },
  { tops: ['#5d6b7a', '#c9f24d', '#ff4d6d'], left: '#2b333d', right: '#46525f' },
];

export function stageSpec(stage) {
  const i = stage - 1;
  const tier = TIERS[Math.min(TIERS.length - 1, Math.floor(i / 4))];
  const hard = Math.min(1, i / 16); // 0..1 zorluk
  return {
    ...tier,
    palette: PALETTES[i % PALETTES.length],
    enemyHop: 0.72 - hard * 0.32, // düşman bekleme süresi (sn)
    spawnEvery: 4.2 - hard * 1.9,
    maxEnemies: 2 + Math.min(3, Math.floor(i / 3)),
    gulls: stage >= 3,
    pirateDelay: Math.max(2.5, 7 - i * 0.4),
    buoys: buoyRows(stage),
  };
}

// Can simitleri: { side: -1 sol / 1 sağ, row } (simit o satırın dışında durur)
function buoyRows(stage) {
  const sets = [
    [ { side: -1, row: 4 }, { side: 1, row: 4 } ],
    [ { side: -1, row: 3 }, { side: 1, row: 5 } ],
    [ { side: -1, row: 5 }, { side: 1, row: 2 } ],
    [ { side: -1, row: 2 }, { side: 1, row: 3 }, { side: 1, row: 5 } ],
  ];
  return sets[(stage - 1) % sets.length].map((b) => ({ ...b }));
}
