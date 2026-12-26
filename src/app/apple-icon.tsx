import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "40px",
          backgroundColor: "#060d15",
          backgroundImage:
            "radial-gradient(circle at 30% 25%, rgba(20, 118, 165, 0.45), transparent 65%)",
        }}
      >
        <svg width="128" height="128" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="38"
            fill="none"
            stroke="rgba(86, 196, 242, 0.25)"
            strokeWidth="10"
          />
          <circle
            cx="50"
            cy="50"
            r="38"
            fill="none"
            stroke="#56c4f2"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray="185 239"
            transform="rotate(-90 50 50)"
          />
          <circle cx="50" cy="50" r="6" fill="#f1f5f9" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
