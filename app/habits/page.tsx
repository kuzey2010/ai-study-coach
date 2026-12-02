"use client";

import { FormEvent, useState } from "react";
import AppShell from "../_components/app-shell";
import { habitStreak, lastDays, shortDate, uid, useAppData } from "@/lib/study-data";

export default function HabitsPage() {
  const { data, setData, today } = useAppData();
  const [name, setName] = useState("");

  const last7 = today ? lastDays(today, 7) : [];

  const addHabit = (e: FormEvent) => {
    e.preventDefault();
    const habitName = name.trim();
    if (!habitName) return;
    setData((d) => ({ ...d, habits: [...d.habits, { id: uid(), name: habitName, doneDates: [] }] }));
    setName("");
  };

  const toggleToday = (id: string) =>
    setData((d) => ({
      ...d,
      habits: d.habits.map((h) => {
        if (h.id !== id) return h;
        const done = h.doneDates.includes(today);
        return { ...h, doneDates: done ? h.doneDates.filter((x) => x !== today) : [...h.doneDates, today] };
      }),
    }));

  const removeHabit = (id: string) => setData((d) => ({ ...d, habits: d.habits.filter((h) => h.id !== id) }));

  return (
    <AppShell>
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Habits</h1>
        <p className="mt-1 text-zinc-400">Her gün yapmak istediğin küçük alışkanlıkları takip et.</p>
      </header>

      <form onSubmit={addHabit} className="mb-6 flex gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-5">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Yeni alışkanlık (ör. 30 dk kitap oku)"
          className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-violet-500"
        />
        <button type="submit" className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-medium hover:bg-violet-500">
          Ekle
        </button>
      </form>

      {data.habits.length === 0 ? (
        <p className="text-sm text-zinc-500">Henüz alışkanlık yok. Yukarıdan ilk alışkanlığını ekle.</p>
      ) : (
        <ul className="space-y-3">
          {data.habits.map((h) => {
            const doneToday = h.doneDates.includes(today);
            return (
              <li
                key={h.id}
                className="flex flex-col gap-3 rounded-xl bg-white/[0.03] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex-1">
                  <p className="font-medium">{h.name}</p>
                  <p className="text-xs text-zinc-500">Seri: {today && habitStreak(h, today)} gün</p>
                </div>
                <div className="flex gap-1.5" aria-label="Son 7 gün">
                  {last7.map((d) => (
                    <span
                      key={d}
                      title={shortDate(d)}
                      className={`h-3 w-3 rounded-full ${h.doneDates.includes(d) ? "bg-emerald-400" : "bg-white/10"}`}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => toggleToday(h.id)}
                    className={`rounded-lg px-4 py-1.5 text-sm transition-colors ${
                      doneToday
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "border border-white/10 text-zinc-300 hover:bg-white/5"
                    }`}
                  >
                    {doneToday ? "Bugün tamam ✓" : "Bugün işaretle"}
                  </button>
                  <button onClick={() => removeHabit(h.id)} className="text-xs text-rose-400 hover:text-rose-300">
                    Sil
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}
