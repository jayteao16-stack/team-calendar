import { useRef, useState, useCallback, useEffect } from 'react';
import { addDays, addMinutes, setHours, setMinutes, startOfDay } from 'date-fns';
import { TimeSlotPos, SelectionRange } from '../types';

const HOUR_HEIGHT = 64;
const START_HOUR = 0;
const WORK_START = 7;
const WORK_END = 18;
const SLOT_MINUTES = 30;

function posToDate(weekStart: Date, pos: TimeSlotPos): Date {
  const day = addDays(weekStart, pos.dayIndex);
  return setMinutes(setHours(startOfDay(day), pos.hour), pos.minute);
}

function yToPos(y: number, dayIndex: number): TimeSlotPos {
  const totalMinutes = (y / HOUR_HEIGHT) * 60;
  const snapped = Math.floor(totalMinutes / SLOT_MINUTES) * SLOT_MINUTES;
  const hour = Math.floor(snapped / 60) + START_HOUR;
  const minute = snapped % 60;
  return { dayIndex, hour: Math.max(WORK_START, Math.min(hour, WORK_END)), minute };
}

interface DragData {
  start: TimeSlotPos;
  current: TimeSlotPos;
}

export function useDragSelect(weekStart: Date) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<DragData | null>(null);
  const [selection, setSelection] = useState<SelectionRange | null>(null);
  const [popupPos, setPopupPos] = useState<{ x: number; y: number } | null>(null);
  const isDragging = useRef(false);
  const lastDrag = useRef<DragData | null>(null);

  // Keep lastDrag in sync so global mouseup can access it
  useEffect(() => {
    lastDrag.current = drag;
  }, [drag]);

  // Global mouseup to finalize drag even if released outside grid
  useEffect(() => {
    function handleGlobalMouseUp(e: MouseEvent) {
      if (!isDragging.current || !lastDrag.current) return;
      isDragging.current = false;

      const d = lastDrag.current;
      const startDate = posToDate(weekStart, d.start);
      let endDate = posToDate(weekStart, d.current);
      if (endDate <= startDate) {
        endDate = addMinutes(startDate, SLOT_MINUTES);
      }

      setSelection({ startDate, endDate });
      setPopupPos({ x: e.clientX, y: e.clientY });
    }

    document.addEventListener('mouseup', handleGlobalMouseUp);
    return () => document.removeEventListener('mouseup', handleGlobalMouseUp);
  }, [weekStart]);

  const onMouseDown = useCallback((e: React.MouseEvent, dayIndex: number) => {
    if (e.button !== 0 || !gridRef.current) return;
    const rect = gridRef.current.getBoundingClientRect();
    const y = e.clientY - rect.top;
    if (y < 0) return;
    const pos = yToPos(y, dayIndex);
    isDragging.current = true;
    setDrag({ start: pos, current: pos });
    setSelection(null);
    setPopupPos(null);
    e.preventDefault();
  }, []);

  const onMouseMove = useCallback((e: React.MouseEvent, dayIndex: number) => {
    if (!isDragging.current || !gridRef.current) return;
    const rect = gridRef.current.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const pos = yToPos(Math.max(0, y), dayIndex);
    setDrag(prev => prev ? { ...prev, current: pos } : null);
  }, []);

  // onMouseUp kept for completeness but global handler does the work
  const onMouseUp = useCallback((_e: React.MouseEvent) => {}, []);

  const clearSelection = useCallback(() => {
    setSelection(null);
    setPopupPos(null);
    setDrag(null);
    isDragging.current = false;
  }, []);

  const dragOverlay = drag ? (() => {
    const startMin = (drag.start.hour - START_HOUR) * 60 + drag.start.minute;
    const endMin = (drag.current.hour - START_HOUR) * 60 + drag.current.minute + SLOT_MINUTES;
    const top = (Math.min(startMin, endMin - SLOT_MINUTES) / 60) * HOUR_HEIGHT;
    const height = (Math.abs(endMin - startMin) / 60) * HOUR_HEIGHT;
    return { dayIndex: drag.start.dayIndex, top, height: Math.max(height, HOUR_HEIGHT / 2) };
  })() : null;

  return { gridRef, drag, dragOverlay, selection, popupPos, onMouseDown, onMouseMove, onMouseUp, clearSelection };
}
