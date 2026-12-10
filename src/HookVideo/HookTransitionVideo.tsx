import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  interpolate,
  spring,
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
  ageTag: z.string(),
  openingLine1: z.string(),
  openingLine2: z.string(),
  openingHighlight: z.string(),
  openingRest: z.string(),
  openingEnding: z.string(),
  socialLead: z.string(),
  quoteLeft: z.string(),
  quoteRight: z.string(),
  accentColor: zColor(),
  secondaryColor: zColor(),
});

export type HookTransitionProps = z.infer<typeof hookTransitionSchema>;

const FONT_FAMILY =
  "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
const MONO_FONT =
  "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800;900&display=swap";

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

    const existing = document.querySelector<HTMLLinkElement>(
      'link[data-editorial-fonts="true"]',
    );

    const waitFonts = () => {
      const timeout = window.setTimeout(finish, 4000);
      void document.fonts.ready.then(() => {
        window.clearTimeout(timeout);
        finish();
      });
    };

    if (existing) {
      waitFonts();
    } else {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = GOOGLE_FONTS_URL;
      link.dataset.editorialFonts = "true";
      link.onload = waitFonts;
      link.onerror = finish;
      document.head.appendChild(link);
    }

    return () => {
      cancelled = true;
    };
  }, [handle]);
};

/**
 * Shared top/bottom editorial chrome (timecode, corner brackets, progress)
 */
