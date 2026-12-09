import { ImageResponse } from "next/og";

export const alt =
  "Manish Aadhar Motirale — Interactive 3D Full-Stack Developer Portfolio";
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
          backgroundColor: "#050505",
          backgroundImage:
            "radial-gradient(circle at 18% 22%, rgba(220, 38, 38, 0.28), transparent 48%), radial-gradient(circle at 86% 80%, rgba(127, 29, 29, 0.35), transparent 52%)",
          padding: "58px 68px",
          color: "#f5f0e6",
          border: "2px solid rgba(239, 68, 68, 0.35)",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "14px",
                background: "linear-gradient(135deg, #dc2626, #7f1d1d)",
                border: "2px solid #ef4444",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "30px",
                fontWeight: 800,
                color: "#ffffff",
              }}
            >
              M
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "15px",
                  letterSpacing: "0.24em",
                  color: "#ef4444",
                  textTransform: "uppercase",
                  fontWeight: 700,
                }}
              >
                THE ARCHITECT&apos;S COMMAND CENTER
              </span>
              <span style={{ fontSize: "18px", color: "#a3a3a3" }}>
                3D Interactive Portfolio · Recruiter Quick View
              </span>
            </div>
          </div>

          <div
            style={{
              padding: "10px 20px",
              borderRadius: "999px",
              backgroundColor: "rgba(220, 38, 38, 0.16)",
              border: "1px solid rgba(239, 68, 68, 0.5)",
              color: "#fca5a5",
              fontSize: "18px",
              fontWeight: 600,
            }}
          >
            Pune, Maharashtra · Open to Roles
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div
            style={{
              fontSize: "68px",
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              color: "#f5f0e6",
            }}
          >
            MANISH AADHAR MOTIRALE
          </div>
          <div
            style={{
              fontSize: "28px",
              fontWeight: 600,
              color: "#ef4444",
            }}
          >
            Full-Stack Developer | B.E. Computer Engineering @ SPPU (9.02 CGPA)
          </div>
          <div
            style={{
              fontSize: "22px",
              color: "#d4d4d8",
              maxWidth: "960px",
              lineHeight: 1.4,
            }}
          >
            Avishkar (SPPU) Winner · Web Dev Intern @ The Developers Arena ·
            Google Gemini Student Ambassador · Next.js, TypeScript, React, C++
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(245, 240, 230, 0.14)",
            paddingTop: "22px",
            fontSize: "19px",
            color: "#a3a3a3",
          }}
        >
          <span>MyCity · NexaChat · AlgoArena · Gen-V</span>
          <span style={{ color: "#f5f0e6" }}>github.com/manishmotirale</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
