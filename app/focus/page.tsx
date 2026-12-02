"use client";

import { useEffect, useState } from "react";
import AppShell from "../_components/app-shell";
import { formatMinutes, minutesOn, uid, useAppData } from "@/lib/study-data";

const DURATIONS = [15, 25, 45];

export default function FocusPage() {
  const { data, setData, today } = useAppData();
  const [duration, setDuration] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  // Sayaç: her saniye bir azalt
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  // Süre dolunca oturumu kaydet ve sayacı sıfırla
  useEffect(() => {
    if (running && secondsLeft <= 0) {
      setRunning(false);
      setSecondsLeft(duration * 60);
      setData((d) => ({
        ...d,
        sessions: [...d.sessions, { id: uid(), date: today, minutes: duration }],
      }));
    }
  }, [running, secondsLeft, duration, today, setData]);

  const pickDuration = (minutes: number) => {
    if (running) return;
    setDuration(minutes);
    setSecondsLeft(minutes * 60);
  };

  const reset = () => {
    setRunning(false);
    setSecondsLeft(duration * 60);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const progress = ((duration * 60 - secondsLeft) / (duration * 60)) * 100;

  const todaySessions = data.sessions.filter((s) => s.date === today);
  const todayMin = minutesOn(data.sessions, today);

  return (
    <AppShell>
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Focus Timer</h1>
        <p className="mt-1.5 text-zinc-400">Süre dolduğunda oturum otomatik kaydedilir.</p>
      </header>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="ui-card flex flex-col items-center p-8 xl:col-span-2">
          <div className="flex gap-1.5 rounded-full border border-white/[0.06] bg-white/[0.03] p-1">
            {DURATIONS.map((m) => (
              <button
                key={m}
                onClick={() => pickDuration(m)}
                disabled={running}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${
                  duration === m
                    ? "bg-violet-500/20 text-violet-200 shadow-inner shadow-violet-400/10"
                    : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
                }`}
              >
                {m} dk
              </button>
            ))}
          </div>

          <p className="my-8 font-mono text-7xl font-semibold tabular-nums tracking-tight md:text-8xl">
            {mm}:{ss}
          </p>

          <div className="mb-8 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-1000"
              style={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
            />
          </div>

          <div className="flex gap-3">
            <button onClick={() => setRunning((r) => !r)} className="ui-btn-primary px-8 py-2.5">
              {running ? "Duraklat" : "Başlat"}
            </button>
            <button onClick={reset} className="ui-btn-ghost px-6 py-2.5">
              Sıfırla
            </button>
          </div>
        </section>

        <section className="ui-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold tracking-tight">Bugünkü Oturumlar</h2>
            <span className="text-xs font-medium text-zinc-400">{formatMinutes(todayMin)}</span>
          </div>
          {todaySessions.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-400">Bugün henüz tamamlanmış oturum yok.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {[...todaySessions].reverse().map((s, i) => (
                <li key={s.id} className="ui-row flex justify-between px-3 py-2 text-sm">
                  <span className="text-zinc-100">Oturum {todaySessions.length - i}</span>
                  <span className="text-zinc-400">{s.minutes} dk</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}
