import { NextRequest, NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;
const DEFAULT_TO = "manishmotirale@gmail.com";

const WINDOW_MS = 10 * 60_000;
const LIMIT = 5;
const hits = new Map<string, number[]>();

function oneLine(val: unknown, max: number): string {
  return String(val ?? "")
    .replace(/[\u0000-\u001F\u007F]+/g, " ")
    .trim()
    .slice(0, max);
}

function cleanText(val: unknown, max: number): string {
  return String(val ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n?/g, "\n")
    .trim()
    .slice(0, max);
}

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "unknown";
}

function checkRateLimit(ip: string): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const prev = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (prev.length >= LIMIT) {
    const oldest = prev[0] ?? now;
    const retryAfter = Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000));
    return { ok: false, retryAfter };
  }
  prev.push(now);
  hits.set(ip, prev);
  if (hits.size > 500) {
    for (const [k, v] of hits.entries()) {
      if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    }
  }
  return { ok: true, retryAfter: 0 };
}

export async function POST(req: NextRequest) {
  const ct = req.headers.get("content-type") || "";
  if (!ct.toLowerCase().includes("application/json")) {
    return NextResponse.json({ ok: false, error: "expected_json" }, { status: 415 });
  }

  let body: Record<string, unknown> | null = null;
  try {
    const parsed = (await req.json()) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      body = parsed as Record<string, unknown>;
    }
  } catch {
    body = null;
  }

  if (!body) {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  // Honeypot: bots fill hidden website field
  if (body.website) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const from = oneLine(body.from ?? body.email, 254);
  const subject = oneLine(body.subject, 150) || "Hello from Manish XP";
  const rawMessage = String(body.message ?? "");
  const message = cleanText(rawMessage, 5000);

  const errors: string[] = [];
  if (!EMAIL_RE.test(from)) errors.push("Please enter a valid email address.");
  if (message.length < 2) errors.push("Please write a message.");
  if (rawMessage.length > 5000) errors.push("Message is too long (max 5000 characters).");

  if (errors.length > 0) {
    return NextResponse.json(
      { ok: false, error: "validation_failed", errors },
      { status: 400 },
    );
  }

  const ip = clientIp(req);
  const rl = checkRateLimit(ip);
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, error: "too_many_messages", retryAfter: rl.retryAfter },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } },
    );
  }

  const toEmail =
    process.env.CONTACT_TO || process.env.CONTACT_TO_EMAIL || DEFAULT_TO;
  const resendKey = process.env.RESEND_API_KEY;
  const formspreeUrl = process.env.FORMSPREE_ENDPOINT;

  // 1. Resend provider
  if (resendKey) {
    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from:
            process.env.CONTACT_FROM ||
            process.env.CONTACT_FROM_EMAIL ||
            "Manish XP <onboarding@resend.dev>",
          to: toEmail
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          reply_to: from,
          subject: `[Manish XP] ${subject}`,
          text: `From: ${from}\nIP: ${ip}\n\n${message}\n`,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (r.ok) {
        return NextResponse.json({ ok: true }, { status: 200 });
      }
      console.error("[api/contact] resend status", r.status);
    } catch (e) {
      console.error("[api/contact] resend failed", e);
    }
  }

  // 2. Formspree provider
  if (formspreeUrl) {
    try {
      const r = await fetch(formspreeUrl, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: from,
          subject: `[Manish XP] ${subject}`,
          message,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (r.ok) {
        return NextResponse.json({ ok: true }, { status: 200 });
      }
    } catch (e) {
      console.error("[api/contact] formspree failed", e);
    }
  }

  // 3. Clean fallback: prefilled mailto URL opened automatically by Contact Me app
  const mailBody = `${message}\n\n(from ${from})`;
  const mailto = `mailto:${DEFAULT_TO}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(mailBody)}`;
  return NextResponse.json({ ok: false, mailto }, { status: 200 });
}
