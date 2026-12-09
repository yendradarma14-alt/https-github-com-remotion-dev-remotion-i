import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";

export const signInSchema = z.object({
  brandName: z.string(),
  headline: z.string(),
  subtitle: z.string(),
  email: z.string(),
  accentColor: zColor(),
  secondaryColor: zColor(),
});

export type SignInVideoProps = z.infer<typeof signInSchema>;

export const SignInVideo: React.FC<SignInVideoProps> = ({
  brandName,
  headline,
  subtitle,
  email,
  accentColor,
  secondaryColor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Card entrance spring
  const cardProgress = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120, mass: 0.9 },
  });
  const cardScale = interpolate(cardProgress, [0, 1], [0.88, 1]);
  const cardY = interpolate(cardProgress, [0, 1], [54, 0]);
  const cardOpacity = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Ambient floating orbs
  const orb1X = Math.sin(frame / 35) * 70;
  const orb1Y = Math.cos(frame / 42) * 45;
  const orb2X = Math.cos(frame / 38) * 80;
  const orb2Y = Math.sin(frame / 30) * 55;

  // Typing animations
  const emailStart = 32;
  const emailEnd = 74;
  const emailChars = Math.floor(
    interpolate(frame, [emailStart, emailEnd], [0, email.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const displayedEmail = email.slice(0, emailChars);
  const emailActive = frame >= emailStart && frame < 78;

  const passStart = 78;
  const passEnd = 108;
  const passLength = 12;
  const passChars = Math.floor(
    interpolate(frame, [passStart, passEnd], [0, passLength], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const displayedPassword = "•".repeat(passChars);
  const passActive = frame >= passStart && frame < 112;

  const caretVisible = Math.floor(frame / 10) % 2 === 0;

  // Cursor glide & click
  const cursorOpacity = interpolate(frame, [106, 114, 146, 154], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cursorMove = spring({
    frame: Math.max(0, frame - 108),
    fps,
    config: { damping: 18, stiffness: 140 },
  });
  const cursorX = interpolate(cursorMove, [0, 1], [1340, 1020]);
  const cursorY = interpolate(cursorMove, [0, 1], [860, 725]);

  // Button click press & loading & success
  const isClicking = frame >= 124 && frame <= 130;
  const isLoading = frame >= 130 && frame < 150;
  const isSuccess = frame >= 150;

  const buttonScale = isClicking
    ? interpolate(frame, [124, 127, 130], [1, 0.96, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  const spinnerAngle = (frame - 130) * 14;

  // Success transition
  const formOpacity = interpolate(frame, [148, 156], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const successSpring = spring({
    frame: Math.max(0, frame - 150),
    fps,
    config: { damping: 14, stiffness: 150 },
  });
  const checkDraw = interpolate(frame, [154, 168], [52, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 20% 20%, #171c36 0%, #090b14 60%, #05060b 100%)",
        fontFamily:
          "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Ambient glowing orbs */}
      <div
        style={{
          position: "absolute",
          width: 680,
          height: 680,
          borderRadius: "50%",
          background: accentColor,
          opacity: 0.24,
          filter: "blur(140px)",
          transform: `translate(${-360 + orb1X}px, ${-220 + orb1Y}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 580,
          height: 580,
          borderRadius: "50%",
          background: secondaryColor,
          opacity: 0.18,
          filter: "blur(140px)",
          transform: `translate(${390 + orb2X}px, ${250 + orb2Y}px)`,
        }}
      />

      {/* Subtle background grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      {/* Glassmorphic Sign-In Card */}
      <div
        style={{
          position: "relative",
          width: 620,
          minHeight: 680,
          borderRadius: 32,
          padding: "52px 54px",
          background:
            "linear-gradient(155deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 100%)",
          border: "1px solid rgba(255,255,255,0.14)",
          boxShadow:
            "0 36px 90px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255,255,255,0.16)",
          backdropFilter: "blur(24px)",
          transform: `translateY(${cardY}px) scale(${cardScale})`,
          opacity: cardOpacity,
          color: "#f8fafc",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {/* Form View */}
        <div style={{ opacity: formOpacity }}>
          {/* Brand Pill */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              marginBottom: 28,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: `linear-gradient(135deg, ${accentColor}, ${secondaryColor})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: `0 10px 26px ${accentColor}55`,
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M7 5.5L18.5 12L7 18.5V5.5Z"
                  fill="#ffffff"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span
              style={{
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: "-0.02em",
                color: "#f1f5f9",
              }}
            >
              {brandName}
            </span>
          </div>

          <div
            style={{
              fontSize: 42,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.12,
              marginBottom: 10,
            }}
          >
            {headline}
          </div>
          <div
            style={{
              fontSize: 20,
              color: "#94a3b8",
              marginBottom: 34,
            }}
          >
            {subtitle}
          </div>

          {/* OAuth Row */}
          <div style={{ display: "flex", gap: 16, marginBottom: 28 }}>
            <div
              style={{
                flex: 1,
                height: 54,
                borderRadius: 14,
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.12)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                fontSize: 18,
                fontWeight: 600,
                color: "#e2e8f0",
              }}
            >
              GitHub
            </div>
            <div
              style={{
                flex: 1,
                height: 54,
                borderRadius: 14,
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.12)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                fontSize: 18,
                fontWeight: 600,
                color: "#e2e8f0",
              }}
            >
              Google
            </div>
          </div>

          {/* Divider */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              marginBottom: 26,
            }}
          >
            <div
              style={{
                flex: 1,
                height: 1,
                background: "rgba(255,255,255,0.12)",
              }}
            />
            <span style={{ fontSize: 15, color: "#64748b", fontWeight: 500 }}>
              or continue with email
            </span>
            <div
              style={{
                flex: 1,
                height: 1,
                background: "rgba(255,255,255,0.12)",
              }}
            />
          </div>

          {/* Email Field */}
          <div style={{ marginBottom: 20 }}>
            <div
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "#cbd5e1",
                marginBottom: 8,
              }}
            >
              Email address
            </div>
            <div
              style={{
                height: 60,
                borderRadius: 14,
                padding: "0 20px",
                background: "rgba(15, 23, 42, 0.7)",
                border: emailActive
                  ? `2px solid ${accentColor}`
                  : "1px solid rgba(255,255,255,0.14)",
                boxShadow: emailActive ? `0 0 0 4px ${accentColor}30` : "none",
                display: "flex",
                alignItems: "center",
                fontSize: 20,
                color: displayedEmail ? "#f8fafc" : "#475569",
              }}
            >
              <span>{displayedEmail || "name@company.com"}</span>
              {emailActive && caretVisible && (
                <span
                  style={{
                    display: "inline-block",
                    width: 2.5,
                    height: 24,
                    background: secondaryColor,
                    marginLeft: 3,
                  }}
                />
              )}
            </div>
          </div>

          {/* Password Field */}
          <div style={{ marginBottom: 30 }}>
            <div
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "#cbd5e1",
                marginBottom: 8,
              }}
            >
              Password
            </div>
            <div
              style={{
                height: 60,
                borderRadius: 14,
                padding: "0 20px",
                background: "rgba(15, 23, 42, 0.7)",
                border: passActive
                  ? `2px solid ${accentColor}`
                  : "1px solid rgba(255,255,255,0.14)",
                boxShadow: passActive ? `0 0 0 4px ${accentColor}30` : "none",
                display: "flex",
                alignItems: "center",
                fontSize: 26,
                letterSpacing: displayedPassword ? "0.18em" : "0",
                color: displayedPassword ? "#f8fafc" : "#475569",
              }}
            >
              <span style={{ fontSize: displayedPassword ? 26 : 20 }}>
                {displayedPassword || "Enter your password"}
              </span>
              {passActive && caretVisible && (
                <span
                  style={{
                    display: "inline-block",
                    width: 2.5,
                    height: 24,
                    background: secondaryColor,
                    marginLeft: 3,
                  }}
                />
              )}
            </div>
          </div>

          {/* Sign In Button */}
          <div
            style={{
              height: 64,
              borderRadius: 16,
              background: `linear-gradient(135deg, ${accentColor}, ${secondaryColor})`,
              boxShadow: `0 14px 36px ${accentColor}55`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              fontSize: 21,
              fontWeight: 700,
              color: "#ffffff",
              transform: `scale(${buttonScale})`,
            }}
          >
            {isLoading ? (
              <>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  style={{ transform: `rotate(${spinnerAngle}deg)` }}
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                    stroke="rgba(255,255,255,0.3)"
                    strokeWidth="3"
                    fill="none"
                  />
                  <path
                    d="M12 3a9 9 0 0 1 9 9"
                    stroke="#ffffff"
                    strokeWidth="3"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </div>
        </div>

        {/* Success Overlay */}
        {isSuccess && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: 48,
              opacity: successSpring,
              transform: `scale(${interpolate(successSpring, [0, 1], [0.85, 1])})`,
            }}
          >
            <div
              style={{
                width: 112,
                height: 112,
                borderRadius: "50%",
                background: `linear-gradient(135deg, #10b981, ${secondaryColor})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 20px 50px rgba(16, 185, 129, 0.45)",
                marginBottom: 28,
              }}
            >
              <svg width="54" height="54" viewBox="0 0 54 54" fill="none">
                <path
                  d="M14 28L23 37L41 18"
                  stroke="#ffffff"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="52"
                  strokeDashoffset={checkDraw}
                />
              </svg>
            </div>
            <div
              style={{
                fontSize: 38,
                fontWeight: 800,
                letterSpacing: "-0.02em",
                marginBottom: 12,
              }}
            >
              Signed in!
            </div>
            <div
              style={{
                fontSize: 20,
                color: "#94a3b8",
                textAlign: "center",
              }}
            >
              Welcome back, <span style={{ color: "#f8fafc" }}>{email}</span>
            </div>
          </div>
        )}
      </div>

      {/* Animated Cursor */}
      <div
        style={{
          position: "absolute",
          left: cursorX,
          top: cursorY,
          opacity: cursorOpacity,
          transform: `scale(${isClicking ? 0.88 : 1})`,
          filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.45))",
          pointerEvents: "none",
        }}
      >
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
          <path
            d="M6 4L30 16L18 20L14 32L6 4Z"
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </AbsoluteFill>
  );
};
