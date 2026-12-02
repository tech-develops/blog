import { NextRequest, NextResponse } from "next/server";

interface OEmbedResponse {
  title?: string;
  author_name?: string;
  thumbnail_url?: string;
  thumbnail_width?: number;
  thumbnail_height?: number;
  html?: string;
  provider_name?: string;
}

function extractVideoId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname === "youtu.be") {
      return u.pathname.slice(1) || null;
    }
    if (u.hostname.endsWith("youtube.com")) {
      if (u.pathname === "/watch") return u.searchParams.get("v");
      const m = u.pathname.match(/\/(embed|shorts|v)\/([\w-]+)/);
      if (m) return m[2];
    }
    return null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const { url } = await req.json();
  if (!url || typeof url !== "string") {
    return NextResponse.json({ error: "url is required" }, { status: 400 });
  }

  const videoId = extractVideoId(url);
  if (!videoId) {
    return NextResponse.json({ error: "Not a valid YouTube URL" }, { status: 400 });
  }

  // Use YouTube oEmbed (no API key needed)
  try {
    const r = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${videoId}`
      )}`,
      { next: { revalidate: 60 * 60 } }
    );
    if (!r.ok) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }
    const data = (await r.json()) as OEmbedResponse;
    const thumbnail =
      data.thumbnail_url ||
      `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

    return NextResponse.json({
      videoId,
      url: `https://www.youtube.com/watch?v=${videoId}`,
      embedUrl: `https://www.youtube.com/embed/${videoId}`,
      title: data.title || "YouTube video",
      author: data.author_name,
      thumbnail,
      html: data.html,
      provider: data.provider_name || "YouTube",
    });
  } catch (e) {
    console.error("youtube oembed error", e);
    return NextResponse.json({ error: "Failed to fetch video info" }, { status: 502 });
  }
}
