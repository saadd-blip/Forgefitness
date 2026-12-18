import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { clearSessionCookie, getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Delete private photos directory from disk if present
  const userPhotoDir = path.join(
    process.cwd(),
    "storage",
    "private-photos",
    user.id
  );
  await fs.rm(userPhotoDir, { recursive: true, force: true }).catch(() => {});

  await prisma.systemLog.create({
    data: {
      level: "INFO",
      category: "PRIVACY",
      message: "User deleted their own account and data",
    },
  });

  await prisma.user.delete({ where: { id: user.id } });
  await clearSessionCookie();

  return NextResponse.json({ ok: true });
}
