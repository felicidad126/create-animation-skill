import type { CSSProperties } from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import {
  awalKata,
  BESAR,
  ISI_DALAM,
  KECIL,
  PROMPT,
  type Rentang,
  type Sel,
  tataLetak,
  tataLetakGalat,
} from "./geometri";
import "./fonts";

// Warna skema "Campbell Powershell" dan pewarnaan sintaks PSReadLine.
export const W = {
  latar: "#012456",
  hitam: "#0C0C0C",
  teks: "#CCCCCC",
  putih: "#F2F2F2",
  perintah: "#F9F1A5",
  parameter: "#8A8A8A",
  variabel: "#16C60C",
  string: "#3A96DD",
  komentar: "#13A10E",
  galat: "#E74856",
  sorot: "#F9F1A5",
};

export type Potongan = { teks: string; warna?: string; sorot?: boolean };

export const panjang = (p: Potongan[]) => p.reduce((n, x) => n + x.teks.length, 0);
export const teksDari = (p: Potongan[]) => p.map((x) => x.teks).join("");

// Kursor blok: menyala terus saat mengetik, berkedip setiap setengah detik saat menunggu.
const kursorMenyala = (frame: number, mengetik: boolean) =>
  mengetik || Math.floor(frame / 15) % 2 === 0;

// Frame (dari awal layar) saat perintah selesai diketik; lirik baru boleh mulai sesudahnya.
export const MULAI_PERINTAH = 4;
export const selesaiPerintahDi = (perintah: Potongan[], kecepatan = 1.5) =>
  MULAI_PERINTAH + Math.ceil(panjang(perintah) / kecepatan);

type Huruf = { ch: string; warna: string; sorot: boolean };
const hurufDari = (potongan: Potongan[], dasar: string): Huruf[] =>
  potongan.flatMap((p) =>
    p.teks.split("").map((ch) => ({
      ch,
      warna: p.sorot ? W.sorot : (p.warna ?? dasar),
      sorot: Boolean(p.sorot),
    })),
  );

// Satu baris tampilan: huruf [a, b) dari `huruf`. Huruf ke-n dan seterusnya belum terketik (transparan, tetap
// memakan tempat); kursor blok menimpa huruf ke-n.
const BarisTeks: React.FC<{
  huruf: Huruf[];
  rentang: Rentang;
  n: number;
  kursor: boolean;
  warnaKursor: string;
  tinggi: number;
  gaya?: (i: number, h: Huruf) => CSSProperties;
}> = ({ huruf, rentang: [a, b], n, kursor, warnaKursor, tinggi, gaya }) => {
  const bagian: { teks: string; style: CSSProperties }[] = [];
  const tambah = (teks: string, style: CSSProperties) => {
    const akhir = bagian[bagian.length - 1];
    if (akhir && JSON.stringify(akhir.style) === JSON.stringify(style)) akhir.teks += teks;
    else bagian.push({ teks, style });
  };
  for (let i = a; i < b; i++) {
    const h = huruf[i];
    if (i < n) tambah(h.ch, gaya ? gaya(i, h) : { color: h.warna });
    else if (kursor && i === n) tambah(h.ch, { color: "transparent", backgroundColor: warnaKursor });
    else tambah(h.ch, { color: "transparent" });
  }
  if (kursor && n >= huruf.length && b === huruf.length) {
    tambah(" ", { color: "transparent", backgroundColor: warnaKursor });
  }
  return (
    <div style={{ height: tinggi, lineHeight: `${tinggi}px`, whiteSpace: "pre" }}>
      {bagian.map((x, k) => (
        <span key={k} style={x.style}>
          {x.teks}
        </span>
      ))}
    </div>
  );
};

// Teks kecil sederhana dengan kursor, dipakai Gelap.tsx.
export const Ketik: React.FC<{
  potongan: Potongan[];
  n: number;
  kursor: boolean;
  warnaKursor?: string;
}> = ({ potongan, n, kursor, warnaKursor = W.teks }) => {
  const huruf = hurufDari(potongan, "inherit");
  return (
    <BarisTeks
      huruf={huruf}
      rentang={[0, huruf.length]}
      n={n}
      kursor={kursor}
      warnaKursor={warnaKursor}
      tinggi={0}
    />
  );
};

type BarisProps = {
  perintah?: Potongan[];
  keluaran?: Potongan[];
  lirik: Potongan[];
  // Frame (dari awal layar) saat tiap kata mulai dinyanyikan, plus satu frame saat barisnya selesai.
  kata: number[];
  susulan?: Potongan[];
  mulaiSusulan?: number;
  gelap?: boolean;
  kecepatan?: number;
  // Mode galat: baris-baris pesan error; baris "{lirik}" diganti lirik yang disorot kata demi kata.
  galat?: string[];
};

