import { linearTiming, springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Baris, W } from "./Baris";
import { Gelap } from "./Gelap";
import "../fonts";

// Video lirik bergaya terminal PowerShell untuk reff "SLOW DANCING IN THE DARK" (Joji).
// Lagunya tidak disertakan: tambahkan audio di aplikasi tempat video diunggah, lalu geser durasi tiap layar
// (angka durationInFrames di bawah) supaya lirik jatuh tepat di vokalnya.
//
// Durasi layar: 60 + 162 + 162 + 162 + 81 + 96 + 96 + 120 = 939 frame, dikurangi 6 transisi slide x 10 frame dan
// 1 fade x 15 frame = 864 frame (28,8 detik). Kalau angka di sini diubah, samakan durationInFrames di Root.tsx.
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
          opacity: interpolate(frame, [durationInFrames - 24, durationInFrames - 1], [1, 0], {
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
            <TransitionSeries.Sequence name="Buka skrip" durationInFrames={60}>
              <Baris
                perintah={[{ teks: ".\\slow-dancing-in-the-dark.ps1", warna: W.perintah }]}
                keluaran={[{ teks: "Now playing: Joji - SLOW DANCING IN THE DARK", warna: W.parameter }]}
                lirik={[]}
                mulaiLirik={28}
                lamaLirik={1}
              />
            </TransitionSeries.Sequence>
            {geser}
            <TransitionSeries.Sequence name="complete" durationInFrames={162}>
              <Baris
                perintah={[
                  { teks: "Get-Reason", warna: W.perintah },
                  { teks: " -Complete ", warna: W.parameter },
                  { teks: "$us", warna: W.variabel },
                ]}
                lirik={[{ teks: "give me reasons we should be " }, { teks: "complete", sorot: true }]}
                mulaiLirik={26}
                lamaLirik={70}
                susulan={[{ teks: "Get-Reason : No reasons found.", warna: W.galat }]}
                mulaiSusulan={108}
              />
            </TransitionSeries.Sequence>
            {geser}
            <TransitionSeries.Sequence name="compete" durationInFrames={162}>
              <Baris
                perintah={[
                  { teks: "Compare-Object", warna: W.perintah },
                  { teks: " $me", warna: W.variabel },
                  { teks: " $him", warna: W.variabel },
                ]}
                lirik={[{ teks: "you should be with him, i " }, { teks: "can't compete", sorot: true }]}
                mulaiLirik={26}
                lamaLirik={84}
              />
            </TransitionSeries.Sequence>
            {geser}
            <TransitionSeries.Sequence name="someone else" durationInFrames={162}>
              <Baris
                perintah={[{ teks: "whoami", warna: W.perintah }]}
                keluaran={[{ teks: "pc\\someone-else" }]}
                lirik={[{ teks: "you looked at me like i was " }, { teks: "someone else", sorot: true }]}
                mulaiLirik={24}
                lamaLirik={80}
                susulan={[{ teks: "# oh well", warna: W.komentar }]}
                mulaiSusulan={112}
              />
            </TransitionSeries.Sequence>
            {geser}
            <TransitionSeries.Sequence name="can't you see" durationInFrames={81}>
              <Baris
                perintah={[
                  { teks: "Test-Path", warna: W.perintah },
                  { teks: " .\\us", warna: W.teks },
                ]}
                keluaran={[{ teks: "False" }]}
                lirik={[{ teks: "can't you " }, { teks: "see?", sorot: true }]}
                mulaiLirik={22}
                lamaLirik={24}
              />
            </TransitionSeries.Sequence>
            {geser}
            <TransitionSeries.Sequence name="slow dance" durationInFrames={96}>
              <Baris
                perintah={[
                  { teks: "Stop-Process", warna: W.perintah },
                  { teks: " -Name ", warna: W.parameter },
                  { teks: "slow-dance", warna: W.teks },
                ]}
                lirik={[{ teks: "i don't wanna " }, { teks: "slow dance", sorot: true }]}
                mulaiLirik={30}
                lamaLirik={36}
              />
            </TransitionSeries.Sequence>
            {geser}
            <TransitionSeries.Sequence name="in the dark" durationInFrames={96}>
              <Baris
                perintah={[
                  { teks: "$Host.UI.RawUI.BackgroundColor", warna: W.variabel },
                  { teks: " = ", warna: W.parameter },
                  { teks: "'Black'", warna: W.string },
                ]}
                lirik={[{ teks: "in the " }, { teks: "dark", sorot: true }]}
                mulaiLirik={44}
                lamaLirik={24}
                gelap
              />
            </TransitionSeries.Sequence>
            <TransitionSeries.Transition
              presentation={fade()}
              timing={linearTiming({ durationInFrames: 15 })}
            />
            <TransitionSeries.Sequence name="dark" durationInFrames={120}>
              <Gelap />
            </TransitionSeries.Sequence>
          </TransitionSeries>
        </div>
      </Interactive.Div>
    </AbsoluteFill>
  );
};
