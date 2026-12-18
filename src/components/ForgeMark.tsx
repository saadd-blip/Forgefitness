import Link from "next/link";

export function ForgeMark({
  href = "/",
  dark = false,
}: {
  href?: string;
  dark?: boolean;
}) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group">
      <span className="flex h-8 w-8 items-center justify-center rounded bg-[#286B52] text-white transition-colors group-hover:bg-[#194735]">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 6H20M4 12H15M4 18H10"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="square"
          />
          <rect x="17" y="10" width="3" height="8" fill="currentColor" />
        </svg>
      </span>
      <span
        className={`text-sm font-extrabold tracking-[0.14em] uppercase ${
          dark ? "text-white" : "text-[#171A19]"
        }`}
      >
        FORGE <span className="font-semibold text-[#286B52]">FITNESS</span>
      </span>
    </Link>
  );
}
