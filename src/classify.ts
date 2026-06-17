import { CONFIG } from "./config";
import { convertStringToDate } from "./dates";
import type { FixedDayType } from "./types";

export function getFixedDayType(dateString: string): FixedDayType | null {
  const dayOfWeek = convertStringToDate(dateString).getDay();
  if (dayOfWeek === 0 || dayOfWeek === 6) return "weekend";
  if (CONFIG.excludedDays.includes(dateString)) return "excluded";
  return null;
}

export function isPlannable(dateString: string): boolean {
  return getFixedDayType(dateString) === null;
}
