import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Ketik } from "./Baris";
import "./fonts";

// Layar penutup: terminal hitam, satu kata diketik pelan dan redup, kursor berkedip sendirian.
// `mulai` dan `selesai` = frame (dari awal layar ini) saat kata mulai dan selesai diketik.
export const Gelap: React.FC<{ kata: string; mulai: number; selesai: number }> = ({
  kata,
  mulai,
  selesai,
}) => {
  const frame = useCurrentFrame();
  const n = Math.floor(
    interpolate(frame, [mulai, Math.max(mulai + 1, selesai)], [0, kata.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const kursor = frame < selesai || Math.floor(frame / 15) % 2 === 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0C0C0C",
        fontFamily: "JetBrains Mono",
        justifyContent: "center",
        alignItems: "center",
        padding: "0px 52px",
      }}
    >
      <div
        style={{
          fontSize: kata.length > 8 ? 96 : 150,
          fontWeight: 700,
          letterSpacing: -4,
          color: "#5C5C5C",
          whiteSpace: "pre-wrap",
          textAlign: "center",
          textShadow: "0 0 40px rgba(204, 204, 204, 0.18)",
          opacity: interpolate(frame, [mulai - 4, mulai + 46], [0.6, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <Ketik potongan={[{ teks: kata }]} n={n} kursor={kursor} warnaKursor="#5C5C5C" />
      </div>
    </AbsoluteFill>
  );
};
