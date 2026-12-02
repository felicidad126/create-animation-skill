import { linearTiming, springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { BandingEasing } from "./scenes/BandingEasing";
import { Pembuka } from "./scenes/Pembuka";
import { Penutup } from "./scenes/Penutup";
import { TigaGerak } from "./scenes/TigaGerak";

// 90 + 120 + 120 + 90 frame adegan, dikurangi 20 + 20 + 15 frame transisi yang saling tumpang = 365 frame.
// Kalau durasi adegan atau transisi diubah, samakan durationInFrames "MotionDemo" di Root.tsx.
export const MotionDemo: React.FC = () => {
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence name="Pembuka" durationInFrames={90}>
        <Pembuka />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-bottom" })}
        timing={springTiming({ config: { damping: 200 }, durationInFrames: 20 })}
      />
      <TransitionSeries.Sequence name="Tiga dasar gerak" durationInFrames={120}>
        <TigaGerak />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={wipe({ direction: "from-right" })}
        timing={linearTiming({ durationInFrames: 20 })}
      />
      <TransitionSeries.Sequence name="Banding easing" durationInFrames={120}>
        <BandingEasing />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 15 })}
      />
      <TransitionSeries.Sequence name="Penutup" durationInFrames={90}>
        <Penutup />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
