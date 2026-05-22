import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { CalendarEvent, Employee, Holiday, SelectionRange } from '../types';
import { employees as initialEmployees, holidays as initialHolidays, initialEvents, CURRENT_USER_ID } from '../data/mockData';
import { addWeeks, addMonths } from 'date-fns';

interface AppContextValue {
  events: CalendarEvent[];
  employees: Employee[];
  holidays: Holiday[];
  currentUser: Employee;
  weekStart: Date;
  setWeekStart: (d: Date) => void;
  goNextWeek: () => void;
  goPrevWeek: () => void;
  goNextMonth: () => void;
  goPrevMonth: () => void;
  addEvent: (event: CalendarEvent) => void;
  approveEvent: (id: string) => void;
  rejectEvent: (id: string) => void;
  pendingEvents: CalendarEvent[];
  // modal state
  modalOpen: boolean;
  prefilledRange: SelectionRange | null;
  openModal: (range?: SelectionRange) => void;
  closeModal: () => void;
  // view
  appView: 'staff' | 'manager';
  setAppView: (v: 'staff' | 'manager') => void;
  managerTab: 'calendar' | 'requests';
  setManagerTab: (t: 'calendar' | 'requests') => void;
  calendarDisplayMode: 'week' | 'month';
  setCalendarDisplayMode: (m: 'week' | 'month') => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents);
  const [weekStart, setWeekStart] = useState<Date>(new Date(2026, 4, 11));
  const [modalOpen, setModalOpen] = useState(false);
  const [prefilledRange, setPrefilledRange] = useState<SelectionRange | null>(null);
  const [appView, setAppView] = useState<'staff' | 'manager'>('staff');
  const [managerTab, setManagerTab] = useState<'calendar' | 'requests'>('calendar');
  const [calendarDisplayMode, setCalendarDisplayMode] = useState<'week' | 'month'>('week');
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => setDarkMode(v => !v), []);

  const currentUser = initialEmployees.find(e => e.id === CURRENT_USER_ID)!;
  const pendingEvents = events.filter(e => e.status === 'pending');

  const goNextWeek  = useCallback(() => setWeekStart(d => addWeeks(d,  1)), []);
  const goPrevWeek  = useCallback(() => setWeekStart(d => addWeeks(d, -1)), []);
  const goNextMonth = useCallback(() => setWeekStart(d => addMonths(d,  1)), []);
  const goPrevMonth = useCallback(() => setWeekStart(d => addMonths(d, -1)), []);

  const addEvent = useCallback((event: CalendarEvent) => {
    setEvents(prev => [...prev, event]);
  }, []);

  const approveEvent = useCallback((id: string) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, status: 'approved' } : e));
  }, []);

  const rejectEvent = useCallback((id: string) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, status: 'rejected' } : e));
  }, []);

  const openModal = useCallback((range?: SelectionRange) => {
    setPrefilledRange(range ?? null);
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setPrefilledRange(null);
  }, []);

  return (
    <AppContext.Provider value={{
      events,
      employees: initialEmployees,
      holidays: initialHolidays,
      currentUser,
      weekStart,
      setWeekStart,
      goNextWeek,
      goPrevWeek,
      goNextMonth,
      goPrevMonth,
      addEvent,
      approveEvent,
      rejectEvent,
      pendingEvents,
      modalOpen,
      prefilledRange,
      openModal,
      closeModal,
      appView,
      setAppView,
      managerTab,
      setManagerTab,
      calendarDisplayMode,
      setCalendarDisplayMode,
      darkMode,
      toggleDarkMode,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