const EditorialFrameChrome: React.FC<{
  readonly tag: string;
  readonly accentColor: string;
  readonly step: number;
  readonly totalSteps: number;
  readonly progress: number;
}> = ({ tag, accentColor, step, totalSteps, progress }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isPortrait = height > width;
  const padX = isPortrait ? 64 : 84;
  const padY = isPortrait ? 86 : 52;
  const pulse = 0.45 + 0.55 * Math.abs(Math.sin(frame / 9));

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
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
            padding: "10px 20px",
            borderRadius: 999,
            background: "rgba(15, 23, 42, 0.72)",
            border: "1px solid rgba(255,255,255,0.14)",
          }}
        >
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: accentColor,
              opacity: pulse,
              boxShadow: `0 0 14px ${accentColor}`,
            }}
          />
          <span
            style={{
              fontSize: isPortrait ? 20 : 18,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "#f8fafc",
            }}
          >
            {tag}
          </span>
        </div>

        <div
          style={{
            fontSize: isPortrait ? 20 : 18,
            fontWeight: 600,
            letterSpacing: "0.08em",
            color: "rgba(226, 232, 240, 0.72)",
          }}
        >
          0{step} / 0{totalSteps}
        </div>
      </div>

      {/* Bottom progress track */}
      <div
        style={{
          position: "absolute",
          bottom: isPortrait ? 88 : 48,
          left: padX,
          right: padX,
          height: 5,
          borderRadius: 99,
          background: "rgba(255,255,255,0.12)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${Math.min(100, Math.max(0, progress * 100))}%`,
            height: "100%",
            borderRadius: 99,
            background: `linear-gradient(90deg, ${accentColor}, #f59e0b)`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/**
 * SCENE 1: Breaking Case Headline Reveal
 * "Siswi SMAN 7 Malang, 17 tahun, meninggal setelah diduga dikeroyok empat remaja seusianya."
 */
const SceneBreakingCase: React.FC<HookTransitionProps> = ({
  locationTag,
  ageTag,
  openingLine1,
  openingLine2,
  openingHighlight,
  openingRest,
  openingEnding,
  accentColor,
  secondaryColor,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const isPortrait = height > width;

  // Opening camera flash & subtle push-in
  const flashOpacity = interpolate(frame, [0, 8], [0.7, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cameraScale = interpolate(frame, [0, durationInFrames], [1.0, 1.045], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Staggered spring reveals
  const badgeSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 18, stiffness: 180 },
  });
  const line1Spring = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 16, stiffness: 160 },
  });
  const line2Spring = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 15, stiffness: 170 },
  });
  const impactSpring = spring({
    frame: Math.max(0, frame - 38),
    fps,
    config: { damping: 13, stiffness: 190 },
  });
  const restSpring = spring({
    frame: Math.max(0, frame - 52),
    fps,
    config: { damping: 16, stiffness: 155 },
  });
  const endingSpring = spring({
    frame: Math.max(0, frame - 66),
    fps,
    config: { damping: 15, stiffness: 150 },
  });

  // Red highlighter bar sweep behind "meninggal"
  const highlightWidth = interpolate(frame, [42, 62], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Impact micro-shake on frame 38-45
  const impactShake =
    frame >= 38 && frame <= 46
      ? Math.sin((frame - 38) * 2.6) *
        interpolate(frame, [38, 46], [8, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // 4 perpetrator indicator dots lighting up sequentially
  const dots = [0, 1, 2, 3];

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY }}>
      <EditorialBackground
        accentColor={accentColor}
        secondaryColor={secondaryColor}
        variant="breaking"
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isPortrait ? "180px 72px" : "120px 130px",
          transform: `scale(${cameraScale}) translateX(${impactShake}px)`,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: isPortrait ? 940 : 1480,
            display: "flex",
            flexDirection: "column",
            gap: isPortrait ? 28 : 22,
          }}
        >
          {/* Metadata Tags */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 14,
              opacity: badgeSpring,
              transform: `translateY(${interpolate(badgeSpring, [0, 1], [24, 0])}px)`,
            }}
          >
            <div
              style={{
                padding: "10px 22px",
                borderRadius: 10,
                background: accentColor,
                color: "#ffffff",
                fontSize: isPortrait ? 24 : 21,
                fontWeight: 800,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                boxShadow: `0 10px 28px ${accentColor}66`,
              }}
            >
              {locationTag}
            </div>
            <div
              style={{
                padding: "10px 22px",
                borderRadius: 10,
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.18)",
                color: "#e2e8f0",
                fontSize: isPortrait ? 24 : 21,
                fontWeight: 700,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              {ageTag}
            </div>
          </div>

          {/* Primary Headline Block */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: isPortrait ? 14 : 10,
            }}
          >
            {/* "Siswi SMAN 7 Malang," + "17 tahun," */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "baseline",
                columnGap: 18,
                rowGap: 6,
              }}
            >
              <span
                style={{
                  fontSize: isPortrait ? 78 : 74,
                  fontWeight: 900,
                  lineHeight: 1.08,
                  letterSpacing: "-0.03em",
                  color: "#ffffff",
                  opacity: line1Spring,
                  transform: `translateY(${interpolate(line1Spring, [0, 1], [38, 0])}px)`,
                }}
              >
                {openingLine1}
              </span>
              <span
                style={{
                  fontSize: isPortrait ? 78 : 74,
                  fontWeight: 900,
                  lineHeight: 1.08,
                  letterSpacing: "-0.03em",
                  color: "#fca5a5",
                  opacity: line2Spring,
                  transform: `translateY(${interpolate(line2Spring, [0, 1], [38, 0])}px)`,
                }}
              >
                {openingLine2}
              </span>
            </div>

            {/* "meninggal" with animated crimson highlighter sweep */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 20,
                marginTop: isPortrait ? 12 : 8,
              }}
            >
              <span
                style={{
                  position: "relative",
                  display: "inline-block",
                  padding: isPortrait ? "8px 24px 12px" : "6px 22px 10px",
                  fontSize: isPortrait ? 86 : 80,
                  fontWeight: 900,
                  lineHeight: 1.04,
                  letterSpacing: "-0.035em",
                  color: "#ffffff",
                  opacity: impactSpring,
                  transform: `scale(${interpolate(impactSpring, [0, 1], [1.14, 1])})`,
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: `${highlightWidth}%`,
                    background: `linear-gradient(90deg, ${accentColor}, #b91c1c)`,
                    borderRadius: 14,
                    zIndex: -1,
                    boxShadow: `0 16px 40px ${accentColor}55`,
                  }}
                />
                {openingHighlight}
              </span>

              <span
                style={{
                  fontSize: isPortrait ? 66 : 64,
                  fontWeight: 700,
                  lineHeight: 1.15,
                  letterSpacing: "-0.025em",
                  color: "#e2e8f0",
                  opacity: restSpring,
                  transform: `translateY(${interpolate(restSpring, [0, 1], [32, 0])}px)`,
                }}
              >
                {openingRest}
              </span>
            </div>

            {/* "empat remaja seusianya." */}
            <div
              style={{
                marginTop: isPortrait ? 8 : 4,
                opacity: endingSpring,
                transform: `translateY(${interpolate(endingSpring, [0, 1], [34, 0])}px)`,
              }}
            >
              <span
                style={{
                  fontSize: isPortrait ? 72 : 68,
                  fontWeight: 900,
                  lineHeight: 1.12,
                  letterSpacing: "-0.03em",
                  color: "#ffffff",
                  borderBottom: `6px solid ${secondaryColor}`,
                  paddingBottom: 6,
                }}
              >
                {openingEnding}
              </span>
            </div>
          </div>

          {/* 4-dot visual emphasis card */}
          <div
            style={{
              marginTop: isPortrait ? 34 : 20,
              display: "flex",
              alignItems: "center",
              gap: 18,
              opacity: interpolate(frame, [72, 86], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <div style={{ display: "flex", gap: 12 }}>
              {dots.map((i) => {
                const dotScale = spring({
                  frame: Math.max(0, frame - (76 + i * 6)),
                  fps,
                  config: { damping: 14, stiffness: 200 },
                });
                return (
                  <div
                    key={i}
                    style={{
                      width: isPortrait ? 52 : 46,
                      height: isPortrait ? 52 : 46,
                      borderRadius: 14,
                      background: "rgba(239, 68, 68, 0.16)",
                      border: `2px solid ${accentColor}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transform: `scale(${dotScale})`,
                      boxShadow: `0 0 20px ${accentColor}44`,
                    }}
                  >
                    <svg
                      width={isPortrait ? 26 : 22}
                      height={isPortrait ? 26 : 22}
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle cx="12" cy="8" r="4" fill="#fca5a5" />
                      <path
                        d="M5 20c0-3.8 3.1-6 7-6s7 2.2 7 6"
                        stroke="#fca5a5"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                );
              })}
            </div>
            <div
              style={{
                fontFamily: MONO_FONT,
                fontSize: isPortrait ? 22 : 20,
                fontWeight: 600,
                color: "#94a3b8",
                letterSpacing: "0.04em",
              }}
            >
              4 TERDUGA PELAKU • USIA REMAJA
            </div>
          </div>
        </div>
      </AbsoluteFill>

      <EditorialFrameChrome
        tag="KASUS VIRAL • MALANG"
        accentColor={accentColor}
        step={1}
        totalSteps={3}
        progress={frame / (durationInFrames * 3)}
      />

      {/* Cinematic flash */}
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
 * SCENE 2: Kolom Komentar & Media Sosial Storm
 * "Banyak yang bilang di kolom komentar, berita yang tersebar pada media sosial:"
 */
const SceneSocialStorm: React.FC<HookTransitionProps> = ({
  socialLead,
  accentColor,
  secondaryColor,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const isPortrait = height > width;

  const headlineSpring = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 160 },
  });

  const bgScrollY = interpolate(frame, [0, durationInFrames], [40, -90]);

  const ghostComments = [
    {
      user: "@warganet_mlg",
      time: "1m",
      likes: "2.4rb",
      widthPct: 86,
      delay: 14,
      hot: true,
    },
    {
      user: "@berita_hariini",
      time: "3m",
      likes: "1.8rb",
      widthPct: 78,
      delay: 26,
      hot: false,
    },
    {
      user: "@suara_publik",
      time: "4m",
      likes: "3.1rb",
      widthPct: 92,
      delay: 38,
      hot: true,
    },
  ];

  // Animated notification counter climbing rapidly
  const commentCount = Math.floor(
    interpolate(frame, [10, 95], [142, 4892], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY }}>
      <EditorialBackground
        accentColor={accentColor}
        secondaryColor={secondaryColor}
        variant="social"
      />

      {/* Blurred background news/feed ticker cards */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.16,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 28,
          padding: isPortrait ? "0 60px" : "0 180px",
          transform: `translateY(${bgScrollY}px) rotate(-3deg) scale(1.08)`,
          pointerEvents: "none",
        }}
      >
        {[0, 1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            style={{
              height: 110,
              borderRadius: 20,
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.14)",
              padding: "20px 28px",
              display: "flex",
              alignItems: "center",
              gap: 20,
            }}
          >
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: "50%",
                background: idx % 2 === 0 ? accentColor : secondaryColor,
                opacity: 0.6,
              }}
            />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
              <div
                style={{
                  width: `${45 + (idx % 3) * 18}%`,
                  height: 14,
                  borderRadius: 8,
                  background: "rgba(255,255,255,0.4)",
                }}
              />
              <div
                style={{
                  width: `${65 + (idx % 2) * 20}%`,
                  height: 12,
                  borderRadius: 8,
                  background: "rgba(255,255,255,0.22)",
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Main Content */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isPortrait ? "180px 72px" : "110px 140px",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: isPortrait ? 940 : 1420,
            display: "flex",
            flexDirection: "column",
            gap: isPortrait ? 40 : 30,
          }}
        >
          {/* Social Storm Pill + Live Comment Counter */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              opacity: headlineSpring,
              transform: `translateY(${interpolate(headlineSpring, [0, 1], [30, 0])}px)`,
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 24px",
                borderRadius: 999,
                background: "rgba(245, 158, 11, 0.16)",
                border: `1.5px solid ${secondaryColor}`,
                color: "#fde68a",
                fontSize: isPortrait ? 24 : 21,
                fontWeight: 800,
                letterSpacing: "0.06em",
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
                  stroke="#fde68a"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              KOLOM KOMENTAR • MEDIA SOSIAL
            </div>

            <div
              style={{
                fontFamily: MONO_FONT,
                fontSize: isPortrait ? 26 : 22,
                fontWeight: 800,
                color: "#f8fafc",
                padding: "10px 22px",
                borderRadius: 12,
                background: "rgba(239, 68, 68, 0.18)",
                border: `1px solid ${accentColor}88`,
              }}
            >
              +{commentCount.toLocaleString("id-ID")} KOMENTAR
            </div>
          </div>

          {/* Main Editorial Text */}
          <div
            style={{
              fontSize: isPortrait ? 68 : 66,
              fontWeight: 800,
              lineHeight: 1.18,
              letterSpacing: "-0.03em",
              color: "#ffffff",
              opacity: headlineSpring,
              transform: `translateY(${interpolate(headlineSpring, [0, 1], [40, 0])}px)`,
            }}
          >
            {socialLead}
          </div>

          {/* Pop-in social comment preview stream */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: isPortrait ? 18 : 14,
              marginTop: isPortrait ? 12 : 4,
            }}
          >
            {ghostComments.map((item, idx) => {
              const pop = spring({
                frame: Math.max(0, frame - item.delay),
                fps,
                config: { damping: 14, stiffness: 170 },
              });
              const slideX = interpolate(
                pop,
                [0, 1],
                [idx % 2 === 0 ? -60 : 60, 0],
              );

              return (
                <div
                  key={item.user}
                  style={{
                    width: `${item.widthPct}%`,
                    alignSelf: idx % 2 === 0 ? "flex-start" : "flex-end",
                    padding: isPortrait ? "22px 28px" : "16px 24px",
                    borderRadius: 22,
                    background:
                      "linear-gradient(135deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03))",
                    border: item.hot
                      ? `1.5px solid ${accentColor}66`
                      : "1px solid rgba(255,255,255,0.14)",
                    boxShadow: "0 18px 40px rgba(0,0,0,0.4)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    opacity: pop,
                    transform: `translateX(${slideX}px) scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                    <div
                      style={{
                        width: isPortrait ? 48 : 42,
                        height: isPortrait ? 48 : 42,
                        borderRadius: "50%",
                        background: item.hot
                          ? `linear-gradient(135deg, ${accentColor}, #fb7185)`
                          : `linear-gradient(135deg, ${secondaryColor}, #38bdf8)`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 800,
                        fontSize: 20,
                        color: "#ffffff",
                      }}
                    >
                      {item.user.slice(1, 2).toUpperCase()}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span
                          style={{
                            fontSize: isPortrait ? 24 : 20,
                            fontWeight: 700,
                            color: "#f8fafc",
                          }}
                        >
                          {item.user}
                        </span>
                        <span
                          style={{
                            fontSize: isPortrait ? 18 : 16,
                            color: "#64748b",
                          }}
                        >
                          • {item.time} lalu
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <span
                          style={{
                            width: isPortrait ? 210 : 250,
                            height: 11,
                            borderRadius: 6,
                            background: "rgba(255,255,255,0.22)",
                          }}
                        />
                        <span
                          style={{
                            width: isPortrait ? 90 : 120,
                            height: 11,
                            borderRadius: 6,
                            background: "rgba(255,255,255,0.12)",
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      fontFamily: MONO_FONT,
                      fontSize: isPortrait ? 22 : 18,
                      fontWeight: 700,
                      color: item.hot ? "#fca5a5" : "#fde68a",
                    }}
                  >
                    ▲ {item.likes}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>

      <EditorialFrameChrome
        tag="REAKSI WARGANET"
        accentColor={secondaryColor}
        step={2}
        totalSteps={3}
        progress={0.34 + (frame / durationInFrames) * 0.33}
      />
    </AbsoluteFill>
  );
};

/**
 * SCENE 3: Dual Viral Comment Clash
 * "'Hukum mati aja!' atau 'Paling cuma dipulangkan ke orang tua.'"
 */
const SceneQuoteClash: React.FC<HookTransitionProps> = ({
  quoteLeft,
  quoteRight,
  accentColor,
  secondaryColor,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const isPortrait = height > width;

  // Card 1 slam-in
  const card1Spring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 14, stiffness: 185 },
  });

  // "ATAU" clash badge snap
  const orSpring = spring({
    frame: Math.max(0, frame - 38),
    fps,
    config: { damping: 12, stiffness: 220 },
  });

  // Card 2 slam-in from opposite direction
  const card2Spring = spring({
    frame: Math.max(0, frame - 50),
    fps,
    config: { damping: 14, stiffness: 185 },
  });

  // Subtle closing tension zoom
  const closingZoom = interpolate(
    frame,
    [95, durationInFrames],
    [1.0, 1.055],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  // Subtle cut-ready flash at very end (frames 145-150)
  const outroFlash = interpolate(frame, [durationInFrames - 6, durationInFrames], [0, 0.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Ticking reaction counts
  const angryCount = Math.floor(
    interpolate(frame, [12, 130], [1240, 4820], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const skepticCount = Math.floor(
    interpolate(frame, [54, 135], [890, 3490], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY }}>
      <EditorialBackground
        accentColor={accentColor}
        secondaryColor={secondaryColor}
        variant="clash"
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isPortrait ? "190px 64px 150px" : "120px 100px",
          transform: `scale(${closingZoom})`,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: isPortrait ? 950 : 1680,
            display: "flex",
            flexDirection: isPortrait ? "column" : "row",
            alignItems: "center",
            justifyContent: "center",
            gap: isPortrait ? 28 : 34,
          }}
        >
          {/* QUOTE CARD 1: 'Hukum mati aja!' */}
          <div
            style={{
              flex: 1,
              width: "100%",
              borderRadius: 32,
              padding: isPortrait ? "44px 42px" : "48px 44px",
              background:
                "linear-gradient(155deg, rgba(239, 68, 68, 0.22) 0%, rgba(15, 23, 42, 0.86) 65%)",
              border: `2px solid ${accentColor}`,
              boxShadow: `0 28px 70px rgba(0,0,0,0.55), 0 0 42px ${accentColor}33`,
              opacity: card1Spring,
              transform: `translate${isPortrait ? "X" : "Y"}(${interpolate(card1Spring, [0, 1], [-120, 0])}px) scale(${interpolate(card1Spring, [0, 1], [0.9, 1])})`,
              display: "flex",
              flexDirection: "column",
              gap: 24,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    background: `linear-gradient(135deg, ${accentColor}, #fb7185)`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 22,
                    fontWeight: 900,
                    color: "#ffffff",
                  }}
                >
                  !
                </div>
                <div>
                  <div
                    style={{
                      fontSize: isPortrait ? 24 : 21,
                      fontWeight: 700,
                      color: "#f8fafc",
                    }}
                  >
                    @komentar_viral
                  </div>
                  <div
                    style={{
                      fontSize: isPortrait ? 18 : 16,
                      color: "#fca5a5",
                      fontFamily: MONO_FONT,
                    }}
                  >
                    KOMENTAR TERATAS
                  </div>
                </div>
              </div>
              <div
                style={{
                  padding: "8px 16px",
                  borderRadius: 999,
                  background: "rgba(239,68,68,0.22)",
                  border: `1px solid ${accentColor}`,
                  fontSize: isPortrait ? 20 : 18,
                  fontWeight: 800,
                  color: "#fecaca",
                }}
              >
                EMOSI PUBLIK
              </div>
            </div>

            <div
              style={{
                fontSize: isPortrait ? 72 : 64,
                fontWeight: 900,
                lineHeight: 1.12,
                letterSpacing: "-0.03em",
                color: "#ffffff",
                paddingLeft: 20,
                borderLeft: `7px solid ${accentColor}`,
              }}
            >
              {quoteLeft}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 24,
                fontFamily: MONO_FONT,
                fontSize: isPortrait ? 22 : 19,
                color: "#cbd5e1",
                paddingTop: 10,
                borderTop: "1px solid rgba(255,255,255,0.12)",
              }}
            >
              <span
                style={{
                  color: "#fca5a5",
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#fca5a5">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
                {angryCount.toLocaleString("id-ID")}
              </span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
                    stroke="#cbd5e1"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                619 balasan
              </span>
            </div>
          </div>

          {/* CENTER CLASH DIVIDER: "ATAU" */}
          <div
            style={{
              flexShrink: 0,
              width: isPortrait ? 132 : 118,
              height: isPortrait ? 132 : 118,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #ffffff 0%, #e2e8f0 100%)",
              color: "#09090d",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: isPortrait ? 34 : 30,
              fontWeight: 900,
              letterSpacing: "0.06em",
              boxShadow:
                "0 0 0 10px rgba(255,255,255,0.12), 0 20px 50px rgba(0,0,0,0.65)",
              opacity: orSpring,
              transform: `scale(${interpolate(orSpring, [0, 1], [0.3, 1])}) rotate(${interpolate(orSpring, [0, 1], [-18, 0])}deg)`,
              zIndex: 2,
            }}
          >
            ATAU
          </div>

          {/* QUOTE CARD 2: 'Paling cuma dipulangkan ke orang tua.' */}
          <div
            style={{
              flex: 1,
              width: "100%",
              borderRadius: 32,
              padding: isPortrait ? "44px 42px" : "48px 44px",
              background:
                "linear-gradient(155deg, rgba(245, 158, 11, 0.2) 0%, rgba(15, 23, 42, 0.88) 65%)",
              border: `2px solid ${secondaryColor}`,
              boxShadow: `0 28px 70px rgba(0,0,0,0.55), 0 0 42px ${secondaryColor}2e`,
              opacity: card2Spring,
              transform: `translate${isPortrait ? "X" : "Y"}(${interpolate(card2Spring, [0, 1], [120, 0])}px) scale(${interpolate(card2Spring, [0, 1], [0.9, 1])})`,
              display: "flex",
              flexDirection: "column",
              gap: 24,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    background: `linear-gradient(135deg, ${secondaryColor}, #fbbf24)`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 22,
                    fontWeight: 900,
                    color: "#09090d",
                  }}
                >
                  ?
                </div>
                <div>
                  <div
                    style={{
                      fontSize: isPortrait ? 24 : 21,
                      fontWeight: 700,
                      color: "#f8fafc",
                    }}
                  >
                    @warganet_lain
                  </div>
                  <div
                    style={{
                      fontSize: isPortrait ? 18 : 16,
                      color: "#fde68a",
                      fontFamily: MONO_FONT,
                    }}
                  >
                    BANYAK DISEBUT
                  </div>
                </div>
              </div>
              <div
                style={{
                  padding: "8px 16px",
                  borderRadius: 999,
                  background: "rgba(245, 158, 11, 0.2)",
                  border: `1px solid ${secondaryColor}`,
                  fontSize: isPortrait ? 20 : 18,
                  fontWeight: 800,
                  color: "#fef3c7",
                }}
              >
                PESIMISME
              </div>
            </div>

            <div
              style={{
                fontSize: isPortrait ? 58 : 52,
                fontWeight: 900,
                lineHeight: 1.16,
                letterSpacing: "-0.03em",
                color: "#ffffff",
                paddingLeft: 20,
                borderLeft: `7px solid ${secondaryColor}`,
              }}
            >
              {quoteRight}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 24,
                fontFamily: MONO_FONT,
                fontSize: isPortrait ? 22 : 19,
                color: "#cbd5e1",
                paddingTop: 10,
                borderTop: "1px solid rgba(255,255,255,0.12)",
              }}
            >
              <span
                style={{
                  color: "#fde68a",
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#fde68a">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
                {skepticCount.toLocaleString("id-ID")}
              </span>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
                    stroke="#cbd5e1"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                412 balasan
              </span>
            </div>
          </div>
        </div>
      </AbsoluteFill>

      <EditorialFrameChrome
        tag="DUA KUTUB KOMENTAR"
        accentColor={accentColor}
        step={3}
        totalSteps={3}
        progress={0.67 + (frame / durationInFrames) * 0.33}
      />

      {/* Cut-ready transition flash at end */}
      <AbsoluteFill
        style={{
          background: "#ffffff",
          opacity: outroFlash,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

export const HOOK_DURATION_IN_FRAMES = 360; // 12 seconds @ 30fps

export const HookTransitionVideo: React.FC<HookTransitionProps> = (props) => {
  useEditorialFonts();

  return (
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={125}>
        <SceneBreakingCase {...props} />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-bottom" })}
        timing={springTiming({
          config: { damping: 200 },
          durationInFrames: 16,
        })}
      />

      <TransitionSeries.Sequence durationInFrames={115}>
        <SceneSocialStorm {...props} />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={wipe({ direction: "from-left" })}
        timing={linearTiming({ durationInFrames: 14 })}
      />

      <TransitionSeries.Sequence durationInFrames={150}>
        <SceneQuoteClash {...props} />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
