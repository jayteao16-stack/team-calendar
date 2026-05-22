import React from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import WeekCalendar from './components/calendar/WeekCalendar';
import MonthView from './components/calendar/MonthView';
import ManagerLayout from './components/manager/ManagerLayout';
import Header from './components/shared/Header';
import CreateRequestModal from './components/forms/CreateRequestModal';

function StaffView() {
  const { calendarDisplayMode } = useApp();
  return (
    <div className="flex flex-col h-screen bg-slate-100 dark:bg-slate-900">
      <div className="px-6 pt-6 pb-2 flex-shrink-0">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">Vacation Calendar</h1>
      </div>

      <Header />

      <div className="flex-1 overflow-hidden bg-white dark:bg-slate-800 mx-6 mb-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
        {calendarDisplayMode === 'week' ? <WeekCalendar /> : <MonthView />}
      </div>

      <CreateRequestModal />
    </div>
  );
}

function ViewSwitcher() {
  const { appView, setAppView } = useApp();
  return (
    <div className="fixed bottom-6 right-6 z-40 bg-white dark:bg-slate-800 rounded-full shadow-xl border border-slate-200 dark:border-slate-700 flex overflow-hidden">
      <button
        onClick={() => setAppView('staff')}
        className={`px-4 py-2 text-xs font-semibold transition-colors ${
          appView === 'staff'
            ? 'bg-sky-700 dark:bg-sky-600 text-white'
            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
        }`}
      >
        Staff View
      </button>
      <button
        onClick={() => setAppView('manager')}
        className={`px-4 py-2 text-xs font-semibold transition-colors ${
          appView === 'manager'
            ? 'bg-sky-700 dark:bg-sky-600 text-white'
            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
        }`}
      >
        Manager View
      </button>
    </div>
  );
}

function AppContent() {
  const { appView } = useApp();
  return (
    <>
      {appView === 'staff' ? <StaffView /> : <ManagerLayout />}
      <ViewSwitcher />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
