import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
} from "remotion";
import "../fonts";

// Adegan 1: tiga titik meletup, lalu judul naik dan garis aksen memanjang.
export const Pembuka: React.FC = () => {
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
        style={{ display: "flex", gap: 36, marginBottom: 72 }}
      >
        <Interactive.Div
          name="Titik merah"
          style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: "#FF5A5F",
            scale: interpolate(frame, [0, 18], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 12 }),
              output: "perceptual-scale",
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
            scale: interpolate(frame, [5, 23], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 12 }),
              output: "perceptual-scale",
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
            scale: interpolate(frame, [10, 28], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.spring({ damping: 12 }),
              output: "perceptual-scale",
            }),
          }}
        />
      </Interactive.Div>

      <Interactive.Div
        name="Judul"
        style={{
          fontSize: 220,
          fontWeight: 800,
          letterSpacing: -8,
          lineHeight: 1,
          opacity: interpolate(frame, [16, 34], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
          translate: interpolate(frame, [16, 40], ["0px 120px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        Motion
      </Interactive.Div>

      <Interactive.Div
        name="Garis aksen"
        style={{
          height: 18,
          borderRadius: 9,
          marginTop: 36,
          backgroundColor: "#FF5A5F",
          width: interpolate(frame, [28, 50], [0, 420], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      />

      <Interactive.Div
        name="Subjudul"
        style={{
          fontSize: 52,
          fontWeight: 500,
          color: "#A8A8C8",
          marginTop: 56,
          opacity: interpolate(frame, [38, 58], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        contoh animasi dengan Remotion
      </Interactive.Div>
    </AbsoluteFill>
  );
};
