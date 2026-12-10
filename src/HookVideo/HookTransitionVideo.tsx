import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  getRemotionEnvironment,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  TransitionSeries,
  linearTiming,
  springTiming,
} from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";
import { EditorialBackground } from "./EditorialBackground";

export const hookTransitionSchema = z.object({
  locationTag: z.string(),
  cityTag: z.string(),
  subjectLine: z.string(),
  ageNumber: z.string(),
  ageUnit: z.string(),
  impactWord: z.string(),
  causeLine: z.string(),
  perpetratorCount: z.string(),
  perpetratorLine: z.string(),
  accentColor: zColor(),
  secondaryColor: zColor(),
});

export type HookTransitionProps = z.infer<typeof hookTransitionSchema>;

export const HOOK_DEFAULT_PROPS: HookTransitionProps = {
  locationTag: "SMAN 7 MALANG",
  cityTag: "MALANG, JAWA TIMUR",
  subjectLine: "Siswi SMAN 7 Malang,",
  ageNumber: "17",
  ageUnit: "tahun,",
  impactWord: "meninggal",
  causeLine: "setelah diduga dikeroyok",
  perpetratorCount: "empat",
  perpetratorLine: "remaja seusianya.",
  accentColor: "#ef4444",
  secondaryColor: "#f59e0b",
};

// Timing layout: 132 + 126 + 126 + 142 - (16 + 14 + 16) = 480 frames = 16.0s @ 30fps
export const HOOK_FPS = 30;
export const HOOK_DURATION_IN_FRAMES = 480;

const SCENE_1_DURATION = 132;
const TRANSITION_1_DURATION = 16;
const SCENE_2_DURATION = 126;
const TRANSITION_2_DURATION = 14;
const SCENE_3_DURATION = 126;
const TRANSITION_3_DURATION = 16;
const SCENE_4_DURATION = 142;

export const HOOK_SCENE_STARTS = {
  identity: 0,
  impact: SCENE_1_DURATION - TRANSITION_1_DURATION, // 116
  suspects:
    SCENE_1_DURATION -
    TRANSITION_1_DURATION +
    SCENE_2_DURATION -
    TRANSITION_2_DURATION, // 228
  recap:
    SCENE_1_DURATION -
    TRANSITION_1_DURATION +
    SCENE_2_DURATION -
    TRANSITION_2_DURATION +
    SCENE_3_DURATION -
    TRANSITION_3_DURATION, // 338
} as const;

const FONT_FAMILY =
  "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
const MONO_FONT =
  "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

const FONT_SPECS = [
  {
    family: "Plus Jakarta Sans",
    weight: "600",
    file: "fonts/plus-jakarta-sans-latin-600-normal.woff2",
  },
  {
    family: "Plus Jakarta Sans",
    weight: "700",
    file: "fonts/plus-jakarta-sans-latin-700-normal.woff2",
  },
  {
    family: "Plus Jakarta Sans",
    weight: "800",
    file: "fonts/plus-jakarta-sans-latin-800-normal.woff2",
  },
  {
    family: "JetBrains Mono",
    weight: "600",
    file: "fonts/jetbrains-mono-latin-600-normal.woff2",
  },
  {
    family: "JetBrains Mono",
    weight: "700",
    file: "fonts/jetbrains-mono-latin-700-normal.woff2",
  },
  {
    family: "JetBrains Mono",
    weight: "800",
    file: "fonts/jetbrains-mono-latin-800-normal.woff2",
  },
] as const;

let editorialFontsPromise: Promise<void> | null = null;

const loadEditorialFontsOnce = (): Promise<void> => {
  if (editorialFontsPromise) {
    return editorialFontsPromise;
  }

  editorialFontsPromise = (async () => {
    const env = getRemotionEnvironment();
    const useRemotionStatic = env.isRendering || env.isStudio;

    await Promise.all(
      FONT_SPECS.map(async ({ family, weight, file }) => {
        const url = useRemotionStatic ? staticFile(file) : `./public/${file}`;
        try {
          const face = new FontFace(family, `url("${url}") format("woff2")`, {
            weight,
            style: "normal",
            display: "block",
          });
          const loaded = await face.load();
          document.fonts.add(loaded);
        } catch {
          // Fallback to Google Fonts stylesheet in preview if local fetch unavailable
          await document.fonts
            .load(`${weight} 32px '${family}'`)
            .catch(() => undefined);
        }
      }),
    );

    await document.fonts.ready;
  })();

  return editorialFontsPromise;
};

