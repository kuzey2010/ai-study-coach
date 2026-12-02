"use client";

import AppShell from "../_components/app-shell";
import WeeklyBars from "../_components/weekly-bars";
import {
  dayLabel,
  formatMinutes,
  lastDays,
  minutesIn,
  minutesOn,
  shiftDay,
  useAppData,
} from "@/lib/study-data";

export default function AnalyticsPage() {
  const { data, today } = useAppData();

  const week = today ? lastDays(today, 7) : [];
  const weekMin = minutesIn(data.sessions, week);
  const dailyAvg = Math.round(weekMin / 7);
  const weekValues = week.map((d) => ({ label: dayLabel(d), value: minutesOn(data.sessions, d) }));
  const best = weekValues.reduce((b, v) => (v.value > b.value ? v : b), { label: "", value: 0 });

  // Son 4 hafta: en eski solda
  const fourWeeks = today
    ? [0, 1, 2, 3]
        .map((k) => ({
          label: k === 0 ? "Bu hafta" : `${k} hf önce`,
          value: minutesIn(data.sessions, lastDays(shiftDay(today, -7 * k), 7)),
        }))
        .reverse()
    : [];

  const habitChecks = data.habits.reduce((sum, h) => sum + week.filter((d) => h.doneDates.includes(d)).length, 0);
  const habitRate = data.habits.length && week.length ? Math.round((habitChecks / (data.habits.length * 7)) * 100) : 0;
  const completedTasks = data.tasks.filter((t) => t.done).length;

  const cards = [
    { title: "Bu Hafta Toplam", value: formatMinutes(weekMin), detail: "Son 7 gün" },
    { title: "Günlük Ortalama", value: formatMinutes(dailyAvg), detail: "Son 7 gün üzerinden" },
    {
      title: "En Verimli Gün",
      value: best.value > 0 ? best.label : "—",
      detail: best.value > 0 ? formatMinutes(best.value) : "Henüz kayıt yok",
    },
    { title: "Alışkanlık Oranı", value: `%${habitRate}`, detail: "Son 7 gün" },
    { title: "Tamamlanan Görev", value: String(completedTasks), detail: `Toplam ${data.tasks.length} görev` },
  ];

  return (
    <AppShell>
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Analytics</h1>
        <p className="mt-1 text-zinc-400">Çalışma sürelerin ve alışkanlık performansın.</p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((c) => (
          <div key={c.title} className="rounded-2xl border border-white/5 bg-white/[0.03] p-5">
            <p className="text-sm text-zinc-400">{c.title}</p>
            <p className="mt-2 text-2xl font-semibold">{c.value}</p>
            <p className="mt-1 text-xs text-zinc-500">{c.detail}</p>
          </div>
        ))}
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-white/5 bg-white/[0.03] p-5">
          <h2 className="font-semibold">Son 7 Gün</h2>
          <div className="mt-6">
            <WeeklyBars items={weekValues} />
          </div>
        </section>
        <section className="rounded-2xl border border-white/5 bg-white/[0.03] p-5">
          <h2 className="font-semibold">Son 4 Hafta</h2>
          <div className="mt-6">
            <WeeklyBars items={fourWeeks} />
          </div>
        </section>
      </div>
    </AppShell>
  );
}
