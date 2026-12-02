"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const navItems = [
  { label: "Dashboard", href: "/", icon: "◧" },
  { label: "Study Planner", href: "/planner", icon: "▦" },
  { label: "Focus Timer", href: "/focus", icon: "◷" },
  { label: "Habits", href: "/habits", icon: "✓" },
  { label: "Analytics", href: "/analytics", icon: "↗" },
  { label: "AI Coach", href: "/coach", icon: "✦" },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen flex-col bg-[#0b0d12] text-zinc-100 md:flex-row">
      {/* Mobilde üst menü, masaüstünde sol menü */}
      <aside className="border-b border-white/[0.06] bg-[#0d1017]/90 backdrop-blur-md md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <Link href="/" className="flex items-center gap-3 px-5 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-bold shadow-lg shadow-violet-900/40 ring-1 ring-white/10">
            S
          </div>
          <span className="text-base font-semibold tracking-tight">Study Coach</span>
        </Link>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-violet-500/15 text-violet-200 ring-1 ring-inset ring-violet-400/20"
                    : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
                }`}
              >
                <span className="w-4 text-center">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 p-5 md:px-10 md:py-9">{children}</main>
    </div>
  );
}