// Frame (dari awal layar) saat blok galat mulai tercetak: sesaat setelah Enter.
export const mulaiGalatDi = (perintah: Potongan[], kecepatan = 1.5) => selesaiPerintahDi(perintah, kecepatan) + 2;

// Satu baris blok galat. Teks error merah; huruf lirik tebal, lalu disorot seperti stabilo saat dinyanyikan.
const BarisGalat: React.FC<{
  sel: Sel[];
  nLirik: number;
  sorot: (i: number) => boolean;
  denyut: (i: number) => number;
}> = ({ sel, nLirik, sorot, denyut }) => {
  const bagian: { teks: string; style: CSSProperties }[] = [];
  for (const s of sel) {
    let style: CSSProperties;
    if (s.lirik < 0) style = { color: W.galat };
    else if (s.lirik >= nLirik) style = { color: "#FFB8BF", fontWeight: 700 };
    else if (sorot(s.lirik)) {
      const d = denyut(s.lirik);
      style = {
        color: "#1A1A1A",
        fontWeight: 700,
        backgroundColor: W.sorot,
        boxShadow: `0 0 ${Math.round(18 + 36 * d)}px rgba(249, 241, 165, ${(0.35 + 0.5 * d).toFixed(2)})`,
      };
    } else style = { color: "#0C0C0C", fontWeight: 700, backgroundColor: "#F2F2F2" };
    const akhir = bagian[bagian.length - 1];
    if (akhir && JSON.stringify(akhir.style) === JSON.stringify(style)) akhir.teks += s.ch;
    else bagian.push({ teks: s.ch, style });
  }
  return (
    <div style={{ height: KECIL.tinggi, lineHeight: `${KECIL.tinggi}px`, whiteSpace: "pre" }}>
      {bagian.map((x, k) => (
        <span key={k} style={x.style}>
          {x.teks}
        </span>
      ))}
    </div>
  );
};

