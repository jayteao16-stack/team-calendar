import React from 'react';
import { format, isBefore, startOfDay } from 'date-fns';
import { Calendar, Briefcase, Stethoscope } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { CalendarEvent } from '../../types';

const categoryConfig = {
  vacation: {
    label: 'Vacation',
    icon: Calendar,
    style: 'bg-[#FDDFD6] text-[#6B2D2D] dark:bg-rose-900/50 dark:text-rose-300',
  },
  'out-of-office': {
    label: 'Out of Office',
    icon: Briefcase,
    style: 'bg-[#C5E8C4] text-[#1E5C1E] dark:bg-emerald-900/50 dark:text-emerald-300',
  },
  'medical-appointment': {
    label: 'Medical Appointment',
    icon: Stethoscope,
    style: 'bg-[#B3D9FF] text-[#1B4F72] dark:bg-sky-900/50 dark:text-sky-300',
  },
};

function formatEventDate(event: CalendarEvent): string {
  if (event.isAllDay) {
    const start = format(event.start, 'MMM d');
    const end = format(event.end, 'MMM d, yyyy');
    return event.start.getDate() === event.end.getDate()
      ? `${start}, ${format(event.start, 'yyyy')} · All Day`
      : `${start} – ${end} · All Day`;
  }
  return `${format(event.start, 'MMM d, yyyy')} · ${format(event.start, 'h:mm a')} – ${format(event.end, 'h:mm a')}`;
}

export default function ListView() {
  const { events } = useApp();
  const today = startOfDay(new Date());

  const upcoming = events
    .filter(e => e.status === 'approved' && !isBefore(startOfDay(e.start), today))
    .sort((a, b) => a.start.getTime() - b.start.getTime());

  const past = events
    .filter(e => e.status === 'approved' && isBefore(startOfDay(e.end), today))
    .sort((a, b) => b.start.getTime() - a.start.getTime())
    .slice(0, 5);

  function renderEvent(event: CalendarEvent) {
    const cfg = categoryConfig[event.category];
    const Icon = cfg.icon;
    return (
      <div key={event.id} className="flex items-center gap-4 py-3 px-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-xl transition-colors">
        <div className={`p-2 rounded-lg ${cfg.style}`}>
          <Icon size={16} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">{event.title}</p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{formatEventDate(event)}</p>
        </div>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${cfg.style}`}>{cfg.label}</span>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6 overflow-y-auto h-full">
      {upcoming.length > 0 && (
        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 px-4">Upcoming</h3>
          <div className="space-y-0.5">{upcoming.map(renderEvent)}</div>
        </section>
      )}
      {past.length > 0 && (
        <section>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 px-4">Recent</h3>
          <div className="space-y-0.5 opacity-60">{past.map(renderEvent)}</div>
        </section>
      )}
      {upcoming.length === 0 && past.length === 0 && (
        <div className="flex items-center justify-center h-full text-slate-400 dark:text-slate-500 text-sm">
          No events to display.
        </div>
      )}
    </div>
  );
}
