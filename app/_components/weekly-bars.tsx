import { formatMinutes } from "@/lib/study-data";

// Saf CSS çubuk grafik; grafik kütüphanesi gerektirmez
export default function WeeklyBars({ items }: { items: { label: string; value: number }[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));

  return (
    <div className="flex h-56 items-end justify-between gap-2 sm:gap-4">
      {items.map((item) => (
        <div key={item.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
          <span className="text-center text-xs font-medium text-zinc-300">
            {item.value > 0 ? formatMinutes(item.value) : "—"}
          </span>
          <div
            className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-violet-600 to-indigo-400 shadow-lg shadow-violet-900/30 transition-all duration-500"
            style={{ height: `${(item.value / max) * 100}%` }}
          />
          <span className="text-center text-xs text-zinc-400">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
