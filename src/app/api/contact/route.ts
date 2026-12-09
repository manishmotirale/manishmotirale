import { NextResponse } from "next/server";
import { EMAIL_ADDRESS } from "@/data/portfolio";

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  company?: unknown; // Honeypot field — must stay empty
}

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;
const ipHits = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return true;
  }
  entry.count += 1;
  return false;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  try {
    const forwardedFor = request.headers.get("x-forwarded-for");
    const clientIp = forwardedFor?.split(",")[0]?.trim() || "local";

    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Too many messages sent quickly. Please wait a minute and try again.",
        },
        { status: 429 }
      );
    }

    const body = (await request.json()) as ContactPayload;

    // Honeypot spam trap: return quiet success without sending
    if (typeof body.company === "string" && body.company.trim().length > 0) {
      return NextResponse.json({ ok: true, provider: "filtered" });
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { ok: false, error: "Please enter your name (2–100 characters)." },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email) || email.length > 160) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (message.length < 10 || message.length > 4000) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please enter a message between 10 and 4,000 characters.",
        },
        { status: 400 }
      );
    }

    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || EMAIL_ADDRESS;
    const fromEmail =
      process.env.CONTACT_FROM_EMAIL?.trim() ||
      "Portfolio Command Center <onboarding@resend.dev>";
    const formspreeEndpoint = process.env.FORMSPREE_ENDPOINT?.trim();

    // Option A: Resend REST API
    if (resendApiKey) {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: `[Portfolio Contact] Message from ${name}`,
          text: [
            `New portfolio inquiry for Manish Motirale`,
            `-----------------------------------------`,
            `Name: ${name}`,
            `Email: ${email}`,
            ``,
            `Message:`,
            message,
          ].join("\n"),
        }),
      });

      if (!resendRes.ok) {
        const errDetail = await resendRes.text().catch(() => "");
        console.error("[contact/resend] Delivery error:", resendRes.status, errDetail);
        return NextResponse.json(
          {
            ok: false,
            error:
              "Email provider rejected delivery. You can also reach out directly via manishmotirale@gmail.com.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        provider: "resend",
        message: "Transmission received. Manish will reply soon.",
      });
    }

    // Option B: Formspree Endpoint
    if (formspreeEndpoint) {
      const formspreeRes = await fetch(formspreeEndpoint, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          message,
          _subject: `[Portfolio Contact] Message from ${name}`,
        }),
      });

      if (!formspreeRes.ok) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Form endpoint could not forward your message. Please email manishmotirale@gmail.com directly.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        provider: "formspree",
        message: "Transmission received. Manish will reply soon.",
      });
    }

    // Unconfigured provider: in production tell user cleanly with mailto fallback;
    // in development acknowledge clearly so local QA works out of the box.
    if (process.env.NODE_ENV !== "production") {
      console.info("[contact/dev-preview] Configure RESEND_API_KEY in .env.local to deliver live emails.", {
        name,
        email,
        messageLength: message.length,
      });
      return NextResponse.json({
        ok: true,
        provider: "dev-preview",
        message:
          "Validated locally (dev preview mode). Set RESEND_API_KEY or FORMSPREE_ENDPOINT in Vercel/.env.local for live email delivery.",
      });
    }

    return NextResponse.json(
      {
        ok: false,
        fallbackMailto: true,
        error:
          "Direct form relay is not configured yet—opening your email client or write to manishmotirale@gmail.com.",
      },
      { status: 503 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Malformed request payload. Please check your inputs and try again.",
      },
      { status: 400 }
    );
  }
}
