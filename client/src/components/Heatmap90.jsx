import React from "react";

function toLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function Heatmap90({ habits = [] }) {
  const today = new Date();
  const days = [];

  for (let i = 89; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = toLocalDateKey(d);
    const count = habits.reduce(
      (sum, h) => sum + ((h.completedDates || []).includes(key) ? 1 : 0),
      0
    );
    days.push({ key, count });
  }

  function getCellColor(count) {
    if (count === 0) return "bg-slate-800";
    if (count === 1) return "bg-emerald-900";
    if (count === 2) return "bg-emerald-700";
    if (count === 3) return "bg-emerald-500";
    return "bg-emerald-400";
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-200">90-Day Activity Heatmap</h2>
        <span className="text-xs text-slate-400">Local date tracking</span>
      </div>
      <div className="grid grid-cols-15 gap-1 sm:grid-cols-18">
        {days.map((day) => (
          <div
            key={day.key}
            title={`${day.key}: ${day.count} completed`}
            className={`h-3.5 w-3.5 rounded-sm transition-colors ${getCellColor(day.count)}`}
          />
        ))}
      </div>
    </div>
  );
}