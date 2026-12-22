import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "public", "data", "site.json");
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as {
      settings?: Record<string, unknown>;
      projects?: Array<Record<string, unknown>>;
    };

    const settings = parsed.settings ?? {};
    const projects = Array.isArray(parsed.projects)
      ? parsed.projects.filter((p) => p && p.visible !== false)
      : [];

    return NextResponse.json(
      { settings, projects },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=300",
        },
      },
    );
  } catch (err) {
    console.error("[api/site]", err);
    return NextResponse.json({ error: "site_unavailable" }, { status: 500 });
  }
}
