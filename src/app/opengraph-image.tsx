import { ImageResponse } from "next/og";

export const alt = "Tempo — Minimalist ASMR Pomodoro";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          backgroundColor: "#060d15",
          backgroundImage:
            "radial-gradient(circle at 26% 50%, rgba(28, 128, 174, 0.28) 0%, rgba(6, 13, 21, 0) 52%)",
          color: "#f1f5f9",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
          padding: "64px 80px",
          gap: "72px",
        }}
      >
        {/* Minimalist Zen Ocean Ring */}
        <div
          style={{
            position: "relative",
            width: "340px",
            height: "340px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <svg
            width="340"
            height="340"
            viewBox="0 0 100 100"
            style={{ position: "absolute", top: 0, left: 0 }}
          >
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke="rgba(86, 196, 242, 0.18)"
              strokeWidth="6.5"
            />
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke="#56c4f2"
              strokeWidth="6.5"
              strokeLinecap="round"
              strokeDasharray="215 276.46"
              transform="rotate(-90 50 50)"
            />
          </svg>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "8px",
                marginBottom: "14px",
              }}
            >
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "999px",
                  backgroundColor: "#56c4f2",
                }}
              />
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "999px",
                  backgroundColor: "rgba(86, 196, 242, 0.35)",
                  border: "1px solid #56c4f2",
                }}
              />
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "999px",
                  border: "1px solid rgba(255,255,255,0.28)",
                }}
              />
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "999px",
                  border: "1px solid rgba(255,255,255,0.28)",
                }}
              />
            </div>
            <div
              style={{
                fontSize: "74px",
                fontWeight: 600,
                letterSpacing: "-0.04em",
                lineHeight: 1,
                color: "#f1f5f9",
              }}
            >
              25:00
            </div>
          </div>
        </div>

        {/* Brand & Copy */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "center",
            maxWidth: "560px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "6px 14px",
              borderRadius: "999px",
              border: "1px solid rgba(86, 196, 242, 0.28)",
              backgroundColor: "rgba(12, 22, 34, 0.72)",
              color: "#56c4f2",
              fontSize: "15px",
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              marginBottom: "22px",
            }}
          >
            Focus · Soundscapes · Biomes
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              marginBottom: "22px",
            }}
          >
            <div
              style={{
                fontSize: "76px",
                fontWeight: 700,
                letterSpacing: "-0.04em",
                lineHeight: 1,
                color: "#f8fafc",
              }}
            >
              Tempo
            </div>
            <div
              style={{
                fontSize: "34px",
                fontWeight: 600,
                letterSpacing: "-0.02em",
                lineHeight: 1.15,
                color: "#7dd3fc",
              }}
            >
              Minimalist ASMR Pomodoro
            </div>
          </div>

          <div
            style={{
              fontSize: "24px",
              lineHeight: 1.45,
              color: "#9db4c8",
              marginBottom: "30px",
            }}
          >
            Brown Noise, Rain &amp; Vinyl soundscapes paired with 5 serene
            visual biomes.
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: "18px",
              color: "#7c94a8",
            }}
          >
            <span>tempomo.vercel.app</span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
