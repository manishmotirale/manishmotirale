import { NextRequest, NextResponse } from "next/server";
import { COMPANY_GREETINGS } from "@content/profile";

const SLUG_RE = /^[a-z0-9-]{1,40}$/;

export async function GET(req: NextRequest) {
  const slug = (req.nextUrl.searchParams.get("s") || "").trim().toLowerCase();
  if (!SLUG_RE.test(slug)) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  const entry = COMPANY_GREETINGS[slug];
  if (!entry) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  return NextResponse.json(
    {
      ok: true,
      company: entry.displayName,
      note: entry.stickyNote || `Hi ${entry.displayName} :)`,
      open: entry.openApp || "",
    },
    { status: 200 },
  );
}
