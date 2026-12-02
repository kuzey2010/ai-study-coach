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
        <p className="mt-1.5 max-w-2xl text-zinc-400">
          Öneriler yalnızca kayıtlı çalışma verilerine göre kurallarla üretilir; yapay zekâ veya dış API kullanılmaz.
        </p>
      </header>

      <ul className="space-y-3">
        {tips.map((tip) => (
          <li
            key={tip}
            className="ui-card ui-lift flex gap-4 px-5 py-4 text-sm leading-6 text-zinc-100"
          >
            <span
              aria-hidden
              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-br from-violet-400 to-indigo-400"
            />
            <span>{tip}</span>
          </li>
        ))}
      </ul>
    </AppShell>
  );
}
