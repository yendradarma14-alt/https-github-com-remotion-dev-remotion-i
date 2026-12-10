import React, { useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import {
  HOOK_DURATION_IN_FRAMES,
  HookTransitionVideo,
  type HookTransitionProps,
} from "../HookVideo/HookTransitionVideo";

const DEFAULT_PROPS: HookTransitionProps = {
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

type FormatMode = "portrait" | "landscape";

export const App: React.FC = () => {
  const playerRef = useRef<PlayerRef>(null);
  const [format, setFormat] = useState<FormatMode>("portrait");
  const [props, setProps] = useState<HookTransitionProps>(DEFAULT_PROPS);
  const [showEditor, setShowEditor] = useState(false);
  const [copied, setCopied] = useState(false);

  const isPortrait = format === "portrait";
  const compWidth = isPortrait ? 1080 : 1920;
  const compHeight = isPortrait ? 1920 : 1080;

  const renderCommand = isPortrait
    ? "npx remotion render HookVertikal out/hook-vertikal.mp4"
    : "npx remotion render HookLandscape out/hook-landscape.mp4";

  const activeDownloadHref = isPortrait
    ? "./public/hook-vertikal.mp4"
    : "./public/hook-landscape.mp4";
  const activeDownloadName = isPortrait
    ? "hook-sman7-malang-9x16.mp4"
    : "hook-sman7-malang-16x9.mp4";
  const otherDownloadHref = isPortrait
    ? "./public/hook-landscape.mp4"
    : "./public/hook-vertikal.mp4";
  const otherDownloadName = isPortrait
    ? "hook-sman7-malang-16x9.mp4"
    : "hook-sman7-malang-9x16.mp4";

  const seekTo = (frame: number) => {
    playerRef.current?.seekTo(frame);
    playerRef.current?.play();
  };

  const handleCopy = () => {
    void navigator.clipboard?.writeText(renderCommand);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at 15% 10%, #1d1118 0%, #090a0f 55%, #050508 100%)",
        color: "#f8fafc",
        fontFamily:
          "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        padding: "24px 16px 56px",
        boxSizing: "border-box",
      }}
    >
      <div style={{ maxWidth: 960, margin: "0 auto" }}>
        {/* Header */}
        <header
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 20,
          }}
        >
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "#fca5a5",
                marginBottom: 6,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "#ef4444",
                  boxShadow: "0 0 10px #ef4444",
                }}
              />
              Remotion Hook Video • 30 FPS • 12 Detik
            </div>
            <h1
              style={{
                margin: 0,
                fontSize: "clamp(22px, 4vw, 30px)",
                fontWeight: 800,
                letterSpacing: "-0.02em",
              }}
            >
              Video Transisi Hook — Kasus SMAN 7 Malang
            </h1>
          </div>

          {/* Aspect Ratio Switcher */}
          <div
            style={{
              display: "inline-flex",
              padding: 4,
              borderRadius: 12,
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
              gap: 4,
            }}
          >
            <button
              type="button"
              onClick={() => setFormat("portrait")}
              style={{
                border: "none",
                cursor: "pointer",
                padding: "8px 14px",
                borderRadius: 9,
                fontSize: 13,
                fontWeight: 700,
                background: isPortrait ? "#ef4444" : "transparent",
                color: isPortrait ? "#ffffff" : "#94a3b8",
              }}
            >
              9:16 Vertikal
            </button>
            <button
              type="button"
              onClick={() => setFormat("landscape")}
              style={{
                border: "none",
                cursor: "pointer",
                padding: "8px 14px",
                borderRadius: 9,
                fontSize: 13,
                fontWeight: 700,
                background: !isPortrait ? "#ef4444" : "transparent",
                color: !isPortrait ? "#ffffff" : "#94a3b8",
              }}
            >
              16:9 Landscape
            </button>
          </div>
        </header>

        {/* Player Container */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginBottom: 18,
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: isPortrait ? 390 : 880,
              borderRadius: 22,
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,0.16)",
              boxShadow: "0 28px 80px rgba(0, 0, 0, 0.65)",
              background: "#050508",
            }}
          >
            <Player
              ref={playerRef}
              key={format}
              component={HookTransitionVideo}
              inputProps={props}
              durationInFrames={HOOK_DURATION_IN_FRAMES}
              fps={30}
              compositionWidth={compWidth}
              compositionHeight={compHeight}
              style={{
                width: "100%",
                aspectRatio: isPortrait ? "9 / 16" : "16 / 9",
              }}
              controls
              loop
              autoPlay
              clickToPlay
            />
          </div>
        </div>

        {/* Direct MP4 Download Bar */}
        <section
          style={{
            borderRadius: 18,
            padding: "16px 18px",
            marginBottom: 20,
            background:
              "linear-gradient(135deg, rgba(239, 68, 68, 0.14) 0%, rgba(15, 23, 42, 0.78) 65%)",
            border: "1px solid rgba(239, 68, 68, 0.35)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 14,
                fontWeight: 800,
                color: "#ffffff",
                marginBottom: 3,
              }}
            >
              Video MP4 Siap Diunduh
            </div>
            <div
              style={{
                fontSize: 12,
                color: "#cbd5e1",
              }}
            >
              H.264 • 30 FPS • 12 Detik •{" "}
              {isPortrait
                ? "1080×1920 (Reels / TikTok / Shorts)"
                : "1920×1080 (YouTube / Landscape)"}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              alignItems: "center",
            }}
          >
            <a
              href={activeDownloadHref}
              download={activeDownloadName}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                textDecoration: "none",
                padding: "11px 18px",
                borderRadius: 12,
                background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                color: "#ffffff",
                fontSize: 14,
                fontWeight: 800,
                boxShadow: "0 10px 26px rgba(239, 68, 68, 0.35)",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M4 19h16"
                  stroke="#ffffff"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Download MP4 ({isPortrait ? "9:16 Vertikal" : "16:9 Landscape"})
            </a>

            <a
              href={otherDownloadHref}
              download={otherDownloadName}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                textDecoration: "none",
                padding: "10px 14px",
                borderRadius: 12,
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.16)",
                color: "#e2e8f0",
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              {isPortrait ? "Download 16:9" : "Download 9:16"}
            </a>
          </div>
        </section>

        {/* Scene Jump Controls */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 10,
            marginBottom: 24,
          }}
        >
          <button
            type="button"
            onClick={() => seekTo(0)}
            style={chipButtonStyle}
          >
            01 · Kasus SMAN 7 Malang
          </button>
          <button
            type="button"
            onClick={() => seekTo(116)}
            style={chipButtonStyle}
          >
            02 · Transisi Kolom Komentar
          </button>
          <button
            type="button"
            onClick={() => seekTo(220)}
            style={chipButtonStyle}
          >
            03 · Dua Kutub Komentar
          </button>
          <button
            type="button"
            onClick={() => setShowEditor((prev) => !prev)}
            style={{
              ...chipButtonStyle,
              background: showEditor
                ? "rgba(245, 158, 11, 0.22)"
                : "rgba(255,255,255,0.06)",
              borderColor: showEditor
                ? "#f59e0b"
                : "rgba(255,255,255,0.14)",
              color: showEditor ? "#fde68a" : "#e2e8f0",
            }}
          >
            {showEditor ? "Tutup Editor Teks" : "Edit Redaksi"}
          </button>
        </div>

        {/* Live Text Editor */}
        {showEditor && (
          <section
            style={{
              borderRadius: 18,
              padding: 20,
              background: "rgba(15, 23, 42, 0.72)",
              border: "1px solid rgba(255,255,255,0.12)",
              marginBottom: 20,
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 14,
            }}
          >
            <Field
              label="Baris 1"
              value={props.openingLine1}
              onChange={(v) => setProps({ ...props, openingLine1: v })}
            />
            <Field
              label="Baris 2 (Usia)"
              value={props.openingLine2}
              onChange={(v) => setProps({ ...props, openingLine2: v })}
            />
            <Field
              label="Kata Highlight Merah"
              value={props.openingHighlight}
              onChange={(v) => setProps({ ...props, openingHighlight: v })}
            />
            <Field
              label="Lanjutan Kalimat 1"
              value={props.openingRest}
              onChange={(v) => setProps({ ...props, openingRest: v })}
            />
            <Field
              label="Penutup Kalimat 1"
              value={props.openingEnding}
              onChange={(v) => setProps({ ...props, openingEnding: v })}
            />
            <Field
              label="Pengantar Media Sosial"
              value={props.socialLead}
              onChange={(v) => setProps({ ...props, socialLead: v })}
            />
            <Field
              label="Kutipan Komentar 1"
              value={props.quoteLeft}
              onChange={(v) => setProps({ ...props, quoteLeft: v })}
            />
            <Field
              label="Kutipan Komentar 2"
              value={props.quoteRight}
              onChange={(v) => setProps({ ...props, quoteRight: v })}
            />
          </section>
        )}

        {/* Render CLI Box */}
        <section
          style={{
            borderRadius: 16,
            padding: "16px 18px",
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.1)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "#94a3b8",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                marginBottom: 4,
              }}
            >
              Perintah Render MP4 (Remotion CLI)
            </div>
            <code
              style={{
                fontSize: 13,
                color: "#fde68a",
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                wordBreak: "break-all",
              }}
            >
              {renderCommand}
            </code>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            style={{
              border: "1px solid rgba(255,255,255,0.18)",
              borderRadius: 10,
              padding: "8px 14px",
              background: copied ? "#10b981" : "rgba(255,255,255,0.08)",
              color: "#ffffff",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {copied ? "Tersalin!" : "Salin Perintah"}
          </button>
        </section>
      </div>
    </div>
  );
};

const chipButtonStyle: React.CSSProperties = {
  border: "1px solid rgba(255,255,255,0.14)",
  borderRadius: 999,
  padding: "9px 16px",
  background: "rgba(255,255,255,0.06)",
  color: "#e2e8f0",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
};

const Field: React.FC<{
  readonly label: string;
  readonly value: string;
  readonly onChange: (val: string) => void;
}> = ({ label, value, onChange }) => (
  <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <span style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8" }}>
      {label}
    </span>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        padding: "10px 12px",
        borderRadius: 10,
        border: "1px solid rgba(255,255,255,0.14)",
        background: "rgba(2, 6, 23, 0.7)",
        color: "#f8fafc",
        fontSize: 14,
      }}
    />
  </label>
);
