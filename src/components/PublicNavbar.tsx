"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, ArrowRight } from "lucide-react";
import { ForgeMark } from "./ForgeMark";

const NAV_LINKS = [
  { href: "/programs", label: "Programs" },
  { href: "/goals", label: "Goals" },
  { href: "/exercises", label: "Exercises" },
  { href: "/nutrition", label: "Nutrition" },
  { href: "/sports", label: "Sports" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
];

export function PublicNavbar({
  isAuthenticated = false,
}: {
  isAuthenticated?: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E9E5] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <ForgeMark href="/" />

        <nav className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors ${
                  active
                    ? "text-[#286B52] font-semibold"
                    : "text-[#747B76] hover:text-[#171A19]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-md bg-[#286B52] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#194735]"
            >
              Open Dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-md px-3.5 py-2 text-sm font-semibold text-[#171A19] transition-colors hover:bg-[#F4F5F2]"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#286B52] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#194735]"
              >
                Start Assessment <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation menu"
          className="inline-flex items-center justify-center rounded-md border border-[#E6E9E5] p-2 text-[#171A19] lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#E6E9E5] bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col space-y-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`rounded-md px-3 py-2 text-sm font-medium ${
                  pathname === item.href
                    ? "bg-[#F4F5F2] text-[#286B52] font-semibold"
                    : "text-[#171A19] hover:bg-[#F4F5F2]"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/faq"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium text-[#171A19] hover:bg-[#F4F5F2]"
            >
              FAQ
            </Link>
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium text-[#171A19] hover:bg-[#F4F5F2]"
            >
              Contact
            </Link>
            <div className="mt-3 flex flex-col gap-2 border-t border-[#E6E9E5] pt-3">
              {isAuthenticated ? (
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className="rounded-md bg-[#286B52] px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="rounded-md border border-[#E6E9E5] px-4 py-2.5 text-center text-sm font-semibold text-[#171A19]"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setOpen(false)}
                    className="rounded-md bg-[#286B52] px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Start Assessment
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
