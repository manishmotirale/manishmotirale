import { NextRequest, NextResponse } from "next/server";

interface GuestbookEntry {
  id: string;
  name: string;
  from: string;
  msg: string;
  ts: number;
  ip?: string;
}

const LIMITS = {
  name: 40,
  from: 60,
  msg: 240,
  maxEntries: 100,
};

const DAY_MS = 86_400_000;
const GAP_MS = 30_000;
const PER_DAY = 5;
const LINK_RE = /https?:\/\/|www\./i;

const SEED_ENTRIES: GuestbookEntry[] = [
  {
    id: "mmwelcome01",
    name: "Manish Aadhar Motirale",
    from: "Pune, India",
    msg: "Welcome to Manish XP! Explore the 3D room, check out MyCity & NexaChat, play Mines or Pinball, and leave a note here.",
    ts: Date.UTC(2026, 4, 15, 10, 30, 0),
  },
  {
    id: "dypcoeai02",
    name: "Campus AI Club Peer",
    from: "DYPCOE Akurdi · SPPU",
    msg: "Loved the Gemini AI workshop demo and the retro CRT setup—super nostalgic and clean!",
    ts: Date.UTC(2026, 5, 2, 14, 15, 0),
  },
];

const memoryEntries: GuestbookEntry[] = [...SEED_ENTRIES];

function oneLine(val: unknown): string {
  return String(val ?? "")
    .replace(/[\u0000-\u001F\u007F]+/g, " ")
    .trim();
}

function randomId(): string {
  return (
    Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4)
  );
}

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "local";
  return req.headers.get("x-real-ip") || "local";
}

function toPublicEntry(e: GuestbookEntry) {
  return {
    id: e.id,
    name: e.name,
    from: e.from,
    msg: e.msg,
    ts: e.ts,
  };
}

export async function GET() {
  const entries = memoryEntries
    .slice()
    .sort((a, b) => b.ts - a.ts)
    .slice(0, LIMITS.maxEntries)
    .map(toPublicEntry);

  return NextResponse.json({ entries }, { status: 200 });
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

  const name = oneLine(body.name);
  const from = oneLine(body.from);
  const msg = oneLine(body.msg);
  const now = Date.now();

  const fresh: GuestbookEntry = {
    id: randomId(),
    name: name.slice(0, LIMITS.name),
    from: from.slice(0, LIMITS.from),
    msg: msg.slice(0, LIMITS.msg),
    ts: now,
  };

  // Honeypot check
  if (body.website) {
    return NextResponse.json(
      { ok: true, pending: true, entry: toPublicEntry(fresh) },
      { status: 200 },
    );
  }

  const errors: string[] = [];
  if (!name) errors.push("Please sign with your name.");
  else if (name.length > LIMITS.name)
    errors.push(`That name is a little long (max ${LIMITS.name} characters).`);
  if (from.length > LIMITS.from)
    errors.push(`"From" is a little long (max ${LIMITS.from} characters).`);
  if (!msg) errors.push("Please write a short message.");
  else if (msg.length > LIMITS.msg)
    errors.push(`The message is too long (max ${LIMITS.msg} characters).`);
  if (LINK_RE.test(msg) || LINK_RE.test(name) || LINK_RE.test(from)) {
    errors.push(
      "Links are not allowed in the guestbook. Please take the web address out and sign again.",
    );
  }

  if (errors.length > 0) {
    return NextResponse.json(
      { ok: false, error: "validation_failed", errors },
      { status: 400 },
    );
  }

  const ip = clientIp(req);
  const mine = memoryEntries.filter((e) => e.ip === ip && now - e.ts < DAY_MS);
  const latest = mine.reduce((m, e) => Math.max(m, e.ts), 0);

  if (latest && now - latest < GAP_MS) {
    const retryAfter = Math.ceil((GAP_MS - (now - latest)) / 1000);
    return NextResponse.json(
      {
        ok: false,
        error: "slow_down",
        retryAfter,
        errors: ["You just signed. Give it half a minute before signing again."],
      },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  if (mine.length >= PER_DAY) {
    const oldest = mine.reduce((m, e) => Math.min(m, e.ts), now);
    const retryAfter = Math.max(1, Math.ceil((oldest + DAY_MS - now) / 1000));
    return NextResponse.json(
      {
        ok: false,
        error: "too_many_entries",
        retryAfter,
        errors: ["You have already signed a few times today. Come back tomorrow."],
      },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  const saved: GuestbookEntry = { ...fresh, ip };
  memoryEntries.unshift(saved);
  if (memoryEntries.length > LIMITS.maxEntries) {
    memoryEntries.length = LIMITS.maxEntries;
  }

  return NextResponse.json(
    { ok: true, pending: false, entry: toPublicEntry(saved) },
    { status: 200 },
  );
}
