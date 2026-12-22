import { NextRequest, NextResponse } from "next/server";
import YTMusic from "ytmusic-api";

const DEFAULT_LIST_ID = "LRYRIztqYw5RgIIlYbYWArebOTp2Hl_wbUH1w";
const LIST_ID_RE = /^[A-Za-z0-9_-]{10,80}$/;
const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const CACHE_TTL_MS = 6 * 3600_000;

export interface YouTubeTrack {
  videoId: string;
  title: string;
  author: string;
  duration: string;
  thumbnail?: string;
}

interface PlaylistResponse {
  id: string;
  title: string;
  owner?: string;
  cover?: string;
  source: "ytmusic-api" | "html-parse" | "snapshot-fallback";
  tracks: YouTubeTrack[];
}

// Verified public tracks from LRYRIztqYw5RgIIlYbYWArebOTp2Hl_wbUH1w ("2026 Recap")
// used strictly as a last-resort fallback if a serverless datacenter IP is blocked by YouTube.
const FALLBACK_TRACKS: YouTubeTrack[] = [
  { videoId: "XM_Zfihnkb4", title: "It's About Time", author: "Naam Sujal, Dhanji, Siyaahi", duration: "7:08" },
  { videoId: "ebZj_nrmH-c", title: "Barsaat", author: "Banjaare, Roni", duration: "3:06" },
  { videoId: "r6uJ6ysmtuA", title: "3 DRAGS", author: "vichaar", duration: "3:05" },
  { videoId: "2dH4EIszUvk", title: "DAMN IT RABBIT", author: "whysoKai", duration: "" },
  { videoId: "GpQqgKYyiZk", title: "Payback", author: "whysoKai", duration: "" },
  { videoId: "cL0KKSPjZf8", title: "Boom Shaka", author: "KR$NA, Dhanda Nyoliwala", duration: "" },
  { videoId: "H8tJCmHQsBY", title: "Ankurit Moong", author: "Naam Sujal", duration: "" },
  { videoId: "Hxt0164bJcQ", title: "Izhaar", author: "whysoKai", duration: "" },
  { videoId: "nDjloeIB3Pc", title: "Sitaare | Ikkis", author: "Arijit Singh", duration: "" },
  { videoId: "QHdajZktFEU", title: "Bangles", author: "Sanju Rathod", duration: "" },
  { videoId: "lZylFqZ6jzc", title: "DIGGAJ", author: "rocKsun", duration: "" },
  { videoId: "9T-Zbxg9X_4", title: "Dooron Dooron (Live)", author: "Paresh Pahuja", duration: "" },
  { videoId: "HEGQOuo66jY", title: "Humdum", author: "Aditya Rikhari", duration: "" },
  { videoId: "eXgtMnhGrmc", title: "Paro (UNPLG'd)", author: "Aditya Rikhari", duration: "" },
  { videoId: "tpuAUPu6FCA", title: "Sajna Ve", author: "Aditya Rikhari, Ravator", duration: "" },
  { videoId: "7w7LdV1h0as", title: "Still Here", author: "Dino James", duration: "" },
  { videoId: "cStOvI74hQo", title: "Dekha Hi Nahi", author: "Osho Jain", duration: "" },
  { videoId: "aOlrR2p--n8", title: "BAJESH VISHAY | Red Bull 64 Bars", author: "Naam Sujal, Hisab", duration: "" },
  { videoId: "rd75Vs8pjcQ", title: "THAAT", author: "BABBAR", duration: "" },
  { videoId: "ICe60s06qKU", title: "Killa Klassic", author: "Naam Sujal", duration: "" },
  { videoId: "GeTdGkUFmi0", title: "NMC Ka Dagga", author: "Naam Sujal, Prathamesh", duration: "" },
  { videoId: "DxsDekHDKXo", title: "Paaro", author: "Aditya Rikhari", duration: "" },
  { videoId: "0D3eyojP1k0", title: "Prashasan", author: "rocKsun", duration: "" },
  { videoId: "Yd4tYw8fHEs", title: "Suroor", author: "Aditya Rikhari, Rochak Kohli", duration: "" },
  { videoId: "2OHysqwtSNM", title: "SALTANAT", author: "rocKsun", duration: "" },
  { videoId: "zSZ88NyzUEs", title: "Aag", author: "DIVINE", duration: "" },
  { videoId: "R-sh3kfdHQ4", title: "TERI YAAD", author: "Aditya Rikhari", duration: "" },
];

// Single unauthenticated YTMusic instance (NO cookies, NO login, NO passwords).
let ytClientPromise: Promise<YTMusic> | null = null;
function getYTMusic(): Promise<YTMusic> {
  if (!ytClientPromise) {
    const client = new YTMusic();
    ytClientPromise = client
      .initialize({
        GL: "IN",
        HL: "en",
        timeout: 12_000,
        retry: { retries: 1, delay: 400 },
        cache: { ttl: 10 * 60_000, size: 100 },
      })
      .then(() => client)
      .catch((err) => {
        ytClientPromise = null;
        throw err;
      });
  }
  return ytClientPromise;
}

