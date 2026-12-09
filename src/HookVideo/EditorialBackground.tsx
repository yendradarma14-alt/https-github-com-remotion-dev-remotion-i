import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

export const EditorialBackground: React.FC<{
  readonly accentColor: string;
  readonly secondaryColor: string;
  readonly variant?: "breaking" | "social" | "clash";
}> = ({ accentColor, secondaryColor, variant = "breaking" }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isPortrait = height > width;

  const driftX = Math.sin(frame / 28) * 55;
  const driftY = Math.cos(frame / 34) * 40;

  const primaryBg =
    variant === "breaking"
      ? "radial-gradient(circle at 50% 28%, #1e0c10 0%, #0b0b10 58%, #050508 100%)"
      : variant === "social"
        ? "radial-gradient(circle at 50% 35%, #111827 0%, #090b12 60%, #050609 100%)"
        : "radial-gradient(circle at 50% 50%, #190e16 0%, #08090e 65%, #040407 100%)";

  const orbSize = isPortrait ? 640 : 720;

  return (
    <AbsoluteFill style={{ background: primaryBg, overflow: "hidden" }}>
      {/* Glowing editorial atmosphere */}
      <div
        style={{
          position: "absolute",
          left: isPortrait ? "10%" : "18%",
          top: isPortrait ? "14%" : "10%",
          width: orbSize,
          height: orbSize,
          borderRadius: "50%",
          background: accentColor,
          opacity: variant === "social" ? 0.14 : 0.22,
          filter: "blur(145px)",
          transform: `translate(${driftX}px, ${driftY}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: isPortrait ? "5%" : "12%",
          bottom: isPortrait ? "14%" : "8%",
          width: orbSize * 0.85,
          height: orbSize * 0.85,
          borderRadius: "50%",
          background: secondaryColor,
          opacity: variant === "breaking" ? 0.1 : 0.18,
          filter: "blur(145px)",
          transform: `translate(${-driftX * 0.9}px, ${-driftY * 0.8}px)`,
        }}
      />

      {/* Editorial press grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.032) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.032) 1px, transparent 1px)",
          backgroundSize: isPortrait ? "56px 56px" : "64px 64px",
        }}
      />

      {/* Subtle scanline texture */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.015) 0px, rgba(255,255,255,0.015) 1px, transparent 1px, transparent 4px)",
        }}
      />

      {/* Dramatic vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 50%, transparent 45%, rgba(0,0,0,0.72) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
