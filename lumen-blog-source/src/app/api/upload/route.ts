import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import sharp from "sharp";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const MAX_BYTES = 12 * 1024 * 1024; // 12MB cap on input

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "Only image files are allowed" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File too large (max 12MB)" }, { status: 400 });
  }

  const buf = Buffer.from(await file.arrayBuffer());

  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${Date.now()}-${randomBytes(6).toString("hex")}.webp`;
  const outPath = path.join(UPLOAD_DIR, name);

  try {
    // Compress: resize if larger than 1600px wide, convert to webp, quality 78
    let pipeline = sharp(buf, { failOn: "none" }).rotate(); // auto-orient EXIF
    const meta = await sharp(buf).metadata();
    if ((meta.width || 0) > 1600) {
      pipeline = pipeline.resize({ width: 1600, withoutEnlargement: true });
    }
    await pipeline.webp({ quality: 78 }).toFile(outPath);
  } catch (e) {
    console.error("sharp error", e);
    return NextResponse.json({ error: "Image processing failed" }, { status: 500 });
  }

  const url = `/uploads/${name}`;
  const stats = await sharp(outPath).metadata();
  return NextResponse.json({
    url,
    width: stats.width,
    height: stats.height,
    format: "webp",
  });
}
