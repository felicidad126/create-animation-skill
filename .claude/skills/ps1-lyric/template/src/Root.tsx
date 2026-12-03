import { Composition } from "remotion";
import { DURASI_VIDEO, FPS, LirikTerminal } from "./LirikTerminal";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="LirikTerminal"
      component={LirikTerminal}
      durationInFrames={DURASI_VIDEO}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
