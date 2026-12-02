// Tata letak terminal yang dihitung, bukan diserahkan ke browser. JetBrains Mono adalah font monospace dengan lebar
// tepat 0,6 em per huruf, jadi posisi setiap huruf bisa diketahui di depan. Baris.tsx merender baris-baris persis
// seperti dihitung di sini (tanpa pembungkusan otomatis browser), dan kamera.ts memakai angka yang sama untuk
// mengarahkan kamera ke kata yang sedang dinyanyikan.

export const LAYAR = { w: 1080, h: 1920 };
export const JENDELA = { x: 48, y: 340, w: 984, h: 1240, judul: 84 };
// Area di bawah bilah judul, tempat layar-layar lirik bergeser masuk.
export const BADAN = {
  x: JENDELA.x,
  y: JENDELA.y + JENDELA.judul,
  w: JENDELA.w,
  h: JENDELA.h - JENDELA.judul,
};
// Kotak teks di dalam BADAN, dan posisinya di dunia (koordinat video sebelum kamera).
export const ISI_DALAM = { x: 52, y: 280, w: 880 };
export const ISI = { x: BADAN.x + ISI_DALAM.x, y: BADAN.y + ISI_DALAM.y };

export const KECIL = { size: 40, tinggi: 56, maju: 0.6 * 40 };
export const BESAR = { size: 88, tinggi: 108, spasi: -1, maju: 0.6 * 88 - 1 };
export const KOLOM_KECIL = Math.floor(ISI_DALAM.w / KECIL.maju + 1e-6);
export const KOLOM_BESAR = Math.floor(ISI_DALAM.w / BESAR.maju + 1e-6);
export const PROMPT = "PS C:\\> ";
const JARAK_LIRIK = 56;
const JARAK_SUSULAN = 40;

// [awal, akhir) indeks huruf untuk satu baris tampilan.
export type Rentang = [number, number];

// Pembungkusan per huruf, seperti konsol sungguhan.
export const potongHuruf = (panjang: number, kolom: number): Rentang[] => {
  const baris: Rentang[] = [];
  for (let a = 0; a < panjang; a += kolom) baris.push([a, Math.min(panjang, a + kolom)]);
  return baris.length ? baris : [[0, 0]];
};

// Pembungkusan per kata untuk lirik. Spasi di titik potong ikut di ujung baris sebelumnya (tidak terlihat).
export const potongKata = (teks: string, kolom: number): Rentang[] => {
  const baris: Rentang[] = [];
  let awal = 0;
  let isi = 0;
  for (const m of teks.matchAll(/\S+\s*/g)) {
    const kata = m[0].trimEnd().length;
    const i = m.index ?? 0;
    if (isi === 0) isi = kata;
    else if (isi + 1 + kata <= kolom) isi += 1 + kata;
    else {
      baris.push([awal, i]);
      awal = i;
      isi = kata;
    }
  }
  baris.push([awal, teks.length]);
  return baris;
};

// Indeks huruf awal tiap kata, plus panjang total di ujung.
export const awalKata = (teks: string) => {
  const awal: number[] = [];
  for (let i = 0; i < teks.length; i++) {
    if (teks[i] !== " " && (i === 0 || teks[i - 1] === " ")) awal.push(i);
  }
  return [...awal, teks.length];
};

export type TataLetak = {
  perintah: Rentang[];
  keluaranAtas: number;
  keluaran: Rentang[];
  lirikAtas: number;
  lirik: Rentang[];
  susulanAtas: number;
  susulan: Rentang[];
  promptBaruAtas: number;
};

// Semua `...Atas` relatif terhadap ISI.y. Ruang untuk keluaran dan susulan selalu disediakan, jadi tidak ada yang
// meloncat saat keduanya muncul.
export const tataLetak = (
  panjangPerintah: number,
  panjangKeluaran: number | null,
  lirik: string,
  panjangSusulan: number | null,
): TataLetak => {
  const perintah = potongHuruf(PROMPT.length + panjangPerintah, KOLOM_KECIL);
  const keluaranAtas = perintah.length * KECIL.tinggi;
  const keluaran = panjangKeluaran === null ? [] : potongHuruf(panjangKeluaran, KOLOM_KECIL);
  const barisLirik = lirik ? potongKata(lirik, KOLOM_BESAR) : [];
  const lirikAtas = keluaranAtas + keluaran.length * KECIL.tinggi + (barisLirik.length ? JARAK_LIRIK : 0);
  const susulan = panjangSusulan === null ? [] : potongHuruf(panjangSusulan, KOLOM_KECIL);
  const bawahLirik = lirikAtas + barisLirik.length * BESAR.tinggi;
  const susulanAtas = bawahLirik + (susulan.length ? JARAK_SUSULAN : 0);
  const promptBaruAtas = susulanAtas + susulan.length * KECIL.tinggi + JARAK_SUSULAN;
  return { perintah, keluaranAtas, keluaran, lirikAtas, lirik: barisLirik, susulanAtas, susulan, promptBaruAtas };
};

