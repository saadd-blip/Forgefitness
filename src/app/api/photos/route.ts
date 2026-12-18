import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { getSessionUser, sanitizeText } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024; // 5MB

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const photos = await prisma.progressPhoto.findMany({
    where: { userId: user.id },
    orderBy: [{ recordDate: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      recordDate: true,
      angle: true,
      caption: true,
      isPrivate: true,
      createdAt: true,
    },
  });

  return NextResponse.json(
    { photos },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const angle = String(formData.get("angle") || "FRONT").toUpperCase();
    const recordDate =
      String(formData.get("recordDate") || "") ||
      new Date().toISOString().slice(0, 10);
    const caption = String(formData.get("caption") || "");
    const consent = formData.get("consent") === "true";

    if (!consent) {
      return NextResponse.json(
        { error: "Explicit privacy consent is required to store progress photos." },
        { status: 400 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Valid image file is required." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, or WEBP images are accepted." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be 5MB or smaller." },
        { status: 400 }
      );
    }

    const validAngles = new Set(["FRONT", "SIDE", "BACK"]);
    const safeAngle = validAngles.has(angle) ? angle : "FRONT";
    const ext =
      file.type === "image/png"
        ? "png"
        : file.type === "image/webp"
          ? "webp"
          : "jpg";
    const fileName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${ext}`;

    // Stored strictly outside /public so it is never exposed on a public URL
    const userDir = path.join(
      process.cwd(),
      "storage",
      "private-photos",
      user.id
    );
    await fs.mkdir(userDir, { recursive: true });
    const fullPath = path.join(userDir, fileName);
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(fullPath, buffer);

    const photo = await prisma.progressPhoto.create({
      data: {
        userId: user.id,
        recordDate: /^\d{4}-\d{2}-\d{2}$/.test(recordDate)
          ? recordDate
          : new Date().toISOString().slice(0, 10),
        angle: safeAngle,
        storageKey: fileName,
        mimeType: file.type,
        sizeBytes: file.size,
        caption: caption ? sanitizeText(caption, 200) : null,
        isPrivate: true,
        consentAcknowledged: true,
      },
      select: {
        id: true,
        recordDate: true,
        angle: true,
        caption: true,
        isPrivate: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ photo });
  } catch (err) {
    console.error("Private photo upload error:", err);
    return NextResponse.json(
      { error: "Failed to store private photo." },
      { status: 500 }
    );
  }
}
