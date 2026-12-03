import { Audio } from "@remotion/media";
import { linearTiming, springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Baris, mulaiGalatDi, selesaiPerintahDi, W } from "./Baris";
import { Gelap } from "./Gelap";
import { JENDELA } from "./geometri";
import { DURASI_VIDEO, durasi, f, FADE, FPS, lokal, MASUK, SLIDE, TRANSISI } from "./garisWaktu";
import { kameraDi } from "./kamera";
import { LAGU } from "./lagu";
import "./fonts";

export { DURASI_VIDEO, FPS };

// Kesalahan waktu yang paling sering terjadi, dengan pesan yang langsung menunjuk angka yang perlu diubah.
const periksa = () => {
  const salah: string[] = [];
  MASUK.forEach((t, i) => {
    if (i > 0 && t <= MASUK[i - 1]) salah.push(`layar ${i} masuk (${t}) harus setelah layar ${i - 1} (${MASUK[i - 1]})`);
    if (durasi(i) <= (TRANSISI[i + 1] ?? 0)) salah.push(`layar ${i} terlalu pendek untuk transisinya; jarak masuk-nya kurang dari 0,5 detik`);
  });
  const pembuka = selesaiPerintahDi([{ teks: LAGU.skrip }]) + 18;
  if (f(MASUK[1] ?? LAGU.akhirKlip) < pembuka) {
    salah.push(`layar pembuka terlalu pendek: masuk layar pertama minimal ${(LAGU.mulaiKlip + pembuka / FPS).toFixed(2)}, atau mulaiKlip dimundurkan`);
  }
  LAGU.layar.forEach((l, k) => {
    const i = k + 1;
    const siap = l.galat
      ? mulaiGalatDi(l.perintah, l.kecepatan) + 2
      : selesaiPerintahDi(l.perintah, l.kecepatan) + (l.keluaran ? 3 : 0) + 2;
    if (lokal(i, l.kata[0]) < siap) {
      const masukMaks = (l.kata[0] - siap / FPS).toFixed(2);
      salah.push(`"${l.nama}": perintah belum selesai diketik saat kata pertama dinyanyikan; set masuk <= ${masukMaks} atau naikkan kecepatan`);
    }
    if (l.kata.some((t, j) => j > 0 && t < l.kata[j - 1])) salah.push(`"${l.nama}": angka kata harus urut naik`);
    if (l.galat && l.galat.filter((b) => b.includes("{lirik}")).length !== 1) {
      salah.push(`"${l.nama}": galat butuh tepat satu baris berisi {lirik}`);
    }
    const berikut = MASUK[i + 1] ?? LAGU.akhirKlip;
    if (l.kata[l.kata.length - 1] > berikut + 0.05) {
      salah.push(`"${l.nama}": baris masih diketik (sampai ${l.kata[l.kata.length - 1]}) saat layar berikutnya masuk (${berikut})`);
    }
    // Susulan butuh waktu tayang. Kalau baris berikutnya langsung disambung, susulan tergeser sebelum terbaca.
    if (l.susulan && !l.galat && berikut - (l.susulanDi ?? l.masuk) < 0.5) {
      salah.push(`"${l.nama}": susulan muncul di ${l.susulanDi} tapi layar berikutnya masuk di ${berikut}, kurang dari 0,5 detik untuk terbaca; majukan susulanDi, atau pindahkan jawabannya ke keluaran (muncul sebelum lirik)`);
    }
  });
  // Satu baris saja: CLI Remotion hanya menampilkan baris pertama pesan galat.
  if (salah.length) throw new Error(`Waktu di src/lagu.ts belum pas: ${salah.join(" | ")}`);
};

