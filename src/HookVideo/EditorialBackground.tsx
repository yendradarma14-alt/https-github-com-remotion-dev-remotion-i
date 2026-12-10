import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

export type EditorialVariant = "identity" | "impact" | "suspects" | "recap";

const hexToRgba = (hex: string, alpha: number): string => {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) {
    return `rgba(239, 68, 68, ${alpha})`;
  }
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return `rgba(239, 68, 68, ${alpha})`;
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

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

  const orbSize = isPortrait ? 1120 : 1240;
  const primaryAlpha =
    variant === "impact" ? 0.34 : variant === "suspects" ? 0.2 : 0.24;
  const secondaryAlpha =
    variant === "suspects" ? 0.26 : variant === "impact" ? 0.12 : 0.16;

  return (
    <AbsoluteFill style={{ background: primaryBg, overflow: "hidden" }}>
      {/* Primary soft atmospheric glow (smooth multi-stop gradient, fast in software & GPU) */}
      <div
        style={{
          position: "absolute",
          left: isPortrait ? "-10%" : "4%",
          top: isPortrait ? "2%" : "-8%",
          width: orbSize,
          height: orbSize,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${hexToRgba(accentColor, primaryAlpha)} 0%, ${hexToRgba(accentColor, primaryAlpha * 0.45)} 34%, ${hexToRgba(accentColor, 0)} 70%)`,
          transform: `translate(${driftX}px, ${driftY}px)`,
        }}
      />

      {/* Secondary soft atmospheric glow */}
      <div
        style={{
          position: "absolute",
          right: isPortrait ? "-12%" : "0%",
          bottom: isPortrait ? "2%" : "-10%",
          width: orbSize * 0.9,
          height: orbSize * 0.9,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${hexToRgba(secondaryColor, secondaryAlpha)} 0%, ${hexToRgba(secondaryColor, secondaryAlpha * 0.45)} 34%, ${hexToRgba(secondaryColor, 0)} 70%)`,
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
