import { CONFIG } from "./config";
import type { UserDayType } from "./types";

const STORAGE_KEY = `vacation-plan-${CONFIG.year}`;

export const dayState = new Map<string, UserDayType>();

export function loadState(): void {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;
  try {
    const saved = JSON.parse(raw) as Record<string, UserDayType>;
    Object.entries(saved).forEach(([dateString, userDayType]) =>
      dayState.set(dateString, userDayType),
    );
  } catch {
    /* corrupt storage – start fresh */
  }
}

export function saveState(): void {
  const serializable: Record<string, UserDayType> = {};
  dayState.forEach((userDayType, dateString) => {
    if (userDayType !== "unassigned") serializable[dateString] = userDayType;
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
}

export function cycleDay(dateString: string): void {
  const current = dayState.get(dateString) ?? "unassigned";
  const next: UserDayType =
    current === "unassigned" ? "vacation" : current === "vacation" ? "availability" : "unassigned";
  dayState.set(dateString, next);
  saveState();
}

export function getCounts(): { vacation: number; availability: number } {
  let vacation = 0,
    availability = 0;
  dayState.forEach((userDayType) => {
    if (userDayType === "vacation") {
      vacation++;
    }
    if (userDayType === "availability") {
      availability++;
    }
  });
  return { vacation, availability };
}
