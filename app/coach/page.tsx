"use client";

import AppShell from "../_components/app-shell";
import { coachTips, useAppData } from "@/lib/study-data";

export default function CoachPage() {
  const { data, today } = useAppData();
  const tips = coachTips(data, today);

  return (
    <AppShell>
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">AI Coach</h1>
        <p className="mt-1 text-zinc-400">
          Öneriler yalnızca kayıtlı çalışma verilerine göre kurallarla üretilir; yapay zekâ veya dış API kullanılmaz.
        </p>
      </header>

      <ul className="space-y-3">
        {tips.map((tip) => (
          <li key={tip} className="rounded-xl border border-white/5 bg-white/[0.03] px-5 py-4 text-sm leading-6 text-zinc-200">
            {tip}
          </li>
        ))}
      </ul>
    </AppShell>
  );
}
