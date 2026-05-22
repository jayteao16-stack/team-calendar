export type EventCategory = 'vacation' | 'out-of-office' | 'medical-appointment';
export type EventStatus = 'pending' | 'approved' | 'rejected';

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  category: EventCategory;
  start: Date;
  end: Date;
  isAllDay: boolean;
  description?: string;
  employeeId: string;
  employeeName: string;
  status: EventStatus;
}

export interface Holiday {
  id: string;
  title: string;
  date: Date;
}

export interface TimeSlotPos {
  dayIndex: number;
  hour: number;
  minute: number;
}

export interface DragState {
  active: boolean;
  start: TimeSlotPos | null;
  current: TimeSlotPos | null;
}

export interface SelectionRange {
  startDate: Date;
  endDate: Date;
}
