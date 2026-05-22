import React from 'react';
import { CalendarEvent, Holiday } from '../../types';
import { isSameDay, isWithinInterval, startOfDay, endOfDay, isBefore, isAfter } from 'date-fns';
import { getCategoryStyle, holidayEventStyle, CATEGORY_LABELS } from '../../utils/categoryStyles';

interface Props {
  weekDays: Date[];
  events: CalendarEvent[];
  holidays: Holiday[];
}

const TRACK_H = 20;
const TRACK_GAP = 2;
const PAD_V = 4;
const CELL_INSET = 2;

interface SpanItem {
  id: string;
  startCol: number;
  endCol: number;
  label: string;
  style: string;
  isStart: boolean;
  isEnd: boolean;
}

function buildItems(weekDays: Date[], events: CalendarEvent[], holidays: Holiday[]): SpanItem[] {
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

  for (let i = 0; i < N; i++) {
    for (const h of holidays.filter(h => isSameDay(h.date, weekDays[i]))) {
      items.push({ id: `holiday-${h.id}`, startCol: i, endCol: i, label: h.title, style: holidayEventStyle, isStart: true, isEnd: true });
    }
  }

  for (const e of events.filter(e => e.isAllDay && e.status !== 'rejected')) {
    const span = getSpan(e.start, e.end);
    if (!span) continue;
    items.push({
      id: e.id,
      ...span,
      label: `${e.employeeName} · ${CATEGORY_LABELS[e.category] ?? e.category}`,
      style: getCategoryStyle(e.category),
      isStart: !isBefore(startOfDay(e.start), startOfDay(weekDays[0])),
      isEnd: !isAfter(endOfDay(e.end), endOfDay(weekDays[N - 1])),
    });
  }

  return items;
}

function assignTracks(items: SpanItem[]): SpanItem[][] {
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
  return tracks;
}

export default function AllDaySection({ weekDays, events, holidays }: Props) {
  const N = weekDays.length;
  const tracks = assignTracks(buildItems(weekDays, events, holidays));
  const containerH = Math.max(PAD_V + tracks.length * (TRACK_H + TRACK_GAP) + PAD_V, 36);

  return (
    <div className="flex border-b border-slate-200 dark:border-slate-700">
      <div className="w-20 flex-shrink-0 px-2 pt-2 text-xs text-slate-400 dark:text-slate-500 text-right border-r border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900">
        All Day
      </div>

      <div className="flex-1 relative" style={{ height: containerH }}>
        {/* Background grid cells */}
        <div className="absolute inset-0 flex pointer-events-none">
          {weekDays.map((_, idx) => (
            <div
              key={idx}
              className={`flex-1 border-r border-slate-200 dark:border-slate-700 ${
                idx % 2 === 0 ? 'bg-white dark:bg-slate-800' : 'bg-slate-50 dark:bg-slate-800'
              }`}
            />
          ))}
        </div>

        {/* Spanning pills */}
        {tracks.map((track, ti) =>
          track.map(item => (
            <div
              key={item.id}
              className={`${item.style} absolute text-xs font-semibold overflow-hidden border px-1.5 whitespace-nowrap`}
              style={{
                left: `calc(${(item.startCol / N) * 100}% + ${item.isStart ? CELL_INSET : 0}px)`,
                right: `calc(${((N - item.endCol - 1) / N) * 100}% + ${item.isEnd ? CELL_INSET : 0}px)`,
                top: PAD_V + ti * (TRACK_H + TRACK_GAP),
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
          ))
        )}
      </div>
    </div>
  );
}
