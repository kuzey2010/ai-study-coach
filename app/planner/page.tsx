"use client";

import { FormEvent, useState } from "react";
import AppShell from "../_components/app-shell";
import { PRIORITY_LABEL, Priority, shortDate, sortTasks, uid, useAppData } from "@/lib/study-data";

const PRIORITY_STYLE: Record<Priority, string> = {
  high: "bg-rose-500/15 text-rose-300",
  medium: "bg-amber-500/15 text-amber-300",
  low: "bg-sky-500/15 text-sky-300",
};

const inputClass = "ui-input";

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
        <p className="mt-1.5 text-zinc-400">Görevlerini ekle, önceliklendir ve tamamla.</p>
      </header>

      <form
        onSubmit={addTask}
        className="ui-card mb-6 grid gap-3 p-5 sm:grid-cols-[1fr_auto_auto_auto]"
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
        <button type="submit" className="ui-btn-primary">
          Ekle
        </button>
      </form>

      {tasks.length === 0 ? (
        <p className="text-sm text-zinc-400">Henüz görev yok. Yukarıdan ilk görevini ekle.</p>
      ) : (
        <ul className="space-y-2">
          {tasks.map((task) => {
            const overdue = !task.done && today !== "" && task.date < today;

            if (editId === task.id) {
              return (
                <li key={task.id} className="ui-card grid gap-3 border-violet-500/30 p-4 sm:grid-cols-[1fr_auto_auto]">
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
                    <button onClick={() => saveEdit(task.id)} className="ui-btn-primary px-4 py-1.5">
                      Kaydet
                    </button>
                    <button onClick={() => setEditId(null)} className="ui-btn-ghost px-4 py-1.5">
                      İptal
                    </button>
                  </div>
                </li>
              );
            }

            return (
              <li key={task.id} className="ui-row flex flex-wrap items-center gap-3 px-4 py-3">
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
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm ${task.done ? "text-zinc-500 line-through" : "text-zinc-100"}`}>
                    {task.title}
                  </p>
                  <p className={`text-xs ${overdue ? "text-rose-400" : "text-zinc-400"}`}>
                    {shortDate(task.date)}
                    {overdue && " · tarihi geçti"}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${PRIORITY_STYLE[task.priority]}`}>
                  {PRIORITY_LABEL[task.priority]}
                </span>
                <button
                  onClick={() => startEdit(task.id)}
                  className="ui-link cursor-pointer text-xs font-medium text-zinc-300 hover:text-zinc-50"
                >
                  Düzenle
                </button>
                <button
                  onClick={() => removeTask(task.id)}
                  className="cursor-pointer text-xs font-medium text-rose-400 transition-colors hover:text-rose-300"
                >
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
