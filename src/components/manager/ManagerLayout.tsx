import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, Moon, Sun } from 'lucide-react';
import { format } from 'date-fns';
import { useApp } from '../../contexts/AppContext';
import EmployeeWeekView from './EmployeeWeekView';
import RequestsTab from './RequestsTab';
import MonthView from '../calendar/MonthView';
import MonthPicker from '../shared/MonthPicker';
import CreateRequestModal from '../forms/CreateRequestModal';

export default function ManagerLayout() {
  const {
    managerTab, setManagerTab,
    pendingEvents,
    weekStart, setWeekStart,
    goNextWeek, goPrevWeek,
    goNextMonth, goPrevMonth,
    openModal,
    calendarDisplayMode, setCalendarDisplayMode,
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
    <div className="flex flex-col h-screen bg-slate-100 dark:bg-slate-900">
      {/* Top bar */}
      <div className="bg-slate-100 dark:bg-slate-900 px-6 pt-6 pb-0 flex-shrink-0">
        {/* Title + tabs + dark mode */}
        <div className="flex items-center gap-8 mb-4">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Vacation Manager</h1>
          <nav className="flex gap-6">
            <button
              onClick={() => setManagerTab('calendar')}
              className={`text-sm font-semibold pb-1 border-b-2 transition-colors ${
                managerTab === 'calendar'
                  ? 'border-sky-700 dark:border-sky-400 text-sky-700 dark:text-sky-400'
                  : 'border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              Calendar
            </button>
            <button
              onClick={() => setManagerTab('requests')}
              className={`text-sm font-semibold pb-1 border-b-2 transition-colors flex items-center gap-1.5 ${
                managerTab === 'requests'
                  ? 'border-sky-700 dark:border-sky-400 text-sky-700 dark:text-sky-400'
                  : 'border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              Request
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                pendingEvents.length > 0
                  ? 'bg-red-500 text-white'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
              }`}>
                {pendingEvents.length}
              </span>
            </button>
          </nav>

          <div className="flex-1" />

          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>

        {/* Controls bar — only shown on Calendar tab */}
        {managerTab === 'calendar' && (
          <div className="flex items-center gap-3 pb-4">
            {/* Week / Month toggle */}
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

            <button
              onClick={() => openModal()}
              className="bg-sky-700 dark:bg-sky-600 text-white text-sm font-semibold rounded-xl px-5 py-2.5 hover:opacity-90 transition-opacity"
            >
              Create Event
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden bg-white dark:bg-slate-800 mx-6 mb-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
        {managerTab === 'calendar'
          ? (calendarDisplayMode === 'week' ? <EmployeeWeekView /> : <MonthView />)
          : <RequestsTab />}
      </div>

      <CreateRequestModal />
    </div>
  );
}
