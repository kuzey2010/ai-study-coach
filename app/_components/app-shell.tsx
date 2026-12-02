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
      <aside className="border-b border-white/5 bg-[#0f1219] md:w-60 md:shrink-0 md:border-b-0 md:border-r">
        <Link href="/" className="flex items-center gap-2 px-5 py-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-bold">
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
                className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  active
                    ? "bg-violet-500/15 text-violet-300"
                    : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                }`}
              >
                <span className="w-4 text-center">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <main className="flex-1 p-5 md:p-8">{children}</main>
    </div>
  );
}
