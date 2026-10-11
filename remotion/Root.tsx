import { Composition } from "remotion";
import { loadFont as loadSora } from "@remotion/google-fonts/Sora";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { PurviIntro, T, introFrames } from "./PurviIntro";

// On the website these come from next/font; in the Studio we load them by family name.
loadSora("normal", { weights: ["400", "600"], subsets: ["latin"] });
loadMono("normal", { weights: ["400", "600"], subsets: ["latin"] });

/**
 * Remotion Studio: `npm run motion`.
 * - PurviIntro / PurviIntroVertical: the film cut with an end card, for LinkedIn, Instagram and decks.
 * - PurviIntroWeb: the cut that plays on the site. Its ending is transparent (the page shows through
 *   the logo's ring), so in the Studio the last second shows the checkerboard.
 */
export const RemotionRoot = () => (
  <>
    <Composition
      id="PurviIntro"
      component={PurviIntro}
      durationInFrames={introFrames("film")}
      fps={T.fps}
      width={1920}
      height={1080}
      defaultProps={{ variant: "film" as const }}
    />
    <Composition
      id="PurviIntroVertical"
      component={PurviIntro}
      durationInFrames={introFrames("film")}
      fps={T.fps}
      width={1080}
      height={1920}
      defaultProps={{ variant: "film" as const }}
    />
    <Composition
      id="PurviIntroWeb"
      component={PurviIntro}
      durationInFrames={introFrames("web")}
      fps={T.fps}
      width={1920}
      height={1080}
      defaultProps={{ variant: "web" as const }}
    />
  </>
);
