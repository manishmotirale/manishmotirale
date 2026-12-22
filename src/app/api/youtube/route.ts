import { NextRequest, NextResponse } from "next/server";

const DEFAULT_LIST_ID = "LRYRIztqYw5RgIIlYbYWArebOTp2Hl_wbUH1w";
const LIST_ID_RE = /^[A-Za-z0-9_-]{10,80}$/;
const CACHE_TTL_MS = 6 * 3600_000;

export interface YouTubeTrack {
  videoId: string;
  title: string;
  author: string;
  duration: string;
}

interface PlaylistResponse {
  id: string;
  title: string;
  tracks: YouTubeTrack[];
}

const cache = new Map<string, { at: number; data: PlaylistResponse }>();

function extractListId(raw: string): string {
  const s = raw.trim();
  if (!s) return DEFAULT_LIST_ID;
  const fromQuery = s.match(/[?&]list=([A-Za-z0-9_-]{10,80})/);
  if (fromQuery?.[1]) return fromQuery[1];
  if (LIST_ID_RE.test(s)) return s;
  return DEFAULT_LIST_ID;
}

function collectTracksFromInitialData(root: unknown): {
  title: string;
  tracks: YouTubeTrack[];
} {
  const data = root as Record<string, unknown>;
  const metaTitle =
    (
      data?.metadata as
        | { playlistMetadataRenderer?: { title?: string } }
        | undefined
    )?.playlistMetadataRenderer?.title || "YouTube Playlist";

  const tracks: YouTubeTrack[] = [];
  const seen = new Set<string>();

  function walk(node: unknown) {
    if (!node || typeof node !== "object") return;
    const obj = node as Record<string, unknown>;

    // Modern YouTube / YouTube Music Recap lockupViewModel
    if (obj.lockupViewModel && typeof obj.lockupViewModel === "object") {
      const lv = obj.lockupViewModel as Record<string, unknown>;
      const videoId = typeof lv.contentId === "string" ? lv.contentId : "";
      if (/^[A-Za-z0-9_-]{11}$/.test(videoId) && !seen.has(videoId)) {
        seen.add(videoId);
        const meta = (lv.metadata as Record<string, unknown> | undefined)
          ?.lockupMetadataViewModel as Record<string, unknown> | undefined;
        const title =
          ((meta?.title as Record<string, unknown> | undefined)?.content as
            | string
            | undefined) || `Track ${tracks.length + 1}`;
        const rows = (
          (meta?.metadata as Record<string, unknown> | undefined)
            ?.contentMetadataViewModel as Record<string, unknown> | undefined
        )?.metadataRows as
          | Array<{ metadataParts?: Array<{ text?: { content?: string } }> }>
          | undefined;
        const author = rows?.[0]?.metadataParts?.[0]?.text?.content || "";

        let duration = "";
        const overlays = (
          (lv.contentImage as Record<string, unknown> | undefined)
            ?.thumbnailViewModel as Record<string, unknown> | undefined
        )?.overlays as Array<Record<string, unknown>> | undefined;
        if (Array.isArray(overlays)) {
          for (const ov of overlays) {
            const badges = (
              ov?.thumbnailOverlayBadgeViewModel as
                | Record<string, unknown>
                | undefined
            )?.thumbnailBadges as
              | Array<{ thumbnailBadgeViewModel?: { text?: string } }>
              | undefined;
            const txt = badges?.[0]?.thumbnailBadgeViewModel?.text;
            if (txt) {
              duration = txt;
              break;
            }
          }
        }

        tracks.push({ videoId, title, author, duration });
      }
      return;
    }

    // Classic YouTube playlistVideoRenderer
    if (
      obj.playlistVideoRenderer &&
      typeof obj.playlistVideoRenderer === "object"
    ) {
      const pv = obj.playlistVideoRenderer as Record<string, unknown>;
      const videoId = typeof pv.videoId === "string" ? pv.videoId : "";
      if (/^[A-Za-z0-9_-]{11}$/.test(videoId) && !seen.has(videoId)) {
        seen.add(videoId);
        const titleObj = pv.title as
          | { runs?: Array<{ text?: string }>; simpleText?: string }
          | undefined;
        const title =
          titleObj?.runs?.map((r) => r.text || "").join("") ||
          titleObj?.simpleText ||
          `Track ${tracks.length + 1}`;
        const byline = pv.shortBylineText as
          | { runs?: Array<{ text?: string }> }
          | undefined;
        const author = byline?.runs?.map((r) => r.text || "").join("") || "";
        const duration =
          (pv.lengthText as { simpleText?: string } | undefined)?.simpleText ||
          "";
        tracks.push({ videoId, title, author, duration });
      }
      return;
    }

    for (const val of Object.values(obj)) {
      walk(val);
    }
  }

  walk(data);
  return { title: metaTitle, tracks };
}

export async function GET(req: NextRequest) {
  const listId = extractListId(req.nextUrl.searchParams.get("list") || "");
  const hit = cache.get(listId);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
    return NextResponse.json(hit.data, {
      status: 200,
      headers: {
        "Cache-Control": "public, max-age=1800, s-maxage=21600",
      },
    });
  }

  try {
    const res = await fetch(
      `https://www.youtube.com/playlist?list=${encodeURIComponent(listId)}`,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9",
        },
        signal: AbortSignal.timeout(9000),
      },
    );
    if (!res.ok) {
      throw new Error(`YouTube playlist HTTP ${res.status}`);
    }
    const html = await res.text();
    const match = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
    if (!match?.[1]) {
      throw new Error("Missing ytInitialData");
    }
    const parsed = JSON.parse(match[1]) as unknown;
    const { title, tracks } = collectTracksFromInitialData(parsed);

    const payload: PlaylistResponse = {
      id: listId,
      title,
      tracks,
    };
    if (tracks.length > 0) {
      if (cache.size > 20) cache.clear();
      cache.set(listId, { at: Date.now(), data: payload });
    }
    return NextResponse.json(payload, {
      status: 200,
      headers: {
        "Cache-Control": "public, max-age=1800, s-maxage=21600",
      },
    });
  } catch (err) {
    console.warn("[api/youtube]", (err as Error)?.message);
    return NextResponse.json(
      { id: listId, title: "Manish XP Playlist", tracks: [] },
      { status: 200 },
    );
  }
}
