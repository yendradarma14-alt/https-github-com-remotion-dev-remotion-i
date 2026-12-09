import { Composition, Folder } from "remotion";
import { HelloWorld } from "./HelloWorld";
import { Logo } from "./HelloWorld/Logo";
import { Title } from "./HelloWorld/Title";
import { SignInVideo, signInSchema } from "./SignIn/SignInVideo";
import {
  HOOK_DURATION_IN_FRAMES,
  HookTransitionVideo,
  hookTransitionSchema,
} from "./HookVideo/HookTransitionVideo";

const hookDefaultProps = {
  locationTag: "SMAN 7 MALANG",
  ageTag: "USIA 17 TAHUN",
  openingLine1: "Siswi SMAN 7 Malang,",
  openingLine2: "17 tahun,",
  openingHighlight: "meninggal",
  openingRest: "setelah diduga dikeroyok",
  openingEnding: "empat remaja seusianya.",
  socialLead:
    "Banyak yang bilang di kolom komentar, berita yang tersebar pada media sosial:",
  quoteLeft: "‘Hukum mati aja!’",
  quoteRight: "‘Paling cuma dipulangkan ke orang tua.’",
  accentColor: "#ef4444",
  secondaryColor: "#f59e0b",
};

// Each <Composition> is an entry in the sidebar!

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HookVertikal"
        component={HookTransitionVideo}
        durationInFrames={HOOK_DURATION_IN_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        schema={hookTransitionSchema}
        defaultProps={hookDefaultProps}
      />
      <Composition
        id="HookLandscape"
        component={HookTransitionVideo}
        durationInFrames={HOOK_DURATION_IN_FRAMES}
        fps={30}
        width={1920}
        height={1080}
        schema={hookTransitionSchema}
        defaultProps={hookDefaultProps}
      />
      <Composition
        id="SignIn"
        component={SignInVideo}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
        schema={signInSchema}
        defaultProps={{
          brandName: "Remotion Studio",
          headline: "Welcome back",
          subtitle: "Sign in to continue creating videos",
          email: "alex@remotion.dev",
          accentColor: "#6366f1",
          secondaryColor: "#22d3ee",
        }}
      />
      <Folder name="Elements">
        <Composition
          id="Logo"
          component={Logo}
          durationInFrames={150}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            logoColor1: "#91EAE4",
            logoColor2: "#86A8E7",
          }}
        />
        <Composition
          id="Title"
          component={Title}
          durationInFrames={115}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            titleText: "Welcome to Remotion",
            titleColor: "#000000",
          }}
        />
      </Folder>
      <Composition
        // You can take the "id" to render a video:
        // bunx remotion render HelloWorld
        id="HelloWorld"
        component={HelloWorld}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        // You can override these props for each render:
        // https://www.remotion.dev/docs/parametrized-rendering
        defaultProps={{
          titleText: "Welcome to Remotion",
          titleColor: "#000000",
        }}
      />

    </>
  );
};
