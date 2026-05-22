import React, { useState } from 'react';
import {
  addDays, format, isToday, isBefore, isAfter,
  endOfDay, startOfDay, isWithinInterval, isSameDay,
} from 'date-fns';
import { ChevronDown } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { CalendarEvent } from '../../types';
import { getCategoryStyle, holidayEventStyle, CATEGORY_LABELS } from '../../utils/categoryStyles';

const TRACK_H = 28;
const TRACK_GAP = 3;
const PAD_V = 8;
const CELL_INSET = 3;
const MIN_ROW_H = 52;

interface SpanItem {
  id: string;
  startCol: number;
  endCol: number;
  label: string;
  style: string;
  isStart: boolean;
  isEnd: boolean;
}

function buildItems(weekDays: Date[], events: CalendarEvent[]): SpanItem[] {
  const N = weekDays.length;
  const items: SpanItem[] = [];

  function getSpan(start: Date, end: Date) {
    let sc = -1, ec = -1;
    for (let i = 0; i < N; i++) {
      if (isWithinInterval(startOfDay(weekDays[i]), { start: startOfDay(start), end: endOfDay(end) })) {
        if (sc === -1) sc = i;
        ec = i;
      }
    }
    return sc === -1 ? null : { startCol: sc, endCol: ec };
  }

  for (const e of events) {
    if (e.isAllDay) {
      const span = getSpan(e.start, e.end);
      if (!span) continue;
      const catLabel = CATEGORY_LABELS[e.category] ?? e.category;
      const label = isSameDay(e.start, e.end)
        ? catLabel
        : `${catLabel} · ${format(e.start, 'MMM d')} – ${format(e.end, 'MMM d')}`;
      items.push({
        id: e.id,
        ...span,
        label,
        style: getCategoryStyle(e.category),
        isStart: !isBefore(startOfDay(e.start), startOfDay(weekDays[0])),
        isEnd: !isAfter(endOfDay(e.end), endOfDay(weekDays[N - 1])),
      });
    } else {
      const di = weekDays.findIndex(d => isSameDay(d, e.start));
      if (di === -1) continue;
      items.push({
        id: e.id,
        startCol: di, endCol: di,
        label: `${format(e.start, 'h:mm a')} – ${format(e.end, 'h:mm a')}`,
        style: getCategoryStyle(e.category),
        isStart: true, isEnd: true,
      });
    }
  }

  return items;
}

function assignTracks(items: SpanItem[]): Array<SpanItem & { trackIndex: number }> {
  const sorted = [...items].sort((a, b) =>
    a.startCol - b.startCol || (b.endCol - b.startCol) - (a.endCol - a.startCol)
  );
  const tracks: SpanItem[][] = [];
  for (const item of sorted) {
    let placed = false;
    for (const track of tracks) {
      if (!track.some(t => t.startCol <= item.endCol && t.endCol >= item.startCol)) {
        track.push(item);
        placed = true;
        break;
      }
    }
    if (!placed) tracks.push([item]);
  }
  return tracks.flatMap((track, ti) => track.map(item => ({ ...item, trackIndex: ti })));
}

