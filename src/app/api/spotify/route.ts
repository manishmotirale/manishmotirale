import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";

const DEFAULT_PLAYLIST_ID = "6rmbRweMbmm9Ne6DOQiwm6";
const DAY_MS = 86_400_000;

interface PlaylistPayload {
  id?: string;
  name: string;
  owner: string;
  cover: string;
  tracks: Array<{
    title: string;
    artists: string;
    ms: number;
    uri: string;
    preview?: string;
    art?: string;
  }>;
  source?: string;
}

const cache = new Map<string, { at: number; data: PlaylistPayload }>();

function nbsp(val: unknown): string {
  return String(val ?? "")
    .replace(/\u00a0/g, " ")
    .trim();
}

function extractPlaylistId(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return DEFAULT_PLAYLIST_ID;
  const m =
    trimmed.match(/playlist[/:]([A-Za-z0-9]{16,32})/) ||
    trimmed.match(/^([A-Za-z0-9]{16,32})$/);
  return m?.[1] || DEFAULT_PLAYLIST_ID;
}

async function fetchViaEmbed(id: string): Promise<PlaylistPayload> {
  const r = await fetch(`https://open.spotify.com/embed/playlist/${id}`, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
      Accept: "text/html",
      "Accept-Language": "en",
    },
    signal: AbortSignal.timeout(7000),
  });
  if (!r.ok) throw new Error(`spotify embed ${r.status}`);
  const html = await r.text();
  const m = html.match(
    /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/,
  );
  if (!m?.[1]) throw new Error("spotify embed: missing __NEXT_DATA__");

  const parsed = JSON.parse(m[1]) as {
    props?: {
      pageProps?: {
        state?: {
          data?: {
            entity?: {
              name?: string;
              title?: string;
              coverArt?: { sources?: Array<{ url?: string; width?: number }> };
              trackList?: Array<{
                uri?: string;
                title?: string;
                subtitle?: string;
                duration?: number;
                audioPreview?: { url?: string };
              }>;
            };
          };
        };
      };
    };
  };

  const entity = parsed?.props?.pageProps?.state?.data?.entity;
  if (!entity || !Array.isArray(entity.trackList)) {
    throw new Error("spotify embed: unexpected entity shape");
  }

  const sources = entity.coverArt?.sources || [];
  const cover =
    sources
      .slice()
      .sort((a, b) => (b.width || 0) - (a.width || 0))[0]?.url ||
    sources[0]?.url ||
    "";

  const tracks = entity.trackList
    .filter((t) => t && typeof t.uri === "string")
    .map((t) => ({
      title: nbsp(t.title),
      artists: nbsp(t.subtitle),
      ms: (t.duration ?? 0) | 0,
      uri: String(t.uri),
      ...(typeof t.audioPreview?.url === "string" &&
      t.audioPreview.url.startsWith("https://")
        ? { preview: t.audioPreview.url }
        : {}),
    }));

  if (!tracks.length) throw new Error("spotify embed: empty trackList");

  return {
    id,
    name: nbsp(entity.name || entity.title || "Late-Night Coding Mix"),
    owner: "Manish",
    cover,
    tracks,
    source: "embed",
  };
}

async function readLocalSnapshot(id: string): Promise<PlaylistPayload> {
  const filePath = path.join(
    process.cwd(),
    "public",
    "data",
    "playlist-snapshot.json",
  );
  const raw = await readFile(filePath, "utf8");
  const snap = JSON.parse(raw) as PlaylistPayload;
  return {
    id,
    name: snap.name || "My Shazam Tracks",
    owner: "Manish",
    cover: snap.cover || "",
    tracks: Array.isArray(snap.tracks) ? snap.tracks : [],
    source: "snapshot",
  };
}

export async function GET(req: NextRequest) {
  const rawPlaylist = req.nextUrl.searchParams.get("playlist") || "";
  const previews = req.nextUrl.searchParams.get("previews") === "1";
  const id = extractPlaylistId(rawPlaylist);
  const cacheKey = previews ? `${id}:p` : id;

  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.at < DAY_MS) {
    return NextResponse.json(cached.data, {
      status: 200,
      headers: {
        "Cache-Control":
          "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  }

  try {
    const live = await fetchViaEmbed(id);
    if (cache.size > 30) cache.clear();
    cache.set(cacheKey, { at: Date.now(), data: live });
    return NextResponse.json(live, {
      status: 200,
      headers: {
        "Cache-Control":
          "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  } catch {
    try {
      const snap = await readLocalSnapshot(id);
      return NextResponse.json(snap, {
        status: 200,
        headers: { "Cache-Control": "public, max-age=600" },
      });
    } catch {
      return NextResponse.json(
        { error: "spotify_unavailable", fallback: "/data/playlist-snapshot.json" },
        { status: 502 },
      );
    }
  }
}
