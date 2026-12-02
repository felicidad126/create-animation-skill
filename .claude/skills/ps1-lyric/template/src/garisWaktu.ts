import { LAGU } from "./lagu";

// Garis waktu video, dihitung dari waktu-waktu di lagu.ts (detik di lagu asli).
export const FPS = 30;
export const SLIDE = 10;
export const FADE = 15;

// Detik di lagu asli -> frame di video.
export const f = (detikLagu: number) => Math.round((detikLagu - LAGU.mulaiKlip) * FPS);

// Layar 0 = pembuka, lalu satu layar per baris lirik, lalu penutup (kalau ada).
export const MASUK = [
  LAGU.mulaiKlip,
  ...LAGU.layar.map((l) => l.masuk),
  ...(LAGU.penutup ? [LAGU.penutup.masuk] : []),
];
export const TRANSISI = MASUK.map((_, i) =>
  i === 0 ? 0 : LAGU.penutup && i === MASUK.length - 1 ? FADE : SLIDE,
);

// Durasi layar ke-i = jarak ke layar berikutnya + transisi yang tumpang-tindih dengannya.
export const durasi = (i: number) =>
  i < MASUK.length - 1
    ? f(MASUK[i + 1]) - f(MASUK[i]) + TRANSISI[i + 1]
    : f(LAGU.akhirKlip) - f(MASUK[i]);

// Frame relatif terhadap awal layar ke-i.
export const lokal = (i: number, detikLagu: number) => f(detikLagu) - f(MASUK[i]);

export const DURASI_VIDEO = f(LAGU.akhirKlip);
