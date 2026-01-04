/**
 * US Federal Holidays for 2025
 * Based on OPM (Office of Personnel Management) standards
 * Used for annotating release timeline charts
 */

export interface Holiday {
  name: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD (for multi-day holidays)
  humorLabel: string;
}

export const US_HOLIDAYS_2025: Holiday[] = [
  {
    name: "Martin Luther King Jr. Day",
    startDate: "2025-01-20",
    endDate: "2025-01-20",
    humorLabel: "Humans on Vacation – AI Progress Paused",
  },
  {
    name: "Presidents' Day",
    startDate: "2025-02-17",
    endDate: "2025-02-17",
    humorLabel: "Even AI Takes a President's Day Off",
  },
  {
    name: "Memorial Day",
    startDate: "2025-05-26",
    endDate: "2025-05-26",
    humorLabel: "Honoring Heroes – Coding Paused",
  },
  {
    name: "Juneteenth",
    startDate: "2025-06-19",
    endDate: "2025-06-19",
    humorLabel: "Freedom Day – Freedom from Bugs",
  },
  {
    name: "Independence Day",
    startDate: "2025-07-04",
    endDate: "2025-07-04",
    humorLabel: "Fireworks > Code Commits",
  },
  {
    name: "Labor Day",
    startDate: "2025-09-01",
    endDate: "2025-09-01",
    humorLabel: "No Labor Today – Just Lattes",
  },
  {
    name: "Columbus Day / Indigenous Peoples' Day",
    startDate: "2025-10-13",
    endDate: "2025-10-13",
    humorLabel: "Discovering Bugs – Not Today",
  },
  {
    name: "Veterans Day",
    startDate: "2025-11-11",
    endDate: "2025-11-11",
    humorLabel: "Saluting Service – Not Syntax",
  },
  {
    name: "Thanksgiving + Black Friday",
    startDate: "2025-11-27",
    endDate: "2025-11-28",
    humorLabel: "Turkey Coma – Zero Commits",
  },
  {
    name: "Christmas Eve & Christmas",
    startDate: "2025-12-24",
    endDate: "2025-12-25",
    humorLabel: "Santa's Watching – No Coding",
  },
  {
    name: "New Year's Eve & Day",
    startDate: "2025-12-31",
    endDate: "2026-01-01",
    humorLabel: "Party Mode – Deployment Paused",
  },
];

/**
 * Get holidays that fall within a date range
 */
export function getHolidaysInRange(
  startDate: Date,
  endDate: Date,
  holidays: Holiday[] = US_HOLIDAYS_2025
): Holiday[] {
  const start = startDate.getTime();
  const end = endDate.getTime();

  return holidays.filter((holiday) => {
    const holidayStart = new Date(holiday.startDate).getTime();
    const holidayEnd = new Date(holiday.endDate).getTime();
    return holidayStart <= end && holidayEnd >= start;
  });
}
