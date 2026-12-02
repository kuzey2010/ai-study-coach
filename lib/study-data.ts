"use client";

import { useEffect, useState } from "react";

// ---------- Tipler ----------
export type Priority = "low" | "medium" | "high";
export type Task = { id: string; title: string; date: string; priority: Priority; done: boolean };
export type Session = { id: string; date: string; minutes: number };
export type Habit = { id: string; name: string; doneDates: string[] };
export type AppData = { tasks: Task[]; sessions: Session[]; habits: Habit[] };

// ---------- Sabitler ----------
export const DAILY_GOAL_MIN = 240;
export const WEEKLY_GOAL_MIN = 1500;
export const PRIORITY_LABEL: Record<Priority, string> = { high: "Yüksek", medium: "Orta", low: "Düşük" };
const PRIORITY_RANK: Record<Priority, number> = { high: 3, medium: 2, low: 1 };
const STORAGE_KEY = "study-coach-data";
const EMPTY: AppData = { tasks: [], sessions: [], habits: [] };

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

// ---------- Tarih yardımcıları (yerel saat, YYYY-MM-DD) ----------
function parseKey(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function dateKey(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function shiftDay(key: string, n: number) {
  const d = parseKey(key);
  d.setDate(d.getDate() + n);
  return dateKey(d);
}

// Bugün dahil son n gün, en eskiden en yeniye
export function lastDays(today: string, n: number) {
  return Array.from({ length: n }, (_, i) => shiftDay(today, i - n + 1));
}

export const dayLabel = (key: string) => parseKey(key).toLocaleDateString("tr-TR", { weekday: "short" });
export const shortDate = (key: string) => parseKey(key).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
export const longDate = (key: string) =>
  parseKey(key).toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

// ---------- Hesaplama yardımcıları ----------
export function formatMinutes(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m}dk`;
  return m === 0 ? `${h}s` : `${h}s ${m}dk`;
}

export function minutesOn(sessions: Session[], date: string) {
  return sessions.filter((s) => s.date === date).reduce((sum, s) => sum + s.minutes, 0);
}

export function minutesIn(sessions: Session[], days: string[]) {
  return sessions.filter((s) => days.includes(s.date)).reduce((sum, s) => sum + s.minutes, 0);
}

export function habitStreak(habit: Habit, today: string) {
  // Bugün işaretlenmediyse seri dünden sayılır
  let day = habit.doneDates.includes(today) ? today : shiftDay(today, -1);
  let count = 0;
  while (habit.doneDates.includes(day)) {
    count++;
    day = shiftDay(day, -1);
  }
  return count;
}

export function sortTasks(tasks: Task[]) {
  return [...tasks].sort(
    (a, b) =>
      Number(a.done) - Number(b.done) ||
      a.date.localeCompare(b.date) ||
      PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority],
  );
}

// Kurallara dayalı, dürüst öneriler (API yok)
export function coachTips(data: AppData, today: string): string[] {
  if (!today) return [];
  const week = lastDays(today, 7);
  const todayMin = minutesOn(data.sessions, today);
  const weekMin = minutesIn(data.sessions, week);
  const studiedDays = week.filter((d) => minutesOn(data.sessions, d) > 0).length;
  const openTasks = data.tasks.filter((t) => !t.done);
  const overdue = openTasks.filter((t) => t.date < today);
  const todayHigh = openTasks.filter((t) => t.date === today && t.priority === "high");
  const habitsLeft = data.habits.filter((h) => !h.doneDates.includes(today));
  const tips: string[] = [];

  if (data.sessions.length === 0) {
    tips.push("Henüz hiç çalışma oturumu kaydetmedin. Focus Timer ile 25 dakikalık bir oturumla başla.");
  } else if (todayMin === 0) {
    tips.push(`Bugün henüz çalışmadın. Günlük hedef ${formatMinutes(DAILY_GOAL_MIN)}; tek bir kısa oturum bile ritmi başlatır.`);
  } else if (todayMin < DAILY_GOAL_MIN) {
    tips.push(`Bugün ${formatMinutes(todayMin)} çalıştın. Günlük hedefe ${formatMinutes(DAILY_GOAL_MIN - todayMin)} kaldı.`);
  } else {
    tips.push(`Günlük hedefi tamamladın (${formatMinutes(todayMin)}). Yarın için planını gözden geçirebilirsin.`);
  }

  const weekPct = Math.min(100, Math.round((weekMin / WEEKLY_GOAL_MIN) * 100));
  tips.push(`Son 7 günde ${formatMinutes(weekMin)} çalıştın; haftalık hedefinin %${weekPct}'i tamam.`);

  if (studiedDays < 3) {
    tips.push(`Son 7 günün yalnızca ${studiedDays} tanesinde çalıştın. Kısa ama düzenli oturumlar genelde daha kalıcı olur.`);
  }
  if (overdue.length > 0) {
    tips.push(`${overdue.length} görevin tarihi geçmiş. Bunları bitir ya da yeni tarih ver; birikmiş görevler motivasyonu düşürür.`);
  }
  if (todayHigh.length > 0) {
    tips.push(`Bugün için ${todayHigh.length} yüksek öncelikli görevin açık. Önce onlarla başla.`);
  }
  if (data.habits.length > 0 && habitsLeft.length > 0) {
    tips.push(`Bugün henüz işaretlemediğin alışkanlıklar: ${habitsLeft.map((h) => h.name).join(", ")}.`);
  }
  return tips;
}

// ---------- Veri hook'u (LocalStorage) ----------
export function useAppData() {
  const [data, setData] = useState<AppData>(EMPTY);
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState("");

  // Yükleme: sunucuda değil, tarayıcıda çalışır
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setData({ ...EMPTY, ...JSON.parse(raw) });
    } catch {
      // Bozuk veri varsa boş başla
    }
    setToday(dateKey(new Date()));
    setReady(true);
  }, []);

  // Kayıt: yükleme bitmeden üzerine yazmamak için ready kontrolü
  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data, ready]);

  return { data, setData, ready, today };
}
