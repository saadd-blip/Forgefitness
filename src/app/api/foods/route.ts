import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const pakistaniOnly = searchParams.get("pakistani") === "true";
  const category = searchParams.get("category")?.toUpperCase() ?? "";

  const foods = await prisma.foodItem.findMany({
    where: {
      isPublished: true,
      ...(pakistaniOnly ? { isPakistani: true } : {}),
      ...(category && category !== "ALL" ? { category } : {}),
    },
    orderBy: [{ isPakistani: "desc" }, { name: "asc" }],
  });

  const filtered = q
    ? foods.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.category.toLowerCase().includes(q) ||
          f.dietTagsJson.toLowerCase().includes(q)
      )
    : foods;

  return NextResponse.json({ foods: filtered });
}
