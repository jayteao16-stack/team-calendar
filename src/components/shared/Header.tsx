import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, Moon, Sun } from 'lucide-react';
import { format } from 'date-fns';
import { useApp } from '../../contexts/AppContext';
import MonthPicker from './MonthPicker';

export default function Header() {
  const {
    weekStart, setWeekStart,
    goNextWeek, goPrevWeek,
    goNextMonth, goPrevMonth,
    openModal, calendarDisplayMode, setCalendarDisplayMode,
    darkMode, toggleDarkMode,
  } = useApp();

  const [pickerOpen, setPickerOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  function handlePickerSelect(monday: Date) {
    setWeekStart(monday);
    setPickerOpen(false);
  }

  const onPrev = calendarDisplayMode === 'month' ? goPrevMonth : goPrevWeek;
  const onNext = calendarDisplayMode === 'month' ? goNextMonth : goNextWeek;

  return (
    <div className="flex items-center gap-3 px-6 py-4 bg-slate-100 dark:bg-slate-900 flex-shrink-0">
      {/* View toggle */}
      <div className="flex bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden text-xs font-semibold">
        <button
          onClick={() => setCalendarDisplayMode('week')}
          className={`px-3 py-2 transition-colors ${
            calendarDisplayMode === 'week'
              ? 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-slate-100'
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
          }`}
        >
          Week
        </button>
        <button
          onClick={() => setCalendarDisplayMode('month')}
          className={`px-3 py-2 transition-colors ${
            calendarDisplayMode === 'month'
              ? 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-slate-100'
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
          }`}
        >
          Month
        </button>
      </div>

      {/* Navigator + date picker */}
      <div ref={navRef} className="relative flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5">
        <button
          onClick={onPrev}
          className="p-0.5 text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
        >
          <ChevronLeft size={16} />
        </button>

        <button
          onClick={() => setPickerOpen(v => !v)}
          className={`flex items-center gap-1 text-sm font-semibold px-2 py-0.5 rounded-md transition-colors ${
            pickerOpen
              ? 'text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-900/30'
              : 'text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-400 hover:bg-slate-50 dark:hover:bg-slate-700'
          }`}
        >
          {format(weekStart, 'MMMM yyyy')}
          <ChevronDown size={12} className={`transition-transform duration-150 ${pickerOpen ? 'rotate-180' : ''}`} />
        </button>

        <button
          onClick={onNext}
          className="p-0.5 text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
        >
          <ChevronRight size={16} />
        </button>

        {pickerOpen && (
          <MonthPicker currentWeekStart={weekStart} onSelect={handlePickerSelect} />
        )}
      </div>

      <div className="flex-1" />

      {/* Dark mode toggle */}
      <button
        onClick={toggleDarkMode}
        className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
        title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {darkMode ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      <button
        onClick={() => openModal()}
        className="bg-sky-700 dark:bg-sky-600 text-white text-sm font-semibold rounded-xl px-5 py-2.5 hover:opacity-90 transition-opacity shadow-sm"
      >
        Create Event
      </button>
    </div>
  );
}