const playlistCache = new Map<string, { at: number; data: PlaylistResponse }>();

function extractListId(raw: string): string {
  const s = raw.trim();
  if (!s) return DEFAULT_LIST_ID;
  const fromQuery = s.match(/[?&]list=([A-Za-z0-9_-]{10,80})/);
  if (fromQuery?.[1]) return fromQuery[1];
  if (LIST_ID_RE.test(s)) return s;
  return DEFAULT_LIST_ID;
}

function fmtSec(sec: number | null | undefined): string {
  if (typeof sec !== "number" || !Number.isFinite(sec) || sec <= 0) return "";
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function joinArtists(
  artists?: Array<{ name?: string }> | null,
  fallback?: { name?: string } | null,
): string {
  if (Array.isArray(artists) && artists.length > 0) {
    const names = artists.map((a) => (a?.name || "").trim()).filter(Boolean);
    if (names.length > 0) return names.join(", ");
  }
  return (fallback?.name || "").trim();
}

function bestThumb(
  thumbs?: Array<{ url?: string; width?: number }> | null,
): string {
  if (!Array.isArray(thumbs) || thumbs.length === 0) return "";
  const sorted = thumbs.slice().sort((a, b) => (b.width || 0) - (a.width || 0));
  return sorted[0]?.url || "";
}

// Secondary HTML parser fallback when ytmusic-api cannot reach browse endpoint
async function fetchPlaylistViaHtml(listId: string): Promise<PlaylistResponse | null> {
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
  if (!res.ok) return null;
  const html = await res.text();
  const match = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
  if (!match?.[1]) return null;
  const root = JSON.parse(match[1]) as Record<string, unknown>;
  const metaTitle =
    (
      root?.metadata as
        | { playlistMetadataRenderer?: { title?: string } }
        | undefined
    )?.playlistMetadataRenderer?.title || "YouTube Playlist";

  const tracks: YouTubeTrack[] = [];
  const seen = new Set<string>();

  function walk(node: unknown) {
    if (!node || typeof node !== "object") return;
    const obj = node as Record<string, unknown>;
    if (obj.lockupViewModel && typeof obj.lockupViewModel === "object") {
      const lv = obj.lockupViewModel as Record<string, unknown>;
      const videoId = typeof lv.contentId === "string" ? lv.contentId : "";
      if (VIDEO_ID_RE.test(videoId) && !seen.has(videoId)) {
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
        tracks.push({ videoId, title, author, duration: "" });
      }
      return;
    }
    if (obj.playlistVideoRenderer && typeof obj.playlistVideoRenderer === "object") {
      const pv = obj.playlistVideoRenderer as Record<string, unknown>;
      const videoId = typeof pv.videoId === "string" ? pv.videoId : "";
      if (VIDEO_ID_RE.test(videoId) && !seen.has(videoId)) {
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
          (pv.lengthText as { simpleText?: string } | undefined)?.simpleText || "";
        tracks.push({ videoId, title, author, duration });
      }
      return;
    }
    for (const val of Object.values(obj)) walk(val);
  }

  walk(root);
  if (tracks.length === 0) return null;
  return {
    id: listId,
    title: metaTitle,
    owner: "Manish Aadhar Motirale",
    source: "html-parse",
    tracks,
  };
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;

  // 1. Live song search via ytmusic-api (unauthenticated)
  const q = (sp.get("q") || "").trim().slice(0, 120);
  if (q) {
    try {
      const yt = await getYTMusic();
      const results = await yt.searchSongs(q, { limit: 15 });
      const tracks: YouTubeTrack[] = results
        .filter((s) => s && VIDEO_ID_RE.test(s.videoId))
        .map((s) => ({
          videoId: s.videoId,
          title: s.name || "Untitled Track",
          author: joinArtists(s.artists, s.artist),
          duration: fmtSec(s.duration),
          thumbnail: bestThumb(s.thumbnails),
        }));
      return NextResponse.json(
        { query: q, source: "ytmusic-api", tracks },
        { status: 200, headers: { "Cache-Control": "public, max-age=300" } },
      );
    } catch (err) {
      console.warn("[api/youtube] search failed:", (err as Error)?.message);
      return NextResponse.json(
        { query: q, source: "ytmusic-api", tracks: [], error: "search_unavailable" },
        { status: 200 },
      );
    }
  }

  // 2. Public lyrics lookup via ytmusic-api (uses getLyrics to avoid unsynced NaN Zod noise)
  const lyricsId = (sp.get("lyrics") || "").trim();
  if (lyricsId) {
    if (!VIDEO_ID_RE.test(lyricsId)) {
      return NextResponse.json({ videoId: lyricsId, lines: null }, { status: 400 });
    }
    try {
      const yt = await getYTMusic();
      const lines = await yt.getLyrics(lyricsId);
      return NextResponse.json(
        { videoId: lyricsId, source: "ytmusic-api", lines: lines ?? null },
        { status: 200, headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } },
      );
    } catch (err) {
      console.warn("[api/youtube] lyrics failed:", (err as Error)?.message);
      return NextResponse.json({ videoId: lyricsId, lines: null }, { status: 200 });
    }
  }

  // 3. Public Up Next queue via ytmusic-api
  const upNextId = (sp.get("upnext") || "").trim();
  if (upNextId) {
    if (!VIDEO_ID_RE.test(upNextId)) {
      return NextResponse.json({ videoId: upNextId, tracks: [] }, { status: 400 });
    }
    try {
      const yt = await getYTMusic();
      const list = await yt.getUpNexts(upNextId);
      const tracks: YouTubeTrack[] = (list || [])
        .filter((item) => item && VIDEO_ID_RE.test(item.videoId))
        .slice(0, 25)
        .map((item) => ({
          videoId: item.videoId,
          title: item.name || "Track",
          author: joinArtists(item.artists, item.artist),
          duration: fmtSec(item.duration),
          thumbnail: bestThumb(item.thumbnails),
        }));
      return NextResponse.json(
        { videoId: upNextId, source: "ytmusic-api", tracks },
        { status: 200, headers: { "Cache-Control": "public, max-age=900, s-maxage=3600" } },
      );
    } catch (err) {
      console.warn("[api/youtube] upnext failed:", (err as Error)?.message);
      return NextResponse.json({ videoId: upNextId, tracks: [] }, { status: 200 });
    }
  }

  // 4. Playlist metadata + full tracks via ytmusic-api (with HTML & snapshot fallbacks)
  const listId = extractListId(sp.get("list") || "");
  const hit = playlistCache.get(listId);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
    return NextResponse.json(hit.data, {
      status: 200,
      headers: { "Cache-Control": "public, max-age=1800, s-maxage=21600" },
    });
  }

  // Primary: official ytmusic-api npm package (unauthenticated, zero cookies)
  try {
    const yt = await getYTMusic();
    const [plMeta, plVideos] = await Promise.all([
      yt.getPlaylist(listId).catch(() => null),
      yt.getPlaylistVideos(listId),
    ]);
    const tracks: YouTubeTrack[] = (plVideos || [])
      .filter((v) => v && VIDEO_ID_RE.test(v.videoId))
      .map((v) => ({
        videoId: v.videoId,
        title: v.name || "Untitled Track",
        author: joinArtists(v.artists, v.artist),
        duration: fmtSec(v.duration),
        thumbnail: bestThumb(v.thumbnails),
      }));
    if (tracks.length > 0) {
      const payload: PlaylistResponse = {
        id: listId,
        title: plMeta?.name || (listId === DEFAULT_LIST_ID ? "2026 Recap" : "YouTube Music Playlist"),
        owner: plMeta?.artist?.name || "Manish Aadhar Motirale",
        cover: bestThumb(plMeta?.thumbnails),
        source: "ytmusic-api",
        tracks,
      };
      if (playlistCache.size > 20) playlistCache.clear();
      playlistCache.set(listId, { at: Date.now(), data: payload });
      return NextResponse.json(payload, {
        status: 200,
        headers: { "Cache-Control": "public, max-age=1800, s-maxage=21600" },
      });
    }
  } catch (err) {
    console.warn("[api/youtube] ytmusic-api playlist failed:", (err as Error)?.message);
  }

  // Secondary: unauthenticated public playlist HTML scrape
  try {
    const htmlRes = await fetchPlaylistViaHtml(listId);
    if (htmlRes && htmlRes.tracks.length > 0) {
      if (playlistCache.size > 20) playlistCache.clear();
      playlistCache.set(listId, { at: Date.now(), data: htmlRes });
      return NextResponse.json(htmlRes, {
        status: 200,
        headers: { "Cache-Control": "public, max-age=1800, s-maxage=21600" },
      });
    }
  } catch (err) {
    console.warn("[api/youtube] html fallback failed:", (err as Error)?.message);
  }

  // Final fallback for the owner's default playlist if upstream blocks serverless IP
  return NextResponse.json(
    {
      id: listId,
      title: listId === DEFAULT_LIST_ID ? "2026 Recap" : "Manish XP Playlist",
      owner: "Manish Aadhar Motirale",
      source: "snapshot-fallback",
      tracks: listId === DEFAULT_LIST_ID ? FALLBACK_TRACKS : [],
    },
    { status: 200 },
  );
}