export const LirikTerminal: React.FC = () => {
  periksa();
  const frame = useCurrentFrame();
  const kamera = kameraDi(frame);
  const geser = (
    <TransitionSeries.Transition
      presentation={slide({ direction: "from-bottom" })}
      timing={springTiming({ config: { damping: 200 }, durationInFrames: SLIDE })}
    />
  );

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 50% 45%, #0B1E4A 0%, #04060D 70%)",
        fontFamily: "JetBrains Mono",
        overflow: "hidden",
      }}
    >
      {LAGU.audio ? <Audio name="Lagu" src={staticFile(LAGU.audio)} /> : null}

      {/* Lapisan kamera: titik dunia (cx, cy) tampil di tengah layar, diperbesar z kali. */}
      <AbsoluteFill style={{ transformOrigin: "0px 0px", transform: kamera.transform }}>
        <div
          style={{
            position: "absolute",
            left: JENDELA.x,
            top: JENDELA.y,
            width: JENDELA.w,
            height: JENDELA.h,
            borderRadius: 22,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#0C0C0C",
            boxShadow: "0 0 0 2px #2E2E2E, 0 50px 140px rgba(0, 0, 0, 0.65)",
            opacity: interpolate(frame, [DURASI_VIDEO - 36, DURASI_VIDEO - 1], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.33, 0, 0.67, 1),
            }),
          }}
        >
          <div
            style={{
              height: JENDELA.judul,
              flexShrink: 0,
              backgroundColor: "#202020",
              display: "flex",
              alignItems: "flex-end",
              padding: "0px 28px 0px 16px",
              color: "#CCCCCC",
              fontSize: 26,
            }}
          >
            <div
              style={{
                height: 66,
                padding: "0px 28px",
                borderRadius: "14px 14px 0px 0px",
                backgroundColor: W.latar,
                display: "flex",
                alignItems: "center",
                gap: 16,
                color: "#FFFFFF",
              }}
            >
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: 6,
                  backgroundColor: "#2A6BC4",
                }}
              >
                {">_"}
              </span>
              {LAGU.namaTab}
            </div>
            <div style={{ flex: 1 }} />
            <div style={{ height: JENDELA.judul, display: "flex", alignItems: "center", gap: 44, fontSize: 28 }}>
              <span>—</span>
              <span>▢</span>
              <span>✕</span>
            </div>
          </div>

          <div style={{ flex: 1, position: "relative" }}>
            <TransitionSeries>
              <TransitionSeries.Sequence name="Pembuka" durationInFrames={durasi(0)}>
                <Baris
                  perintah={[{ teks: LAGU.skrip, warna: W.perintah }]}
                  keluaran={[{ teks: `Now playing: ${LAGU.nowPlaying}`, warna: W.parameter }]}
                  lirik={[]}
                  kata={[]}
                />
              </TransitionSeries.Sequence>
              {LAGU.layar.map((l, k) => (
                <React.Fragment key={l.nama}>
                  {geser}
                  <TransitionSeries.Sequence name={l.nama} durationInFrames={durasi(k + 1)}>
                    <Baris
                      perintah={l.perintah}
                      keluaran={l.keluaran}
                      lirik={l.lirik}
                      kata={l.kata.map((t) => lokal(k + 1, t))}
                      susulan={l.susulan}
                      mulaiSusulan={l.susulanDi === undefined ? undefined : lokal(k + 1, l.susulanDi)}
                      kecepatan={l.kecepatan}
                      gelap={l.gelap}
                      galat={l.galat}
                    />
                  </TransitionSeries.Sequence>
                </React.Fragment>
              ))}
              {LAGU.penutup ? (
                <>
                  <TransitionSeries.Transition
                    presentation={fade()}
                    timing={linearTiming({ durationInFrames: FADE })}
                  />
                  <TransitionSeries.Sequence name="Penutup" durationInFrames={durasi(MASUK.length - 1)}>
                    <Gelap
                      kata={LAGU.penutup.kata}
                      mulai={lokal(MASUK.length - 1, LAGU.penutup.mulai)}
                      selesai={lokal(MASUK.length - 1, LAGU.penutup.selesai)}
                    />
                  </TransitionSeries.Sequence>
                </>
              ) : null}
            </TransitionSeries>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
