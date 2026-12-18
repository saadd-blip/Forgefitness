import Link from "next/link";
import { ForgeMark } from "./ForgeMark";

export function PublicFooter() {
  return (
    <footer className="border-t border-[#E6E9E5] bg-[#171A19] text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <ForgeMark href="/" dark />
            <p className="mt-4 text-sm leading-relaxed text-[#A3AAA4]">
              Build your strength. Shape your journey. Structured training
              programming, nutrition planning, and long-term progress tracking.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#A3AAA4] uppercase">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E6E9E5]">
              <li>
                <Link href="/programs" className="hover:text-white">
                  Transformation Programs
                </Link>
              </li>
              <li>
                <Link href="/goals" className="hover:text-white">
                  Goal Profiles
                </Link>
              </li>
              <li>
                <Link href="/exercises" className="hover:text-white">
                  Exercise Library
                </Link>
              </li>
              <li>
                <Link href="/nutrition" className="hover:text-white">
                  Nutrition Engine
                </Link>
              </li>
              <li>
                <Link href="/sports" className="hover:text-white">
                  Sports Performance
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#A3AAA4] uppercase">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E6E9E5]">
              <li>
                <Link href="/about" className="hover:text-white">
                  About FORGE
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white">
                  FAQ &amp; Methodology
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#A3AAA4] uppercase">
              Evidence &amp; Safety
            </h3>
            <p className="mt-4 text-xs leading-relaxed text-[#A3AAA4]">
              FORGE FITNESS provides structured training and nutrition estimates
              for educational fitness planning. It does not replace medical care
              or individualized clinical guidance. Results vary by consistency,
              recovery, nutrition, and individual biology.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#A3AAA4] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} FORGE FITNESS. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/faq" className="hover:text-white">
              Privacy &amp; Data Protection
            </Link>
            <Link href="/login" className="hover:text-white">
              Member Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