// Satu "layar" terminal: prompt + perintah, keluaran, lirik besar, susulan, lalu prompt baru yang menunggu.
// Setiap blok diletakkan di posisi yang dihitung geometri.ts, sama persis dengan yang dipakai kamera.
export const Baris: React.FC<BarisProps> = ({
  perintah = [],
  keluaran,
  lirik,
  kata,
  susulan,
  mulaiSusulan = 0,
  gelap = false,
  kecepatan = 1.5,
  galat,
}) => {
  const frame = useCurrentFrame();
  const teksLirik = teksDari(lirik);
  const tl = tataLetak(
    panjang(perintah),
    keluaran ? panjang(keluaran) : null,
    teksLirik,
    susulan ? panjang(susulan) : null,
  );

  const selesaiPerintah = selesaiPerintahDi(perintah, kecepatan);
  const nPerintah = Math.floor((frame - MULAI_PERINTAH) * kecepatan);
  const mengetikPerintah = frame < selesaiPerintah;
  const hurufPerintah = hurufDari([{ teks: PROMPT, warna: W.teks }, ...perintah], W.teks);

  const target = awalKata(teksLirik);
  if (teksLirik && target.length !== kata.length) {
    throw new Error(`"${teksLirik}" punya ${target.length - 1} kata, tapi kata[] berisi ${kata.length} angka`);
  }
  // interpolate() butuh frame yang naik terus.
  const waktu = kata.map((t, i) => Math.max(t, (kata[0] ?? 0) + i));
  const mulaiLirik = teksLirik ? waktu[0] : selesaiPerintah + 3;
  const selesaiLirik = teksLirik ? waktu[waktu.length - 1] : selesaiPerintah + 3;
  const nLirik = teksLirik
    ? Math.floor(interpolate(frame, waktu, target, { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))
    : 0;
  const mengetikLirik = frame >= mulaiLirik && frame < selesaiLirik;
  // Kata yang sedang dinyanyikan menyala paling terang; kata kunci berpendar saat mulai dinyanyikan.
  const kataAktif = mengetikLirik ? waktu.findIndex((t, i) => frame >= t && frame < waktu[i + 1]) : -1;
  const kataKe = (i: number) => target.findIndex((a, k) => i >= a && i < target[k + 1]);
  const hurufLirik = hurufDari(lirik, "#E4E4E4");
  const gayaLirik = (i: number, h: Huruf): CSSProperties => {
    const k = kataKe(i);
    const denyut = Math.exp(-Math.max(0, frame - waktu[k]) / 8);
    if (h.sorot) {
      return {
        color: W.sorot,
        textShadow: `0 0 ${Math.round(26 + 44 * denyut)}px rgba(249, 241, 165, ${(0.45 + 0.45 * denyut).toFixed(2)})`,
      };
    }
    if (k === kataAktif) return { color: "#FFFFFF", textShadow: "0 0 22px rgba(255, 255, 255, 0.45)" };
    return { color: h.warna };
  };

  const hurufSusulan = susulan ? hurufDari(susulan, W.teks) : [];
  const nSusulan = Math.floor((frame - mulaiSusulan) * 2);
  const mulaiPromptBaru = Math.max(selesaiLirik, susulan ? mulaiSusulan + 12 : 0) + 6;
  const promptBaru = frame >= mulaiPromptBaru;
  const susulanGalat = susulan?.some((p) => p.warna === W.galat);
  const mulaiGalat = mulaiGalatDi(perintah, kecepatan);
  const kilatDi = galat ? mulaiGalat : susulanGalat ? mulaiSusulan : null;
  const kilatMerah = kilatDi !== null && frame >= kilatDi ? 0.2 * Math.exp(-(frame - kilatDi) / 6) : 0;
  const tlg = galat ? tataLetakGalat(panjang(perintah), galat, teksLirik) : null;
  const sorotDi = (i: number) => hurufLirik[i]?.sorot ?? false;
  const denyutDi = (i: number) => Math.exp(-Math.max(0, frame - waktu[kataKe(i)]) / 8);

  const kecil: CSSProperties = { fontSize: KECIL.size };
  return (
    <AbsoluteFill
      style={{
        backgroundColor: gelap
          ? interpolateColors(frame, [selesaiPerintah + 2, selesaiPerintah + 22], [W.latar, W.hitam])
          : W.latar,
        fontFamily: "JetBrains Mono",
        color: W.teks,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: ISI_DALAM.x,
          top: ISI_DALAM.y,
          width: ISI_DALAM.w,
        }}
      >
        <div style={{ ...kecil, position: "absolute", top: 0 }}>
          {tl.perintah.map((r, k) => (
            <BarisTeks
              key={k}
              huruf={hurufPerintah}
              rentang={r}
              n={PROMPT.length + nPerintah}
              kursor={mengetikPerintah && kursorMenyala(frame, true)}
              warnaKursor={W.teks}
              tinggi={KECIL.tinggi}
            />
          ))}
        </div>

        {keluaran ? (
          <div
            style={{
              ...kecil,
              position: "absolute",
              top: tl.keluaranAtas,
              visibility: frame >= selesaiPerintah + 3 ? "visible" : "hidden",
            }}
          >
            {tl.keluaran.map((r, k) => (
              <BarisTeks
                key={k}
                huruf={hurufDari(keluaran, W.teks)}
                rentang={r}
                n={panjang(keluaran)}
                kursor={false}
                warnaKursor={W.teks}
                tinggi={KECIL.tinggi}
              />
            ))}
          </div>
        ) : null}

        {tlg ? (
          <div style={{ ...kecil, position: "absolute", top: tlg.galatAtas }}>
            {tlg.galat.map((sel, r) => (
              <div key={r} style={{ visibility: frame >= mulaiGalat + r ? "visible" : "hidden" }}>
                <BarisGalat sel={sel} nLirik={nLirik} sorot={sorotDi} denyut={denyutDi} />
              </div>
            ))}
          </div>
        ) : null}

        {teksLirik && !tlg ? (
          <div
            style={{
              position: "absolute",
              top: tl.lirikAtas,
              fontSize: BESAR.size,
              fontWeight: 700,
              letterSpacing: BESAR.spasi,
            }}
          >
            {tl.lirik.map((r, k) => (
              <BarisTeks
                key={k}
                huruf={hurufLirik}
                rentang={r}
                n={nLirik}
                kursor={frame >= mulaiLirik && !promptBaru && kursorMenyala(frame, mengetikLirik)}
                warnaKursor={W.putih}
                tinggi={BESAR.tinggi}
                gaya={gayaLirik}
              />
            ))}
          </div>
        ) : null}

        {susulan && !tlg ? (
          <div
            style={{
              ...kecil,
              position: "absolute",
              top: tl.susulanAtas,
              visibility: frame >= mulaiSusulan ? "visible" : "hidden",
            }}
          >
            {tl.susulan.map((r, k) => (
              <BarisTeks
                key={k}
                huruf={hurufSusulan}
                rentang={r}
                n={nSusulan}
                kursor={false}
                warnaKursor={W.teks}
                tinggi={KECIL.tinggi}
              />
            ))}
          </div>
        ) : null}

        {promptBaru ? (
          <div style={{ ...kecil, position: "absolute", top: (tlg ?? tl).promptBaruAtas }}>
            <BarisTeks
              huruf={hurufDari([{ teks: PROMPT }], W.teks)}
              rentang={[0, PROMPT.length]}
              n={PROMPT.length}
              kursor={kursorMenyala(frame - mulaiPromptBaru, false)}
              warnaKursor={W.teks}
              tinggi={KECIL.tinggi}
            />
          </div>
        ) : null}
      </div>

      {kilatMerah > 0.005 ? (
        <AbsoluteFill style={{ backgroundColor: W.galat, opacity: kilatMerah }} />
      ) : null}
    </AbsoluteFill>
  );
};
