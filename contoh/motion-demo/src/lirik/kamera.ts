import { Easing } from "remotion";
import { mulaiGalatDi, panjang, selesaiPerintahDi, teksDari, W } from "./Baris";
import {
  awalKata,
  BADAN,
  JENDELA,
  LAYAR,
  pusatBlok,
  pusatBlokGalat,
  pusatKata,
  pusatKataGalat,
  pusatPerintah,
  tataLetak,
  tataLetakGalat,
} from "./geometri";
import { DURASI_VIDEO, f, FADE, MASUK, SLIDE } from "./garisWaktu";
import { LAGU } from "./lagu";

// Kamera virtual (POV). Semua gerak dihitung dari lagu.ts: kamera membingkai perintah saat diketik, lalu mendekat
// dan bergeser mengikuti kata yang sedang dinyanyikan, menghentak di kata kunci, dan mundur saat barisnya selesai.
// `cx, cy` = titik dunia yang tampil di tengah layar, `z` = zoom, `rot` = kemiringan (derajat).
type Kunci = { f: number; cx: number; cy: number; z: number; rot: number };
type Impuls = { f: number; jenis: "getar" | "hentak"; kuat: number };

const ZOOM = {
  pembuka: 1.3,
  perintah: 1.5,
  lirik: 1.6,
  lirikSorot: 1.8,
  galat: 1.9,
  galatSorot: 2.1,
  mundur: 1.12,
};

const bangun = () => {
  const kunci: Kunci[] = [{ f: 0, cx: LAYAR.w / 2, cy: LAYAR.h / 2, z: 1, rot: 0 }];
  const impuls: Impuls[] = [];

  const pembuka = tataLetak(LAGU.skrip.length, `Now playing: ${LAGU.nowPlaying}`.length, "", null);
  const pp = pusatPerintah(pembuka, LAGU.skrip.length);
  kunci.push({ f: selesaiPerintahDi([{ teks: LAGU.skrip }]) + 8, ...xy(pp), z: muat(pp.lebar, ZOOM.pembuka), rot: -0.6 });

  LAGU.layar.forEach((l, j) => {
    const i = j + 1;
    const awal = f(MASUK[i]);
    const arah = j % 2 === 0 ? 1 : -1;
    const teks = teksDari(l.lirik);
    const tl = tataLetak(
      panjang(l.perintah),
      l.keluaran ? panjang(l.keluaran) : null,
      teks,
      l.susulan ? panjang(l.susulan) : null,
    );
    const tlg = l.galat ? tataLetakGalat(panjang(l.perintah), l.galat, teks) : null;

    const pp = pusatPerintah(tl, panjang(l.perintah));
    kunci.push({ f: awal + SLIDE, ...xy(pp), z: muat(pp.lebar, ZOOM.perintah), rot: -0.6 * arah });

    const wf = l.kata.map(f);
    if (tlg) {
      // Enter: blok error tercetak, layar bergetar, kamera sempat mundur kalau ada waktu sebelum kata pertama.
      const enter = awal + mulaiGalatDi(l.perintah, l.kecepatan);
      impuls.push({ f: enter, jenis: "getar", kuat: 18 });
      if (wf[0] - enter >= 10) kunci.push({ f: enter + 5, ...xy(pusatBlokGalat(tlg)), z: ZOOM.mundur, rot: 0 });
    } else if (l.keluaran) {
      impuls.push({ f: awal + selesaiPerintahDi(l.perintah, l.kecepatan) + 3, jenis: "getar", kuat: 5 });
    }

    // Kamera tiba di tengah tiap kata di pertengahan waktu kata itu dinyanyikan, jadi ia meluncur bersama ketikan.
    const awalHuruf = awalKata(teks);
    const sorot = (k: number) => {
      let n = 0;
      for (const p of l.lirik) {
        if (awalHuruf[k] < n + p.teks.length) return Boolean(p.sorot);
        n += p.teks.length;
      }
      return false;
    };
    for (let k = 0; k < wf.length - 1; k++) {
      const pos = tlg ? pusatKataGalat(teks, tlg, k) : pusatKata(teks, tl, k);
      const s = sorot(k);
      const maks = tlg ? (s ? ZOOM.galatSorot : ZOOM.galat) : s ? ZOOM.lirikSorot : ZOOM.lirik;
      // Bingkai bagian baris yang sudah terketik (dari awal baris sampai kata ini): dekat di awal baris, lalu
      // melebar seiring baris terisi, sehingga kata yang sudah tampil tidak pernah terpotong.
      const z = Math.max(1.2, Math.min(maks, LAYAR.w / (pos.kananKata - pos.kiri + 60)));
      const x = (pos.kiri + pos.kananKata) / 2;
      kunci.push({ f: Math.round((wf[k] + wf[k + 1]) / 2), cx: x, cy: pos.y, z, rot: (s ? 1.4 : 0.5) * arah });
      if (s && !sorot(k - 1)) impuls.push({ f: wf[k], jenis: "hentak", kuat: 0.06 });
    }

    if (l.susulan && !tlg && l.susulanDi !== undefined && l.susulan.some((p) => p.warna === W.galat)) {
      impuls.push({ f: f(l.susulanDi), jenis: "getar", kuat: 14 });
    }

    // Mundur untuk memperlihatkan seluruh layar, kalau masih sempat sebelum layar berikutnya masuk.
    const berikut = i + 1 < MASUK.length ? f(MASUK[i + 1]) : DURASI_VIDEO;
    const mundur = wf[wf.length - 1] + 14;
    if (mundur < berikut - 4) {
      kunci.push({ f: mundur, ...xy(tlg ? pusatBlokGalat(tlg) : pusatBlok(tl)), z: ZOOM.mundur, rot: 0 });
    }
    if (l.gelap) impuls.push({ f: awal + selesaiPerintahDi(l.perintah, l.kecepatan) + 2, jenis: "hentak", kuat: 0.04 });
  });

  if (LAGU.penutup) {
    const awal = f(LAGU.penutup.masuk);
    const tengah = { cx: LAYAR.w / 2, cy: BADAN.y + BADAN.h / 2 };
    kunci.push({ f: awal + FADE, ...tengah, z: 1.05, rot: 0 });
    kunci.push({ f: DURASI_VIDEO, ...tengah, z: 1.3, rot: 0.5 });
  }

  // Urutkan dan buang kunci yang bertabrakan waktunya.
  kunci.sort((a, b) => a.f - b.f);
  const bersih = kunci.filter((k, n) => n === 0 || k.f > kunci[n - 1].f);
  return { kunci: bersih, impuls };
};

