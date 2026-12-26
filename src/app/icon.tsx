import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "8px",
          backgroundColor: "#060d15",
        }}
      >
        <svg width="24" height="24" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="38"
            fill="none"
            stroke="rgba(86, 196, 242, 0.28)"
            strokeWidth="12"
          />
          <circle
            cx="50"
            cy="50"
            r="38"
            fill="none"
            stroke="#56c4f2"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray="185 239"
            transform="rotate(-90 50 50)"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
