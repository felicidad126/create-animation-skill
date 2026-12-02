import { AbsoluteFill, Easing, Interactive, interpolate, useCurrentFrame } from "remotion";
import { Ketik } from "./Baris";
import "../fonts";

// Layar terakhir: terminal sudah hitam, kata "dark" diketik pelan dan redup, kursor berkedip sendirian.
// `mulai` dan `selesai` = frame (dari awal layar ini) saat "dark" mulai dan selesai diketik.
export const Gelap: React.FC<{ mulai: number; selesai: number }> = ({ mulai, selesai }) => {
  const frame = useCurrentFrame();
  const n = Math.floor(
    interpolate(frame, [mulai, selesai], [0, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );
  const kursor = frame < selesai || Math.floor(frame / 15) % 2 === 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0C0C0C",
        fontFamily: "JetBrains Mono",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Interactive.Div
        name="Kata dark"
        style={{
          fontSize: 150,
          fontWeight: 700,
          letterSpacing: -4,
          color: "#5C5C5C",
          whiteSpace: "pre",
          textShadow: "0 0 40px rgba(204, 204, 204, 0.18)",
          opacity: interpolate(frame, [10, 60], [0.6, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <Ketik potongan={[{ teks: "dark" }]} n={n} kursor={kursor} warnaKursor="#5C5C5C" />
      </Interactive.Div>
    </AbsoluteFill>
  );
};
