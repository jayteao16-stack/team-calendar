import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { format } from 'date-fns';
import { useApp } from '../../contexts/AppContext';
import { EventCategory, CalendarEvent } from '../../types';

function toInputDateTime(d: Date): string {
  return format(d, "yyyy-MM-dd'T'HH:mm");
}

function toInputDate(d: Date): string {
  return format(d, 'yyyy-MM-dd');
}

export default function CreateRequestModal() {
  const { modalOpen, closeModal, prefilledRange, currentUser, addEvent } = useApp();

  const [category, setCategory] = useState<EventCategory>('vacation');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [allDayStart, setAllDayStart] = useState('');
  const [allDayEnd, setAllDayEnd] = useState('');
  const [allDay, setAllDay] = useState(false);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (modalOpen) {
      if (prefilledRange) {
        setAllDay(false);
        setStartTime(toInputDateTime(prefilledRange.startDate));
        setEndTime(toInputDateTime(prefilledRange.endDate));
        setAllDayStart(toInputDate(prefilledRange.startDate));
        setAllDayEnd(toInputDate(prefilledRange.endDate));
      } else {
        const now = new Date();
        now.setMinutes(0, 0, 0);
        const later = new Date(now);
        later.setHours(later.getHours() + 1);
        setStartTime(toInputDateTime(now));
        setEndTime(toInputDateTime(later));
        const today = toInputDate(now);
        setAllDayStart(today);
        setAllDayEnd(today);
        setAllDay(false);
      }
      setCategory('vacation');
      setDescription('');
      setError('');
    }
  }, [modalOpen, prefilledRange]);

  if (!modalOpen) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    let start: Date;
    let end: Date;

    if (allDay) {
      if (!allDayStart || !allDayEnd) {
        setError('Please select a start and end date.');
        return;
      }
      start = new Date(allDayStart + 'T00:00:00');
      end   = new Date(allDayEnd   + 'T23:59:00');
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        setError('Please select valid dates.');
        return;
      }
      if (end < start) {
        setError('End date must be on or after start date.');
        return;
      }
    } else {
      start = new Date(startTime);
      end = new Date(endTime);
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        setError('Please select valid start and end times.');
        return;
      }
      if (end <= start) {
        setError('End time must be after start time.');
        return;
      }
    }

    const categoryLabels: Record<EventCategory, string> = {
      vacation: 'Vacation',
      'out-of-office': 'Out of Office',
      'medical-appointment': 'Medical Appointment',
    };

    const event: CalendarEvent = {
      id: crypto.randomUUID(),
      title: `${currentUser.name.split(' ')[0]}'s ${categoryLabels[category]}`,
      category,
      start,
      end,
      isAllDay: allDay,
      description: description.trim() || undefined,
      employeeId: currentUser.id,
      employeeName: currentUser.name,
      status: 'pending',
    };

    addEvent(event);
    closeModal();
  }

  function handleBackdropClick(e: React.MouseEvent) {
    if (e.target === e.currentTarget) closeModal();
  }

  const inputClass = 'w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 dark:focus:ring-sky-400 focus:border-transparent';

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Create Request</h2>
          <button onClick={closeModal} className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          {/* Category */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">Category</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value as EventCategory)}
              className={inputClass}
            >
              <option value="vacation">Vacation</option>
              <option value="out-of-office">Out of Office</option>
              <option value="medical-appointment">Medical Appointment</option>
            </select>
          </div>

          {/* All Day Toggle */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">All Day Event</span>
            <button
              type="button"
              onClick={() => setAllDay(v => !v)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                allDay ? 'bg-sky-700 dark:bg-sky-500' : 'bg-slate-200 dark:bg-slate-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  allDay ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Date/Time fields */}
          {allDay ? (
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">Start Date</label>
                <input
                  type="date"
                  value={allDayStart}
                  onChange={e => {
                    setAllDayStart(e.target.value);
                    if (allDayEnd && e.target.value > allDayEnd) setAllDayEnd(e.target.value);
                  }}
                  required
                  className={inputClass}
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">End Date</label>
                <input
                  type="date"
                  value={allDayEnd}
                  min={allDayStart}
                  onChange={e => setAllDayEnd(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>
            </div>
          ) : (
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">Start Date</label>
                <input
                  type="datetime-local"
                  value={startTime}
                  onChange={e => setStartTime(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">End Date</label>
                <input
                  type="datetime-local"
                  value={endTime}
                  onChange={e => setEndTime(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              Description <span className="font-normal text-slate-400 dark:text-slate-500">(optional)</span>
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              placeholder="Add a note..."
              className={`${inputClass} resize-none`}
            />
          </div>

          {error && <p className="text-red-500 text-xs">{error}</p>}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={closeModal}
              className="flex-1 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 font-medium rounded-xl py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-sky-700 dark:bg-sky-600 text-white font-semibold rounded-xl py-2.5 text-sm hover:opacity-90 transition-opacity"
            >
              Submit Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
