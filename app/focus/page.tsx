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
        <p className="mt-1 text-zinc-400">Süre dolduğunda oturum otomatik kaydedilir.</p>
      </header>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="flex flex-col items-center rounded-2xl border border-white/5 bg-white/[0.03] p-8 xl:col-span-2">
          <div className="flex gap-2">
            {DURATIONS.map((m) => (
              <button
                key={m}
                onClick={() => pickDuration(m)}
                disabled={running}
                className={`rounded-full px-4 py-1.5 text-sm transition-colors disabled:opacity-40 ${
                  duration === m ? "bg-violet-500/20 text-violet-300" : "text-zinc-400 hover:bg-white/5"
                }`}
              >
                {m} dk
              </button>
            ))}
          </div>

          <p className="my-8 font-mono text-7xl font-semibold tabular-nums md:text-8xl">
            {mm}:{ss}
          </p>

          <div className="mb-8 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-1000"
              style={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setRunning((r) => !r)}
              className="rounded-lg bg-violet-600 px-8 py-2.5 text-sm font-medium hover:bg-violet-500"
            >
              {running ? "Duraklat" : "Başlat"}
            </button>
            <button
              onClick={reset}
              className="rounded-lg border border-white/10 px-6 py-2.5 text-sm text-zinc-300 hover:bg-white/5"
            >
              Sıfırla
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-white/5 bg-white/[0.03] p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Bugünkü Oturumlar</h2>
            <span className="text-xs text-zinc-500">{formatMinutes(todayMin)}</span>
          </div>
          {todaySessions.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-500">Bugün henüz tamamlanmış oturum yok.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {[...todaySessions].reverse().map((s, i) => (
                <li key={s.id} className="flex justify-between rounded-xl bg-white/[0.03] px-3 py-2 text-sm">
                  <span className="text-zinc-300">Oturum {todaySessions.length - i}</span>
                  <span className="text-zinc-500">{s.minutes} dk</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}
