"use client";

import { FormEvent, useState } from "react";
import AppShell from "../_components/app-shell";
import { PRIORITY_LABEL, Priority, shortDate, sortTasks, uid, useAppData } from "@/lib/study-data";

const PRIORITY_STYLE: Record<Priority, string> = {
  high: "bg-rose-500/15 text-rose-300",
  medium: "bg-amber-500/15 text-amber-300",
  low: "bg-sky-500/15 text-sky-300",
};

const inputClass =
  "rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-violet-500";

export default function PlannerPage() {
  const { data, setData, today } = useAppData();

  // Yeni görev formu
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");

  // Düzenleme
  const [editId, setEditId] = useState<string | null>(null);
  const [draft, setDraft] = useState({ title: "", date: "", priority: "medium" as Priority });

  const addTask = (e: FormEvent) => {
    e.preventDefault();
    const name = title.trim();
    if (!name || !today) return;
    setData((d) => ({
      ...d,
      tasks: [...d.tasks, { id: uid(), title: name, date: date || today, priority, done: false }],
    }));
    setTitle("");
    setDate("");
    setPriority("medium");
  };

  const toggleTask = (id: string) =>
    setData((d) => ({ ...d, tasks: d.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) }));

  const removeTask = (id: string) => setData((d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== id) }));

  const startEdit = (id: string) => {
    const task = data.tasks.find((t) => t.id === id);
    if (!task) return;
    setEditId(id);
    setDraft({ title: task.title, date: task.date, priority: task.priority });
  };

  const saveEdit = (id: string) => {
    const name = draft.title.trim();
    if (!name) return;
    setData((d) => ({
      ...d,
      tasks: d.tasks.map((t) => (t.id === id ? { ...t, title: name, date: draft.date, priority: draft.priority } : t)),
    }));
    setEditId(null);
  };

  const tasks = sortTasks(data.tasks);

  return (
    <AppShell>
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Study Planner</h1>
        <p className="mt-1 text-zinc-400">Görevlerini ekle, önceliklendir ve tamamla.</p>
      </header>

      <form
        onSubmit={addTask}
        className="mb-6 grid gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-5 sm:grid-cols-[1fr_auto_auto_auto]"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Yeni görev..."
          className={inputClass}
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-label="Tarih (boş bırakılırsa bugün)"
          className={inputClass}
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
          aria-label="Öncelik"
          className={inputClass}
        >
          <option value="high">Yüksek</option>
          <option value="medium">Orta</option>
          <option value="low">Düşük</option>
        </select>
        <button
          type="submit"
          className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-medium hover:bg-violet-500"
        >
          Ekle
        </button>
      </form>

      {tasks.length === 0 ? (
        <p className="text-sm text-zinc-500">Henüz görev yok. Yukarıdan ilk görevini ekle.</p>
      ) : (
        <ul className="space-y-3">
          {tasks.map((task) => {
            const overdue = !task.done && today !== "" && task.date < today;

            if (editId === task.id) {
              return (
                <li key={task.id} className="grid gap-3 rounded-xl border border-violet-500/30 bg-white/[0.03] p-4 sm:grid-cols-[1fr_auto_auto]">
                  <input
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    className={inputClass}
                  />
                  <input
                    type="date"
                    value={draft.date}
                    onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                    className={inputClass}
                  />
                  <select
                    value={draft.priority}
                    onChange={(e) => setDraft({ ...draft, priority: e.target.value as Priority })}
                    className={inputClass}
                  >
                    <option value="high">Yüksek</option>
                    <option value="medium">Orta</option>
                    <option value="low">Düşük</option>
                  </select>
                  <div className="flex gap-2 sm:col-span-3">
                    <button
                      onClick={() => saveEdit(task.id)}
                      className="rounded-lg bg-violet-600 px-4 py-1.5 text-sm hover:bg-violet-500"
                    >
                      Kaydet
                    </button>
                    <button
                      onClick={() => setEditId(null)}
                      className="rounded-lg border border-white/10 px-4 py-1.5 text-sm text-zinc-300 hover:bg-white/5"
                    >
                      İptal
                    </button>
                  </div>
                </li>
              );
            }

            return (
              <li key={task.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-white/[0.03] px-4 py-3">
                <button
                  onClick={() => toggleTask(task.id)}
                  aria-label={task.done ? "Görevi geri al" : "Görevi tamamla"}
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs ${
                    task.done
                      ? "border-emerald-400 bg-emerald-400/20 text-emerald-300"
                      : "border-zinc-600 text-transparent hover:border-zinc-400"
                  }`}
                >
                  ✓
                </button>
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm ${task.done ? "text-zinc-500 line-through" : "text-zinc-200"}`}>
                    {task.title}
                  </p>
                  <p className={`text-xs ${overdue ? "text-rose-400" : "text-zinc-500"}`}>
                    {shortDate(task.date)}
                    {overdue && " · tarihi geçti"}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs ${PRIORITY_STYLE[task.priority]}`}>
                  {PRIORITY_LABEL[task.priority]}
                </span>
                <button onClick={() => startEdit(task.id)} className="text-xs text-zinc-400 hover:text-zinc-100">
                  Düzenle
                </button>
                <button onClick={() => removeTask(task.id)} className="text-xs text-rose-400 hover:text-rose-300">
                  Sil
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}
