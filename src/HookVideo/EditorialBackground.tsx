import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

export type EditorialVariant = "identity" | "impact" | "suspects" | "recap";

export const EditorialBackground: React.FC<{
  readonly accentColor: string;
  readonly secondaryColor: string;
  readonly variant?: EditorialVariant;
}> = ({ accentColor, secondaryColor, variant = "identity" }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isPortrait = height > width;

  const driftX = Math.sin(frame / 28) * 55;
  const driftY = Math.cos(frame / 34) * 40;
  const beamShift = ((frame * 3.2) % 140) - 20;

  const primaryBg =
    variant === "identity"
      ? "radial-gradient(circle at 50% 24%, #1b0e16 0%, #090a10 58%, #040508 100%)"
      : variant === "impact"
        ? "radial-gradient(circle at 50% 42%, #2a0a0e 0%, #0d070a 56%, #050406 100%)"
        : variant === "suspects"
          ? "radial-gradient(circle at 50% 34%, #1a120d 0%, #0a0b11 58%, #050508 100%)"
          : "radial-gradient(circle at 50% 50%, #1c0c13 0%, #090a10 62%, #040407 100%)";

  const orbSize = isPortrait ? 660 : 760;

  return (
    <AbsoluteFill style={{ background: primaryBg, overflow: "hidden" }}>
      {/* Primary atmospheric orb */}
      <div
        style={{
          position: "absolute",
          left: isPortrait ? "8%" : "16%",
          top: isPortrait ? "12%" : "8%",
          width: orbSize,
          height: orbSize,
          borderRadius: "50%",
          background: accentColor,
          opacity: variant === "impact" ? 0.28 : variant === "suspects" ? 0.16 : 0.2,
          filter: "blur(150px)",
          transform: `translate(${driftX}px, ${driftY}px)`,
        }}
      />

      {/* Secondary atmospheric orb */}
      <div
        style={{
          position: "absolute",
          right: isPortrait ? "4%" : "10%",
          bottom: isPortrait ? "12%" : "6%",
          width: orbSize * 0.85,
          height: orbSize * 0.85,
          borderRadius: "50%",
          background: secondaryColor,
          opacity: variant === "suspects" ? 0.22 : variant === "impact" ? 0.1 : 0.14,
          filter: "blur(150px)",
          transform: `translate(${-driftX * 0.9}px, ${-driftY * 0.8}px)`,
        }}
      />

      {/* Subtle sweeping diagonal editorial light beam */}
      <div
        style={{
          position: "absolute",
          inset: "-20%",
          background: `linear-gradient(115deg, transparent ${beamShift - 14}%, rgba(255,255,255,0.032) ${beamShift}%, transparent ${beamShift + 14}%)`,
          pointerEvents: "none",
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
            "radial-gradient(circle at 50% 50%, transparent 42%, rgba(0,0,0,0.78) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
