"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Prototype Hub", badge: "Overview" },
  { href: "/kids", label: "Kids Mode (4–8)", badge: "Spec 1" },
  { href: "/kids/engine", label: "Visual Engine (4–8)", badge: "Spec 2" },
  { href: "/teen", label: "Guided Studio (9–15)", badge: "Spec 3" },
  { href: "/guardian", label: "Guardian View", badge: "Sync" },
];

export default function PrototypeNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-black text-white shadow-sm">
            DK
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-extrabold tracking-tight text-slate-900">
              DevKin Prototype
            </span>
            <span className="block text-[11px] font-medium text-slate-500">
              Multi-Age Learning Showcase
            </span>
          </div>
        </Link>

        <nav
          aria-label="Prototype views"
          className="flex flex-wrap items-center gap-1.5"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  (item.href !== "/kids" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-white text-slate-500"
                  }`}
                >
                  {item.badge}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

