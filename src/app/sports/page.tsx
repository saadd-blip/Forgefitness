import { getSessionUser } from "@/lib/auth";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { AppShell } from "@/components/AppShell";
import { SportsClient } from "@/components/SportsClient";

export default async function SportsPage() {
  const user = await getSessionUser();

  if (user) {
    return (
      <AppShell
        user={user}
        title="Sports & Performance Mode"
        subtitle="Supplementary strength, mobility, conditioning, and injury-prevention education"
      >
        <SportsClient
          isAuthenticated={true}
          activeSport={user.profile?.sportInterest}
        />
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F2] text-[#171A19]">
      <PublicNavbar isAuthenticated={false} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold tracking-[0.15em] text-[#286B52] uppercase">
            SPORTS &amp; PERFORMANCE MODE
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Strength &amp; conditioning tailored to your sport.
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#747B76]">
            Select Cricket, Football, Basketball, Running, Boxing, Cycling, or
            General Athletic Conditioning to add targeted durability and work
            capacity to your weekly training.
          </p>
        </div>
        <SportsClient isAuthenticated={false} />
      </main>
      <PublicFooter />
    </div>
  );
}
