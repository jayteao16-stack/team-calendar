import React from 'react';
import { format } from 'date-fns';
import { Check, X, Clock, Calendar, Briefcase, Stethoscope } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { CalendarEvent } from '../../types';

const categoryConfig = {
  vacation: {
    label: 'Vacation',
    icon: Calendar,
    color: 'text-[#C0544A] bg-[#FDDFD6] dark:bg-rose-900/50 dark:text-rose-300',
  },
  'out-of-office': {
    label: 'Out of Office',
    icon: Briefcase,
    color: 'text-[#1E5C1E] bg-[#C5E8C4] dark:bg-emerald-900/50 dark:text-emerald-300',
  },
  'medical-appointment': {
    label: 'Medical Appointment',
    icon: Stethoscope,
    color: 'text-[#1B4F72] bg-[#B3D9FF] dark:bg-sky-900/50 dark:text-sky-300',
  },
};

function formatEventDates(event: CalendarEvent): string {
  if (event.isAllDay) {
    if (isSameDayFn(event.start, event.end)) {
      return format(event.start, 'MMMM d, yyyy');
    }
    return `${format(event.start, 'MMMM d')} – ${format(event.end, 'MMMM d, yyyy')}`;
  }
  return `${format(event.start, 'MMMM d, yyyy h:mm a')} – ${format(event.end, 'h:mm a')}`;
}

function isSameDayFn(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

export default function RequestsTab() {
  const { pendingEvents, approveEvent, rejectEvent, employees } = useApp();

  if (pendingEvents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400 dark:text-slate-500">
        <Clock size={48} className="mb-4 opacity-40" />
        <p className="text-lg font-medium">No pending requests</p>
        <p className="text-sm mt-1">All requests have been reviewed.</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
        Pending Requests ({pendingEvents.length})
      </h3>
      {pendingEvents.map(event => {
        const cfg = categoryConfig[event.category];
        const Icon = cfg.icon;
        const employee = employees.find(e => e.id === event.employeeId);

        return (
          <div key={event.id} className="bg-white dark:bg-slate-700 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-600 p-5">
            <div className="flex items-start gap-4">
              {/* Category badge */}
              <div className={`rounded-xl p-2.5 ${cfg.color}`}>
                <Icon size={18} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100 text-sm">{event.employeeName}</p>
                    {employee && (
                      <p className="text-xs text-slate-400 dark:text-slate-400">{employee.role} · {employee.department}</p>
                    )}
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${cfg.color}`}>
                    {cfg.label}
                  </span>
                </div>

                <div className="mt-2.5 text-sm text-slate-600 dark:text-slate-300">
                  <p className="flex items-center gap-1.5">
                    <Calendar size={13} className="text-slate-400 dark:text-slate-400" />
                    {formatEventDates(event)}
                    {event.isAllDay && <span className="text-xs text-slate-400 dark:text-slate-400 ml-1">(All Day)</span>}
                  </p>
                  {event.description && (
                    <p className="mt-1.5 text-slate-500 dark:text-slate-400 text-xs italic">"{event.description}"</p>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-4 pt-4 border-t border-slate-100 dark:border-slate-600">
              <button
                onClick={() => rejectEvent(event.id)}
                className="flex-1 flex items-center justify-center gap-2 border border-red-200 dark:border-red-800 text-red-500 dark:text-red-400 font-medium rounded-xl py-2 text-sm hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                <X size={15} />
                Reject
              </button>
              <button
                onClick={() => approveEvent(event.id)}
                className="flex-1 flex items-center justify-center gap-2 bg-emerald-700 dark:bg-emerald-600 text-white font-medium rounded-xl py-2 text-sm hover:opacity-90 transition-opacity"
              >
                <Check size={15} />
                Approve
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