// Titik tengah kata ke-k di dunia.
export const pusatKata = (teks: string, tl: TataLetak, k: number) => {
  const awal = awalKata(teks);
  const a = awal[k];
  const b = a + teks.slice(a).split(" ")[0].length;
  const r = Math.max(0, tl.lirik.findIndex(([x, y]) => a >= x && a < y));
  const [ra] = tl.lirik[r];
  const kolomTengah = a - ra + (b - a) / 2;
  return {
    x: ISI.x + kolomTengah * BESAR.maju,
    y: ISI.y + tl.lirikAtas + r * BESAR.tinggi + BESAR.tinggi / 2,
    // Awal baris tempat kata itu berada, dan ujung kanan kata itu: rentang yang sudah terketik di baris ini.
    kiri: ISI.x,
    kananKata: ISI.x + (b - ra) * BESAR.maju,
  };
};

// Titik tengah baris perintah (dan keluarannya) di dunia.
export const pusatPerintah = (tl: TataLetak, panjangPerintah: number) => {
  const kolom = Math.min(KOLOM_KECIL, PROMPT.length + panjangPerintah);
  const tinggi = (tl.perintah.length + tl.keluaran.length) * KECIL.tinggi;
  return { x: ISI.x + (kolom * KECIL.maju) / 2, y: ISI.y + tinggi / 2, lebar: kolom * KECIL.maju };
};

// Titik tengah seluruh isi layar (perintah sampai prompt baru) di dunia.
export const pusatBlok = (tl: TataLetak) => ({
  x: ISI.x + ISI_DALAM.w / 2,
  y: ISI.y + (tl.promptBaruAtas + KECIL.tinggi) / 2,
});

// ---- Mode galat: lirik terselip di sela-sela pesan error merah ----

// Satu sel huruf di blok galat. `lirik` = indeks huruf di teks lirik, atau -1 untuk teks error biasa.
export type Sel = { ch: string; lirik: number };

// Susun baris-baris error. Baris yang berisi "{lirik}" diganti teks lirik, dibungkus per kata supaya tetap terbaca;
// baris lain dibungkus per huruf seperti konsol sungguhan.
export const susunGalat = (baris: string[], lirik: string): Sel[][] => {
  const hasil: Sel[][] = [];
  const sel = (teks: string): Sel[] => teks.split("").map((ch) => ({ ch, lirik: -1 }));
  const potong = (isi: Sel[]) => {
    for (let a = 0; a < isi.length; a += KOLOM_KECIL) hasil.push(isi.slice(a, a + KOLOM_KECIL));
    if (!isi.length) hasil.push([]);
  };
  for (const b of baris) {
    const i = b.indexOf("{lirik}");
    if (i < 0) {
      potong(sel(b));
      continue;
    }
    let kini = sel(b.slice(0, i));
    let adaLirik = false;
    for (const m of lirik.matchAll(/\S+\s*/g)) {
      const kata = m[0].trimEnd();
      const a = m.index ?? 0;
      if (adaLirik && kini.length + kata.length > KOLOM_KECIL) {
        hasil.push(kini);
        kini = [];
      }
      for (let k = 0; k < m[0].length; k++) kini.push({ ch: m[0][k], lirik: a + k });
      adaLirik = true;
    }
    const sisa = b.slice(i + "{lirik}".length);
    if (sisa && kini.length + sisa.length > KOLOM_KECIL) {
      hasil.push(kini);
      kini = [];
    }
    kini.push(...sel(sisa));
    hasil.push(kini);
  }
  return hasil;
};

export type TataLetakGalat = {
  perintah: Rentang[];
  galatAtas: number;
  galat: Sel[][];
  promptBaruAtas: number;
};

export const tataLetakGalat = (panjangPerintah: number, baris: string[], lirik: string): TataLetakGalat => {
  const perintah = potongHuruf(PROMPT.length + panjangPerintah, KOLOM_KECIL);
  const galatAtas = perintah.length * KECIL.tinggi;
  const galat = susunGalat(baris, lirik);
  return { perintah, galatAtas, galat, promptBaruAtas: galatAtas + galat.length * KECIL.tinggi + 16 };
};

// Titik tengah kata lirik ke-k di blok galat, di dunia.
export const pusatKataGalat = (lirik: string, tl: TataLetakGalat, k: number) => {
  const a = awalKata(lirik)[k];
  const b = a + lirik.slice(a).split(" ")[0].length - 1;
  let hasil = { x: ISI.x + ISI_DALAM.w / 2, y: ISI.y + tl.galatAtas, kiri: ISI.x, kananKata: ISI.x + ISI_DALAM.w };
  tl.galat.forEach((baris, r) => {
    const ka = baris.findIndex((s) => s.lirik === a);
    if (ka < 0) return;
    const kb = baris.findIndex((s) => s.lirik === b);
    const tengah = (ka + (kb < 0 ? ka : kb) + 1) / 2;
    // Awal bagian lirik di baris ini (teks error di sekitarnya boleh terpotong) dan ujung kanan kata ini.
    const awalLirik = baris.findIndex((s) => s.lirik >= 0);
    hasil = {
      x: ISI.x + tengah * KECIL.maju,
      y: ISI.y + tl.galatAtas + r * KECIL.tinggi + KECIL.tinggi / 2,
      kiri: ISI.x + awalLirik * KECIL.maju,
      kananKata: ISI.x + ((kb < 0 ? ka : kb) + 1) * KECIL.maju,
    };
  });
  return hasil;
};

export const pusatBlokGalat = (tl: TataLetakGalat) => ({
  x: ISI.x + ISI_DALAM.w / 2,
  y: ISI.y + (tl.promptBaruAtas + KECIL.tinggi) / 2,
});
