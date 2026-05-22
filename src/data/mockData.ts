import { Employee, CalendarEvent, Holiday } from '../types';

export const CURRENT_USER_ID = 'emp-nathan';

export const employees: Employee[] = [
  { id: 'emp-alicia',  name: 'Alicia Milen',    role: 'Admin',            department: 'Administration' },
  { id: 'emp-becky',   name: 'Becky Rover',     role: 'Admin',            department: 'Administration' },
  { id: 'emp-chris',   name: 'Chris Muligan',   role: 'Admin',            department: 'Administration' },
  { id: 'emp-devin',   name: 'Devin Hensworth', role: 'Developer',        department: 'Engineering' },
  { id: 'emp-fiora',   name: 'Fiora Gustavo',   role: 'Developer',        department: 'Engineering' },
  { id: 'emp-gerald',  name: 'Gerald Smith',    role: 'Developer',        department: 'Engineering' },
  { id: 'emp-henry',   name: 'Henry Lee',       role: 'Developer',        department: 'Engineering' },
  { id: 'emp-ian',     name: 'Ian Looper',      role: 'Developer',        department: 'Engineering' },
  { id: 'emp-nathan',  name: 'Nathan Chen',     role: 'Developer',        department: 'Engineering' },
  { id: 'emp-john',    name: 'John To',         role: 'Business Analyst', department: 'Business Analysis' },
  { id: 'emp-keith',   name: 'Keith Pierce',    role: 'Business Analyst', department: 'Business Analysis' },
  { id: 'emp-liam',    name: 'Liam Liam',       role: 'Business Analyst', department: 'Business Analysis' },
];

// Alberta general holidays (Employment Standards Code) — 2024 through 2027
export const holidays: Holiday[] = [
  // 2024
  { id: 'h-2024-new-year',     title: "New Year's Day",      date: new Date(2024,  0,  1) },
  { id: 'h-2024-family',       title: 'Alberta Family Day',  date: new Date(2024,  1, 19) },
  { id: 'h-2024-good-friday',  title: 'Good Friday',         date: new Date(2024,  2, 29) },
  { id: 'h-2024-victoria',     title: 'Victoria Day',        date: new Date(2024,  4, 20) },
  { id: 'h-2024-canada',       title: 'Canada Day',          date: new Date(2024,  6,  1) },
  { id: 'h-2024-labour',       title: 'Labour Day',          date: new Date(2024,  8,  2) },
  { id: 'h-2024-thanksgiving', title: 'Thanksgiving Day',    date: new Date(2024,  9, 14) },
  { id: 'h-2024-remembrance',  title: 'Remembrance Day',     date: new Date(2024, 10, 11) },
  { id: 'h-2024-christmas',    title: 'Christmas Day',       date: new Date(2024, 11, 25) },

  // 2025
  { id: 'h-2025-new-year',     title: "New Year's Day",      date: new Date(2025,  0,  1) },
  { id: 'h-2025-family',       title: 'Alberta Family Day',  date: new Date(2025,  1, 17) },
  { id: 'h-2025-good-friday',  title: 'Good Friday',         date: new Date(2025,  3, 18) },
  { id: 'h-2025-victoria',     title: 'Victoria Day',        date: new Date(2025,  4, 19) },
  { id: 'h-2025-canada',       title: 'Canada Day',          date: new Date(2025,  6,  1) },
  { id: 'h-2025-labour',       title: 'Labour Day',          date: new Date(2025,  8,  1) },
  { id: 'h-2025-thanksgiving', title: 'Thanksgiving Day',    date: new Date(2025,  9, 13) },
  { id: 'h-2025-remembrance',  title: 'Remembrance Day',     date: new Date(2025, 10, 11) },
  { id: 'h-2025-christmas',    title: 'Christmas Day',       date: new Date(2025, 11, 25) },

  // 2026
  { id: 'h-2026-new-year',     title: "New Year's Day",      date: new Date(2026,  0,  1) },
  { id: 'h-2026-family',       title: 'Alberta Family Day',  date: new Date(2026,  1, 16) },
  { id: 'h-2026-good-friday',  title: 'Good Friday',         date: new Date(2026,  3,  3) },
  { id: 'h-2026-victoria',     title: 'Victoria Day',        date: new Date(2026,  4, 18) },
  { id: 'h-2026-canada',       title: 'Canada Day',          date: new Date(2026,  6,  1) },
  { id: 'h-2026-labour',       title: 'Labour Day',          date: new Date(2026,  8,  7) },
  { id: 'h-2026-thanksgiving', title: 'Thanksgiving Day',    date: new Date(2026,  9, 12) },
  { id: 'h-2026-remembrance',  title: 'Remembrance Day',     date: new Date(2026, 10, 11) },
  { id: 'h-2026-christmas',    title: 'Christmas Day',       date: new Date(2026, 11, 25) },

  // 2027
  { id: 'h-2027-new-year',     title: "New Year's Day",      date: new Date(2027,  0,  1) },
  { id: 'h-2027-family',       title: 'Alberta Family Day',  date: new Date(2027,  1, 15) },
  { id: 'h-2027-good-friday',  title: 'Good Friday',         date: new Date(2027,  2, 26) },
  { id: 'h-2027-victoria',     title: 'Victoria Day',        date: new Date(2027,  4, 24) },
  { id: 'h-2027-canada',       title: 'Canada Day',          date: new Date(2027,  6,  1) },
  { id: 'h-2027-labour',       title: 'Labour Day',          date: new Date(2027,  8,  6) },
  { id: 'h-2027-thanksgiving', title: 'Thanksgiving Day',    date: new Date(2027,  9, 11) },
  { id: 'h-2027-remembrance',  title: 'Remembrance Day',     date: new Date(2027, 10, 11) },
  { id: 'h-2027-christmas',    title: 'Christmas Day',       date: new Date(2027, 11, 25) },
];

export const initialEvents: CalendarEvent[] = [
  {
    id: 'e-john-vac',
    title: "John's Vacation",
    category: 'vacation',
    start: new Date(2026, 4, 13, 0, 0),   // Wednesday May 13
    end: new Date(2026, 4, 13, 23, 59),
    isAllDay: true,
    employeeId: 'emp-john',
    employeeName: 'John To',
    status: 'approved',
  },
  {
    id: 'e-nathan-ooo',
    title: "Nathan's Out of Office",
    category: 'out-of-office',
    start: new Date(2026, 4, 12, 13, 0),  // Tuesday May 12, 1 PM
    end: new Date(2026, 4, 12, 16, 0),    // Tuesday May 12, 4 PM
    isAllDay: false,
    employeeId: 'emp-nathan',
    employeeName: 'Nathan Chen',
    status: 'approved',
  },
  {
    id: 'e-becky-ooo',
    title: 'Out of Office',
    category: 'out-of-office',
    start: new Date(2026, 4, 12, 0, 0),   // Tuesday May 12
    end: new Date(2026, 4, 15, 23, 59),   // Friday May 15
    isAllDay: true,
    employeeId: 'emp-becky',
    employeeName: 'Becky Rover',
    status: 'approved',
  },
];
