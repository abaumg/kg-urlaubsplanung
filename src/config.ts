export interface AppConfig {
  year: number;
  targetVacationDays: number;
  targetAvailabilityDays: number;
  excludedDays: string[];
}

export const CONFIG: AppConfig = {
  year: 2026,
  targetVacationDays: 30,
  targetAvailabilityDays: 16,

  excludedDays: [
    // Arbeitstage Anfang Juni
    "2026-06-01",
    "2026-06-02",
    "2026-06-03",
    "2026-06-04",
    "2026-06-05",
    "2026-06-08",
    "2026-06-09",
    "2026-06-10",
    "2026-06-11",
    "2026-06-12",
    "2026-06-15",
    "2026-06-16",
    "2026-06-17",
    "2026-06-18",
    "2026-06-19",

    // Ruhetage (von der Direktion festgelegt)
    "2026-08-03",
    "2026-08-04",

    // Ferragosto
    "2026-08-15",

    // Arbeitstage Ende August
    "2026-08-27",
    "2026-08-28",
    "2026-08-29",
    "2026-08-30",
    "2026-08-31",
  ],
};
