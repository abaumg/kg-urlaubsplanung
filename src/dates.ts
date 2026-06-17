export const MONTHS = [5, 6, 7]; // Jun=5, Jul=6, Aug=7 (0-indexed)
export const MONTH_NAMES = ["Juni", "Juli", "August"];
export const WEEKDAY_NAMES = ["Mo", "Di", "Mi", "Do", "Fr"];

export function convertDateToString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function convertStringToDate(dateString: string): Date {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** Returns weeks (Mon–Fri) for the given month; null = day belongs to adjacent month. */
export function getMonthWeeks(year: number, month: number): (string | null)[][] {
  const weeks: (string | null)[][] = [];
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);

  const firstDayOfWeek = firstDayOfMonth.getDay();
  const daysToWeekStart = firstDayOfWeek === 0 ? -6 : 1 - firstDayOfWeek;
  const currentDay = new Date(firstDayOfMonth);
  currentDay.setDate(currentDay.getDate() + daysToWeekStart);

  while (currentDay <= lastDayOfMonth) {
    const week: (string | null)[] = [];
    for (let i = 0; i < 5; i++) {
      week.push(currentDay.getMonth() === month ? convertDateToString(currentDay) : null);
      currentDay.setDate(currentDay.getDate() + 1);
    }
    currentDay.setDate(currentDay.getDate() + 2); // skip Sat/Sun
    if (week.some((day) => day !== null)) weeks.push(week);
  }
  return weeks;
}
