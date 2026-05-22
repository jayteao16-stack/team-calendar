import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  format, addMonths, startOfMonth, endOfMonth,
  startOfWeek, endOfWeek, eachDayOfInterval,
  isSameMonth, isToday, isWithinInterval, addDays,
} from 'date-fns';

interface Props {
  currentWeekStart: Date;
  onSelect: (monday: Date) => void;
}

export default function MonthPicker({ currentWeekStart, onSelect }: Props) {
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(currentWeekStart));

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(viewMonth), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(viewMonth), { weekStartsOn: 1 }),
  });

  const weekEnd = addDays(currentWeekStart, 4);

  return (
    <div className="absolute top-full left-0 mt-2 z-50 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-3 w-64 select-none">
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-2">
        <button
          onClick={() => setViewMonth(m => addMonths(m, -1))}
          className="p-1 rounded-md text-slate-400 dark:text-slate-500 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <ChevronLeft size={14} />
        </button>
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {format(viewMonth, 'MMMM yyyy')}
        </span>
        <button
          onClick={() => setViewMonth(m => addMonths(m, 1))}
          className="p-1 rounded-md text-slate-400 dark:text-slate-500 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <ChevronRight size={14} />
        </button>
      </div>

      {/* Day-of-week headers */}
      <div className="grid grid-cols-7">
        {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => (
          <div key={d} className="text-center text-xs font-medium text-slate-400 dark:text-slate-500 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-y-0.5">
        {days.map(day => {
          const inMonth = isSameMonth(day, viewMonth);
          const inWeek = isWithinInterval(day, { start: currentWeekStart, end: weekEnd });
          const today = isToday(day);
          const weekend = day.getDay() === 0 || day.getDay() === 6;

          let textClass = '';
          if (inWeek) {
            textClass = 'text-sky-700 dark:text-sky-300';
          } else if (today) {
            textClass = 'font-bold text-sky-600 dark:text-sky-400';
          } else if (!inMonth) {
            textClass = 'text-slate-300 dark:text-slate-600';
          } else if (weekend) {
            textClass = 'text-slate-400 dark:text-slate-500';
          } else {
            textClass = 'text-slate-700 dark:text-slate-200';
          }

          return (
            <button
              key={day.toISOString()}
              onClick={() => onSelect(startOfWeek(day, { weekStartsOn: 1 }))}
              className={[
                'text-xs rounded-md py-1.5 text-center transition-colors',
                inWeek
                  ? 'bg-sky-100 dark:bg-sky-900/50'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-700',
                textClass,
              ].join(' ')}
            >
              {format(day, 'd')}
            </button>
          );
        })}
      </div>

      {/* Today shortcut */}
      <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700 text-center">
        <button
          onClick={() => onSelect(startOfWeek(new Date(), { weekStartsOn: 1 }))}
          className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:text-sky-800 dark:hover:text-sky-300 px-3 py-1 rounded-md hover:bg-sky-50 dark:hover:bg-sky-900/30 transition-colors"
        >
          Today
        </button>
      </div>
    </div>
  );
}
