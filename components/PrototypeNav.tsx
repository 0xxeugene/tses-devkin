"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LuLayoutGrid,
  LuPawPrint,
  LuPuzzle,
  LuUsers,
  LuZap,
} from "react-icons/lu";

const NAV_ITEMS = [
  { href: "/", label: "Hub", icon: LuLayoutGrid },
  { href: "/kids", label: "Kids 4–8", icon: LuPawPrint },
  { href: "/kids/engine", label: "Engine", icon: LuPuzzle },
  { href: "/teen", label: "Studio 9–15", icon: LuZap },
  { href: "/guardian", label: "Guardian", icon: LuUsers },
];

export default function PrototypeNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/85 backdrop-blur-lg">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Clean Minimal Brand */}
        <Link
          href="/"
          className="text-base font-black tracking-tight text-slate-900 transition hover:text-indigo-600"
        >
          DevKin
        </Link>

        {/* Sleek Segmented Pill Navigation */}
        <nav
          aria-label="Prototype views"
          className="flex items-center gap-0.5 overflow-x-auto rounded-full bg-slate-100/90 p-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  (item.href !== "/kids" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                  active
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
