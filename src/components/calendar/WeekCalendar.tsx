import { useEffect, useRef } from 'react';
import { addDays, format, isSameDay, isToday, isBefore, endOfDay } from 'date-fns';
import { useApp } from '../../contexts/AppContext';
import { useDragSelect } from '../../hooks/useDragSelect';
import AllDaySection from './AllDaySection';
import EventBlock from './EventBlock';
import { CalendarEvent } from '../../types';

const HOUR_HEIGHT = 64;
const START_HOUR = 0;
const END_HOUR = 24;
const WORK_START = 7;
const WORK_END = 18;
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);

function isOutsideWorkHour(h: number): boolean {
  return h < WORK_START || h >= WORK_END;
}

function formatHour(h: number) {
  if (h === 0) return '12 AM';
  if (h < 12) return `${h} AM`;
  if (h === 12) return '12 PM';
  return `${h - 12} PM`;
}

function isPastSlot(day: Date, hour: number): boolean {
  const now = new Date();
  const slot = new Date(day);
  slot.setHours(hour + 1, 0, 0, 0);
  return isBefore(slot, now);
}

function getTimedEvents(events: CalendarEvent[], day: Date): CalendarEvent[] {
  return events.filter(e => {
    if (e.isAllDay || e.status === 'rejected') return false;
    return isSameDay(e.start, day);
  });
}

function eventTop(event: CalendarEvent): number {
  return (event.start.getHours() - START_HOUR + event.start.getMinutes() / 60) * HOUR_HEIGHT;
}

function eventHeight(event: CalendarEvent): number {
  const mins = (event.end.getTime() - event.start.getTime()) / 60000;
  return Math.max((mins / 60) * HOUR_HEIGHT, 24);
}

export default function WeekCalendar() {
  const { events, holidays, weekStart, openModal } = useApp();
  const approvedEvents = events.filter(e => e.status === 'approved');
  const weekDays = Array.from({ length: 5 }, (_, i) => addDays(weekStart, i));

  const { gridRef, dragOverlay, selection, popupPos, onMouseDown, onMouseMove, onMouseUp, clearSelection } = useDragSelect(weekStart);

  const popupRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = (WORK_START - 1) * HOUR_HEIGHT;
    }
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        clearSelection();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [clearSelection]);

  function handleCreateFromSelection() {
    if (selection) {
      openModal(selection);
      clearSelection();
    }
  }

  return (
    <div className="flex flex-col h-full select-none">
      {/*
        Everything lives inside one scrollable container so the scrollbar
        width is subtracted from the full width — header, all-day row, and
        time grid columns all share the same reference width and stay aligned.
      */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto overflow-x-hidden">

        {/* Day headers + all-day row — sticky together so both remain visible while scrolling */}
        <div className="sticky top-0 z-20 bg-slate-100 dark:bg-slate-900">
          <div className="flex border-b border-slate-200 dark:border-slate-700">
            <div className="w-20 flex-shrink-0" />
            {weekDays.map((day, idx) => {
              const today = isToday(day);
              return (
                <div key={idx} className="flex-1 text-center py-3">
                  <div className={`text-xs uppercase tracking-wide ${today ? 'text-sky-700 dark:text-sky-400 font-bold' : 'text-slate-400 dark:text-slate-500'}`}>
                    {format(day, 'EEE')}
                  </div>
                  <div className={`text-sm mt-0.5 ${today ? 'font-bold text-sky-700 dark:text-sky-400' : 'text-slate-400 dark:text-slate-500'}`}>
                    {format(day, 'd')}
                  </div>
                </div>
              );
            })}
          </div>
          <AllDaySection weekDays={weekDays} events={approvedEvents} holidays={holidays} />
        </div>

        {/* Time grid */}
        <div className="flex">
          {/* Hour labels */}
          <div className="w-20 flex-shrink-0 bg-slate-100 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700">
            {HOURS.map(h => (
              <div
                key={h}
                className="relative border-b border-slate-100 dark:border-slate-700/50"
                style={{ height: HOUR_HEIGHT }}
              >
                {h !== START_HOUR && (
                  <span className="absolute -top-2 right-2 text-xs text-slate-400 dark:text-slate-500 leading-none">
                    {formatHour(h)}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Day columns */}
          <div
            className="flex flex-1"
            ref={gridRef}
            onMouseLeave={() => { if (!selection) clearSelection(); }}
          >
            {weekDays.map((day, dayIdx) => {
              const timedEvents = getTimedEvents(approvedEvents, day);
              const isPastDay = isBefore(endOfDay(day), new Date()) && !isToday(day);

              return (
                <div
                  key={dayIdx}
                  className="flex-1 relative border-r border-slate-200 dark:border-slate-700"
                  style={{ height: HOURS.length * HOUR_HEIGHT }}
                  onMouseDown={e => onMouseDown(e, dayIdx)}
                  onMouseMove={e => onMouseMove(e, dayIdx)}
                  onMouseUp={onMouseUp}
                >
                  {/* Hour slot backgrounds */}
                  {HOURS.map(h => {
                    const past = isPastDay || isPastSlot(day, h);
                    const shaded = past || isOutsideWorkHour(h);
                    return (
                      <div
                        key={h}
                        className={`border-b border-slate-100 dark:border-slate-700/50 ${
                          shaded
                            ? 'bg-slate-200 dark:bg-slate-900'
                            : dayIdx % 2 === 0
                            ? 'bg-white dark:bg-slate-800'
                            : 'bg-slate-50 dark:bg-slate-800'
                        }`}
                        style={{ height: HOUR_HEIGHT }}
                      />
                    );
                  })}

                  {/* Drag selection overlay */}
                  {dragOverlay && dragOverlay.dayIndex === dayIdx && (
                    <div
                      className="absolute left-1 right-1 bg-sky-200 dark:bg-sky-900 opacity-60 border border-sky-400 dark:border-sky-600 rounded pointer-events-none z-10"
                      style={{ top: dragOverlay.top, height: dragOverlay.height }}
                    />
                  )}

                  {/* Timed events */}
                  {timedEvents.map(event => (
                    <EventBlock
                      key={event.id}
                      event={event}
                      style={{ top: eventTop(event), height: eventHeight(event) }}
                    />
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selection popup — fixed-positioned so it floats above everything */}
      {selection && popupPos && (
        <div
          ref={popupRef}
          className="fixed z-50 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 p-3 min-w-[180px]"
          style={{ left: popupPos.x - 90, top: popupPos.y - 10 }}
        >
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 text-center">
            {format(selection.startDate, 'h:mm a')} – {format(selection.endDate, 'h:mm a')}
          </p>
          <button
            onClick={handleCreateFromSelection}
            className="w-full bg-sky-700 dark:bg-sky-600 text-white text-sm font-medium rounded-lg px-4 py-2 hover:opacity-90 transition-opacity"
          >
            Create Request
          </button>
          <button
            onClick={clearSelection}
            className="w-full mt-1 text-slate-500 dark:text-slate-400 text-xs py-1 hover:text-slate-700 dark:hover:text-slate-200"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
