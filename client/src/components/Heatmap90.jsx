import React from 'react';

export default function Heatmap90({ habits }) {
  const counts = {};
  habits.forEach((h) => {
    h.completedDates.forEach((date) => {
      counts[date] = (counts[date] || 0) + 1;
    });
  });

  const days = [];
  for (let i = 89; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    days.push({ key, count: counts[key] || 0 });
  }

  const getColor = (count) => {
    if (count === 0) return 'bg-slate-800';
    if (count === 1) return 'bg-emerald-900';
    if (count === 2) return 'bg-emerald-700';
    return 'bg-emerald-400';
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-slate-200">90-Day Activity</h2>
        <span className="text-xs text-slate-400">Less → More</span>
      </div>
      <div className="grid grid-cols-15 sm:grid-cols-18 gap-1.5">
        {days.map((day) => (
          <div
            key={day.key}
            title={`${day.key}: ${day.count} completed`}
            className={`w-full aspect-square rounded-sm ${getColor(day.count)} transition-colors`}
          />
        ))}
      </div>
    </div>
  );
}