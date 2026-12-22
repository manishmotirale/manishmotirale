import { ImageResponse } from "next/og";
import { PROFILE } from "@content/profile";

export const alt = `${PROFILE.fullName} — ${PROFILE.workshopTitle}`;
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
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#13325c",
          backgroundImage:
            "linear-gradient(to right, rgba(232, 238, 242, 0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(232, 238, 242, 0.1) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          padding: "52px 62px",
          color: "#E8EEF2",
          border: "4px solid #E8EEF2",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "2px solid rgba(232, 238, 242, 0.35)",
            paddingBottom: "20px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "56px",
                height: "56px",
                backgroundColor: "#1B2633",
                border: "2px solid #3CC8B4",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "30px",
                fontWeight: 800,
                color: "#FFB547",
              }}
            >
              M
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "16px",
                  letterSpacing: "0.2em",
                  color: "#3CC8B4",
                  textTransform: "uppercase",
                  fontWeight: 700,
                }}
              >
                {`${PROFILE.osName} // 3D ROOM & INTERACTIVE DESKTOP`}
              </span>
              <span style={{ fontSize: "18px", color: "#E8EEF2" }}>
                3D CRT Bedroom &amp; Interactive XP-Style Portfolio
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              padding: "10px 20px",
              backgroundColor: "#1B2633",
              border: "2px solid #FFB547",
              color: "#FFB547",
              fontSize: "18px",
              fontWeight: 700,
            }}
          >
            {`${PROFILE.drawingNumber} · PUNE`}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div
            style={{
              fontSize: "66px",
              fontWeight: 800,
              letterSpacing: "-0.02em",
              lineHeight: 1.06,
              color: "#E8EEF2",
            }}
          >
            {PROFILE.fullName.toUpperCase()}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "28px",
              fontWeight: 700,
              color: "#FFB547",
            }}
          >
            {`${PROFILE.targetRole} · B.E. Comp. Eng @ SPPU (${PROFILE.cgpa} CGPA)`}
          </div>
          <div
            style={{
              fontSize: "21px",
              color: "#d4e3f0",
              maxWidth: "980px",
              lineHeight: 1.4,
            }}
          >
            1st Place Avishkar (SPPU) · Web Dev Intern @ The Developers Arena ·
            Google Gemini Student Ambassador · Next.js, TypeScript, LLMs, C++
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(232, 238, 242, 0.35)",
            paddingTop: "20px",
            fontSize: "19px",
            color: "#3CC8B4",
            fontWeight: 600,
          }}
        >
          <span>MyCity · NexaChat · API Pilot · Gen-V · AlgoArena</span>
          <span style={{ color: "#E8EEF2" }}>github.com/manishmotirale</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
