import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Yantr — Software, IT, AI, Cloud & SaaS solutions for business growth";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "space-between",
          background: "#FFFFFF",
          padding: 72,
          position: "relative",
          fontFamily: "sans-serif",
        }}
      >
        {/* faint engineering grid */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(23,43,77,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(23,43,77,0.06) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        {/* glow orbs */}
        <div
          style={{
            position: "absolute",
            width: 560,
            height: 560,
            right: -140,
            top: -140,
            borderRadius: 9999,
            background: "radial-gradient(circle, rgba(0,82,204,0.25), transparent 65%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 380,
            height: 380,
            left: -120,
            bottom: -160,
            borderRadius: 9999,
            background: "radial-gradient(circle, rgba(0,101,255,0.2), transparent 65%)",
          }}
        />

        {/* wordmark */}
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 52,
              height: 52,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid #0052CC",
              borderRadius: 10,
              transform: "rotate(45deg)",
            }}
          />
          <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: "-0.02em", color: "#172B4D" }}>
            YANTR
          </div>
        </div>

        {/* headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 12,
            maxWidth: 900,
          }}
        >
          <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.05, color: "#172B4D", display: "flex", flexWrap: "wrap" }}>
            We build the ones that make businesses{" "}
            <span style={{ color: "#0052CC" }}>grow fast.</span>
          </div>
        </div>

        {/* footer strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            fontSize: 26,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "rgba(23,43,77,0.6)",
          }}
        >
          <span>Custom Software · AI · Cloud · SaaS · Web</span>
          <span style={{ color: "#0052CC" }}>India</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
