import React, { useState, useRef, useEffect } from 'react';
import {
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, isSameMonth, isToday, isSameDay,
  isWithinInterval, startOfDay, endOfDay, isBefore, isAfter,
} from 'date-fns';
import { X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { getCategoryStyle, holidayEventStyle, CATEGORY_LABELS } from '../../utils/categoryStyles';
import { CalendarEvent, Holiday } from '../../types';

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TRACK_H = 18;
const TRACK_GAP = 2;
const EVENT_TOP = 34;   // px from row top to first event track (6px cell padding + 24px circle + 4px margin)
const MAX_TRACKS = 2;
const CELL_INSET = 2;

interface Popover { day: Date; x: number; y: number; }

interface SpanItem {
  id: string;
  startCol: number;
  endCol: number;
  label: string;
  style: string;
  isStart: boolean;
  isEnd: boolean;
}

interface PlacedItem extends SpanItem { trackIndex: number; }

function getHolidaysForDay(holidays: Holiday[], day: Date): Holiday[] {
  return holidays.filter(h => isSameDay(h.date, day));
}

function getEventsForDay(events: CalendarEvent[], day: Date): CalendarEvent[] {
  return events.filter(e => {
    if (e.isAllDay) return isWithinInterval(day, { start: startOfDay(e.start), end: endOfDay(e.end) });
    return isSameDay(e.start, day);
  });
}

function eventDuration(e: CalendarEvent): string {
  if (e.isAllDay) {
    return isSameDay(e.start, e.end) ? 'All Day' : `${format(e.start, 'MMM d')} – ${format(e.end, 'MMM d')}`;
  }
  return `${format(e.start, 'h:mm a')} – ${format(e.end, 'h:mm a')}`;
}

function buildRowItems(rowDays: Date[], events: CalendarEvent[], holidays: Holiday[]): SpanItem[] {
  const N = rowDays.length;
  const items: SpanItem[] = [];

  function getSpan(start: Date, end: Date) {
    let sc = -1, ec = -1;
    for (let i = 0; i < N; i++) {
      if (isWithinInterval(startOfDay(rowDays[i]), { start: startOfDay(start), end: endOfDay(end) })) {
        if (sc === -1) sc = i;
        ec = i;
      }
    }
    return sc === -1 ? null : { startCol: sc, endCol: ec };
  }

  for (let i = 0; i < N; i++) {
    for (const h of holidays.filter(h => isSameDay(h.date, rowDays[i]))) {
      items.push({ id: `holiday-${h.id}`, startCol: i, endCol: i, label: h.title, style: holidayEventStyle, isStart: true, isEnd: true });
    }
  }

  for (const e of events) {
    if (e.isAllDay) {
      const span = getSpan(e.start, e.end);
      if (!span) continue;
      items.push({
        id: e.id,
        ...span,
        label: `${e.employeeName} · ${CATEGORY_LABELS[e.category] ?? e.category}`,
        style: getCategoryStyle(e.category),
        isStart: !isBefore(startOfDay(e.start), startOfDay(rowDays[0])),
        isEnd: !isAfter(endOfDay(e.end), endOfDay(rowDays[N - 1])),
      });
    } else {
      const di = rowDays.findIndex(d => isSameDay(d, e.start));
      if (di === -1) continue;
      items.push({
        id: e.id,
        startCol: di, endCol: di,
        label: `${e.employeeName} · ${CATEGORY_LABELS[e.category] ?? e.category}`,
        style: getCategoryStyle(e.category),
        isStart: true, isEnd: true,
      });
    }
  }

  return items;
}

function assignTracks(items: SpanItem[]): PlacedItem[] {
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

export default function MonthView() {
  const { events, holidays, weekStart, setWeekStart, setCalendarDisplayMode } = useApp();
  const approvedEvents = events.filter(e => e.status === 'approved');

  const monthStart = startOfMonth(weekStart);
  const monthEnd   = endOfMonth(weekStart);
  const calStart   = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd     = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days       = eachDayOfInterval({ start: calStart, end: calEnd });
  const numWeeks   = days.length / 7;

  const [popover, setPopover] = useState<Popover | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!popover) return;
    function handleOutside(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) setPopover(null);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [popover]);

  function jumpToWeek(day: Date) {
    setWeekStart(startOfWeek(day, { weekStartsOn: 1 }));
    setCalendarDisplayMode('week');
  }

  function openPopover(e: React.MouseEvent, day: Date) {
    e.stopPropagation();
    const POPOVER_WIDTH = 272;
    const x = Math.min(e.clientX, window.innerWidth - POPOVER_WIDTH - 8);
    const y = e.clientY + 8;
    setPopover(prev => (prev && isSameDay(prev.day, day) ? null : { day, x, y }));
  }

  return (
    <div className="flex flex-col h-full">
      {/* Day-of-week headers */}
      <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 flex-shrink-0">
        {DAY_NAMES.map(d => (
          <div key={d} className="text-center py-2.5 text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
            {d}
          </div>
        ))}
      </div>

      {/* Month grid */}
      <div className="flex-1 grid overflow-hidden" style={{ gridTemplateRows: `repeat(${numWeeks}, 1fr)` }}>
        {Array.from({ length: numWeeks }, (_, wi) => {
          const rowDays = days.slice(wi * 7, wi * 7 + 7);
          const placed = assignTracks(buildRowItems(rowDays, approvedEvents, holidays));
          const visible = placed.filter(p => p.trackIndex < MAX_TRACKS);
          const hiddenCounts = rowDays.map((_, di) =>
            placed.filter(p => p.trackIndex >= MAX_TRACKS && p.startCol <= di && p.endCol >= di).length
          );

          return (
            <div key={wi} className="relative grid grid-cols-7 overflow-hidden" style={{ minHeight: 0 }}>
              {/* Background day cells (day number + click target only) */}
              {rowDays.map((day, di) => {
                const inMonth = isSameMonth(day, weekStart);
                const today = isToday(day);
                return (
                  <div
                    key={di}
                    onClick={() => jumpToWeek(day)}
                    className={[
                      'border-r border-b border-slate-200 dark:border-slate-700 p-1.5 overflow-hidden cursor-pointer group',
                      !inMonth
                        ? 'bg-slate-50 dark:bg-slate-900/60'
                        : today
                        ? 'bg-sky-50/40 dark:bg-sky-950/20'
                        : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/40',
                    ].join(' ')}
                  >
                    <div className="mb-1">
                      <span className={[
                        'text-xs font-semibold inline-flex items-center justify-center w-6 h-6 rounded-full',
                        today
                          ? 'bg-sky-700 text-white'
                          : inMonth
                          ? 'text-slate-700 dark:text-slate-200 group-hover:bg-slate-200 dark:group-hover:bg-slate-600'
                          : 'text-slate-300 dark:text-slate-600',
                      ].join(' ')}>
                        {format(day, 'd')}
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* Spanning event bars */}
              {visible.map(item => (
                <div
                  key={item.id}
                  className={`${item.style} absolute text-xs font-semibold overflow-hidden border px-1.5 whitespace-nowrap pointer-events-none`}
                  style={{
                    left: `calc(${(item.startCol / 7) * 100}% + ${item.isStart ? CELL_INSET : 0}px)`,
                    right: `calc(${((7 - item.endCol - 1) / 7) * 100}% + ${item.isEnd ? CELL_INSET : 0}px)`,
                    top: EVENT_TOP + item.trackIndex * (TRACK_H + TRACK_GAP),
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

              {/* "+N more" overflow buttons per column */}
              {rowDays.map((day, di) => {
                const count = hiddenCounts[di];
                if (!count) return null;
                return (
                  <button
                    key={di}
                    onClick={e => openPopover(e, day)}
                    className="absolute text-xs font-medium text-sky-600 dark:text-sky-400 hover:text-sky-800 dark:hover:text-sky-200 px-1.5 text-left leading-tight z-10"
                    style={{
                      left: `${(di / 7) * 100}%`,
                      width: `${(1 / 7) * 100}%`,
                      top: EVENT_TOP + MAX_TRACKS * (TRACK_H + TRACK_GAP),
                    }}
                  >
                    +{count} more
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Day detail popover */}
      {popover && (
        <div
          ref={popoverRef}
          className="fixed z-50 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 flex flex-col"
          style={{ left: popover.x, top: popover.y, width: 272, maxHeight: 320 }}
        >
          <div className="flex items-center justify-between px-3 py-2.5 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
            <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
              {format(popover.day, 'EEEE, MMM d')}
            </span>
            <button onClick={() => setPopover(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
              <X size={14} />
            </button>
          </div>
          <div className="overflow-y-auto p-2 space-y-1.5">
            {getHolidaysForDay(holidays, popover.day).map(h => (
              <div key={h.id} className={`${holidayEventStyle} text-xs rounded px-2 py-1.5 border`}>
                <div className="font-semibold">{h.title}</div>
                <div className="opacity-75">Holiday</div>
              </div>
            ))}
            {getEventsForDay(approvedEvents, popover.day).map(e => (
              <div key={e.id} className={`${getCategoryStyle(e.category)} text-xs rounded px-2 py-1.5 border`}>
                <div className="font-semibold">{e.employeeName}</div>
                <div className="opacity-90">{CATEGORY_LABELS[e.category] ?? e.category}</div>
                <div className="opacity-75">{eventDuration(e)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
