import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, sanitizeText } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const milestonePatchSchema = z.object({
  id: z.string(),
  status: z.enum(["UPCOMING", "COMPLETED", "ADJUSTED"]),
  notes: z.string().max(300).optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = milestonePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const existing = await prisma.transformationMilestone.findFirst({
    where: { id: parsed.data.id, userId: user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Milestone not found" }, { status: 404 });
  }

  const updated = await prisma.transformationMilestone.update({
    where: { id: existing.id },
    data: {
      status: parsed.data.status,
      completedAt: parsed.data.status === "COMPLETED" ? new Date() : null,
      notes: parsed.data.notes ? sanitizeText(parsed.data.notes, 300) : existing.notes,
    },
  });

  return NextResponse.json({ milestone: updated });
}
