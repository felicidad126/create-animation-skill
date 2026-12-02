import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
} from "remotion";
import "../fonts";

// Adegan 4: tiga titik dari pembuka berkumpul lagi, lalu ajakan penutup muncul.
export const Penutup: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0E0E1A",
        fontFamily: "Plus Jakarta Sans",
        color: "#F5F5FA",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Interactive.Div
        name="Titik"
        style={{ display: "flex", gap: 36, marginBottom: 80 }}
      >
        <Interactive.Div
          name="Titik merah"
          style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: "#FF5A5F",
            translate: interpolate(frame, [0, 28], ["-420px -520px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 14 }),
            }),
          }}
        />
        <Interactive.Div
          name="Titik kuning"
          style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: "#FFB400",
            translate: interpolate(frame, [4, 32], ["0px 700px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 14 }),
            }),
          }}
        />
        <Interactive.Div
          name="Titik hijau"
          style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: "#19C3B4",
            translate: interpolate(frame, [8, 36], ["420px -520px", "0px 0px"], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 14 }),
            }),
          }}
        />
      </Interactive.Div>

      <Interactive.Div
        name="Ajakan"
        style={{
          fontSize: 104,
          fontWeight: 800,
          letterSpacing: -3,
          lineHeight: 1.05,
          textAlign: "center",
          opacity: interpolate(frame, [22, 40], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
          translate: interpolate(frame, [22, 46], ["0px 80px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        Sekarang
        <br />
        giliranmu
      </Interactive.Div>

      <Interactive.Div
        name="Perintah"
        style={{
          marginTop: 72,
          padding: "26px 44px",
          borderRadius: 999,
          border: "3px solid #FF5A5F",
          backgroundColor: "#1A1A2E",
          fontFamily: "JetBrains Mono",
          fontSize: 44,
          opacity: interpolate(frame, [36, 54], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
          scale: interpolate(frame, [36, 56], [0.8, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
            output: "perceptual-scale",
          }),
        }}
      >
        npx create-video@latest
      </Interactive.Div>
    </AbsoluteFill>
  );
};
