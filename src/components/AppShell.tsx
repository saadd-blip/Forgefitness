"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Dumbbell,
  Play,
  BookOpen,
  Utensils,
  ClipboardList,
  TrendingUp,
  Camera,
  Bot,
  Bell,
  User,
  Settings,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Trophy,
} from "lucide-react";
import { ForgeMark } from "./ForgeMark";

export interface AppShellUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

const APP_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/plan", label: "My Fitness Plan", icon: ClipboardList },
  { href: "/calendar", label: "Workout Calendar", icon: CalendarDays },
  { href: "/workout", label: "Workout Player", icon: Play },
  { href: "/exercises", label: "Exercise Library", icon: Dumbbell },
  { href: "/nutrition-planner", label: "Nutrition Planner", icon: Utensils },
  { href: "/meal-tracker", label: "Meal Tracker", icon: BookOpen },
  { href: "/sports", label: "Sports Mode", icon: Trophy },
  { href: "/progress", label: "Progress Tracker", icon: TrendingUp },
  { href: "/journal", label: "Transformation Journal", icon: Camera },
  { href: "/assistant", label: "AI Assistant", icon: Bot },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/profile", label: "Profile & Assessment", icon: User },
  { href: "/settings", label: "Account Settings", icon: Settings },
];

export function AppShell({
  user,
  title,
  subtitle,
  children,
}: {
  user: AppShellUser;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-16 items-center border-b border-[#E6E9E5] px-5">
          <ForgeMark href="/dashboard" />
        </div>
        <nav className="space-y-1 p-3">
          {APP_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#286B52] text-white font-semibold"
                    : "text-[#171A19] hover:bg-[#F4F5F2]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {user.role === "ADMIN" && (
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className={`mt-2 flex items-center gap-3 rounded-md border border-[#E6E9E5] px-3 py-2 text-sm font-semibold transition-colors ${
                pathname.startsWith("/admin")
                  ? "bg-[#171A19] text-white"
                  : "bg-[#F4F5F2] text-[#171A19] hover:bg-[#E6E9E5]"
              }`}
            >
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#286B52]" />
              <span>Admin Console</span>
            </Link>
          )}
        </nav>
      </div>

      <div className="border-t border-[#E6E9E5] p-4">
        <div className="mb-3">
          <p className="truncate text-sm font-semibold text-[#171A19]">
            {user.name}
          </p>
          <p className="truncate text-xs text-[#747B76]">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-[#E6E9E5] bg-white px-3 py-2 text-xs font-semibold text-[#171A19] transition-colors hover:bg-[#F4F5F2]"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F4F5F2]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E6E9E5] bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="absolute top-4 right-4 rounded-md p-1 text-[#747B76] hover:text-[#171A19]"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="h-full overflow-y-auto">{navContent}</div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E6E9E5] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="rounded-md border border-[#E6E9E5] p-2 text-[#171A19] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-base font-bold tracking-tight text-[#171A19] sm:text-lg">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden text-xs text-[#747B76] sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/workout"
              className="rounded-md bg-[#286B52] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#194735]"
            >
              Start Workout
            </Link>
            <Link
              href="/assistant"
              className="hidden rounded-md border border-[#E6E9E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#171A19] transition-colors hover:bg-[#F4F5F2] sm:inline-flex"
            >
              Coach
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