const useEditorialFonts = () => {
  const [handle] = useState(() =>
    typeof window !== "undefined" ? delayRender("Loading editorial fonts") : null,
  );

  useEffect(() => {
    if (handle === null || typeof document === "undefined") {
      return;
    }

    let cancelled = false;
    const finish = () => {
      if (!cancelled) {
        continueRender(handle);
      }
    };

    const timeout = window.setTimeout(finish, 6000);
    void loadEditorialFontsOnce()
      .catch(() => undefined)
      .finally(() => {
        window.clearTimeout(timeout);
        finish();
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [handle]);
};

const formatTimecode = (frame: number, fps: number): string => {
  const totalSeconds = Math.floor(frame / fps);
  const secs = String(totalSeconds).padStart(2, "0");
  const subFrames = String(frame % fps).padStart(2, "0");
  return `00:${secs}:${subFrames}`;
};

/**
 * Persistent global broadcast HUD rendered cleanly above scene transitions
 */
const GlobalEditorialHud: React.FC<{
  readonly accentColor: string;
  readonly secondaryColor: string;
}> = ({ accentColor, secondaryColor }) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const isPortrait = height > width;
  const padX = isPortrait ? 64 : 84;
  const padY = isPortrait ? 84 : 48;
  const pulse = 0.45 + 0.55 * Math.abs(Math.sin(frame / 9));

  const step =
    frame < HOOK_SCENE_STARTS.impact + 8
      ? 1
      : frame < HOOK_SCENE_STARTS.suspects + 7
        ? 2
        : frame < HOOK_SCENE_STARTS.recap + 8
          ? 3
          : 4;

  const stepLabels = [
    "BERITA UTAMA • MALANG",
    "INSIDEN TRAGIS",
    "TERDUGA PELAKU",
    "RINGKASAN KASUS",
  ];

  const activeColor = step === 3 ? secondaryColor : accentColor;
  const progressPct = Math.min(100, Math.max(0, (frame / (durationInFrames - 1)) * 100));

  const segments = [
    { start: 0, end: HOOK_SCENE_STARTS.impact },
    { start: HOOK_SCENE_STARTS.impact, end: HOOK_SCENE_STARTS.suspects },
    { start: HOOK_SCENE_STARTS.suspects, end: HOOK_SCENE_STARTS.recap },
    { start: HOOK_SCENE_STARTS.recap, end: durationInFrames },
  ];

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Subtle broadcast corner reticles */}
      {[
        { top: padY - 18, left: padX - 18, borderTop: true, borderLeft: true },
        { top: padY - 18, right: padX - 18, borderTop: true, borderRight: true },
        { bottom: padY - 18, left: padX - 18, borderBottom: true, borderLeft: true },
        { bottom: padY - 18, right: padX - 18, borderBottom: true, borderRight: true },
      ].map((pos, idx) => (
        <div
          key={idx}
          style={{
            position: "absolute",
            width: 24,
            height: 24,
            top: pos.top,
            bottom: pos.bottom,
            left: pos.left,
            right: pos.right,
            borderTop: pos.borderTop ? "2px solid rgba(255,255,255,0.22)" : undefined,
            borderBottom: pos.borderBottom
              ? "2px solid rgba(255,255,255,0.22)"
              : undefined,
            borderLeft: pos.borderLeft ? "2px solid rgba(255,255,255,0.22)" : undefined,
            borderRight: pos.borderRight
              ? "2px solid rgba(255,255,255,0.22)"
              : undefined,
          }}
        />
      ))}

      {/* Top editorial bar */}
      <div
        style={{
          position: "absolute",
          top: padY,
          left: padX,
          right: padX,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: MONO_FONT,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "10px 22px",
            borderRadius: 999,
            background: "rgba(9, 11, 18, 0.78)",
            border: "1px solid rgba(255,255,255,0.16)",
            boxShadow: "0 10px 28px rgba(0,0,0,0.35)",
          }}
        >
          <span
            style={{
              width: 11,
              height: 11,
              borderRadius: "50%",
              background: activeColor,
              opacity: pulse,
              boxShadow: `0 0 14px ${activeColor}`,
            }}
          />
          <span
            style={{
              fontSize: isPortrait ? 20 : 18,
              fontWeight: 700,
              letterSpacing: "0.09em",
              color: "#f8fafc",
            }}
          >
            {stepLabels[step - 1]}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "10px 18px",
            borderRadius: 999,
            background: "rgba(9, 11, 18, 0.68)",
            border: "1px solid rgba(255,255,255,0.12)",
            fontSize: isPortrait ? 19 : 17,
            fontWeight: 700,
            letterSpacing: "0.06em",
            color: "#cbd5e1",
          }}
        >
          <span>{formatTimecode(frame, fps)}</span>
          <span style={{ color: "rgba(255,255,255,0.28)" }}>|</span>
          <span style={{ color: "#ffffff" }}>0{step} / 04</span>
        </div>
      </div>

      {/* Bottom 4-segment progress track */}
      <div
        style={{
          position: "absolute",
          bottom: padY,
          left: padX,
          right: padX,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: MONO_FONT,
            fontSize: isPortrait ? 17 : 15,
            fontWeight: 600,
            letterSpacing: "0.08em",
            color: "rgba(203, 213, 225, 0.65)",
          }}
        >
          <span>HOOK TRANSISI • 16 DETIK</span>
          <span>{Math.round(progressPct)}%</span>
        </div>

        <div
          style={{
            display: "flex",
            gap: 10,
            width: "100%",
          }}
        >
          {segments.map((seg, idx) => {
            const fill = interpolate(frame, [seg.start, seg.end], [0, 100], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  height: 6,
                  borderRadius: 99,
                  background: "rgba(255,255,255,0.13)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${fill}%`,
                    height: "100%",
                    borderRadius: 99,
                    background: `linear-gradient(90deg, ${accentColor}, ${secondaryColor})`,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * SCENE 1 (0.0s - 4.4s): Subject & Age Identity
 * "Siswi SMAN 7 Malang, 17 tahun,"
 */
const SceneIdentity: React.FC<HookTransitionProps> = ({
  locationTag,
  cityTag,
  subjectLine,
  ageNumber,
  ageUnit,
  accentColor,
  secondaryColor,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const isPortrait = height > width;

  const flashOpacity = interpolate(frame, [0, 9], [0.75, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cameraScale = interpolate(frame, [0, durationInFrames], [1.0, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const tagSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 18, stiffness: 175 },
  });
  const subjectSpring = spring({
    frame: Math.max(0, frame - 16),
    fps,
    config: { damping: 16, stiffness: 155 },
  });
  const ageCardSpring = spring({
    frame: Math.max(0, frame - 44),
    fps,
    config: { damping: 14, stiffness: 170 },
  });
  const ruleProgress = interpolate(frame, [12, 42], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Animated heartbeat / flatline ECG stroke
  const ecgDraw = interpolate(frame, [52, 118], [520, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY }}>
      <EditorialBackground
        accentColor={accentColor}
        secondaryColor={secondaryColor}
        variant="identity"
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isPortrait ? "200px 72px" : "130px 140px",
          transform: `scale(${cameraScale})`,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: isPortrait ? 940 : 1480,
            display: "flex",
            flexDirection: "column",
            gap: isPortrait ? 34 : 26,
          }}
        >
          {/* Location Badges */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 14,
              opacity: tagSpring,
              transform: `translateY(${interpolate(tagSpring, [0, 1], [24, 0])}px)`,
            }}
          >
            <div
              style={{
                padding: "11px 24px",
                borderRadius: 10,
                background: accentColor,
                color: "#ffffff",
                fontSize: isPortrait ? 24 : 21,
                fontWeight: 800,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                boxShadow: `0 12px 30px ${accentColor}66`,
              }}
            >
              {locationTag}
            </div>
            <div
              style={{
                padding: "11px 22px",
                borderRadius: 10,
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.18)",
                color: "#e2e8f0",
                fontFamily: MONO_FONT,
                fontSize: isPortrait ? 21 : 19,
                fontWeight: 700,
                letterSpacing: "0.06em",
              }}
            >
              {cityTag}
            </div>
          </div>

          {/* Animated editorial accent rule */}
          <div
            style={{
              width: `${ruleProgress}%`,
              maxWidth: isPortrait ? 320 : 420,
              height: 4,
              borderRadius: 99,
              background: `linear-gradient(90deg, ${accentColor}, ${secondaryColor})`,
            }}
          />

          {/* "Siswi SMAN 7 Malang," with masked clip reveal */}
          <div style={{ overflow: "hidden", paddingBottom: 8 }}>
            <div
              style={{
                fontSize: isPortrait ? 92 : 88,
                fontWeight: 800,
                lineHeight: 1.08,
                letterSpacing: "-0.035em",
                color: "#ffffff",
                opacity: subjectSpring,
                transform: `translateY(${interpolate(subjectSpring, [0, 1], [90, 0])}px)`,
              }}
            >
              {subjectLine}
            </div>
          </div>

          {/* Dramatic Age Callout: "17 tahun," */}
          <div
            style={{
              display: "flex",
              flexDirection: isPortrait ? "column" : "row",
              alignItems: isPortrait ? "flex-start" : "center",
              justifyContent: "space-between",
              gap: isPortrait ? 26 : 40,
              padding: isPortrait ? "34px 36px" : "28px 40px",
              borderRadius: 28,
              background:
                "linear-gradient(145deg, rgba(239, 68, 68, 0.16) 0%, rgba(15, 23, 42, 0.84) 68%)",
              border: `1.5px solid ${accentColor}88`,
              boxShadow: `0 26px 64px rgba(0,0,0,0.48), 0 0 40px ${accentColor}26`,
              opacity: ageCardSpring,
              transform: `translateY(${interpolate(ageCardSpring, [0, 1], [48, 0])}px) scale(${interpolate(ageCardSpring, [0, 1], [0.94, 1])})`,
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
              <span
                style={{
                  fontSize: isPortrait ? 132 : 124,
                  fontWeight: 800,
                  lineHeight: 0.92,
                  letterSpacing: "-0.05em",
                  color: "#fca5a5",
                  textShadow: `0 0 42px ${accentColor}66`,
                }}
              >
                {ageNumber}
              </span>
              <span
                style={{
                  fontSize: isPortrait ? 76 : 72,
                  fontWeight: 800,
                  lineHeight: 1.0,
                  letterSpacing: "-0.03em",
                  color: "#ffffff",
                }}
              >
                {ageUnit}
              </span>
            </div>

            {/* Subtle pulse-to-flatline visual motif */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 10,
                width: isPortrait ? "100%" : 420,
              }}
            >
              <svg
                width="100%"
                height={isPortrait ? 70 : 64}
                viewBox="0 0 420 70"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M 0 38 L 75 38 L 95 14 L 116 62 L 138 22 L 154 38 L 210 38 L 228 24 L 244 50 L 258 38 L 420 38"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 0 38 L 75 38 L 95 14 L 116 62 L 138 22 L 154 38 L 210 38 L 228 24 L 244 50 L 258 38 L 420 38"
                  stroke={accentColor}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="520"
                  strokeDashoffset={ecgDraw}
                />
              </svg>
              <div
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: isPortrait ? 19 : 17,
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  color: "#fca5a5",
                }}
              >
                PELAJAR • USIA REMAJA
              </div>
            </div>
          </div>
        </div>
      </AbsoluteFill>

      {/* Opening flash */}
      <AbsoluteFill
        style={{
          background: "#ffffff",
          opacity: flashOpacity,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * SCENE 2 (3.9s - 8.1s): The Shock Impact
 * "meninggal setelah diduga dikeroyok"
 */
const SceneImpact: React.FC<HookTransitionProps> = ({
  impactWord,
  causeLine,
  accentColor,
  secondaryColor,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const isPortrait = height > width;

  const cameraScale = interpolate(frame, [0, durationInFrames], [1.0, 1.055], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Dramatic hit on "meninggal"
  const impactSpring = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 12, stiffness: 210 },
  });

  // Crimson sweep bar behind "meninggal"
  const highlightWidth = interpolate(frame, [14, 34], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Micro-shake on impact (frames 10..20)
  const shakeX =
    frame >= 10 && frame <= 20
      ? Math.sin((frame - 10) * 2.8) *
        interpolate(frame, [10, 20], [11, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Crimson flash pulse on impact
  const impactFlash = interpolate(frame, [10, 13, 24], [0, 0.24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Vertical divider growth
  const dividerHeight = interpolate(frame, [38, 60], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Word-by-word reveal for "setelah diduga dikeroyok"
  const causeWords = causeLine.trim().split(/\s+/);

  // Underline sweep under final word ("dikeroyok")
  const underlineWidth = interpolate(frame, [74, 100], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY }}>
      <EditorialBackground
        accentColor={accentColor}
        secondaryColor={secondaryColor}
        variant="impact"
      />

      {/* Dramatic crimson spotlight shaft */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          width: isPortrait ? 680 : 960,
          height: "100%",
          transform: "translateX(-50%)",
          background: `radial-gradient(ellipse at 50% 44%, ${accentColor}30 0%, transparent 68%)`,
          pointerEvents: "none",
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isPortrait ? "200px 72px" : "130px 140px",
          transform: `scale(${cameraScale}) translateX(${shakeX}px)`,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: isPortrait ? 940 : 1480,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: isPortrait ? 44 : 34,
          }}
        >
          {/* Huge crimson-backed "meninggal" */}
          <div
            style={{
              position: "relative",
              display: "inline-block",
              padding: isPortrait ? "16px 34px 20px" : "14px 36px 18px",
              opacity: impactSpring,
              transform: `scale(${interpolate(impactSpring, [0, 1], [1.22, 1])})`,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                width: `${highlightWidth}%`,
                borderRadius: 18,
                background: `linear-gradient(90deg, ${accentColor} 0%, #b91c1c 100%)`,
                boxShadow: `0 22px 58px ${accentColor}66`,
              }}
            />
            <span
              style={{
                position: "relative",
                fontSize: isPortrait ? 116 : 114,
                fontWeight: 800,
                lineHeight: 1.0,
                letterSpacing: "-0.04em",
                color: "#ffffff",
              }}
            >
              {impactWord}
            </span>
          </div>

          {/* Left-bordered editorial block for "setelah diduga dikeroyok" */}
          <div
            style={{
              display: "flex",
              alignItems: "stretch",
              gap: isPortrait ? 28 : 34,
              width: "100%",
            }}
          >
            <div
              style={{
                width: 8,
                borderRadius: 99,
                background: "rgba(255,255,255,0.12)",
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: `${dividerHeight}%`,
                  background: `linear-gradient(180deg, ${accentColor}, ${secondaryColor})`,
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                columnGap: isPortrait ? 22 : 26,
                rowGap: isPortrait ? 14 : 10,
                alignItems: "baseline",
              }}
            >
              {causeWords.map((word, idx) => {
                const isLast = idx === causeWords.length - 1;
                const wordSpring = spring({
                  frame: Math.max(0, frame - (44 + idx * 12)),
                  fps,
                  config: { damping: 16, stiffness: 165 },
                });

                return (
                  <div
                    key={`${word}-${idx}`}
                    style={{
                      position: "relative",
                      overflow: "hidden",
                      paddingBottom: isLast ? 14 : 6,
                    }}
                  >
                    <span
                      style={{
                        display: "inline-block",
                        fontSize: isPortrait ? 80 : 78,
                        fontWeight: isLast ? 800 : 700,
                        lineHeight: 1.12,
                        letterSpacing: "-0.03em",
                        color: isLast ? "#ffffff" : "#cbd5e1",
                        opacity: wordSpring,
                        transform: `translateY(${interpolate(wordSpring, [0, 1], [68, 0])}px)`,
                      }}
                    >
                      {word}
                    </span>

                    {isLast && (
                      <div
                        style={{
                          position: "absolute",
                          left: 0,
                          bottom: 2,
                          height: 7,
                          width: `${underlineWidth}%`,
                          borderRadius: 99,
                          background: `linear-gradient(90deg, ${accentColor}, ${secondaryColor})`,
                          boxShadow: `0 0 20px ${accentColor}77`,
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </AbsoluteFill>

      {/* Crimson impact flash */}
      <AbsoluteFill
        style={{
          background: accentColor,
          opacity: impactFlash,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * SCENE 3 (7.6s - 11.8s): The Four Perpetrators
 * "empat remaja seusianya."
 */
const ScenePerpetrators: React.FC<HookTransitionProps> = ({
  perpetratorCount,
  perpetratorLine,
  accentColor,
  secondaryColor,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const isPortrait = height > width;

  const cameraScale = interpolate(frame, [0, durationInFrames], [1.0, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const countSpring = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 14, stiffness: 185 },
  });
  const lineSpring = spring({
    frame: Math.max(0, frame - 26),
    fps,
    config: { damping: 16, stiffness: 160 },
  });
  const connectorProgress = interpolate(frame, [28, 72], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const accentUnderline = interpolate(frame, [46, 76], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const nodes = [0, 1, 2, 3];

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY }}>
      <EditorialBackground
        accentColor={accentColor}
        secondaryColor={secondaryColor}
        variant="suspects"
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isPortrait ? "200px 68px" : "130px 140px",
          transform: `scale(${cameraScale})`,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: isPortrait ? 940 : 1480,
            display: "flex",
            flexDirection: "column",
            gap: isPortrait ? 44 : 34,
          }}
        >
          {/* 4-Suspect Silhouette Node Matrix */}
          <div style={{ position: "relative", width: "100%" }}>
            {/* Connecting horizontal pulse line */}
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "10%",
                right: "10%",
                height: 3,
                background: "rgba(255,255,255,0.1)",
                transform: "translateY(-50%)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${connectorProgress}%`,
                  height: "100%",
                  background: `linear-gradient(90deg, ${accentColor}, ${secondaryColor})`,
                }}
              />
            </div>

            <div
              style={{
                position: "relative",
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: isPortrait ? 18 : 26,
              }}
            >
              {nodes.map((idx) => {
                const nodeSpring = spring({
                  frame: Math.max(0, frame - (16 + idx * 10)),
                  fps,
                  config: { damping: 13, stiffness: 195 },
                });
                const isAmber = idx % 2 === 1;
                const borderCol = isAmber ? secondaryColor : accentColor;

                return (
                  <div
                    key={idx}
                    style={{
                      borderRadius: 24,
                      padding: isPortrait ? "28px 14px" : "30px 20px",
                      background:
                        "linear-gradient(160deg, rgba(255,255,255,0.09) 0%, rgba(15, 23, 42, 0.88) 70%)",
                      border: `2px solid ${borderCol}`,
                      boxShadow: `0 20px 44px rgba(0,0,0,0.48), 0 0 28px ${borderCol}33`,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 14,
                      opacity: nodeSpring,
                      transform: `translateY(${interpolate(nodeSpring, [0, 1], [44, 0])}px) scale(${interpolate(nodeSpring, [0, 1], [0.84, 1])})`,
                    }}
                  >
                    <div
                      style={{
                        width: isPortrait ? 76 : 72,
                        height: isPortrait ? 76 : 72,
                        borderRadius: "50%",
                        background: isAmber
                          ? "rgba(245, 158, 11, 0.18)"
                          : "rgba(239, 68, 68, 0.2)",
                        border: `2px solid ${borderCol}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <svg
                        width={isPortrait ? 38 : 36}
                        height={isPortrait ? 38 : 36}
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <circle
                          cx="12"
                          cy="8"
                          r="4"
                          fill={isAmber ? "#fde68a" : "#fca5a5"}
                        />
                        <path
                          d="M4.5 20.5c0-4 3.3-6.5 7.5-6.5s7.5 2.5 7.5 6.5"
                          stroke={isAmber ? "#fde68a" : "#fca5a5"}
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                    <div
                      style={{
                        fontFamily: MONO_FONT,
                        fontSize: isPortrait ? 22 : 20,
                        fontWeight: 800,
                        letterSpacing: "0.08em",
                        color: isAmber ? "#fde68a" : "#fecaca",
                      }}
                    >
                      0{idx + 1}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Headline: "empat remaja seusianya." */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: isPortrait ? 16 : 12,
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "baseline",
                columnGap: 24,
                rowGap: 10,
              }}
            >
              <span
                style={{
                  fontSize: isPortrait ? 104 : 100,
                  fontWeight: 800,
                  lineHeight: 1.02,
                  letterSpacing: "-0.04em",
                  color: secondaryColor,
                  textShadow: `0 0 42px ${secondaryColor}44`,
                  opacity: countSpring,
                  transform: `translateY(${interpolate(countSpring, [0, 1], [54, 0])}px)`,
                }}
              >
                {perpetratorCount}
              </span>

              <span
                style={{
                  position: "relative",
                  display: "inline-block",
                  paddingBottom: 12,
                  fontSize: isPortrait ? 88 : 88,
                  fontWeight: 800,
                  lineHeight: 1.06,
                  letterSpacing: "-0.035em",
                  color: "#ffffff",
                  opacity: lineSpring,
                  transform: `translateY(${interpolate(lineSpring, [0, 1], [54, 0])}px)`,
                }}
              >
                {perpetratorLine}
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    bottom: 0,
                    width: `${accentUnderline}%`,
                    height: 7,
                    borderRadius: 99,
                    background: `linear-gradient(90deg, ${secondaryColor}, ${accentColor})`,
                  }}
                />
              </span>
            </div>

            <div
              style={{
                fontFamily: MONO_FONT,
                fontSize: isPortrait ? 22 : 20,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: "#94a3b8",
                opacity: interpolate(frame, [52, 70], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            >
              4 TERDUGA PELAKU • USIA SEBAYA
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * SCENE 4 (11.3s - 16.0s): Full Redaksi Lock-Up + Cut-Ready Hook Outro Transition
 * "Siswi SMAN 7 Malang, 17 tahun, meninggal setelah diduga dikeroyok empat remaja seusianya."
 */
const SceneFullRecap: React.FC<HookTransitionProps> = ({
  locationTag,
  subjectLine,
  ageNumber,
  ageUnit,
  impactWord,
  causeLine,
  perpetratorCount,
  perpetratorLine,
  accentColor,
  secondaryColor,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const isPortrait = height > width;

  const cardSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 16, stiffness: 155 },
  });

  // Closing tension zoom into the cut
  const closingZoom = interpolate(
    frame,
    [76, durationInFrames],
    [1.0, 1.07],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  // Subtle sequential emphasis sweep across the full sentence
  const p1Highlight = interpolate(frame, [12, 24], [0.55, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p2Highlight = interpolate(frame, [30, 44], [0.4, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p3Highlight = interpolate(frame, [52, 68], [0.4, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pillFill = interpolate(frame, [34, 52], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Cut-ready outro shutter flash (final 10 frames)
  const outroFlash = interpolate(
    frame,
    [durationInFrames - 10, durationInFrames - 2, durationInFrames],
    [0, 0.72, 0.95],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  // Subtle horizontal pulse arrow for transition cue into main video
  const arrowDrift = Math.sin(frame / 6) * 8;

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY }}>
      <EditorialBackground
        accentColor={accentColor}
        secondaryColor={secondaryColor}
        variant="recap"
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isPortrait ? "190px 62px" : "120px 120px",
          transform: `scale(${closingZoom})`,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: isPortrait ? 956 : 1560,
            borderRadius: 34,
            padding: isPortrait ? "54px 48px" : "56px 64px",
            background:
              "linear-gradient(155deg, rgba(15, 23, 42, 0.88) 0%, rgba(9, 10, 16, 0.94) 100%)",
            border: "1.5px solid rgba(255,255,255,0.16)",
            boxShadow: `0 34px 90px rgba(0,0,0,0.68), 0 0 60px ${accentColor}24`,
            position: "relative",
            overflow: "hidden",
            opacity: cardSpring,
            transform: `translateY(${interpolate(cardSpring, [0, 1], [44, 0])}px) scale(${interpolate(cardSpring, [0, 1], [0.94, 1])})`,
            display: "flex",
            flexDirection: "column",
            gap: isPortrait ? 34 : 28,
          }}
        >
          {/* Left crimson editorial accent bar */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: 10,
              background: `linear-gradient(180deg, ${accentColor} 0%, ${secondaryColor} 100%)`,
            }}
          />

          {/* Top eyebrow inside card */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                padding: "9px 20px",
                borderRadius: 999,
                background: "rgba(239, 68, 68, 0.18)",
                border: `1px solid ${accentColor}99`,
                fontFamily: MONO_FONT,
                fontSize: isPortrait ? 20 : 18,
                fontWeight: 800,
                letterSpacing: "0.08em",
                color: "#fecaca",
              }}
            >
              {locationTag} • {ageNumber} {ageUnit.replace(/,$/, "").toUpperCase()}
            </div>

            <div
              style={{
                fontFamily: MONO_FONT,
                fontSize: isPortrait ? 19 : 17,
                fontWeight: 700,
                color: "#94a3b8",
                letterSpacing: "0.08em",
              }}
            >
              SOROTAN
            </div>
          </div>

          {/* Complete exact redaksi lock-up */}
          <div
            style={{
              fontSize: isPortrait ? 64 : 62,
              fontWeight: 800,
              lineHeight: 1.24,
              letterSpacing: "-0.028em",
              color: "#ffffff",
            }}
          >
            <span style={{ opacity: p1Highlight }}>
              {subjectLine}{" "}
              <span style={{ color: "#fca5a5", whiteSpace: "nowrap" }}>
                {ageNumber} {ageUnit}
              </span>{" "}
            </span>
            <span
              style={{
                position: "relative",
                display: "inline-block",
                padding: "2px 18px 6px",
                margin: "0 4px",
                opacity: p2Highlight,
              }}
            >
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  width: `${pillFill}%`,
                  borderRadius: 12,
                  background: `linear-gradient(90deg, ${accentColor}, #b91c1c)`,
                  zIndex: 0,
                }}
              />
              <span style={{ position: "relative", zIndex: 1, color: "#ffffff" }}>
                {impactWord}
              </span>
            </span>{" "}
            <span style={{ opacity: p2Highlight, color: "#e2e8f0", fontWeight: 700 }}>
              {causeLine}{" "}
            </span>
            <span
              style={{
                opacity: p3Highlight,
                color: "#fde68a",
                borderBottom: `5px solid ${secondaryColor}`,
                paddingBottom: 3,
              }}
            >
              {perpetratorCount} {perpetratorLine}
            </span>
          </div>

          {/* Transition-ready bottom divider & cue */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: 22,
              borderTop: "1px solid rgba(255,255,255,0.12)",
              fontFamily: MONO_FONT,
              fontSize: isPortrait ? 20 : 18,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#cbd5e1",
            }}
          >
            <span>BERLANJUT KE PEMBAHASAN</span>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                color: secondaryColor,
                transform: `translateX(${arrowDrift}px)`,
              }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 12h14m0 0l-6-6m6 6l-6 6"
                  stroke={secondaryColor}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </AbsoluteFill>

      {/* Cut-ready outro flash transition */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 50%, #ffffff 0%, ${accentColor} 100%)`,
          opacity: outroFlash,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

export const HookTransitionVideo: React.FC<HookTransitionProps> = (props) => {
  useEditorialFonts();

  return (
    <AbsoluteFill style={{ background: "#050508" }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={SCENE_1_DURATION}>
          <SceneIdentity {...props} />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={springTiming({
            config: { damping: 200 },
            durationInFrames: TRANSITION_1_DURATION,
          })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_2_DURATION}>
          <SceneImpact {...props} />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: "from-left" })}
          timing={linearTiming({ durationInFrames: TRANSITION_2_DURATION })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_3_DURATION}>
          <ScenePerpetrators {...props} />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={springTiming({
            config: { damping: 200 },
            durationInFrames: TRANSITION_3_DURATION,
          })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_4_DURATION}>
          <SceneFullRecap {...props} />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <GlobalEditorialHud
        accentColor={props.accentColor}
        secondaryColor={props.secondaryColor}
      />
    </AbsoluteFill>
  );
};
