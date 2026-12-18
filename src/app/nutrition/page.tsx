import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { PublicNutritionPreview } from "@/components/PublicNutritionPreview";

export default async function NutritionPublicPage() {
  const [user, foods] = await Promise.all([
    getSessionUser(),
    prisma.foodItem.findMany({
      where: { isPublished: true },
      orderBy: [{ isPakistani: "desc" }, { name: "asc" }],
    }),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F2] text-[#171A19]">
      <PublicNavbar isAuthenticated={Boolean(user)} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold tracking-[0.15em] text-[#286B52] uppercase">
            NUTRITION &amp; MEAL PLANNING ENGINE
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Realistic nutrition built around whole foods and Pakistani staples.
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#747B76]">
            Supports balanced, high-protein, fat-loss, vegetarian, vegan,
            budget-conscious, and Pakistani traditional plans with validated
            Mifflin-St Jeor calorie and macro estimates.
          </p>
        </div>

        <PublicNutritionPreview
          sampleFoods={foods}
          isAuthenticated={Boolean(user)}
        />
      </main>
      <PublicFooter />
    </div>
  );
}
