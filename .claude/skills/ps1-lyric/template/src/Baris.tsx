import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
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

const panjang = (p: Potongan[]) => p.reduce((n, x) => n + x.teks.length, 0);

// Kursor blok: menyala terus saat mengetik, berkedip setiap setengah detik saat menunggu.
const kursorMenyala = (frame: number, mengetik: boolean) =>
  mengetik || Math.floor(frame / 15) % 2 === 0;

// Teks yang belum terketik tetap dirender (transparan) supaya baris tidak meloncat saat kata membungkus.
export const Ketik: React.FC<{
  potongan: Potongan[];
  n: number;
  kursor: boolean;
  warnaKursor?: string;
}> = ({ potongan, n, kursor, warnaKursor = W.teks }) => {
  const bagian: React.ReactNode[] = [];
  let i = 0;
  potongan.forEach((p, k) => {
    const warna = p.sorot ? W.sorot : (p.warna ?? "inherit");
    const glow = p.sorot ? "0 0 28px rgba(249, 241, 165, 0.45)" : undefined;
    const tampak = Math.max(0, Math.min(p.teks.length, n - i));
    let sisa = p.teks.slice(tampak);
    if (tampak > 0) {
      bagian.push(
        <span key={`${k}a`} style={{ color: warna, textShadow: glow }}>
          {p.teks.slice(0, tampak)}
        </span>,
      );
    }
    if (kursor && n >= i && n < i + p.teks.length) {
      bagian.push(
        <span key={`${k}k`} style={{ color: "transparent", backgroundColor: warnaKursor }}>
          {sisa[0]}
        </span>,
      );
      sisa = sisa.slice(1);
    }
    if (sisa) {
      bagian.push(
        <span key={`${k}b`} style={{ color: "transparent" }}>
          {sisa}
        </span>,
      );
    }
    i += p.teks.length;
  });
  if (kursor && n >= i) {
    bagian.push(
      <span key="akhir" style={{ backgroundColor: warnaKursor }}>
        {" "}
      </span>,
    );
  }
  return <>{bagian}</>;
};

const Prompt: React.FC = () => <span style={{ color: W.teks }}>{"PS C:\\> "}</span>;

type BarisProps = {
  // Perintah yang diketik setelah prompt.
  perintah?: Potongan[];
  // Keluaran yang langsung muncul setelah perintah selesai.
  keluaran?: Potongan[];
  // Lirik besar. `kata` = frame (dihitung dari awal layar ini) saat tiap kata mulai dinyanyikan, ditambah satu
  // frame terakhir saat barisnya selesai, jadi panjangnya jumlah kata + 1. Tiap kata diketik selama dinyanyikan.
  lirik: Potongan[];
  kata: number[];
  // Satu baris kecil setelah lirik (pesan galat atau komentar), muncul di `mulaiSusulan`.
  susulan?: Potongan[];
  mulaiSusulan?: number;
  // Latar terminal memudar ke hitam setelah perintah selesai.
  gelap?: boolean;
  // Kecepatan mengetik perintah, dalam karakter per frame.
  kecepatan?: number;
};

// Indeks karakter tempat tiap kata dimulai, plus panjang total di ujung.
const awalKata = (teks: string) => {
  const awal: number[] = [];
  for (let i = 0; i < teks.length; i++) {
    if (teks[i] !== " " && (i === 0 || teks[i - 1] === " ")) awal.push(i);
  }
  return [...awal, teks.length];
};

// Frame (dari awal layar) saat perintah selesai diketik; lirik baru boleh mulai sesudahnya.
export const MULAI_PERINTAH = 4;
export const selesaiPerintahDi = (perintah: Potongan[], kecepatan = 1.5) =>
  MULAI_PERINTAH + Math.ceil(panjang(perintah) / kecepatan);

// Satu "layar" terminal: prompt + perintah, keluaran, lirik besar, susulan, lalu prompt baru yang menunggu.
export const Baris: React.FC<BarisProps> = ({
  perintah = [],
  keluaran,
  lirik,
  kata,
  susulan,
  mulaiSusulan = 0,
  gelap = false,
  kecepatan = 1.5,
}) => {
  const frame = useCurrentFrame();

  const selesaiPerintah = selesaiPerintahDi(perintah, kecepatan);
  const nPerintah = Math.floor((frame - MULAI_PERINTAH) * kecepatan);
  const mengetikPerintah = frame < selesaiPerintah;

  const teksLirik = lirik.map((p) => p.teks).join("");
  const target = awalKata(teksLirik);
  if (teksLirik && target.length !== kata.length) {
    throw new Error(`"${teksLirik}" punya ${target.length - 1} kata, tapi kata[] berisi ${kata.length} angka`);
  }
  // interpolate() butuh frame yang naik terus.
  const waktu = kata.map((f, i) => Math.max(f, (kata[0] ?? 0) + i));
  const mulaiLirik = teksLirik ? waktu[0] : selesaiPerintah + 3;
  const selesaiLirik = teksLirik ? waktu[waktu.length - 1] : selesaiPerintah + 3;
  const nLirik = teksLirik
    ? Math.floor(interpolate(frame, waktu, target, { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))
    : 0;
  const mengetikLirik = frame >= mulaiLirik && frame < selesaiLirik;

  const adaSusulan = susulan && frame >= mulaiSusulan;
  const nSusulan = Math.floor((frame - mulaiSusulan) * 2);
  const mulaiPromptBaru = Math.max(selesaiLirik, susulan ? mulaiSusulan + 12 : 0) + 6;
  const promptBaru = frame >= mulaiPromptBaru;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: gelap
          ? interpolateColors(
              frame,
              [selesaiPerintah + 2, selesaiPerintah + 22],
              [W.latar, W.hitam],
            )
          : W.latar,
        fontFamily: "JetBrains Mono",
        color: W.teks,
        padding: "280px 52px 96px",
        fontSize: 40,
        lineHeight: 1.4,
        whiteSpace: "pre-wrap",
      }}
    >
      <div style={{ wordBreak: "break-all" }}>
        <Prompt />
        <Ketik
          potongan={perintah}
          n={nPerintah}
          kursor={mengetikPerintah && kursorMenyala(frame, true)}
        />
      </div>

      {keluaran && frame >= selesaiPerintah + 3 ? (
        <div style={{ wordBreak: "break-all" }}>
          <Ketik potongan={keluaran} n={panjang(keluaran)} kursor={false} />
        </div>
      ) : null}

      <div
        style={{
          marginTop: 56,
          fontSize: 88,
          fontWeight: 700,
          lineHeight: 1.22,
          letterSpacing: -1,
          color: W.putih,
        }}
      >
        <Ketik
          potongan={lirik}
          n={nLirik}
          kursor={
            panjang(lirik) > 0 &&
            frame >= mulaiLirik &&
            !promptBaru &&
            kursorMenyala(frame, mengetikLirik)
          }
          warnaKursor={W.putih}
        />
      </div>

      {susulan ? (
        <div style={{ marginTop: 40, visibility: adaSusulan ? "visible" : "hidden" }}>
          <Ketik potongan={susulan} n={nSusulan} kursor={false} />
        </div>
      ) : null}

      {promptBaru ? (
        <div style={{ marginTop: 40 }}>
          <Prompt />
          <Ketik potongan={[]} n={0} kursor={kursorMenyala(frame - mulaiPromptBaru, false)} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
