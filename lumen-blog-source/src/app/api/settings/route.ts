import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const s = await db.siteSettings.findUnique({ where: { id: "singleton" } });
  return NextResponse.json({
    siteTitle: s?.siteTitle ?? "Lumen Blog",
    siteTagline: s?.siteTagline ?? "",
    aboutText: s?.aboutText ?? "",
    facebookUrl: s?.facebookUrl ?? "",
    youtubeUrl: s?.youtubeUrl ?? "",
    twitterUrl: s?.twitterUrl ?? "",
    instagramUrl: s?.instagramUrl ?? "",
    contactEmail: s?.contactEmail ?? "",
    contactPhone: s?.contactPhone ?? "",
    contactAddress: s?.contactAddress ?? "",
  });
}

export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const allowed = [
    "siteTitle",
    "siteTagline",
    "aboutText",
    "facebookUrl",
    "youtubeUrl",
    "twitterUrl",
    "instagramUrl",
    "contactEmail",
    "contactPhone",
    "contactAddress",
  ];
  const data: Record<string, string> = {};
  for (const k of allowed) {
    if (typeof body[k] === "string") data[k] = body[k];
  }

  const updated = await db.siteSettings.upsert({
    where: { id: "singleton" },
    create: { id: "singleton", ...data },
    update: data,
  });

  return NextResponse.json({ settings: updated });
}