const xy = (p: { x: number; y: number }) => ({ cx: p.x, cy: p.y });
// Zoom terbesar (paling banyak `maks`) yang masih memuat selebar `lebar` piksel dunia dengan sedikit margin.
const muat = (lebar: number, maks: number) => Math.max(1.05, Math.min(maks, (LAYAR.w - 120) / lebar));
const { kunci: KUNCI, impuls: IMPULS } = bangun();
const halus = Easing.bezier(0.45, 0, 0.25, 1);

export const kameraDi = (t: number) => {
  const n = KUNCI.findIndex((k) => k.f > t);
  const a = KUNCI[n <= 0 ? (n === 0 ? 0 : KUNCI.length - 1) : n - 1];
  const b = n <= 0 ? a : KUNCI[n];
  const p = b.f > a.f ? halus(Math.min(1, Math.max(0, (t - a.f) / (b.f - a.f)))) : 1;
  const campur = (x: number, y: number) => x + (y - x) * p;

  let z = Math.exp(campur(Math.log(a.z), Math.log(b.z)));
  let cx = campur(a.cx, b.cx);
  const cy = campur(a.cy, b.cy);
  const rot = campur(a.rot, b.rot);

  let gx = 0;
  let gy = 0;
  for (const im of IMPULS) {
    const dt = t - im.f;
    if (dt < 0 || dt > 40) continue;
    const luruh = Math.exp(-dt / 6);
    if (im.jenis === "hentak") z *= 1 + im.kuat * luruh;
    else {
      gx += im.kuat * luruh * Math.sin(dt * 2.1);
      gy += im.kuat * luruh * Math.cos(dt * 2.7);
    }
  }

  // Jangan bergeser sampai keluar jendela terlalu jauh secara horizontal.
  const separuh = LAYAR.w / 2 / z;
  const kiri = JENDELA.x + separuh - 24;
  const kanan = JENDELA.x + JENDELA.w - separuh + 24;
  cx = kiri > kanan ? LAYAR.w / 2 : Math.min(kanan, Math.max(kiri, cx));

  // Goyangan kamera tangan yang halus.
  const hx = 5 * Math.sin(t * 0.031) + 3 * Math.sin(t * 0.077 + 1.7);
  const hy = 4 * Math.sin(t * 0.027 + 0.6) + 3 * Math.sin(t * 0.065 + 2.1);
  const hr = 0.25 * Math.sin(t * 0.021 + 0.3) + 0.15 * Math.sin(t * 0.05 + 1);

  return {
    z,
    transform: `translate(${LAYAR.w / 2 + gx + hx}px, ${LAYAR.h / 2 + gy + hy}px) rotate(${rot + hr}deg) scale(${z}) translate(${-cx}px, ${-cy}px)`,
  };
};
