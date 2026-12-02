import { linearTiming, springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import { Baris, W } from "./Baris";
import { Gelap } from "./Gelap";
import "../fonts";

// Video lirik bergaya terminal PowerShell untuk reff pertama "SLOW DANCING IN THE DARK" (Joji), disinkronkan ke
// public/slow-dancing-reff.mp3: potongan lagu dari detik 65,0 sampai 105,5 (file tidak di-commit, lihat README).
//
// Semua waktu di bawah ditulis dalam DETIK DI LAGU ASLI, hasil deteksi vokal. Mengubah satu angka cukup untuk
// menggeser lirik; durasi tiap layar dan total video dihitung ulang otomatis.
const MULAI_KLIP = 65.0;
const AKHIR_KLIP = 105.5;
const FPS = 30;
const f = (detikLagu: number) => Math.round((detikLagu - MULAI_KLIP) * FPS);

// Saat tiap layar mulai masuk. Sisakan waktu untuk mengetik perintah sebelum vokal baris itu dimulai.
const LAYAR = [MULAI_KLIP, 66.6, 72.1, 77.9, 84.8, 87.7, 93.2, 99.0];
// Panjang transisi sebelum layar ke-i (slide 10 frame, fade 15 frame ke layar terakhir).
const TRANSISI = [0, 10, 10, 10, 10, 10, 10, 15];

// Saat tiap kata mulai dinyanyikan, plus saat barisnya selesai.
const KATA = {
  complete: [67.5, 68.26, 68.64, 69.26, 69.64, 69.96, 70.38, 71.28],
  compete: [72.8, 73.64, 73.98, 74.38, 74.7, 75.26, 75.36, 76.2, 77.0],
  someone: [78.5, 78.66, 79.24, 79.5, 79.78, 80.2, 80.48, 80.78, 81.46, 82.8],
  see: [85.44, 86.22, 86.6, 87.54],
  slowDance: [88.25, 88.6, 89.0, 89.5, 90.0, 90.75],
  inTheDark: [95.2, 96.2, 97.4, 99.0],
};

// Durasi layar ke-i = jarak ke layar berikutnya + transisi yang tumpang-tindih dengannya.
const durasi = (i: number) =>
  i < LAYAR.length - 1
    ? f(LAYAR[i + 1]) - f(LAYAR[i]) + TRANSISI[i + 1]
    : f(AKHIR_KLIP) - f(LAYAR[i]);
// Frame relatif terhadap awal layar ke-i.
const lokal = (i: number, detikLagu: number) => f(detikLagu) - f(LAYAR[i]);
const kataDi = (i: number, waktu: number[]) => waktu.map((t) => lokal(i, t));

export const DURASI_LIRIK = f(AKHIR_KLIP);

export const LirikSlowDancing: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const geser = (
    <TransitionSeries.Transition
      presentation={slide({ direction: "from-bottom" })}
      timing={springTiming({ config: { damping: 200 }, durationInFrames: 10 })}
    />
  );

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 50% 45%, #0B1E4A 0%, #04060D 70%)",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "JetBrains Mono",
      }}
    >
      <Audio name="Lagu" src={staticFile("slow-dancing-reff.mp3")} />
      <Interactive.Div
        name="Jendela terminal"
        style={{
          width: 984,
          height: 1240,
          borderRadius: 22,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#0C0C0C",
          border: "2px solid #2E2E2E",
          boxShadow: "0 50px 140px rgba(0, 0, 0, 0.65)",
          scale: interpolate(frame, [0, durationInFrames], [1, 1.05], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          opacity: interpolate(frame, [durationInFrames - 36, durationInFrames - 1], [1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.33, 0, 0.67, 1),
          }),
        }}
      >
        <Interactive.Div
          name="Bilah judul"
          style={{
            height: 84,
            flexShrink: 0,
            backgroundColor: "#202020",
            display: "flex",
            alignItems: "flex-end",
            padding: "0px 28px 0px 16px",
            color: "#CCCCCC",
            fontSize: 26,
          }}
        >
          <Interactive.Div
            name="Tab"
            style={{
              height: 66,
              padding: "0px 28px",
              borderRadius: "14px 14px 0px 0px",
              backgroundColor: "#012456",
              display: "flex",
              alignItems: "center",
              gap: 16,
              color: "#FFFFFF",
            }}
          >
            <Interactive.Span
              name="Ikon tab"
              style={{
                fontSize: 20,
                fontWeight: 700,
                padding: "2px 8px",
                borderRadius: 6,
                backgroundColor: "#2A6BC4",
              }}
            >
              {">_"}
            </Interactive.Span>
            slow-dancing.ps1
          </Interactive.Div>
          <div style={{ flex: 1 }} />
          <Interactive.Div
            name="Tombol jendela"
            style={{ height: 84, display: "flex", alignItems: "center", gap: 44, fontSize: 28 }}
          >
            <span>—</span>
            <span>▢</span>
            <span>✕</span>
          </Interactive.Div>
        </Interactive.Div>

        <div style={{ flex: 1, position: "relative" }}>
          <TransitionSeries>
            <TransitionSeries.Sequence name="Buka skrip" durationInFrames={durasi(0)}>
              <Baris
                perintah={[{ teks: ".\\slow-dancing-in-the-dark.ps1", warna: W.perintah }]}
                keluaran={[{ teks: "Now playing: Joji - SLOW DANCING IN THE DARK", warna: W.parameter }]}
                lirik={[]}
                kata={[]}
              />
            </TransitionSeries.Sequence>
            {geser}
            <TransitionSeries.Sequence name="complete" durationInFrames={durasi(1)}>
              <Baris
                perintah={[
                  { teks: "Get-Reason", warna: W.perintah },
                  { teks: " -Complete ", warna: W.parameter },
                  { teks: "$us", warna: W.variabel },
                ]}
                lirik={[{ teks: "give me reasons we should be " }, { teks: "complete", sorot: true }]}
                kata={kataDi(1, KATA.complete)}
                susulan={[{ teks: "Get-Reason : No reasons found.", warna: W.galat }]}
                mulaiSusulan={lokal(1, 71.35)}
              />
            </TransitionSeries.Sequence>
            {geser}
            <TransitionSeries.Sequence name="compete" durationInFrames={durasi(2)}>
              <Baris
                perintah={[
                  { teks: "Compare-Object", warna: W.perintah },
                  { teks: " $me", warna: W.variabel },
                  { teks: " $him", warna: W.variabel },
                ]}
                lirik={[{ teks: "you should be with him, i " }, { teks: "can't compete", sorot: true }]}
                kata={kataDi(2, KATA.compete)}
                kecepatan={2}
              />
            </TransitionSeries.Sequence>
            {geser}
            <TransitionSeries.Sequence name="someone else" durationInFrames={durasi(3)}>
              <Baris
                perintah={[{ teks: "whoami", warna: W.perintah }]}
                keluaran={[{ teks: "pc\\someone-else" }]}
                lirik={[{ teks: "you looked at me like i was " }, { teks: "someone else", sorot: true }]}
                kata={kataDi(3, KATA.someone)}
                susulan={[{ teks: "# oh well", warna: W.komentar }]}
                mulaiSusulan={lokal(3, 83.76)}
              />
            </TransitionSeries.Sequence>
            {geser}
            <TransitionSeries.Sequence name="can't you see" durationInFrames={durasi(4)}>
              <Baris
                perintah={[
                  { teks: "Test-Path", warna: W.perintah },
                  { teks: " .\\us", warna: W.teks },
                ]}
                keluaran={[{ teks: "False" }]}
                lirik={[{ teks: "can't you " }, { teks: "see?", sorot: true }]}
                kata={kataDi(4, KATA.see)}
                kecepatan={2}
              />
            </TransitionSeries.Sequence>
            {geser}
            <TransitionSeries.Sequence name="slow dance" durationInFrames={durasi(5)}>
              <Baris
                perintah={[
                  { teks: "Stop-Process", warna: W.perintah },
                  { teks: " -Name ", warna: W.parameter },
                  { teks: "slow-dance", warna: W.teks },
                ]}
                lirik={[{ teks: "i don't wanna " }, { teks: "slow dance", sorot: true }]}
                kata={kataDi(5, KATA.slowDance)}
                kecepatan={3}
              />
            </TransitionSeries.Sequence>
            {geser}
            <TransitionSeries.Sequence name="in the dark" durationInFrames={durasi(6)}>
              <Baris
                perintah={[
                  { teks: "$Host.UI.RawUI.BackgroundColor", warna: W.variabel },
                  { teks: " = ", warna: W.parameter },
                  { teks: "'Black'", warna: W.string },
                ]}
                lirik={[{ teks: "in the " }, { teks: "dark", sorot: true }]}
                kata={kataDi(6, KATA.inTheDark)}
                gelap
              />
            </TransitionSeries.Sequence>
            <TransitionSeries.Transition
              presentation={fade()}
              timing={linearTiming({ durationInFrames: 15 })}
            />
            <TransitionSeries.Sequence name="dark" durationInFrames={durasi(7)}>
              <Gelap mulai={lokal(7, 99.4)} selesai={lokal(7, 100.4)} />
            </TransitionSeries.Sequence>
          </TransitionSeries>
        </div>
      </Interactive.Div>
    </AbsoluteFill>
  );
};
