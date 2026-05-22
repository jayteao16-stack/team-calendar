export const CATEGORY_LABELS: Record<string, string> = {
  vacation: 'Vacation',
  'out-of-office': 'Out of Office',
  'medical-appointment': 'Medical Appt.',
};

export const categoryEventStyles: Record<string, string> = {
  vacation: 'bg-[#FDDFD6] text-[#6B2D2D] border-[#F5A898] dark:bg-rose-900/50 dark:text-rose-300 dark:border-rose-800',
  'out-of-office': 'bg-[#C5E8C4] text-[#1E5C1E] border-[#8DCB8C] dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-800',
  'medical-appointment': 'bg-[#B3D9FF] text-[#1B4F72] border-[#7ABEF7] dark:bg-sky-900/50 dark:text-sky-300 dark:border-sky-800',
};

export const holidayEventStyle = 'bg-[#F5B8EE] text-[#7B1F7A] border-[#E080D8] dark:bg-purple-900/50 dark:text-purple-300 dark:border-purple-800';

export function getCategoryStyle(category: string): string {
  return categoryEventStyles[category] ?? 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600';
}
