import { isPlannable } from "./classify";
import { convertDateToString, convertStringToDate } from "./dates";

/** Groups sorted date strings into calendar ranges, bridging over non-plannable gaps. */
export function formatRanges(dateStrings: string[]): string {
  if (dateStrings.length === 0) return "–";

  const sortedDateStrings = [...dateStrings].sort();
  const inSet = new Set(sortedDateStrings);
  const ranges: [string, string][] = [];
  let startDateString = sortedDateStrings[0],
    previousDateString = sortedDateStrings[0];

  for (let i = 1; i < sortedDateStrings.length; i++) {
    const currentDateString = sortedDateStrings[i];
    const previousDate = convertStringToDate(previousDateString);
    const currentDate = convertStringToDate(currentDateString);

    const cursor = new Date(previousDate);
    cursor.setDate(cursor.getDate() + 1);
    let isConsecutive = true;
    while (cursor < currentDate) {
      const dateString = convertDateToString(cursor);
      if (isPlannable(dateString) && !inSet.has(dateString)) {
        isConsecutive = false;
        break;
      }
      cursor.setDate(cursor.getDate() + 1);
    }

    if (isConsecutive) {
      previousDateString = currentDateString;
    } else {
      ranges.push([startDateString, previousDateString]);
      startDateString = currentDateString;
      previousDateString = currentDateString;
    }
  }
  ranges.push([startDateString, previousDateString]);

  return ranges
    .map(([rangeStart, rangeEnd]) => {
      const startDate = convertStringToDate(rangeStart),
        endDate = convertStringToDate(rangeEnd);
      const startMonth = startDate.getMonth() + 1,
        endMonth = endDate.getMonth() + 1;
      const startDay = startDate.getDate(),
        endDay = endDate.getDate();
      const startMonthStr = String(startMonth).padStart(2, "0");
      const endMonthStr = String(endMonth).padStart(2, "0");

      if (rangeStart === rangeEnd) return `${startDay}.${startMonthStr}.`;
      if (startMonth === endMonth) return `${startDay}.-${endDay}.${endMonthStr}.`;
      return `${startDay}.${startMonthStr}. bis ${endDay}.${endMonthStr}.`;
    })
    .join(", ");
}
