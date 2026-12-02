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
        <p className="mt-1.5 text-zinc-400">Her gün yapmak istediğin küçük alışkanlıkları takip et.</p>
      </header>

      <form onSubmit={addHabit} className="ui-card mb-6 flex gap-3 p-5">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Yeni alışkanlık (ör. 30 dk kitap oku)"
          className="ui-input flex-1"
        />
        <button type="submit" className="ui-btn-primary">
          Ekle
        </button>
      </form>

      {data.habits.length === 0 ? (
        <p className="text-sm text-zinc-400">Henüz alışkanlık yok. Yukarıdan ilk alışkanlığını ekle.</p>
      ) : (
        <ul className="space-y-3">
          {data.habits.map((h) => {
            const doneToday = h.doneDates.includes(today);
            return (
              <li
                key={h.id}
                className="ui-card ui-lift flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex-1">
                  <p className="font-medium text-zinc-100">{h.name}</p>
                  <p className="text-xs text-zinc-400">Seri: {today && habitStreak(h, today)} gün</p>
                </div>
                <div className="flex gap-1.5" aria-label="Son 7 gün">
                  {last7.map((d) => (
                    <span
                      key={d}
                      title={shortDate(d)}
                      className={`h-3 w-3 rounded-full transition-colors ${h.doneDates.includes(d) ? "bg-emerald-400" : "bg-white/[0.08]"}`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleToday(h.id)}
                    className={`cursor-pointer rounded-lg px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
                      doneToday
                        ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-inset ring-emerald-400/25"
                        : "border border-white/10 text-zinc-300 hover:border-white/20 hover:bg-white/[0.05]"
                    }`}
                  >
                    {doneToday ? "Bugün tamam ✓" : "Bugün işaretle"}
                  </button>
                  <button
                    onClick={() => removeHabit(h.id)}
                    className="cursor-pointer text-xs font-medium text-rose-400 transition-colors hover:text-rose-300"
                  >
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
