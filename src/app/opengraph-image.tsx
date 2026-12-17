import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.name} — ${siteConfig.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0b0d0f",
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(232,234,236,0.16) 1.5px, transparent 0)",
          backgroundSize: "28px 28px",
          color: "#e8eaec",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 56,
              height: 56,
              borderRadius: 14,
              border: "2px solid rgba(70,200,190,0.55)",
              background: "#111417",
              color: "#46c8be",
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            &gt;_
          </div>
          <div style={{ display: "flex", alignItems: "baseline", fontSize: 30, fontWeight: 600, letterSpacing: "-0.02em" }}>
            anas<span style={{ color: "#46c8be" }}>.</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, color: "#46c8be", fontSize: 24 }}>
            <span>&gt;</span>
            <span>{siteConfig.role}</span>
          </div>
          <div
            style={{
              fontSize: 76,
              fontWeight: 700,
              letterSpacing: "-0.035em",
              lineHeight: 1.05,
            }}
          >
            Md Anas Sabah
          </div>
          <div style={{ maxWidth: 940, fontSize: 27, lineHeight: 1.5, color: "#a9b2b9" }}>
            Building scalable full-stack applications, AI-powered products, secure backends and
            real-time communication platforms.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #22282e",
            paddingTop: 26,
            fontSize: 22,
            color: "#8d969d",
          }}
        >
          <span>Patna, Bihar, India · Asia/Kolkata</span>
          <span style={{ color: "#46c8be" }}>{siteConfig.url.replace(/^https?:\/\//, "")}</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
