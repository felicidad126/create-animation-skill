import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
} from "remotion";
import "../fonts";

// Adegan 3: tiga bola menempuh jarak dan waktu yang sama; hanya easing-nya yang berbeda.
export const BandingEasing: React.FC = () => {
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
        gap: 64,
      }}
    >
      <Interactive.Div
        name="Judul"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          marginBottom: 32,
          opacity: interpolate(frame, [0, 18], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <Interactive.Div
          name="Judul utama"
          style={{ fontSize: 128, fontWeight: 800, letterSpacing: -4, lineHeight: 1 }}
        >
          Easing
        </Interactive.Div>
        <Interactive.Div
          name="Judul kecil"
          style={{ fontSize: 48, fontWeight: 500, color: "#A8A8C8" }}
        >
          jarak sama, rasa berbeda
        </Interactive.Div>
      </Interactive.Div>

      {/* Lintasan 1: linear */}
      <Interactive.Div
        name="Lintasan linear"
        style={{
          width: 920,
          display: "flex",
          flexDirection: "column",
          gap: 12,
          opacity: interpolate(frame, [6, 20], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <Interactive.Div
          name="Label linear"
          style={{ fontSize: 44, fontFamily: "JetBrains Mono", color: "#A8A8C8" }}
        >
          linear
        </Interactive.Div>
        <Interactive.Div name="Rel linear" style={{ position: "relative", height: 120 }}>
          <Interactive.Div
            name="Garis linear"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 56,
              height: 8,
              borderRadius: 4,
              backgroundColor: "#2C2C46",
            }}
          />
          <Interactive.Div
            name="Target linear"
            style={{
              position: "absolute",
              left: 740,
              top: 16,
              width: 88,
              height: 88,
              borderRadius: 44,
              border: "4px dashed #4A4A6A",
              boxSizing: "border-box",
            }}
          />
          <Interactive.Div
            name="Bola linear"
            style={{
              position: "absolute",
              left: 0,
              top: 16,
              width: 88,
              height: 88,
              borderRadius: 44,
              backgroundColor: "#A8A8C8",
              translate: interpolate(frame, [24, 84], ["0px 0px", "740px 0px"], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.linear,
              }),
            }}
          />
        </Interactive.Div>
      </Interactive.Div>

      {/* Lintasan 2: bezier */}
      <Interactive.Div
        name="Lintasan bezier"
        style={{
          width: 920,
          display: "flex",
          flexDirection: "column",
          gap: 12,
          opacity: interpolate(frame, [10, 24], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <Interactive.Div
          name="Label bezier"
          style={{ fontSize: 44, fontFamily: "JetBrains Mono", color: "#FF5A5F" }}
        >
          bezier
        </Interactive.Div>
        <Interactive.Div name="Rel bezier" style={{ position: "relative", height: 120 }}>
          <Interactive.Div
            name="Garis bezier"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 56,
              height: 8,
              borderRadius: 4,
              backgroundColor: "#2C2C46",
            }}
          />
          <Interactive.Div
            name="Target bezier"
            style={{
              position: "absolute",
              left: 740,
              top: 16,
              width: 88,
              height: 88,
              borderRadius: 44,
              border: "4px dashed #4A4A6A",
              boxSizing: "border-box",
            }}
          />
          <Interactive.Div
            name="Bola bezier"
            style={{
              position: "absolute",
              left: 0,
              top: 16,
              width: 88,
              height: 88,
              borderRadius: 44,
              backgroundColor: "#FF5A5F",
              translate: interpolate(frame, [24, 84], ["0px 0px", "740px 0px"], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              }),
            }}
          />
        </Interactive.Div>
      </Interactive.Div>

      {/* Lintasan 3: spring */}
      <Interactive.Div
        name="Lintasan spring"
        style={{
          width: 920,
          display: "flex",
          flexDirection: "column",
          gap: 12,
          opacity: interpolate(frame, [14, 28], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <Interactive.Div
          name="Label spring"
          style={{ fontSize: 44, fontFamily: "JetBrains Mono", color: "#19C3B4" }}
        >
          spring
        </Interactive.Div>
        <Interactive.Div name="Rel spring" style={{ position: "relative", height: 120 }}>
          <Interactive.Div
            name="Garis spring"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 56,
              height: 8,
              borderRadius: 4,
              backgroundColor: "#2C2C46",
            }}
          />
          <Interactive.Div
            name="Target spring"
            style={{
              position: "absolute",
              left: 740,
              top: 16,
              width: 88,
              height: 88,
              borderRadius: 44,
              border: "4px dashed #4A4A6A",
              boxSizing: "border-box",
            }}
          />
          <Interactive.Div
            name="Bola spring"
            style={{
              position: "absolute",
              left: 0,
              top: 16,
              width: 88,
              height: 88,
              borderRadius: 44,
              backgroundColor: "#19C3B4",
              translate: interpolate(frame, [24, 84], ["0px 0px", "740px 0px"], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.spring({ damping: 12 }),
              }),
            }}
          />
        </Interactive.Div>
      </Interactive.Div>
    </AbsoluteFill>
  );
};
