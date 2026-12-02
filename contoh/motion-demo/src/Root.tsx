import { Composition, Folder } from "remotion";
import { DURASI_LIRIK, LirikSlowDancing } from "./lirik/LirikSlowDancing";
import { MotionDemo } from "./MotionDemo";
import { BandingEasing } from "./scenes/BandingEasing";
import { Pembuka } from "./scenes/Pembuka";
import { Penutup } from "./scenes/Penutup";
import { TigaGerak } from "./scenes/TigaGerak";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MotionDemo"
        component={MotionDemo}
        durationInFrames={365}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="LirikSlowDancing"
        component={LirikSlowDancing}
        durationInFrames={DURASI_LIRIK}
        fps={30}
        width={1080}
        height={1920}
      />
      <Folder name="MotionDemo-Adegan">
        <Composition
          id="Pembuka"
          component={Pembuka}
          durationInFrames={90}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="TigaGerak"
          component={TigaGerak}
          durationInFrames={120}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="BandingEasing"
          component={BandingEasing}
          durationInFrames={120}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Penutup"
          component={Penutup}
          durationInFrames={90}
          fps={30}
          width={1080}
          height={1920}
        />
      </Folder>
    </>
  );
};
