import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const photo = await prisma.progressPhoto.findUnique({ where: { id } });

  // Strict owner-only enforcement (not even admins may view private progress photos)
  if (!photo || photo.userId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const safeKey = path.basename(photo.storageKey);
  const fullPath = path.join(
    process.cwd(),
    "storage",
    "private-photos",
    user.id,
    safeKey
  );

  try {
    const fileBuf = await fs.readFile(fullPath);
    return new NextResponse(fileBuf, {
      status: 200,
      headers: {
        "Content-Type": photo.mimeType,
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Photo not found" }, { status: 404 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const photo = await prisma.progressPhoto.findFirst({
    where: { id, userId: user.id },
  });
  if (!photo) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const safeKey = path.basename(photo.storageKey);
  const fullPath = path.join(
    process.cwd(),
    "storage",
    "private-photos",
    user.id,
    safeKey
  );
  await fs.unlink(fullPath).catch(() => {});
  await prisma.progressPhoto.delete({ where: { id: photo.id } });

  return NextResponse.json({ ok: true });
}