export default function EmployeeWeekView() {
  const { events, employees, holidays, weekStart } = useApp();
  const approvedEvents = events.filter(e => e.status === 'approved');
  const weekDays = Array.from({ length: 5 }, (_, i) => addDays(weekStart, i));
  const N = weekDays.length;
  const [departmentFilter, setDepartmentFilter] = useState('All');

  const departments = ['All', ...Array.from(new Set(employees.map(e => e.department)))];
  const filteredEmployees = departmentFilter === 'All'
    ? employees
    : employees.filter(e => e.department === departmentFilter);

  return (
    <div className="flex flex-col h-full overflow-auto">
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-900">
        {/* Day headers */}
        <div className="flex border-b border-slate-200 dark:border-slate-700">
          <div className="w-40 flex-shrink-0 px-3 py-3 border-r border-slate-200 dark:border-slate-700">
            <div className="relative inline-block">
              <select
                value={departmentFilter}
                onChange={e => setDepartmentFilter(e.target.value)}
                className="text-xs font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg pr-6 pl-2 py-1 appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-sky-500"
              >
                {departments.map(d => <option key={d}>{d}</option>)}
              </select>
              <ChevronDown size={12} className="absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 dark:text-slate-500" />
            </div>
          </div>
          {weekDays.map((day, idx) => (
            <div key={idx} className="flex-1 text-center py-3">
              <div className={`text-xs uppercase tracking-wide ${isToday(day) ? 'text-sky-700 dark:text-sky-400 font-bold' : 'text-slate-400 dark:text-slate-500'}`}>
                {format(day, 'EEE')}
              </div>
              <div className={`text-sm mt-0.5 ${isToday(day) ? 'font-bold text-sky-700 dark:text-sky-400' : 'text-slate-400 dark:text-slate-500'}`}>
                {format(day, 'd')}
              </div>
            </div>
          ))}
        </div>

        {/* Holiday row */}
        <div className="flex border-b border-slate-200 dark:border-slate-700">
          <div className="w-40 flex-shrink-0 px-3 py-2 border-r border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900" />
          {weekDays.map((day, idx) => {
            const dayHolidays = holidays.filter(h => isSameDay(h.date, day));
            return (
              <div key={idx} className={`flex-1 px-1 py-1.5 border-r border-slate-200 dark:border-slate-700 ${idx % 2 === 0 ? 'bg-white dark:bg-slate-800' : 'bg-slate-50 dark:bg-slate-800'}`}>
                {dayHolidays.map(h => (
                  <div key={h.id} className={`${holidayEventStyle} rounded px-2 py-0.5 text-xs font-semibold truncate border`}>
                    {h.title}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Employee rows */}
      {filteredEmployees.map((employee, empIdx) => {
        const employeeEvents = approvedEvents.filter(e => e.employeeId === employee.id);
        const placed = assignTracks(buildItems(weekDays, employeeEvents));
        const numTracks = placed.reduce((m, p) => Math.max(m, p.trackIndex + 1), 0);
        const containerH = Math.max(PAD_V + numTracks * (TRACK_H + TRACK_GAP) + PAD_V, MIN_ROW_H);

        return (
          <div
            key={employee.id}
            className={`flex border-b border-slate-100 dark:border-slate-700/50 ${empIdx % 2 === 0 ? 'bg-white dark:bg-slate-800' : 'bg-slate-50 dark:bg-slate-800'}`}
          >
            {/* Employee info */}
            <div className="w-40 flex-shrink-0 px-3 py-3 border-r border-slate-200 dark:border-slate-700">
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-tight">{employee.name}</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{employee.role}</p>
            </div>

            {/* Events area */}
            <div className="flex-1 relative" style={{ height: containerH }}>
              {/* Background day cells */}
              <div className="absolute inset-0 flex">
                {weekDays.map((day, idx) => {
                  const isPastDay = isBefore(endOfDay(day), new Date()) && !isToday(day);
                  return (
                    <div
                      key={idx}
                      className={`flex-1 border-r border-slate-100 dark:border-slate-700/50 ${isPastDay ? 'opacity-50' : ''}`}
                    />
                  );
                })}
              </div>

              {/* Spanning event bars */}
              {placed.map(item => (
                <div
                  key={item.id}
                  className={`${item.style} absolute text-xs font-semibold overflow-hidden border px-2 whitespace-nowrap`}
                  style={{
                    left: `calc(${(item.startCol / N) * 100}% + ${item.isStart ? CELL_INSET : 0}px)`,
                    right: `calc(${((N - item.endCol - 1) / N) * 100}% + ${item.isEnd ? CELL_INSET : 0}px)`,
                    top: PAD_V + item.trackIndex * (TRACK_H + TRACK_GAP),
                    height: TRACK_H,
                    lineHeight: `${TRACK_H}px`,
                    borderRadius: `${item.isStart ? 4 : 0}px ${item.isEnd ? 4 : 0}px ${item.isEnd ? 4 : 0}px ${item.isStart ? 4 : 0}px`,
                    borderLeft: item.isStart ? undefined : 'none',
                    borderRight: item.isEnd ? undefined : 'none',
                  }}
                  title={item.label}
                >
                  {item.label}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
