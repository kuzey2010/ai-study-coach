"use client";

import Link from "next/link";
import AppShell from "./_components/app-shell";
import WeeklyBars from "./_components/weekly-bars";
import {
  DAILY_GOAL_MIN,
  WEEKLY_GOAL_MIN,
  dayLabel,
  formatMinutes,
  lastDays,
  longDate,
  minutesIn,
  minutesOn,
  sortTasks,
  useAppData,
} from "@/lib/study-data";

export default function DashboardPage() {
  const { data, setData, today } = useAppData();

  const week = today ? lastDays(today, 7) : [];
  const todayMin = minutesOn(data.sessions, today);
  const weekMin = minutesIn(data.sessions, week);
  const todayTasks = sortTasks(data.tasks.filter((t) => t.date === today));
  const doneToday = todayTasks.filter((t) => t.done).length;

  const stats = [
    {
      title: "Günlük Çalışma",
      value: formatMinutes(todayMin),
      detail: `Hedef: ${formatMinutes(DAILY_GOAL_MIN)}`,
      progress: (todayMin / DAILY_GOAL_MIN) * 100,
      accent: "from-violet-500 to-indigo-500",
    },
    {
      title: "Tamamlanan Görevler",
      value: `${doneToday} / ${todayTasks.length}`,
      detail: todayTasks.length === 0 ? "Bugün için görev yok" : `Bugün ${todayTasks.length - doneToday} görev kaldı`,
      progress: todayTasks.length ? (doneToday / todayTasks.length) * 100 : 0,
      accent: "from-emerald-400 to-teal-500",
    },
    {
      title: "Haftalık Hedef",
      value: `${formatMinutes(weekMin)} / ${formatMinutes(WEEKLY_GOAL_MIN)}`,
      detail: `%${Math.min(100, Math.round((weekMin / WEEKLY_GOAL_MIN) * 100))} tamamlandı`,
      progress: (weekMin / WEEKLY_GOAL_MIN) * 100,
      accent: "from-amber-400 to-orange-500",
    },
  ];

  const toggleTask = (id: string) =>
    setData((d) => ({ ...d, tasks: d.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) }));

  return (
    <AppShell>
      <header className="mb-8">
        <p className="text-sm capitalize text-zinc-500">{today && longDate(today)}</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Tekrar hoş geldin 👋</h1>
        <p className="mt-1.5 text-zinc-400">Bugünkü ilerlemen aşağıda. Hedeflerine devam et.</p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="ui-card ui-lift p-5"
          >
            <p className="text-sm font-medium text-zinc-400">{stat.title}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{stat.value}</p>
            <p className="mt-1 text-xs text-zinc-400">{stat.detail}</p>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${stat.accent}`}
                style={{ width: `${Math.min(Math.max(stat.progress, 0), 100)}%` }}
              />
            </div>
          </div>
        ))}
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="ui-card p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold tracking-tight">Son 7 Gün</h2>
            <span className="text-xs text-zinc-400">Çalışma süresi</span>
          </div>
          <div className="mt-6">
            <WeeklyBars
              items={week.map((d) => ({ label: dayLabel(d), value: minutesOn(data.sessions, d) }))}
            />
          </div>
        </section>

        <section className="ui-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold tracking-tight">Bugünkü Görevler</h2>
            <Link href="/planner" className="ui-link text-xs font-medium">
              Yönet →
            </Link>
          </div>
          {todayTasks.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-400">
              Bugün için görev yok. <Link href="/planner" className="ui-link">Planner&apos;a ekle</Link>.
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {todayTasks.map((task) => (
                <li key={task.id} className="ui-row flex items-center gap-3 px-3 py-3">
                  <button
                    onClick={() => toggleTask(task.id)}
                    aria-label={task.done ? "Görevi geri al" : "Görevi tamamla"}
                    className={`flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border text-xs transition-colors ${
                      task.done
                        ? "border-emerald-400 bg-emerald-400/20 text-emerald-300"
                        : "border-zinc-600 text-transparent hover:border-zinc-400"
                    }`}
                  >
                    ✓
                  </button>
                  <span className={`flex-1 text-sm ${task.done ? "text-zinc-500 line-through" : "text-zinc-100"}`}>
                    {task.title}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}
