import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
} from "remotion";
import "../fonts";

// Adegan 2: tiga kartu masuk bergiliran; tiap kartu memperagakan satu properti gerak.
export const TigaGerak: React.FC = () => {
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
        gap: 48,
      }}
    >
      <Interactive.Div
        name="Judul"
        style={{
          fontSize: 96,
          fontWeight: 800,
          letterSpacing: -3,
          marginBottom: 24,
          opacity: interpolate(frame, [0, 18], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
          translate: interpolate(frame, [0, 22], ["0px 60px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        Tiga dasar gerak
      </Interactive.Div>

      {/* Kartu 1: geser (translate) */}
      <Interactive.Div
        name="Kartu geser"
        style={{
          width: 920,
          height: 340,
          borderRadius: 44,
          backgroundColor: "#1A1A2E",
          padding: "0px 64px",
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          translate: interpolate(frame, [10, 32], ["1200px 0px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
          }),
        }}
      >
        <Interactive.Div name="Teks geser" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Interactive.Div name="Label geser" style={{ fontSize: 88, fontWeight: 800 }}>
            Geser
          </Interactive.Div>
          <Interactive.Div
            name="Properti geser"
            style={{ fontSize: 44, fontFamily: "JetBrains Mono", color: "#FF5A5F" }}
          >
            translate
          </Interactive.Div>
        </Interactive.Div>
        <Interactive.Div
          name="Rel geser"
          style={{
            width: 300,
            height: 12,
            borderRadius: 6,
            backgroundColor: "#2C2C46",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Interactive.Div
            name="Bola geser"
            style={{
              width: 88,
              height: 88,
              borderRadius: 44,
              flexShrink: 0,
              backgroundColor: "#FF5A5F",
              translate: interpolate(
                frame,
                [36, 66, 96],
                ["-106px 0px", "106px 0px", "-106px 0px"],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: [Easing.bezier(0.65, 0, 0.35, 1), Easing.bezier(0.65, 0, 0.35, 1)],
                },
              ),
            }}
          />
        </Interactive.Div>
      </Interactive.Div>

      {/* Kartu 2: skala (scale) */}
      <Interactive.Div
        name="Kartu skala"
        style={{
          width: 920,
          height: 340,
          borderRadius: 44,
          backgroundColor: "#1A1A2E",
          padding: "0px 64px",
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          translate: interpolate(frame, [18, 40], ["1200px 0px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
          }),
        }}
      >
        <Interactive.Div name="Teks skala" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Interactive.Div name="Label skala" style={{ fontSize: 88, fontWeight: 800 }}>
            Skala
          </Interactive.Div>
          <Interactive.Div
            name="Properti skala"
            style={{ fontSize: 44, fontFamily: "JetBrains Mono", color: "#FFB400" }}
          >
            scale
          </Interactive.Div>
        </Interactive.Div>
        <Interactive.Div
          name="Area skala"
          style={{
            width: 300,
            height: 220,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Interactive.Div
            name="Kotak skala"
            style={{
              width: 120,
              height: 120,
              borderRadius: 28,
              backgroundColor: "#FFB400",
              scale: interpolate(frame, [44, 70, 96], [0.6, 1.5, 0.6], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: [Easing.bezier(0.65, 0, 0.35, 1), Easing.bezier(0.65, 0, 0.35, 1)],
                output: "perceptual-scale",
              }),
            }}
          />
        </Interactive.Div>
      </Interactive.Div>

      {/* Kartu 3: putar (rotate) */}
      <Interactive.Div
        name="Kartu putar"
        style={{
          width: 920,
          height: 340,
          borderRadius: 44,
          backgroundColor: "#1A1A2E",
          padding: "0px 64px",
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          translate: interpolate(frame, [26, 48], ["1200px 0px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
          }),
        }}
      >
        <Interactive.Div name="Teks putar" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Interactive.Div name="Label putar" style={{ fontSize: 88, fontWeight: 800 }}>
            Putar
          </Interactive.Div>
          <Interactive.Div
            name="Properti putar"
            style={{ fontSize: 44, fontFamily: "JetBrains Mono", color: "#19C3B4" }}
          >
            rotate
          </Interactive.Div>
        </Interactive.Div>
        <Interactive.Div
          name="Area putar"
          style={{
            width: 300,
            height: 220,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Interactive.Div
            name="Kotak putar"
            style={{
              width: 140,
              height: 140,
              borderRadius: 28,
              backgroundColor: "#19C3B4",
              rotate: interpolate(frame, [52, 108], ["0deg", "360deg"], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.65, 0, 0.35, 1),
              }),
            }}
          />
        </Interactive.Div>
      </Interactive.Div>
    </AbsoluteFill>
  );
};
