import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "MERITWISE — A Product of AXIOMIS TECHNOLOGIES";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#090909",
          color: "#F7F7F5",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          fontFamily: "Georgia, serif",
        }}
      >
        {/* Top gold accent bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid #BD9953",
            paddingTop: "24px",
          }}
        >
          <span
            style={{
              fontSize: "20px",
              letterSpacing: "0.26em",
              textTransform: "uppercase",
              color: "#E8D5A3",
              fontFamily: "sans-serif",
              fontWeight: 600,
            }}
          >
            MERITWISE
          </span>
          <span
            style={{
              fontSize: "15px",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#9A9A95",
              fontFamily: "sans-serif",
            }}
          >
            meritwise.in
          </span>
        </div>

        {/* Main editorial headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "920px" }}>
          <div
            style={{
              fontSize: "74px",
              lineHeight: 1.02,
              letterSpacing: "-0.025em",
              color: "#F7F7F5",
            }}
          >
            Learn smarter. Achieve more.
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.4,
              color: "#B5B5B5",
              fontFamily: "sans-serif",
              fontWeight: 400,
            }}
          >
            Self-paced professional courses with included assessments and permanent QR-verifiable certificates.
          </div>
        </div>

        {/* Bottom attribution */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.14)",
            paddingTop: "20px",
            fontFamily: "sans-serif",
          }}
        >
          <span
            style={{
              fontSize: "15px",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#8C8C89",
            }}
          >
            A Product of AXIOMIS TECHNOLOGIES
          </span>
          <span
            style={{
              fontSize: "15px",
              letterSpacing: "0.1em",
              color: "#E8D5A3",
            }}
          >
            India · INR
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
