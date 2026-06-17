import { getFixedDayType, isPlannable } from "./classify";
import { CONFIG } from "./config";
import { MONTHS, MONTH_NAMES, WEEKDAY_NAMES, convertStringToDate, getMonthWeeks } from "./dates";
import { formatRanges } from "./format";
import { cycleDay, dayState, getCounts } from "./state";
import type { DayType } from "./types";

const ICON_CLIPBOARD = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="4" rx="1" ry="1"/><path d="M9 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2h-2"/></svg>`;
const ICON_CHECK = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;

function getDayType(dateString: string): DayType {
  const fixedDayType = getFixedDayType(dateString);
  if (fixedDayType) return fixedDayType;
  return dayState.get(dateString) ?? "unassigned";
}

const CELL_LABELS: Partial<Record<DayType, string>> = {
  vacation: "Urlaub",
  availability: "Verfügung",
};

const CELL_TITLE: Record<DayType, string> = {
  vacation: "Urlaubstag",
  availability: "Verfügungstag",
  excluded: "Nicht planbar",
  weekend: "",
  unassigned: "Klicken zum Zuweisen",
};

// ── Counter / progress ────────────────────────────────────────────────────────

function statusClass(remaining: number): string {
  return remaining === 0 ? "ok" : remaining < 0 ? "over" : "under";
}

export function updateCounters(): void {
  const { vacation: vacationDays, availability: availabilityDays } = getCounts();
  const remainingVacationDays = CONFIG.targetVacationDays - vacationDays;
  const remainingAvailabilityDays = CONFIG.targetAvailabilityDays - availabilityDays;

  const vacationPercentage = Math.min(100, (vacationDays / CONFIG.targetVacationDays) * 100);
  const availabilityPercentage = Math.min(
    100,
    (availabilityDays / CONFIG.targetAvailabilityDays) * 100,
  );

  (document.getElementById("vacation-count") as HTMLElement).textContent =
    `${vacationDays} / ${CONFIG.targetVacationDays}`;
  (document.getElementById("availability-count") as HTMLElement).textContent =
    `${availabilityDays} / ${CONFIG.targetAvailabilityDays}`;

  const vacationProgressElement = document.getElementById("vacation-progress")! as HTMLElement;
  const availabilityProgressElement = document.getElementById(
    "availability-progress",
  )! as HTMLElement;
  vacationProgressElement.style.width = `${vacationPercentage}%`;
  availabilityProgressElement.style.width = `${availabilityPercentage}%`;
  vacationProgressElement.className = `progress__fill progress__fill--${statusClass(remainingVacationDays)}`;
  availabilityProgressElement.className = `progress__fill progress__fill--${statusClass(remainingAvailabilityDays)}`;

  const vacationStatusElement = document.getElementById("vacation-status")!;
  const availabilityStatusElement = document.getElementById("availability-status")!;
  vacationStatusElement.textContent =
    remainingVacationDays === 0
      ? "✓ vollständig"
      : remainingVacationDays > 0
        ? `noch ${remainingVacationDays}`
        : `${-remainingVacationDays} zu viel`;
  availabilityStatusElement.textContent =
    remainingAvailabilityDays === 0
      ? "✓ vollständig"
      : remainingAvailabilityDays > 0
        ? `noch ${remainingAvailabilityDays}`
        : `${-remainingAvailabilityDays} zu viel`;
  vacationStatusElement.className = `counter__status counter__status--${statusClass(remainingVacationDays)}`;
  availabilityStatusElement.className = `counter__status counter__status--${statusClass(remainingAvailabilityDays)}`;

  // Error state: highlight the offending card and hide the summary
  const hasVacationError = vacationDays > CONFIG.targetVacationDays;
  const hasAvailabilityError = availabilityDays > CONFIG.targetAvailabilityDays;
  document
    .getElementById("counter-card-vacation")!
    .classList.toggle("counter--error", hasVacationError);
  document
    .getElementById("counter-card-availability")!
    .classList.toggle("counter--error", hasAvailabilityError);
  const summaryEl = document.getElementById("summary");
  if (summaryEl) summaryEl.hidden = hasVacationError || hasAvailabilityError;
}

// ── Copy section ──────────────────────────────────────────────────────────────

export function updateCopySection(): void {
  const vacationDays: string[] = [];
  const availabilityDays: string[] = [];
  dayState.forEach((userDayType, dateString) => {
    if (userDayType === "vacation") {
      vacationDays.push(dateString);
    }
    if (userDayType === "availability") {
      availabilityDays.push(dateString);
    }
  });
  document.getElementById("copy-vacation-text")!.textContent =
    `Urlaubstage: ${formatRanges(vacationDays)}`;
  document.getElementById("copy-availability-text")!.textContent =
    `Verfügungstage: ${formatRanges(availabilityDays)}`;
}

// ── Day cell ──────────────────────────────────────────────────────────────────

function buildDayCell(dateString: string | null): HTMLElement {
  const cell = document.createElement("div");

  if (dateString === null) {
    cell.className = "day day--empty";
    return cell;
  }

  const dayType = getDayType(dateString);
  const dayNumber = convertStringToDate(dateString).getDate();
  const isDayPlannable = isPlannable(dateString);

  cell.className = `day day--${dayType}${isDayPlannable ? " day--plannable" : ""}`;
  cell.setAttribute("data-date", dateString);
  cell.setAttribute("title", `${dayNumber}: ${CELL_TITLE[dayType]}`);

  const numberElement = document.createElement("span");
  numberElement.className = "day__num";
  numberElement.textContent = String(dayNumber);
  cell.appendChild(numberElement);

  const label = CELL_LABELS[dayType];
  if (label) {
    const labelElement = document.createElement("span");
    labelElement.className = "day__label";
    labelElement.textContent = label;
    cell.appendChild(labelElement);
  }

  if (isDayPlannable) {
    cell.setAttribute("role", "button");
    cell.setAttribute("tabindex", "0");
    cell.setAttribute("aria-pressed", dayType !== "unassigned" ? "true" : "false");

    const activate = () => {
      cycleDay(dateString);
      const updated = buildDayCell(dateString);
      cell.replaceWith(updated);
      updateCounters();
      updateCopySection();
      updated.focus();
    };

    cell.addEventListener("click", activate);
    cell.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activate();
      }
    });
  }

  return cell;
}

// ── Month ─────────────────────────────────────────────────────────────────────

function buildMonth(year: number, monthIdx: number, name: string): HTMLElement {
  const section = document.createElement("section");
  section.className = "month";

  const h2 = document.createElement("h2");
  h2.className = "month__title";
  h2.textContent = `${name} ${year}`;
  section.appendChild(h2);

  const grid = document.createElement("div");
  grid.className = "calendar-grid";

  for (const label of WEEKDAY_NAMES) {
    const headerCell = document.createElement("div");
    headerCell.className = "calendar-grid__header";
    headerCell.textContent = label;
    grid.appendChild(headerCell);
  }

  for (const week of getMonthWeeks(year, monthIdx)) {
    for (const dateString of week) grid.appendChild(buildDayCell(dateString));
  }

  section.appendChild(grid);
  return section;
}

// ── Copy button ───────────────────────────────────────────────────────────────

function bindCopyBtn(btnId: string, textId: string): void {
  const btn = document.getElementById(btnId) as HTMLButtonElement;
  btn.innerHTML = ICON_CLIPBOARD;
  btn.addEventListener("click", () => {
    const text = document.getElementById(textId)!.textContent ?? "";
    navigator.clipboard
      .writeText(text)
      .then(() => {
        btn.innerHTML = ICON_CHECK;
        btn.disabled = true;
        setTimeout(() => {
          btn.innerHTML = ICON_CLIPBOARD;
          btn.disabled = false;
        }, 2000);
      })
      .catch(() => {
        prompt("Text kopieren:", text);
      });
  });
}

// ── Full render ───────────────────────────────────────────────────────────────

export function render(): void {
  document.title = `Urlaubsplanung ${CONFIG.year}`;
  const titleEl = document.getElementById("app-title");
  if (titleEl) titleEl.textContent = `Urlaubsplanung ${CONFIG.year}`;

  const app = document.getElementById("app")!;

  // Sticky counters
  const counters = document.createElement("div");
  counters.className = "counters";
  counters.innerHTML = `
    <div class="counter" id="counter-card-vacation">
      <div class="counter__header">
        <span class="counter__label">Urlaubstage</span>
        <span id="vacation-count" class="counter__value">0 / ${CONFIG.targetVacationDays}</span>
      </div>
      <div class="progress__track">
        <div id="vacation-progress" class="progress__fill progress__fill--under" style="width:0%"></div>
      </div>
      <span id="vacation-status" class="counter__status counter__status--under">noch ${CONFIG.targetVacationDays}</span>
    </div>
    <div class="counter" id="counter-card-availability">
      <div class="counter__header">
        <span class="counter__label">Verfügungstage</span>
        <span id="availability-count" class="counter__value">0 / ${CONFIG.targetAvailabilityDays}</span>
      </div>
      <div class="progress__track">
        <div id="availability-progress" class="progress__fill progress__fill--under" style="width:0%"></div>
      </div>
      <span id="availability-status" class="counter__status counter__status--under">noch ${CONFIG.targetAvailabilityDays}</span>
    </div>`;
  app.appendChild(counters);

  // Calendar
  const calendar = document.createElement("div");
  calendar.className = "calendar";
  MONTHS.forEach((month, i) =>
    calendar.appendChild(buildMonth(CONFIG.year, month, MONTH_NAMES[i])),
  );
  app.appendChild(calendar);

  // Summary / copy
  const summary = document.createElement("div");
  summary.className = "summary";
  summary.id = "summary";
  summary.innerHTML = `
    <h2 class="summary__title">Zusammenfassung</h2>
    <div class="summary__row">
      <p id="copy-vacation-text" class="summary__text">Urlaubstage: -</p>
      <button id="btn-copy-vacation" class="btn-copy" aria-label="Urlaubstage kopieren"></button>
    </div>
    <div class="summary__row">
      <p id="copy-availability-text" class="summary__text">Verfügungstage: -</p>
      <button id="btn-copy-availability" class="btn-copy" aria-label="Verfügungstage kopieren"></button>
    </div>`;
  app.appendChild(summary);
  bindCopyBtn("btn-copy-vacation", "copy-vacation-text");
  bindCopyBtn("btn-copy-availability", "copy-availability-text");

  updateCounters();
  updateCopySection();
}
