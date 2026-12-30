import { css, html, nothing, svg, isServer } from "lit";
import { customElement } from "lit/decorators.js";
import {
  LoomiElement,
  getLoomiLocale,
  loomiDateFormatter,
  loomiMonthName,
  loomiStyles,
  loomiT,
  loomiWeekdayNames,
  watchDarkMode,
} from "@loomidev/core";
import "@loomidev/context-menu/loomi-context-menu.js";
import "@loomidev/select/loomi-select.js";
import "@loomidev/tooltip/loomi-tooltip.js";
import { calendarStyles } from "./calendar-styles.js";

let editorsLoading: Promise<unknown> | undefined;
/** Loads the editing dialogs and fields once, the first time any calendar needs them. */
export function loadCalendarEditors(): Promise<unknown> {
  editorsLoading ??= import("./editors.js");
  return editorsLoading;
}
import {
  ALL_DAY_HEIGHT,
  HOUR_HEIGHT,
  RESOURCE_LABEL_WIDTH,
  TIME_AXIS_WIDTH,
  addDays,
  addMinutes,
  addMonths,
  buildAgendaGroups,
  canDragEvent,
  canEditEvent,
  chunkMonthWeeks,
  cloneDate,
  combineDateAndTime,
  dateFromGridPosition,
  dateFromResourcePosition,
  endOfDay,
  formatEventRange,
  formatTime,
  formatTimepickerValue,
  formatTimezoneLabel,
  getInviteeInitials,
  getMonthGridDays,
  getNextUpcomingEvent,
  getNowOffset,
  getSingleDayEventsForDate,
  hasEventsOnDate,
  getVisibleWeekDays,
  isSameDay,
  isToday,
  layoutResourceDayEvents,
  lanesOverDay,
  layoutSpanningEvents,
  layoutTimedEvents,
  minutesFromDayStart,
  parseInputDate,
  startOfDay,
  summarizeInvitees,
  toInputDate,
  type SpanningEventLayout,
} from "./calendar-utils.js";
import { hasLoomiIcon, loomiIcon, provideLoomiIcons } from "@loomidev/icons";
import bellIcon from "@loomidev/icons/heroicons/outline/bell.js";
import calendarIcon from "@loomidev/icons/heroicons/outline/calendar.js";
import pencilSquareIcon from "@loomidev/icons/heroicons/outline/pencil-square.js";
import trashIcon from "@loomidev/icons/heroicons/outline/trash.js";
import type {
  CalendarEvent,
  CalendarEventChangeDetail,
  CalendarEventClickDetail,
  CalendarEventColor,
  CalendarEventCreateDetail,
  CalendarEventDeleteDetail,
  CalendarEventDuplicateDetail,
  CalendarReminder,
  CalendarReminderChangeDetail,
  CalendarReminderClickDetail,
  CalendarReminderCreateDetail,
  CalendarReminderDeleteDetail,
  CalendarResource,
  CalendarSidebarToggleDetail,
  CalendarSlotSelectDetail,
  CalendarView,
  CalendarViewChangeDetail,
  CalendarDateChangeDetail,
  CalendarWeekStarts,
} from "./types.js";

// This component's own icons ship inline, so they render on first paint and with
// `@loomidev/icons/manual`.
provideLoomiIcons({
  bell: bellIcon,
  calendar: calendarIcon,
  "pencil-square": pencilSquareIcon,
  trash: trashIcon,
});

const PREV = svg`<path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />`;
const NEXT = svg`<path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />`;
const PLUS = svg`<path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />`;
const PANEL = svg`<path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />`;
const ICON_CALENDAR = svg`<path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />`;
const ICON_CLOCK = svg`<path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />`;
const ICON_BELL = svg`<path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0" />`;
const ICON_COPY = svg`<path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9.75a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />`;
const ICON_TRASH = svg`<path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />`;
const ICON_EDIT = svg`<path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />`;

const booleanAttribute = {
  fromAttribute(value: string | null): boolean {
    return value !== null && value.toLowerCase() !== "false";
  },
  toAttribute(value: boolean): string | null {
    return value ? "" : null;
  },
};

const SIDEBAR_STORAGE_KEY = "loomi-calendar-sidebar-open";

const VIEW_OPTIONS: Array<{ id: CalendarView; shortcut: string }> = [
  { id: "day", shortcut: "D" },
  { id: "week", shortcut: "W" },
  { id: "month", shortcut: "M" },
  { id: "agenda", shortcut: "A" },
  { id: "resource", shortcut: "R" },
];

type DragMode = "move" | "resize" | "resize-start" | "resize-end";

interface DragState {
  eventId: string;
  mode: DragMode;
  pointerId: number;
  startPointerX: number;
  startPointerY: number;
  currentDeltaX: number;
  currentDeltaY: number;
  originalStart: Date;
  originalEnd: Date;
  originalResourceId?: string;
  day: Date;
  resourceId?: string;
  visibleDays: Date[];
  columnWidth: number;
  spanning?: boolean;
  /** True once the pointer has travelled past DRAG_THRESHOLD_PX. */
  moved?: boolean;
  /** Month view: the day cell under the pointer when the drag started. */
  grabDay?: Date;
  /** Month view: the day cell currently under the pointer. */
  hoverDay?: Date;
}

/** Width (px) under which the toolbar wraps and `compact-view` applies. */
const COMPACT_BREAKPOINT_PX = 560;

/** Pointer travel (px) below which a press is a click, not a drag. */
const DRAG_THRESHOLD_PX = 4;

interface EventDraft {
  eventId?: string;
  title: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  allDay: boolean;
  color: CalendarEventColor;
  description: string;
  resourceId: string;
  recurrenceFrequency: "" | "daily" | "weekly" | "monthly" | "yearly";
  reminderMinutes: string;
  invitees: string;
}

interface ReminderDraft {
  reminderId?: string;
  title: string;
  dueDate: string;
  dueTime: string;
  color: CalendarEventColor;
  description: string;
  done: boolean;
}

type CalendarSelection =
  { kind: "event"; event: CalendarEvent } | { kind: "reminder"; reminder: CalendarReminder };

const EVENT_COLORS: CalendarEventColor[] = [
  "primary",
  "secondary",
  "info",
  "success",
  "warning",
  "error",
];
const REMINDER_MINUTES = ["0", "5", "10", "15", "30", "60", "1440"] as const;

interface SlotDragState {
  pointerId: number;
  day: Date;
  start: Date;
  end: Date;
  container: HTMLElement;
}

/** Pointer capture throws for a pointer that is no longer active (Firefox); dragging still
 * works without it through the window listeners, so don't let that break the gesture. */
function capturePointer(el: Element, pointerId: number) {
  try {
    el.setPointerCapture(pointerId);
  } catch {
    // The window-level pointermove/pointerup listeners carry the drag either way.
  }
}

/**
 * Events written in markup: a JSON array, as the `events` attribute or a
 * `<script type="application/json">` child. Dates are ISO strings; a date with no time
 * (`"2027-01-04"`) is a whole-day event, and a missing `end` means the same day.
 */
export function parseCalendarEvents(json: string | null): CalendarEvent[] {
  if (!json) return [];
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return [];
  }
  if (!Array.isArray(raw)) return [];
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/;
  const toDate = (value: unknown, endOfDay = false): Date | null => {
    if (typeof value !== "string" || !value) return null;
    if (dateOnly.test(value)) {
      const [y, m, d] = value.split("-").map(Number) as [number, number, number];
      return endOfDay ? new Date(y, m - 1, d, 23, 59, 59, 999) : new Date(y, m - 1, d);
    }
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  };
  const events: CalendarEvent[] = [];
  raw.forEach((item, index) => {
    if (!item || typeof item !== "object") return;
    const entry = item as Record<string, unknown>;
    const start = toDate(entry.start);
    if (!start) return;
    const wholeDay = typeof entry.start === "string" && dateOnly.test(entry.start);
    const end = toDate(entry.end ?? entry.start, wholeDay) ?? start;
    events.push({
      ...(entry as Partial<CalendarEvent>),
      id:
        typeof entry.id === "string" || typeof entry.id === "number"
          ? String(entry.id)
          : `event-${index}`,
      title: typeof entry.title === "string" ? entry.title : "",
      start,
      end,
      isAllDay: typeof entry.isAllDay === "boolean" ? entry.isAllDay : wholeDay,
    });
  });
  return events;
}

/** Classes for an event's finished, overdue and link states. */
function eventStateClasses(event: CalendarEvent): string {
  return [event.done ? "is-done" : "", event.late ? "is-late" : "", event.href ? "is-link" : ""]
    .filter(Boolean)
    .join(" ");
}

/**
 * `<loomi-calendar>` — month, week, day, and agenda views with events and reminders.
 *
 * Most of its events are picked up from the source automatically; `loomi-reminder-create`
 * is dispatched from a callback the analyzer cannot follow, so it is documented here.
 *
 * @fires loomi-reminder-create - `detail: { reminder }` when a reminder is created.
 * @cssprop --loomi-calendar-accent - Accent colour for the selected day, today marker and primary buttons.
 * @cssprop --loomi-calendar-accent-soft - Light accent tint for today in the mini calendar and for button hovers.
 * @cssprop --loomi-calendar-accent-softer - Lightest accent tint, used for button hovers.
 * @cssprop --loomi-calendar-accent-strong - Dark accent shade for text on accent tints.
 * @cssprop --loomi-calendar-border - Colour of the main grid and panel borders.
 * @cssprop --loomi-calendar-border-subtle - Colour of the lighter inner grid lines.
 * @cssprop --loomi-calendar-hour-height - Height of one hour row in the day and week views.
 * @cssprop --loomi-calendar-now - Colour of the current-time line.
 * @cssprop --loomi-calendar-radius - Corner radius of the calendar, panels and dialogs.
 * @cssprop --loomi-calendar-radius-sm - Corner radius of event chips, buttons and other small elements.
 * @cssprop --loomi-calendar-resource-label-width - Width of the resource-name column in the resource view.
 * @cssprop --loomi-calendar-shadow - Box shadow of the calendar container.
 * @cssprop --loomi-calendar-surface - Main background colour.
 * @cssprop --loomi-calendar-surface-hover - Background of hovered cells and buttons.
 * @cssprop --loomi-calendar-surface-muted - Muted background for empty states and icon-button hovers.
 * @cssprop --loomi-calendar-text - Primary text colour.
 * @cssprop --loomi-calendar-text-faint - Text colour for the faintest labels, such as mini-calendar weekdays and days outside the month.
 * @cssprop --loomi-calendar-text-muted - Text colour for secondary labels such as sidebar event times and empty states.
 * @cssprop --loomi-calendar-text-secondary - Text colour for supporting text such as event descriptions.
 * @cssprop --loomi-calendar-time-axis-width - Width of the hour-label column in the day and week views.
 * @cssprop --loomi-calendar-transition - Duration and easing of hover and selection transitions.
 */
@customElement("loomi-calendar")
export class LoomiCalendar extends LoomiElement {
  static properties = {
    ...LoomiElement.properties,
    events: { converter: { fromAttribute: (value: string | null) => parseCalendarEvents(value) } },
    reminders: { attribute: false },
    resources: { attribute: false },
    view: { type: String, reflect: true },
    compactView: { type: String, attribute: "compact-view" },
    date: { attribute: false },
    locale: { type: String },
    weekStarts: { attribute: "week-starts" },
    timezone: { type: String },
    showTimezone: { attribute: "show-timezone", type: Boolean, converter: booleanAttribute },
    showWeekends: { attribute: "show-weekends", type: Boolean, converter: booleanAttribute },
    editable: { type: Boolean, reflect: true, converter: booleanAttribute },
    loading: { converter: booleanAttribute, reflect: true },
    startHour: { attribute: "start-hour", type: Number },
    endHour: { attribute: "end-hour", type: Number },
    slotMinutes: { attribute: "slot-minutes", type: Number },
    showSidebar: { attribute: "show-sidebar", converter: booleanAttribute },
    sidebarOpen: { attribute: "sidebar-open", converter: booleanAttribute, reflect: true },
    _dragState: { state: true },
    _slotDragState: { state: true },
    _miniCalendarDate: { state: true },
    _eventDraft: { state: true },
    _reminderDraft: { state: true },
    _deleteTarget: { state: true },
    _contextTarget: { state: true },
    selectedEventId: { state: true },
    selectedReminderId: { state: true },
  };

  static override styles = loomiStyles(
    calendarStyles,
    css`
    :host {
      --loomi-calendar-hour-height: ${HOUR_HEIGHT}px;
      --loomi-calendar-hour-count: 12;
      --loomi-calendar-resource-label-width: ${RESOURCE_LABEL_WIDTH}px;
      --loomi-calendar-time-axis-width: ${TIME_AXIS_WIDTH}px;
    }
  `,
  );

  events: CalendarEvent[] = [];
  reminders: CalendarReminder[] = [];
  resources: CalendarResource[] = [];
  view: CalendarView = "month";
  /**
   * View to open in when the calendar first lays out narrower than 560px
   * (e.g. "agenda" on phones). Ignored when `view` was set explicitly.
   */
  compactView?: CalendarView;
  date: Date = new Date();
  locale = "";
  weekStarts: CalendarWeekStarts = "sunday";
  timezone = "";
  showTimezone = false;
  showWeekends = false;
  editable = false;
  loading = false;
  startHour = 6;
  endHour = 17;
  slotMinutes = 30;
  showSidebar = true;
  sidebarOpen = false;
  declare _dragState?: DragState;
  declare _slotDragState?: SlotDragState;
  declare _miniCalendarDate?: Date;
  declare _eventDraft?: EventDraft;
  declare _reminderDraft?: ReminderDraft;
  declare _deleteTarget?: CalendarSelection;
  declare _contextTarget?: CalendarSelection;
  selectedEventId = "";
  selectedReminderId = "";

  private createModalName = "loomi-calendar-create-event";
  private deleteModalName = "loomi-calendar-delete-event";

  private boundPointerMove = (event: PointerEvent) => this.handlePointerMove(event);
  private boundPointerUp = (event: PointerEvent) => this.handlePointerUp(event);
  private localeChangeHandler = () => {
    if (!this.locale) {
      this.requestUpdate();
    }
  };

  private cleanupDarkWatch?: () => void;

  override firstUpdated(changed: Map<PropertyKey, unknown>) {
    super.firstUpdated?.(changed);
    // Decide once, on the first real layout: the width is only known once the
    // host has a box.
    if (!this.compactView || this._viewExplicit || typeof ResizeObserver === "undefined") {
      return;
    }
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0;
      if (width <= 0) {
        return;
      }
      observer.disconnect();
      if (width < COMPACT_BREAKPOINT_PX && this.compactView && this.view === "month") {
        this.view = this.compactView;
      }
    });
    observer.observe(this);
  }

  /** Captured before the first render reflects the default `view` attribute. */
  private _viewExplicit?: boolean;

  override connectedCallback() {
    this._viewExplicit ??= this.hasAttribute("view") || this.view !== "month";
    super.connectedCallback();
    if (!this.hasAttribute("tabindex")) {
      this.tabIndex = 0;
    }
    // A server can send the events as a JSON script child instead of an attribute.
    const script = this.querySelector(':scope > script[type="application/json"]');
    if (script && !this.hasAttribute("events") && this.events.length === 0) {
      this.events = parseCalendarEvents(script.textContent);
    }
    this.sidebarOpen = this.readSidebarPreference();
    globalThis.addEventListener("loomi-locale-change", this.localeChangeHandler);
    this.cleanupDarkWatch = watchDarkMode((isDark) => {
      this.classList.toggle("is-dark", isDark);
    });
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this._dragState = undefined;
    this._slotDragState = undefined;
    this.detachPointerListeners();
    globalThis.removeEventListener("loomi-locale-change", this.localeChangeHandler);
    this.cleanupDarkWatch?.();
    this.cleanupDarkWatch = undefined;
  }

  override render() {
    // Editing needs the dialogs and fields; a read-only calendar never downloads them.
    if (
      !isServer &&
      (this.editable || this._eventDraft || this._reminderDraft || this._deleteTarget)
    ) {
      void loadCalendarEditors();
    }
    const hourCount = Math.max(1, this.endHour - this.startHour);
    // There is no host element to write inline styles to during server rendering.
    if (!isServer) this.style.setProperty("--loomi-calendar-hour-count", String(hourCount));

    return html`
      <div class="shell ${this.showSidebar ? "has-sidebar" : ""} ${this.sidebarOpen ? "sidebar-open" : "sidebar-closed"}" @keydown=${this.handleKeydown}>
        <div class="layout">
          ${this.showSidebar ? this.renderSidebar() : nothing}
          <div class="main">
            ${this.renderToolbar()}
            <div class="body">
              ${this.loading ? html`<div class="loading-overlay">${this.t("calendar.loading")}</div>` : nothing}
              ${this.view === "month" ? this.renderMonthView() : nothing}
              ${this.view === "agenda" ? this.renderAgendaView() : nothing}
              ${this.view === "resource" ? this.renderResourceView() : nothing}
              ${this.view === "week" || this.view === "day" ? this.renderTimeView() : nothing}
            </div>
          </div>
        </div>
        ${this.renderEventModal()}
        ${this.renderReminderModal()}
        ${this.renderDeleteModal()}
        ${this.renderItemContextMenu()}
      </div>
    `;
  }

  private renderSidebar() {
    const miniDate = this._miniCalendarDate ?? this.date;
    const nextEvent = getNextUpcomingEvent(this.events, new Date());

    return html`
      <aside class="sidebar" aria-label=${this.t("calendar.sidebar")}>
        <div class="sidebar-section">
          ${this.renderMiniCalendar(miniDate)}
        </div>
        <div class="sidebar-section sidebar-events">
          <div class="sidebar-heading">${this.t("calendar.upcoming")}</div>
          ${nextEvent ? this.renderUpcomingDetail(nextEvent) : html`<div class="sidebar-empty">${this.t("calendar.noUpcoming")}</div>`}
        </div>
      </aside>
    `;
  }

  private renderUpcomingDetail(event: CalendarEvent) {
    const invitees = event.invitees ?? [];
    const summary = summarizeInvitees(invitees);
    const visibleInvitees = invitees.slice(0, 5);
    const overflowInvitee = invitees[5];
    const extraCount = Math.max(0, invitees.length - 6);
    const startDate = new Date(event.start);
    const dateLabel = loomiDateFormatter(this.resolvedLocale, {
      weekday: "long",
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(startDate);

    return html`
      <article class="upcoming-detail">
        <div class="upcoming-header">
          <h3 class="upcoming-title">${event.title}</h3>
          ${
            this.editable
              ? html`
            <div class="upcoming-actions">
              <button class="icon-btn" type="button" aria-label=${this.t("calendar.duplicateEvent")} title=${this.t("calendar.duplicate")} @click=${() => this.handleDuplicateEvent(event)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${ICON_COPY}</svg>
              </button>
              <button class="icon-btn" type="button" aria-label=${this.t("calendar.deleteEvent")} title=${this.t("common.delete")} @click=${() => this.handleDeleteEvent(event)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${ICON_TRASH}</svg>
              </button>
              <button class="icon-btn" type="button" aria-label=${this.t("calendar.editEvent")} title=${this.t("common.edit")} @click=${(clickEvent: Event) => this.handleEventClick(clickEvent, event)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${ICON_EDIT}</svg>
              </button>
            </div>
          `
              : nothing
          }
        </div>

        <div class="upcoming-meta">
          <div class="upcoming-meta-row">
            <svg class="upcoming-meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${ICON_CALENDAR}</svg>
            <span>${dateLabel}</span>
          </div>
          <div class="upcoming-meta-row">
            <svg class="upcoming-meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${ICON_CLOCK}</svg>
            <span>${formatEventRange(event, this.resolvedLocale, this.displayTimezone)}</span>
          </div>
          ${
            event.reminder?.label
              ? html`
            <div class="upcoming-meta-row">
              <svg class="upcoming-meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${ICON_BELL}</svg>
              <span>${event.reminder.label}</span>
            </div>
          `
              : nothing
          }
        </div>

        ${
          invitees.length
            ? html`
          <section class="upcoming-guests">
            <div class="guest-avatars">
              ${visibleInvitees.map(
                (invitee) => html`
                <span class="guest-avatar" title=${invitee.name}>
                  ${
                    invitee.avatarUrl
                      ? html`<img src=${invitee.avatarUrl} alt=${invitee.name} />`
                      : getInviteeInitials(invitee)
                  }
                </span>
              `,
              )}
              ${
                overflowInvitee
                  ? html`
                <span class="guest-avatar guest-initials" title=${overflowInvitee.name}>
                  ${extraCount > 0 ? `+${extraCount + 1}` : getInviteeInitials(overflowInvitee)}
                </span>
              `
                  : nothing
              }
              ${
                this.editable
                  ? html`
                <button class="guest-add" type="button" aria-label=${this.t("calendar.addGuest")} title=${this.t("calendar.addGuest")}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${PLUS}</svg>
                </button>
              `
                  : nothing
              }
            </div>
            <p class="guest-summary">
              <strong>${this.t(summary.total === 1 ? "calendar.guestCountOne" : "calendar.guestCount", { count: summary.total })}</strong>
              ${summary.yes ? html` | ${this.t("calendar.guestsYes", { count: summary.yes })}` : nothing}
              ${summary.awaiting ? html` | ${this.t("calendar.guestsAwaiting", { count: summary.awaiting })}` : nothing}
            </p>
          </section>
        `
            : nothing
        }

        ${
          event.description
            ? html`
          <section class="upcoming-about">
            <h4 class="upcoming-about-title">${this.t("calendar.aboutEvent")}</h4>
            <div class="upcoming-description">${this.renderEventDescription(event.description)}</div>
          </section>
        `
            : nothing
        }
      </article>
    `;
  }

  private renderEventDescription(description: string) {
    const lines = description.split(/\n+/).filter((line) => line.trim().length > 0);
    return lines.map((line) => {
      const meetingMatch = line.match(/^Meeting ID:\s*(.+)$/i);
      if (meetingMatch) {
        return html`<p class="upcoming-meeting-id">${this.t("calendar.meetingId", { id: meetingMatch[1] })}</p>`;
      }

      const urlMatch = line.match(/(https?:\/\/[^\s]+)/);
      if (urlMatch) {
        const url = urlMatch[1];
        const prefix = line.slice(0, urlMatch.index);
        const suffix = line.slice((urlMatch.index ?? 0) + url.length);
        return html`<p>${prefix}<a class="upcoming-link" href=${url} target="_blank" rel="noopener noreferrer">${url}</a>${suffix}</p>`;
      }

      return html`<p>${line}</p>`;
    });
  }

  private renderMiniCalendar(miniDate: Date) {
    const cells = this.getVisibleMonthCells(miniDate);
    const weekdays = this.getVisibleWeekdayLabels();

    return html`
      <div class="mini-calendar">
        <div class="mini-calendar-header">
          <button class="icon-btn" type="button" aria-label=${this.t("datepicker.previousMonth")} @click=${() => this.shiftMiniCalendar(-1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${PREV}</svg>
          </button>
          <button class="mini-calendar-title" type="button" @click=${() => this.updateDate(cloneDate(miniDate))}>
            ${loomiMonthName(this.resolvedLocale, miniDate.getMonth(), "short")} ${miniDate.getFullYear()}
          </button>
          <button class="icon-btn" type="button" aria-label=${this.t("datepicker.nextMonth")} @click=${() => this.shiftMiniCalendar(1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${NEXT}</svg>
          </button>
        </div>
        <div class="mini-weekdays" style=${`grid-template-columns: repeat(${weekdays.length}, minmax(0, 1fr))`}>
          ${weekdays.map((label) => html`<div class="mini-weekday">${label.slice(0, 2)}</div>`)}
        </div>
        <div class="mini-grid" style=${`grid-template-columns: repeat(${weekdays.length}, minmax(0, 1fr))`}>
          ${cells.map(({ date, isOtherMonth }) => {
            const selected = isSameDay(date, this.date);
            const today = isToday(date);
            const hasEvents = hasEventsOnDate(this.events, date);
            return html`
              <button
                class="mini-day ${isOtherMonth ? "other-month" : ""} ${today ? "today" : ""} ${selected ? "selected" : ""} ${hasEvents ? "has-events" : ""}"
                @click=${() => this.updateDate(startOfDay(date))}
                aria-label=${loomiDateFormatter(this.resolvedLocale, { dateStyle: "full" }).format(date)}
              >
                <span class="mini-day-num">${date.getDate()}</span>
                ${hasEvents ? html`<span class="mini-day-dot" aria-hidden="true"></span>` : nothing}
              </button>
            `;
          })}
        </div>
      </div>
    `;
  }

  private renderEventModal() {
    const draft = this._eventDraft;
    if (!draft) {
      return nothing;
    }

    const timeFormat = this.getTimepickerFormat();

    return html`
      <loomi-modal
        class="calendar-modal"
        name=${this.createModalName}
        title=${this.t(draft.eventId ? "calendar.editEvent" : "calendar.form.newEvent")}
        ok-button-label=${this.t("calendar.form.save")}
        .locale=${this.locale}
        size="regular"
        ?open=${true}
        .closeAfterAction=${false}
        style="--loomi-modal-z-index:2147480000"
        @loomi-ok=${this.handleEventDraftSave}
        @loomi-cancel=${this.handleCreateEventCancel}
        @loomi-close=${this.handleCreateEventCancel}
      >
        <div class="event-form">
          <loomi-input
            name="title"
            .locale=${this.locale}
            label=${this.t("calendar.form.title")}
            .value=${draft.title}
            required
            @input=${this.handleDraftInput("title")}
          ></loomi-input>

          <loomi-toggle
            name="allDay"
            label=${this.t("calendar.form.allDay")}
            label-position="right"
            ?checked=${draft.allDay}
            @change=${this.handleAllDayToggle}
          ></loomi-toggle>

          <div class="event-form-row">
            <loomi-datepicker
              name="startDate"
              .locale=${this.locale}
              label=${this.t("calendar.form.startDate")}
              week-starts=${this.weekStarts}
              selected-value=${draft.startDate}
              required
              @change=${this.handleDraftDateChange("startDate")}
            ></loomi-datepicker>
            ${
              draft.allDay
                ? nothing
                : html`
              <loomi-timepicker
                name="startTime"
                .locale=${this.locale}
                label=${this.t("calendar.form.startTime")}
                hour-format=${timeFormat}
                selected-value=${draft.startTime}
                required
                @change=${this.handleDraftTimeChange("startTime")}
              ></loomi-timepicker>
            `
            }
          </div>

          <div class="event-form-row">
            <loomi-datepicker
              name="endDate"
              .locale=${this.locale}
              label=${this.t("calendar.form.endDate")}
              week-starts=${this.weekStarts}
              selected-value=${draft.endDate}
              required
              @change=${this.handleDraftDateChange("endDate")}
            ></loomi-datepicker>
            ${
              draft.allDay
                ? nothing
                : html`
              <loomi-timepicker
                name="endTime"
                .locale=${this.locale}
                label=${this.t("calendar.form.endTime")}
                hour-format=${timeFormat}
                selected-value=${draft.endTime}
                required
                @change=${this.handleDraftTimeChange("endTime")}
              ></loomi-timepicker>
            `
            }
          </div>

          <loomi-select
            name="color"
            .locale=${this.locale}
            label=${this.t("calendar.form.color")}
            .data=${this.getColorSelectOptions()}
            selected-value=${draft.color}
            @loomi-select=${this.handleDraftSelect("color")}
          ></loomi-select>

          ${
            this.resources.length
              ? html`
            <loomi-select
              name="resource"
              .locale=${this.locale}
              label=${this.t("calendar.form.resource")}
              .data=${this.getResourceSelectOptions()}
              selected-value=${draft.resourceId}
              @loomi-select=${this.handleDraftSelect("resourceId")}
            ></loomi-select>
          `
              : nothing
          }

          <loomi-select
            name="recurrence"
            .locale=${this.locale}
            label=${this.t("calendar.form.recurrence")}
            .data=${this.getRecurrenceSelectOptions()}
            selected-value=${draft.recurrenceFrequency}
            @loomi-select=${this.handleDraftSelect("recurrenceFrequency")}
          ></loomi-select>

          <loomi-select
            name="reminder"
            .locale=${this.locale}
            label=${this.t("calendar.form.reminder")}
            .data=${this.getReminderSelectOptions()}
            selected-value=${draft.reminderMinutes}
            @loomi-select=${this.handleDraftSelect("reminderMinutes")}
          ></loomi-select>

          <loomi-tag-input
            name="invitees"
            .locale=${this.locale}
            label=${this.t("calendar.form.invitees")}
            placeholder=${this.t("calendar.form.inviteesPlaceholder")}
            .value=${draft.invitees}
            @change=${this.handleDraftInput("invitees")}
          ></loomi-tag-input>

          <loomi-textarea
            name="description"
            .locale=${this.locale}
            label=${this.t("calendar.form.description")}
            placeholder=${this.t("calendar.form.descriptionPlaceholder")}
            rows="4"
            .value=${draft.description}
            @input=${this.handleDraftInput("description")}
          ></loomi-textarea>
        </div>
      </loomi-modal>
    `;
  }

  private renderReminderModal() {
    const draft = this._reminderDraft;
    if (!draft) {
      return nothing;
    }

    return html`
      <loomi-modal
        class="calendar-modal"
        name="loomi-calendar-reminder"
        title=${this.t(draft.reminderId ? "calendar.editReminder" : "calendar.newReminder")}
        ok-button-label=${this.t("calendar.form.save")}
        .locale=${this.locale}
        size="regular"
        ?open=${true}
        .closeAfterAction=${false}
        style="--loomi-modal-z-index:2147480000"
        @loomi-ok=${this.handleReminderDraftSave}
        @loomi-cancel=${this.handleReminderDraftCancel}
        @loomi-close=${this.handleReminderDraftCancel}
      >
        <div class="event-form">
          <loomi-input
            name="reminderTitle"
            .locale=${this.locale}
            label=${this.t("calendar.form.title")}
            .value=${draft.title}
            required
            @input=${this.handleReminderDraftInput("title")}
          ></loomi-input>

          <div class="event-form-row">
            <loomi-datepicker
              name="dueDate"
              .locale=${this.locale}
              label=${this.t("calendar.form.dueDate")}
              week-starts=${this.weekStarts}
              selected-value=${draft.dueDate}
              required
              @change=${this.handleReminderDraftDateChange}
            ></loomi-datepicker>
            <loomi-timepicker
              name="dueTime"
              .locale=${this.locale}
              label=${this.t("calendar.form.dueTime")}
              hour-format=${this.getTimepickerFormat()}
              selected-value=${draft.dueTime}
              required
              @change=${this.handleReminderDraftTimeChange}
            ></loomi-timepicker>
          </div>

          <loomi-select
            name="reminderColor"
            .locale=${this.locale}
            label=${this.t("calendar.form.color")}
            .data=${this.getColorSelectOptions()}
            selected-value=${draft.color}
            @loomi-select=${this.handleReminderDraftSelect("color")}
          ></loomi-select>

          <loomi-toggle
            name="done"
            label=${this.t("calendar.form.done")}
            label-position="right"
            ?checked=${draft.done}
            @change=${this.handleReminderDoneToggle}
          ></loomi-toggle>

          <loomi-textarea
            name="reminderDescription"
            .locale=${this.locale}
            label=${this.t("calendar.form.description")}
            rows="3"
            .value=${draft.description}
            @input=${this.handleReminderDraftInput("description")}
          ></loomi-textarea>
        </div>
      </loomi-modal>
    `;
  }

  private renderDeleteModal() {
    const target = this._deleteTarget;
    if (!target) {
      return nothing;
    }
    const name = target.kind === "event" ? target.event.title : target.reminder.title;

    return html`
      <loomi-modal
        class="calendar-modal"
        name=${this.deleteModalName}
        title=${this.t(target.kind === "event" ? "calendar.deleteEventTitle" : "calendar.deleteReminderTitle")}
        type="error"
        ok-button-label=${this.t("common.delete")}
        cancel-button-label=${this.t("common.cancel")}
        .locale=${this.locale}
        size="small"
        ?open=${true}
        .closeAfterAction=${false}
        style="--loomi-modal-z-index:2147480000"
        @loomi-ok=${this.handleConfirmDeleteEvent}
        @loomi-cancel=${this.handleDeleteEventCancel}
        @loomi-close=${this.handleDeleteEventCancel}
      >
        <p class="delete-copy">${this.t("calendar.deleteConfirm", { name })}</p>
      </loomi-modal>
    `;
  }

  private renderItemContextMenu() {
    return html`
      <loomi-context-menu
        id="calendar-context-menu"
        label=${loomiT("calendar.eventActions", {}, this.locale)}
        ?disabled=${!this._contextTarget}
      >
        <loomi-context-menu-item icon="pencil-square" @click=${this.handleContextEdit}>${this.t("common.edit")}</loomi-context-menu-item>
        <loomi-context-menu-item icon="trash" @click=${this.handleContextDelete}>${this.t("common.delete")}</loomi-context-menu-item>
      </loomi-context-menu>
    `;
  }

  private renderToolbar() {
    const viewOptions = this.getViewSelectOptions();

    return html`
      <div class="toolbar" part="toolbar">
        <div class="toolbar-start" part="toolbar-start">
          ${
            this.showSidebar
              ? html`
            <button
              class="toolbar-btn icon-only"
              type="button"
              aria-label=${this.sidebarOpen ? this.t("calendar.hideSidebar") : this.t("calendar.showSidebar")}
              title=${this.sidebarOpen ? this.t("calendar.hideSidebar") : this.t("calendar.showSidebar")}
              @click=${this.toggleSidebar}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${PANEL}</svg>
            </button>
          `
              : nothing
          }
          <div class="title" part="title">${this.getFormattedTitle()}</div>
          ${
            this.showTimezone && this.displayTimezone
              ? html`<span class="timezone-badge">${formatTimezoneLabel(this.displayTimezone, this.resolvedLocale)}</span>`
              : nothing
          }
        </div>
        <div class="toolbar-end" part="toolbar-end">
          <button class="toolbar-btn icon-only" type="button" aria-label=${this.t("calendar.previous")} title=${this.t("calendar.previous")} @click=${this.goPrev}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${PREV}</svg>
          </button>
          <button class="toolbar-btn" type="button" @click=${this.goToToday}>${this.t("calendar.today")}</button>
          <button class="toolbar-btn icon-only" type="button" aria-label=${this.t("calendar.next")} title=${this.t("calendar.next")} @click=${this.goNext}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${NEXT}</svg>
          </button>
          <loomi-select
            class="toolbar-view-select"
            no-clearing
            size="small"
            .locale=${this.locale}
            .data=${viewOptions}
            selected-value=${this.view}
            aria-label=${this.t("calendar.viewLabel")}
            @loomi-select=${this.handleViewSelect}
          ></loomi-select>
          ${
            this.editable
              ? html`
            <loomi-dropmenu class="toolbar-add-menu" placement="right">
              <button class="toolbar-btn icon-only" slot="trigger" type="button" aria-label=${this.t("calendar.add")}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${PLUS}</svg>
              </button>
              <loomi-dropmenu-item icon="calendar" @click=${() => this.openCreateEventModal()}>${this.t("calendar.event")}</loomi-dropmenu-item>
              <loomi-dropmenu-item icon="bell" @click=${() => this.openCreateReminderModal()}>${this.t("calendar.form.reminder")}</loomi-dropmenu-item>
            </loomi-dropmenu>
          `
              : nothing
          }
        </div>
      </div>
    `;
  }

  private getViewSelectOptions() {
    return VIEW_OPTIONS.map((option) => ({
      value: option.id,
      label: this.t(`calendar.views.${option.id}`),
    }));
  }

  private handleViewSelect(event: CustomEvent<{ value: string }>) {
    const nextView = event.detail.value as CalendarView;
    if (VIEW_OPTIONS.some((option) => option.id === nextView)) {
      this.changeView(nextView);
    }
  }

  private t(path: string, params: Record<string, string | number> = {}) {
    return loomiT(path, params, this.locale);
  }

  private isVisibleDay(date: Date) {
    if (this.showWeekends) {
      return true;
    }
    const day = date.getDay();
    return day !== 0 && day !== 6;
  }

  private getVisibleWeekdayLabels() {
    const labels = loomiWeekdayNames(this.resolvedLocale, this.weekStarts);
    if (this.showWeekends) {
      return labels;
    }
    return labels.filter((_, index) => {
      const weekday = this.weekStarts === "monday" ? (index + 1) % 7 : index;
      return weekday !== 0 && weekday !== 6;
    });
  }

  private getVisibleMonthCells(date: Date) {
    return getMonthGridDays(date, this.weekStarts).filter((cell) => this.isVisibleDay(cell.date));
  }

  private getVisibleMonthWeeks(date: Date) {
    return chunkMonthWeeks(date, this.weekStarts)
      .map((week) => week.filter((day) => this.isVisibleDay(day)))
      .filter((week) => week.length > 0);
  }

  private renderMonthView() {
    const weekdays = this.getVisibleWeekdayLabels();
    const weeks = this.getVisibleMonthWeeks(this.date);
    const cells = getMonthGridDays(this.date, this.weekStarts);
    const isOtherMonthMap = new Map(
      cells.map((cell) => [cell.date.toDateString(), cell.isOtherMonth]),
    );

    return html`
      <div class="month-view">
        <div class="weekdays" style=${`grid-template-columns: repeat(${weekdays.length}, minmax(0, 1fr))`}>
          ${weekdays.map((label) => html`<div class="weekday">${label}</div>`)}
        </div>
        <div class="month-weeks">
          ${weeks.map((weekDays) => {
            const spanning = layoutSpanningEvents(weekDays, this.events);
            return html`
              <section class="month-week">
                <div class="month-grid month-week-days" style=${`grid-template-columns: repeat(${weekDays.length}, minmax(0, 1fr))`}>
                  ${weekDays.map((date, index) =>
                    this.renderMonthCell(
                      date,
                      isOtherMonthMap.get(date.toDateString()) ?? false,
                      lanesOverDay(spanning, index),
                    ),
                  )}
                </div>
                ${
                  spanning.length > 0
                    ? html`
                  <div class="month-week-lanes">
                    ${spanning.map((entry) => this.renderSpanningEvent(entry, weekDays.length))}
                  </div>
                `
                    : nothing
                }
              </section>
            `;
          })}
        </div>
      </div>
    `;
  }

  private renderMonthCell(date: Date, isOtherMonth: boolean, laneCount: number) {
    const dayEvents = getSingleDayEventsForDate(this.events, date);
    const dayReminders = this.getRemindersForDate(date);
    const today = isToday(date);
    const visibleItems = [
      ...dayEvents.map((event) => ({ kind: "event" as const, event })),
      ...dayReminders.map((reminder) => ({ kind: "reminder" as const, reminder })),
    ];
    const hiddenCount = Math.max(0, visibleItems.length - 3);

    return html`
      <div
        class="month-cell ${isOtherMonth ? "other-month" : ""} ${today ? "today" : ""} ${this.editable ? "editable" : "interactive"}"
        @click=${(event: MouseEvent) => this.handleMonthCellClick(event, date)}
        @dblclick=${(event: MouseEvent) => this.handleMonthCellDoubleClick(event, date)}
      >
        <button
          class="day-num ${today ? "today" : ""}"
          @click=${(event: Event) => {
            event.stopPropagation();
            this.openDayView(date);
          }}
          aria-label=${loomiDateFormatter(this.resolvedLocale, { dateStyle: "full" }).format(date)}
        >${date.getDate()}</button>
        ${laneCount > 0 ? html`<div class="month-lane-space" style=${`--lane-count: ${laneCount}`}></div>` : nothing}
        ${visibleItems
          .slice(0, 3)
          .map((item) =>
            item.kind === "event"
              ? this.renderEventPill(item.event)
              : this.renderReminderPill(item.reminder),
          )}
        ${
          hiddenCount > 0
            ? html`
            <button
              class="event-pill more"
              @click=${(event: Event) => {
                event.stopPropagation();
                this.openDayView(date);
              }}
            >+${hiddenCount} more</button>
          `
            : nothing
        }
      </div>
    `;
  }

  private renderSpanningEvent(entry: SpanningEventLayout, dayCount: number) {
    const { event, startIndex, endIndex, lane } = entry;
    const preview = this.getSpanningDragPreview(event, dayCount);
    const left = preview?.left ?? (startIndex / dayCount) * 100;
    const width = preview?.width ?? ((endIndex - startIndex + 1) / dayCount) * 100;
    const draggable = canDragEvent(event, this.editable);
    const dragging = this._dragState?.eventId === event.id;

    return html`
      <button
        class="spanning-event event-${event.color || "primary"} ${eventStateClasses(event)} ${draggable ? "draggable" : ""} ${dragging ? "dragging" : ""} ${this.isEventSelected(event) ? "selected" : ""}"
        style=${`left: calc(${left}% + 4px); width: calc(${width}% - 8px); top: calc(${lane * 24}px + 4px);`}
        @click=${(clickEvent: Event) => this.handleEventClick(clickEvent, event)}
        @dblclick=${(clickEvent: Event) => this.handleEventDoubleClick(clickEvent, event)}
        @contextmenu=${(contextEvent: MouseEvent) => this.handleEventContextMenu(contextEvent, event)}
        @pointerdown=${(pointerEvent: PointerEvent) => this.handleSpanningPointerDown(pointerEvent, event, entry)}
      >
        ${this.renderEventTitle(event)}
        ${
          draggable
            ? html`
          <span class="resize-handle resize-start" @pointerdown=${(pointerEvent: PointerEvent) => this.handleSpanningResizePointerDown(pointerEvent, event, entry, "resize-start")}></span>
          <span class="resize-handle resize-end" @pointerdown=${(pointerEvent: PointerEvent) => this.handleSpanningResizePointerDown(pointerEvent, event, entry, "resize-end")}></span>
        `
            : nothing
        }
      </button>
    `;
  }

  private renderTimeView() {
    const days =
      this.view === "day"
        ? [startOfDay(this.date)]
        : getVisibleWeekDays(this.date, this.weekStarts, this.showWeekends);
    const hourCount = this.endHour - this.startHour;

    return html`
      <div class="month-view time-view">
        <div class="time-view-header">
          <div
            class="weekdays"
            style=${`grid-template-columns: var(--loomi-calendar-time-axis-width, ${TIME_AXIS_WIDTH}px) repeat(${days.length}, minmax(0, 1fr))`}
          >
            <div class="weekday"></div>
            ${days.map((day) => {
              const weekdayIndex = (day.getDay() - (this.weekStarts === "monday" ? 1 : 0) + 7) % 7;
              const weekdayLabel = loomiWeekdayNames(this.resolvedLocale, this.weekStarts)[
                weekdayIndex
              ];
              return html`
              <button
                type="button"
                class="weekday weekday-btn ${isToday(day) ? "is-today" : ""}"
                @click=${() => this.openDayView(day)}
                aria-label=${loomiDateFormatter(this.resolvedLocale, { weekday: "long", month: "long", day: "numeric" }).format(day)}
              >
                <span class="weekday-label">${weekdayLabel}</span>
                <span class="weekday-date">${day.getDate()}</span>
              </button>
            `;
            })}
          </div>
          ${this.renderAllDayRow(days)}
        </div>
        <div class="time-view-scroll">
          <div class="time-layout">
            <div class="time-axis">
              ${Array.from({ length: hourCount }, (_, index) => {
                const hour = this.startHour + index;
                const labelDate = new Date(2023, 0, 1, hour, 0, 0);
                return html`<div class="time-axis-label">${formatTime(labelDate, this.resolvedLocale, this.displayTimezone)}</div>`;
              })}
            </div>
            <div class="time-grid-wrap">
              ${days.map((day) => this.renderDayColumn(day, days))}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private renderAllDayRow(days: Date[]) {
    const spanning = layoutSpanningEvents(days, this.events);
    const laneCount = Math.max(
      1,
      spanning.reduce((max, entry) => Math.max(max, entry.lane + 1), 0),
    );

    return html`
      <div
        class="all-day-row"
        style=${`grid-template-columns: var(--loomi-calendar-time-axis-width, ${TIME_AXIS_WIDTH}px) repeat(${days.length}, minmax(0, 1fr))`}
      >
        <div class="all-day-label">${this.t("calendar.form.allDay")}</div>
        <div
          class="all-day-track"
          style=${`grid-column: span ${days.length}; --lane-count: ${laneCount}; --day-count: ${days.length}`}
        >
          <div class="all-day-columns">
            ${days.map(() => html`<div class="all-day-column"></div>`)}
          </div>
          ${spanning.map((entry) => this.renderSpanningEvent(entry, days.length))}
        </div>
      </div>
    `;
  }

  private renderDayColumn(day: Date, visibleDays: Date[]) {
    const positioned = layoutTimedEvents(this.events, day, this.startHour, this.endHour);
    const reminders = this.getVisibleTimedReminders(day);
    const nowOffset = isToday(day) ? getNowOffset(this.startHour, this.endHour, HOUR_HEIGHT) : null;
    const hourCount = this.endHour - this.startHour;

    return html`
      <div class="day-column" data-day=${day.toISOString()}>
        <div
          class="time-slots ${this.editable ? "editable" : ""}"
          style=${`height: ${hourCount * HOUR_HEIGHT}px`}
          @pointerdown=${this.editable ? (event: PointerEvent) => this.handleTimeSlotsPointerDown(event) : nothing}
          @dblclick=${this.editable ? (event: MouseEvent) => this.handleTimeSlotsDoubleClick(event, day) : nothing}
        >
          ${Array.from({ length: hourCount }, () => html`<div class="time-slot"></div>`)}
          ${this.renderSlotSelection(day)}
          ${nowOffset !== null ? html`<div class="now-line" style=${`top: ${nowOffset}px`}></div>` : nothing}
          ${positioned.map((entry) => this.renderTimedEvent(entry.event, day, visibleDays, entry.top, entry.height, entry.left, entry.width))}
          ${reminders.map((reminder) => this.renderTimedReminder(reminder))}
        </div>
      </div>
    `;
  }

  private renderSlotSelection(day: Date) {
    const preview = this.getSlotSelectionPreview(day);
    if (!preview) {
      return nothing;
    }

    return html`
      <div
        class="slot-selection"
        style=${`top: ${preview.top}px; height: ${preview.height}px`}
      ></div>
    `;
  }

  private getSlotSelectionPreview(day: Date): { top: number; height: number } | null {
    if (!this._slotDragState || !isSameDay(this._slotDragState.day, day)) {
      return null;
    }

    const { start, end } = this.normalizeSlotRange(
      this._slotDragState.start,
      this._slotDragState.end,
    );
    const startMinutes = Math.max(0, minutesFromDayStart(start, this.startHour));
    const endMinutes = Math.max(
      startMinutes + this.slotMinutes,
      minutesFromDayStart(end, this.startHour),
    );
    return {
      top: (startMinutes / 60) * HOUR_HEIGHT,
      height: Math.max(22, ((endMinutes - startMinutes) / 60) * HOUR_HEIGHT),
    };
  }

  private getRemindersForDate(date: Date) {
    return this.reminders
      .filter((reminder) => isSameDay(reminder.due, date))
      .sort((left, right) => left.due.getTime() - right.due.getTime());
  }

  private getVisibleTimedReminders(date: Date) {
    const dayReminders = this.getRemindersForDate(date);
    const dayStart = startOfDay(date);
    const visibleStart = new Date(dayStart);
    visibleStart.setHours(this.startHour, 0, 0, 0);
    const visibleEnd = new Date(dayStart);
    visibleEnd.setHours(this.endHour, 0, 0, 0);
    return dayReminders.filter(
      (reminder) => reminder.due >= visibleStart && reminder.due < visibleEnd,
    );
  }

  private renderAgendaView() {
    const rangeStart = new Date(this.date.getFullYear(), this.date.getMonth(), 1);
    const rangeEnd = new Date(this.date.getFullYear(), this.date.getMonth() + 1, 0);
    const groups = buildAgendaGroups(this.events, rangeStart, rangeEnd);

    if (!groups.length) {
      return html`<div class="empty-state">${this.t("calendar.noEvents")}</div>`;
    }

    return html`
      <div class="agenda-view">
        <div class="agenda-list">
          ${groups.map(
            (group) => html`
            <section class="agenda-day">
              <div class="agenda-day-header">
                ${loomiDateFormatter(this.resolvedLocale, { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(group.date)}
              </div>
              ${group.events.map(
                (event) => html`
                <button
                  class="agenda-item event-${event.color || "primary"} ${eventStateClasses(event)} ${this.isEventSelected(event) ? "selected" : ""}"
                  @click=${(clickEvent: Event) => this.handleEventClick(clickEvent, event)}
                  @dblclick=${(clickEvent: Event) => this.handleEventDoubleClick(clickEvent, event)}
                  @contextmenu=${(contextEvent: MouseEvent) => this.handleEventContextMenu(contextEvent, event)}
                >
                  <div class="agenda-time">${formatEventRange(event, this.resolvedLocale, this.displayTimezone)}</div>
                  <div>
                    <div class="agenda-title">${this.renderEventTitle(event)}</div>
                    ${event.description ? html`<div class="agenda-description">${event.description}</div>` : nothing}
                    ${
                      event.recurrence?.label
                        ? html`<div class="agenda-meta">${event.recurrence.label}</div>`
                        : nothing
                    }
                    ${
                      event.resourceId
                        ? html`<div class="agenda-meta">${this.getResourceLabel(event.resourceId)}</div>`
                        : nothing
                    }
                  </div>
                </button>
              `,
              )}
            </section>
          `,
          )}
        </div>
      </div>
    `;
  }

  private renderResourceView() {
    const resources = this.resources.length
      ? this.resources
      : [
          {
            id: "default",
            label: this.t("calendar.schedule"),
            color: "primary" as CalendarEventColor,
          },
        ];
    const hourCount = this.endHour - this.startHour;
    const day = startOfDay(this.date);

    return html`
      <div class="resource-view">
        <div class="resource-grid">
          <div class="resource-header">
            <div class="resource-label">${this.t("calendar.views.resource")}</div>
            <div class="resource-hours">
              ${Array.from({ length: hourCount }, (_, index) => {
                const hour = this.startHour + index;
                const labelDate = new Date(2023, 0, 1, hour, 0, 0);
                return html`<div class="resource-hour">${formatTime(labelDate, this.resolvedLocale, this.displayTimezone)}</div>`;
              })}
            </div>
          </div>
          ${resources.map((resource) => this.renderResourceRow(resource, day, hourCount))}
        </div>
      </div>
    `;
  }

  private renderResourceRow(resource: CalendarResource, day: Date, hourCount: number) {
    const positioned = layoutResourceDayEvents(
      this.events,
      resource.id,
      day,
      this.startHour,
      this.endHour,
    );

    return html`
      <div class="resource-row">
        <div class="resource-name">${resource.label}</div>
        <div
          class="resource-timeline ${this.editable ? "editable" : ""}"
          style=${`height: ${Math.max(ALL_DAY_HEIGHT, 72)}px`}
          @click=${(event: MouseEvent) => this.handleResourceTrackClick(event, day, resource.id)}
          @dblclick=${(event: MouseEvent) => this.handleResourceTrackDoubleClick(event, day, resource.id)}
        >
          <div class="resource-track">
            ${Array.from({ length: hourCount }, () => html`<div class="resource-slot"></div>`)}
          </div>
          ${positioned.map(
            ({ event, left, width }) => html`
            <button
              class="timed-event event-${event.color || resource.color || "primary"} ${eventStateClasses(event)} ${canDragEvent(event, this.editable) ? "draggable" : ""} ${this.isEventSelected(event) ? "selected" : ""}"
              style=${`left: ${left}%; width: ${width}%; top: 8px; height: calc(100% - 16px);`}
              @click=${(clickEvent: Event) => this.handleEventClick(clickEvent, event)}
              @dblclick=${(clickEvent: Event) => this.handleEventDoubleClick(clickEvent, event)}
              @contextmenu=${(contextEvent: MouseEvent) => this.handleEventContextMenu(contextEvent, event)}
              @pointerdown=${(pointerEvent: PointerEvent) => this.handleResourceEventPointerDown(pointerEvent, event, day, resource.id)}
            >
              <div class="timed-event-title">${this.renderEventTitle(event)}</div>
              <div class="timed-event-meta">${formatEventRange(event, this.resolvedLocale, this.displayTimezone)}</div>
            </button>
          `,
          )}
        </div>
      </div>
    `;
  }

  private renderEventPill(event: CalendarEvent) {
    return html`
      <button
        class="event-pill event-${event.color || "primary"} ${eventStateClasses(event)} ${this.isEventSelected(event) ? "selected" : ""}"
        title=${event.title}
        @click=${(clickEvent: Event) => this.handleEventClick(clickEvent, event)}
        @dblclick=${(clickEvent: Event) => this.handleEventDoubleClick(clickEvent, event)}
        @contextmenu=${(contextEvent: MouseEvent) => this.handleEventContextMenu(contextEvent, event)}
      >
        ${event.isAllDay ? "" : html`<span class="event-pill-time">${formatTime(event.start, this.resolvedLocale, event.timezone || this.displayTimezone)} </span>`}
        ${this.renderEventTitle(event)}
        ${event.reminder?.label ? ` · ${event.reminder.label}` : ""}
        ${event.recurrence?.label ? ` · ${event.recurrence.label}` : ""}
      </button>
    `;
  }

  private renderReminderPill(reminder: CalendarReminder) {
    return html`
      <div
        class="reminder-pill event-${reminder.color || "warning"} ${reminder.done ? "done" : ""} ${this.isReminderSelected(reminder) ? "selected" : ""}"
        title=${reminder.title}
        role="button"
        tabindex="0"
        @click=${(clickEvent: Event) => this.handleReminderClick(clickEvent, reminder)}
        @dblclick=${(clickEvent: Event) => this.handleReminderDoubleClick(clickEvent, reminder)}
        @contextmenu=${(contextEvent: MouseEvent) => this.handleReminderContextMenu(contextEvent, reminder)}
        @keydown=${(keyEvent: KeyboardEvent) => this.handleReminderKeydown(keyEvent, reminder)}
      >
        <input
          type="checkbox"
          aria-label=${`Mark ${reminder.title} done`}
          .checked=${Boolean(reminder.done)}
          @click=${(event: Event) => event.stopPropagation()}
          @change=${(event: Event) => this.handleReminderDoneChange(event, reminder)}
        />
        <span>${formatTime(reminder.due, this.resolvedLocale, this.displayTimezone)} ${reminder.title}</span>
      </div>
    `;
  }

  private renderTimedEvent(
    event: CalendarEvent,
    day: Date,
    visibleDays: Date[],
    top: number,
    height: number,
    left: number,
    width: number,
  ) {
    const preview = this.getDragPreview(event, visibleDays.length);
    const displayTop = preview?.top ?? top;
    const displayHeight = preview?.height ?? height;
    const displayTransform = preview?.transform;
    const draggable = canDragEvent(event, this.editable);
    const dragging = this._dragState?.eventId === event.id;

    return html`
      <button
        class="timed-event event-${event.color || "primary"} ${eventStateClasses(event)} ${draggable ? "draggable" : ""} ${dragging ? "dragging" : ""} ${this.isEventSelected(event) ? "selected" : ""}"
        style=${`top: ${displayTop}px; height: ${displayHeight}px; left: calc(${left}% + 2px); width: calc(${width}% - 4px);${displayTransform ? ` transform: ${displayTransform};` : ""}`}
        @click=${(clickEvent: Event) => this.handleEventClick(clickEvent, event)}
        @dblclick=${(clickEvent: Event) => this.handleEventDoubleClick(clickEvent, event)}
        @contextmenu=${(contextEvent: MouseEvent) => this.handleEventContextMenu(contextEvent, event)}
        @pointerdown=${(pointerEvent: PointerEvent) => this.handleEventPointerDown(pointerEvent, event, day, visibleDays)}
      >
        <div class="timed-event-title">${this.renderEventTitle(event)}</div>
        ${
          displayHeight >= 40
            ? html`<div class="timed-event-meta">${formatEventRange(event, this.resolvedLocale, this.displayTimezone)}</div>`
            : nothing
        }
        ${
          event.reminder?.label && displayHeight >= 56
            ? html`<div class="timed-event-meta">${event.reminder.label}</div>`
            : nothing
        }
        ${
          event.recurrence?.label && displayHeight >= 56
            ? html`<div class="timed-event-meta">${event.recurrence.label}</div>`
            : nothing
        }
        ${draggable ? html`<span class="resize-handle resize-bottom" @pointerdown=${(pointerEvent: PointerEvent) => this.handleResizePointerDown(pointerEvent, event, day, visibleDays)}></span>` : nothing}
      </button>
    `;
  }

  private renderTimedReminder(reminder: CalendarReminder) {
    const top = Math.max(0, (minutesFromDayStart(reminder.due, this.startHour) / 60) * HOUR_HEIGHT);
    return html`
      <div
        class="timed-event reminder-event event-${reminder.color || "warning"} ${reminder.done ? "done" : ""} ${this.isReminderSelected(reminder) ? "selected" : ""}"
        style=${`top: ${top}px; height: 28px; left: 6px; right: 6px;`}
        role="button"
        tabindex="0"
        @click=${(clickEvent: Event) => this.handleReminderClick(clickEvent, reminder)}
        @dblclick=${(clickEvent: Event) => this.handleReminderDoubleClick(clickEvent, reminder)}
        @contextmenu=${(contextEvent: MouseEvent) => this.handleReminderContextMenu(contextEvent, reminder)}
        @keydown=${(keyEvent: KeyboardEvent) => this.handleReminderKeydown(keyEvent, reminder)}
      >
        <input
          type="checkbox"
          aria-label=${`Mark ${reminder.title} done`}
          .checked=${Boolean(reminder.done)}
          @click=${(event: Event) => event.stopPropagation()}
          @change=${(event: Event) => this.handleReminderDoneChange(event, reminder)}
        />
        <div class="timed-event-title">${reminder.title}</div>
      </div>
    `;
  }

  private getSpanningDragPreview(
    event: CalendarEvent,
    dayCount: number,
  ): { left: number; width: number } | null {
    if (!this._dragState || this._dragState.eventId !== event.id || !this._dragState.spanning) {
      return null;
    }

    const dayOffset = this.getSpanningDayOffset();
    const originalStartDay = startOfDay(this._dragState.originalStart);
    const originalEndDay = startOfDay(this._dragState.originalEnd);
    const durationDays = Math.max(
      0,
      Math.round((originalEndDay.getTime() - originalStartDay.getTime()) / 86400000),
    );

    if (this._dragState.mode === "move") {
      const nextStart = addDays(originalStartDay, dayOffset);
      const nextEnd = addDays(nextStart, durationDays);
      const startIndex = this._dragState.visibleDays.findIndex((day) => isSameDay(day, nextStart));
      // Dropping into another week row: this row has nothing to preview.
      if (startIndex === -1) {
        return null;
      }
      const endIndex = Math.max(
        startIndex,
        this._dragState.visibleDays.findIndex((day) => isSameDay(day, nextEnd)),
      );
      const resolvedEnd = endIndex === -1 ? dayCount - 1 : endIndex;
      return {
        left: (startIndex / dayCount) * 100,
        width: ((resolvedEnd - startIndex + 1) / dayCount) * 100,
      };
    }

    if (this._dragState.mode === "resize-start") {
      const nextStart = addDays(originalStartDay, dayOffset);
      const endIndex = this._dragState.visibleDays.findIndex((day) =>
        isSameDay(day, originalEndDay),
      );
      const startIndex = this._dragState.visibleDays.findIndex((day) => isSameDay(day, nextStart));
      if (startIndex === -1 || endIndex === -1 || startIndex > endIndex) {
        return null;
      }
      return {
        left: (startIndex / dayCount) * 100,
        width: ((endIndex - startIndex + 1) / dayCount) * 100,
      };
    }

    const nextEnd = addDays(originalEndDay, dayOffset);
    const startIndex = this._dragState.visibleDays.findIndex((day) =>
      isSameDay(day, originalStartDay),
    );
    const endIndex = this._dragState.visibleDays.findIndex((day) => isSameDay(day, nextEnd));
    if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
      return null;
    }
    return {
      left: (startIndex / dayCount) * 100,
      width: ((endIndex - startIndex + 1) / dayCount) * 100,
    };
  }

  private getDragPreview(
    event: CalendarEvent,
    dayCount: number,
  ): { top: number; height: number; transform?: string } | null {
    if (!this._dragState || this._dragState.eventId !== event.id || this._dragState.spanning) {
      return null;
    }

    const deltaMinutes =
      Math.round(((this._dragState.currentDeltaY / HOUR_HEIGHT) * 60) / this.slotMinutes) *
      this.slotMinutes;
    const dayOffset =
      dayCount > 1 ? Math.round(this._dragState.currentDeltaX / this._dragState.columnWidth) : 0;

    if (this._dragState.mode === "resize") {
      const nextEnd = addMinutes(this._dragState.originalEnd, deltaMinutes);
      const startMinutes = Math.max(
        0,
        (this._dragState.originalStart.getHours() - this.startHour) * 60 +
          this._dragState.originalStart.getMinutes(),
      );
      const endMinutes = Math.max(
        startMinutes + this.slotMinutes,
        (nextEnd.getHours() - this.startHour) * 60 + nextEnd.getMinutes(),
      );
      return {
        top: (startMinutes / 60) * HOUR_HEIGHT,
        height: Math.max(22, ((endMinutes - startMinutes) / 60) * HOUR_HEIGHT),
        transform: dayOffset
          ? `translateX(${dayOffset * this._dragState.columnWidth}px)`
          : undefined,
      };
    }

    const nextStart = addMinutes(this._dragState.originalStart, deltaMinutes);
    const durationMs =
      this._dragState.originalEnd.getTime() - this._dragState.originalStart.getTime();
    const nextEnd = new Date(nextStart.getTime() + durationMs);
    const startMinutes = Math.max(
      0,
      (nextStart.getHours() - this.startHour) * 60 + nextStart.getMinutes(),
    );
    const endMinutes = Math.max(
      startMinutes + this.slotMinutes,
      (nextEnd.getHours() - this.startHour) * 60 + nextEnd.getMinutes(),
    );
    return {
      top: (startMinutes / 60) * HOUR_HEIGHT,
      height: Math.max(22, ((endMinutes - startMinutes) / 60) * HOUR_HEIGHT),
      transform: dayOffset ? `translateX(${dayOffset * this._dragState.columnWidth}px)` : undefined,
    };
  }

  private handleEventPointerDown(
    pointerEvent: PointerEvent,
    event: CalendarEvent,
    day: Date,
    visibleDays: Date[],
  ) {
    if (!canDragEvent(event, this.editable)) {
      return;
    }

    pointerEvent.stopPropagation();
    const grid = pointerEvent.currentTarget as HTMLElement;
    const column = grid.closest(".day-column") as HTMLElement | null;
    const columnWidth = column?.getBoundingClientRect().width ?? 0;

    this._dragState = {
      eventId: event.id,
      mode: "move",
      pointerId: pointerEvent.pointerId,
      startPointerX: pointerEvent.clientX,
      startPointerY: pointerEvent.clientY,
      currentDeltaX: 0,
      currentDeltaY: 0,
      originalStart: cloneDate(event.start),
      originalEnd: cloneDate(event.end),
      originalResourceId: event.resourceId,
      day,
      resourceId: event.resourceId,
      visibleDays,
      columnWidth,
    };

    this.attachPointerListeners();
    capturePointer(grid, pointerEvent.pointerId);
  }

  private handleSpanningPointerDown(
    pointerEvent: PointerEvent,
    event: CalendarEvent,
    _entry: SpanningEventLayout,
  ) {
    if (!canDragEvent(event, this.editable)) {
      return;
    }

    pointerEvent.stopPropagation();
    const track = pointerEvent.currentTarget as HTMLElement;
    const container = track.closest(".all-day-track, .month-week-lanes") as HTMLElement | null;
    const visibleDays =
      this.view === "month"
        ? (this.getVisibleMonthWeeks(this.date).find((week) =>
            week.some((day) => isSameDay(day, startOfDay(event.start))),
          ) ?? [startOfDay(event.start)])
        : getVisibleWeekDays(this.date, this.weekStarts, this.showWeekends);
    const columnWidth = container ? container.clientWidth / visibleDays.length : 1;

    this._dragState = {
      eventId: event.id,
      mode: "move",
      pointerId: pointerEvent.pointerId,
      startPointerX: pointerEvent.clientX,
      startPointerY: pointerEvent.clientY,
      currentDeltaX: 0,
      currentDeltaY: 0,
      originalStart: cloneDate(event.start),
      originalEnd: cloneDate(event.end),
      originalResourceId: event.resourceId,
      day: startOfDay(event.start),
      visibleDays,
      columnWidth,
      spanning: true,
      grabDay: this.monthDayAtPoint(pointerEvent.clientX, pointerEvent.clientY) ?? undefined,
    };

    this.attachPointerListeners();
    capturePointer(track, pointerEvent.pointerId);
  }

  private handleSpanningResizePointerDown(
    pointerEvent: PointerEvent,
    event: CalendarEvent,
    _entry: SpanningEventLayout,
    mode: "resize-start" | "resize-end",
  ) {
    if (!canDragEvent(event, this.editable)) {
      return;
    }

    pointerEvent.stopPropagation();
    const handle = pointerEvent.currentTarget as HTMLElement;
    const container = handle.closest(".all-day-track, .month-week-lanes") as HTMLElement | null;
    const visibleDays =
      this.view === "month"
        ? (this.getVisibleMonthWeeks(this.date).find((week) =>
            week.some((day) => isSameDay(day, startOfDay(event.start))),
          ) ?? [startOfDay(event.start)])
        : getVisibleWeekDays(this.date, this.weekStarts, this.showWeekends);
    const columnWidth = container ? container.clientWidth / visibleDays.length : 1;

    this._dragState = {
      eventId: event.id,
      mode,
      pointerId: pointerEvent.pointerId,
      startPointerX: pointerEvent.clientX,
      startPointerY: pointerEvent.clientY,
      currentDeltaX: 0,
      currentDeltaY: 0,
      originalStart: cloneDate(event.start),
      originalEnd: cloneDate(event.end),
      originalResourceId: event.resourceId,
      day: startOfDay(event.start),
      visibleDays,
      columnWidth,
      spanning: true,
      grabDay: this.monthDayAtPoint(pointerEvent.clientX, pointerEvent.clientY) ?? undefined,
    };

    this.attachPointerListeners();
    capturePointer(handle, pointerEvent.pointerId);
  }

  private handleResizePointerDown(
    pointerEvent: PointerEvent,
    event: CalendarEvent,
    day: Date,
    visibleDays: Date[],
  ) {
    if (!canDragEvent(event, this.editable)) {
      return;
    }

    pointerEvent.stopPropagation();
    const handle = pointerEvent.currentTarget as HTMLElement;
    const column = handle.closest(".day-column") as HTMLElement | null;
    const columnWidth = column?.getBoundingClientRect().width ?? 0;

    this._dragState = {
      eventId: event.id,
      mode: "resize",
      pointerId: pointerEvent.pointerId,
      startPointerX: pointerEvent.clientX,
      startPointerY: pointerEvent.clientY,
      currentDeltaX: 0,
      currentDeltaY: 0,
      originalStart: cloneDate(event.start),
      originalEnd: cloneDate(event.end),
      originalResourceId: event.resourceId,
      day,
      visibleDays,
      columnWidth,
    };

    this.attachPointerListeners();
    capturePointer(handle, pointerEvent.pointerId);
  }

  private handlePointerMove(pointerEvent: PointerEvent) {
    if (this._slotDragState && pointerEvent.pointerId === this._slotDragState.pointerId) {
      const rect = this._slotDragState.container.getBoundingClientRect();
      const offsetY = pointerEvent.clientY - rect.top;
      const end = dateFromGridPosition(
        this._slotDragState.day,
        offsetY,
        this.startHour,
        HOUR_HEIGHT,
        this.slotMinutes,
      );
      this._slotDragState = {
        ...this._slotDragState,
        end,
      };
      this.requestUpdate();
      return;
    }

    if (!this._dragState || pointerEvent.pointerId !== this._dragState.pointerId) {
      return;
    }

    const deltaX = pointerEvent.clientX - this._dragState.startPointerX;
    const deltaY = pointerEvent.clientY - this._dragState.startPointerY;
    const moved = this._dragState.moved || Math.hypot(deltaX, deltaY) >= DRAG_THRESHOLD_PX;
    if (!moved) {
      return;
    }

    this._dragState = {
      ...this._dragState,
      moved: true,
      currentDeltaX: deltaX,
      currentDeltaY: deltaY,
      hoverDay: this._dragState.grabDay
        ? (this.monthDayAtPoint(pointerEvent.clientX, pointerEvent.clientY) ??
          this._dragState.hoverDay)
        : undefined,
    };
    this.requestUpdate();
  }

  /** The month-grid day under a viewport point, or null outside the grid. */
  private monthDayAtPoint(clientX: number, clientY: number): Date | null {
    if (this.view !== "month" || !this.shadowRoot) {
      return null;
    }
    const rows = Array.from(this.shadowRoot.querySelectorAll<HTMLElement>(".month-week"));
    const weeks = this.getVisibleMonthWeeks(this.date);
    for (let index = 0; index < rows.length; index += 1) {
      const rect = rows[index].getBoundingClientRect();
      if (
        clientY < rect.top ||
        clientY >= rect.bottom ||
        clientX < rect.left ||
        clientX >= rect.right
      ) {
        continue;
      }
      const days = weeks[index];
      if (!days?.length) {
        return null;
      }
      const column = Math.min(
        days.length - 1,
        Math.max(0, Math.floor((clientX - rect.left) / (rect.width / days.length))),
      );
      return days[column];
    }
    return null;
  }

  /**
   * Whole days a spanning drag has moved. Month view reads the cell under the
   * pointer, so a drop in another week row lands on that row's day; elsewhere
   * horizontal travel is enough.
   */
  private getSpanningDayOffset(): number {
    const state = this._dragState;
    if (!state) {
      return 0;
    }
    if (state.grabDay && state.hoverDay) {
      return Math.round(
        (startOfDay(state.hoverDay).getTime() - startOfDay(state.grabDay).getTime()) / 86400000,
      );
    }
    return Math.round(state.currentDeltaX / state.columnWidth);
  }

  private handlePointerUp(pointerEvent: PointerEvent) {
    if (this._slotDragState && pointerEvent.pointerId === this._slotDragState.pointerId) {
      const { start, end } = this.normalizeSlotRange(
        this._slotDragState.start,
        this._slotDragState.end,
      );
      const nextStart = start;
      let nextEnd = end;
      if (nextEnd.getTime() - nextStart.getTime() < this.slotMinutes * 60 * 1000) {
        nextEnd = addMinutes(nextStart, this.slotMinutes);
      }
      this.openCreateEventModal(nextStart, nextEnd, false);
      this._slotDragState = undefined;
      this.detachPointerListeners();
      this.requestUpdate();
      return;
    }

    if (!this._dragState || pointerEvent.pointerId !== this._dragState.pointerId) {
      return;
    }

    const event = this.events.find((entry) => entry.id === this._dragState!.eventId);
    if (event) {
      let nextStart = cloneDate(this._dragState.originalStart);
      let nextEnd = cloneDate(this._dragState.originalEnd);

      if (!this._dragState.moved) {
        // A press without real travel is a click: leave the event untouched.
      } else if (this._dragState.spanning) {
        const dayOffset = this.getSpanningDayOffset();
        const originalStartDay = startOfDay(this._dragState.originalStart);
        const originalEndDay = startOfDay(this._dragState.originalEnd);
        const durationDays = Math.max(
          0,
          Math.round((originalEndDay.getTime() - originalStartDay.getTime()) / 86400000),
        );

        if (this._dragState.mode === "move") {
          nextStart = startOfDay(addDays(originalStartDay, dayOffset));
          nextStart.setHours(
            this._dragState.originalStart.getHours(),
            this._dragState.originalStart.getMinutes(),
            0,
            0,
          );
          nextEnd = startOfDay(addDays(originalStartDay, dayOffset + durationDays));
          nextEnd.setHours(
            this._dragState.originalEnd.getHours(),
            this._dragState.originalEnd.getMinutes(),
            0,
            0,
          );
          if (event.isAllDay) {
            nextStart = startOfDay(nextStart);
            nextEnd = endOfDay(nextEnd);
          }
        } else if (this._dragState.mode === "resize-start") {
          const resizedStart = startOfDay(addDays(originalStartDay, dayOffset));
          if (resizedStart.getTime() <= originalEndDay.getTime()) {
            nextStart = event.isAllDay
              ? startOfDay(resizedStart)
              : addDays(this._dragState.originalStart, dayOffset);
          }
        } else if (this._dragState.mode === "resize-end") {
          const resizedEnd = startOfDay(addDays(originalEndDay, dayOffset));
          if (resizedEnd.getTime() >= originalStartDay.getTime()) {
            nextEnd = event.isAllDay
              ? endOfDay(resizedEnd)
              : addDays(this._dragState.originalEnd, dayOffset);
          }
        }
      } else if (this._dragState.resourceId) {
        const deltaMinutes =
          Math.round(
            ((this._dragState.currentDeltaX / this._dragState.columnWidth) * 60) / this.slotMinutes,
          ) * this.slotMinutes;
        const durationMs =
          this._dragState.originalEnd.getTime() - this._dragState.originalStart.getTime();
        nextStart = addMinutes(this._dragState.originalStart, deltaMinutes);
        nextEnd = new Date(nextStart.getTime() + durationMs);
      } else {
        const deltaMinutes =
          Math.round(((this._dragState.currentDeltaY / HOUR_HEIGHT) * 60) / this.slotMinutes) *
          this.slotMinutes;
        const dayOffset =
          this._dragState.visibleDays.length > 1
            ? Math.round(this._dragState.currentDeltaX / this._dragState.columnWidth)
            : 0;
        const durationMs =
          this._dragState.originalEnd.getTime() - this._dragState.originalStart.getTime();

        if (this._dragState.mode === "move") {
          nextStart = addMinutes(addDays(this._dragState.originalStart, dayOffset), deltaMinutes);
          nextEnd = new Date(nextStart.getTime() + durationMs);
        } else {
          nextEnd = addMinutes(this._dragState.originalEnd, deltaMinutes);
          if (nextEnd <= nextStart) {
            nextEnd = addMinutes(nextStart, this.slotMinutes);
          }
        }
      }

      const changed =
        nextStart.getTime() !== event.start.getTime() || nextEnd.getTime() !== event.end.getTime();
      if (changed) {
        const updated: CalendarEvent = {
          ...event,
          start: nextStart,
          end: nextEnd,
          resourceId: this._dragState.resourceId ?? event.resourceId,
        };
        this.dispatchEvent(
          new CustomEvent<CalendarEventChangeDetail>("loomi-event-change", {
            detail: {
              event: updated,
              previousStart: this._dragState.originalStart,
              previousEnd: this._dragState.originalEnd,
              previousResourceId: this._dragState.originalResourceId,
            },
            bubbles: true,
            composed: true,
          }),
        );
      }
    }

    if (this._dragState.moved) {
      // The browser follows a drag's pointerup with a click on the event;
      // that click is the end of the drag, not a request to open it.
      this._suppressEventClickUntil = performance.now() + 500;
    }
    this._dragState = undefined;
    this.detachPointerListeners();
    this.requestUpdate();
  }

  private _suppressEventClickUntil = 0;

  private attachPointerListeners() {
    window.addEventListener("pointermove", this.boundPointerMove);
    window.addEventListener("pointerup", this.boundPointerUp);
  }

  private detachPointerListeners() {
    window.removeEventListener("pointermove", this.boundPointerMove);
    window.removeEventListener("pointerup", this.boundPointerUp);
  }

  private handleTimeSlotsPointerDown(pointerEvent: PointerEvent) {
    if (
      pointerEvent.button === 0 &&
      !(pointerEvent.target as HTMLElement).closest(".timed-event, .resize-handle")
    ) {
      this.clearSelection();
    }
  }

  private handleTimeSlotsDoubleClick(event: MouseEvent, day: Date) {
    if (!this.editable) {
      return;
    }
    if ((event.target as HTMLElement).closest(".timed-event, .resize-handle")) {
      return;
    }

    const container = event.currentTarget as HTMLElement;
    const rect = container.getBoundingClientRect();
    const start = dateFromGridPosition(
      day,
      event.clientY - rect.top,
      this.startHour,
      HOUR_HEIGHT,
      this.slotMinutes,
    );
    this.openCreateEventModal(start, addMinutes(start, this.slotMinutes), false);
  }

  private handleMonthCellClick(event: MouseEvent, date: Date) {
    const target = event.target as HTMLElement;
    if (target.closest(".event-pill:not(.more)") || target.closest(".day-num")) {
      return;
    }

    if (this.editable) {
      this.clearSelection();
      return;
    }

    this.openDayView(date);
  }

  private handleMonthCellDoubleClick(event: MouseEvent, date: Date) {
    if (!this.editable) {
      return;
    }
    const target = event.target as HTMLElement;
    if (target.closest(".event-pill:not(.more), .reminder-pill, .day-num")) {
      return;
    }
    this.openCreateEventModal(startOfDay(date), endOfDay(date), true);
  }

  private normalizeSlotRange(start: Date, end: Date) {
    if (start.getTime() <= end.getTime()) {
      return { start, end };
    }
    return { start: end, end: start };
  }

  private handleResourceTrackClick(event: MouseEvent, _day: Date, _resourceId: string) {
    if (!(event.target as HTMLElement).closest(".timed-event")) {
      this.clearSelection();
    }
  }

  private handleResourceTrackDoubleClick(event: MouseEvent, day: Date, resourceId: string) {
    if (!this.editable) {
      return;
    }
    if ((event.target as HTMLElement).closest(".timed-event")) {
      return;
    }

    const track = event.currentTarget as HTMLElement;
    const rect = track.getBoundingClientRect();
    const start = dateFromResourcePosition(
      day,
      event.clientX - rect.left,
      rect.width,
      this.startHour,
      this.endHour,
      this.slotMinutes,
    );
    const end = addMinutes(start, this.slotMinutes);
    this.openCreateEventModal(start, end, false);
    this.dispatchSlotSelect({ start, end, resourceId, allDay: false });
  }

  private dispatchSlotSelect(detail: CalendarSlotSelectDetail) {
    this.dispatchEvent(
      new CustomEvent<CalendarSlotSelectDetail>("loomi-slot-select", {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
  }

  private handleEventClick(event: Event, calendarEvent: CalendarEvent) {
    event.stopPropagation();
    if (performance.now() < this._suppressEventClickUntil) {
      this._suppressEventClickUntil = 0;
      return;
    }
    this.selectedEventId = calendarEvent.id;
    this.selectedReminderId = "";
    const proceed = this.dispatchEvent(
      new CustomEvent<CalendarEventClickDetail>("loomi-event-click", {
        detail: { event: calendarEvent },
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    if (proceed && calendarEvent.href) {
      const modified =
        event instanceof MouseEvent && (event.metaKey || event.ctrlKey || event.shiftKey);
      if (modified) window.open(calendarEvent.href, "_blank", "noopener");
      else window.location.assign(calendarEvent.href);
    }
  }

  /** The event's title, after its icon when it has one. */
  private renderEventTitle(event: CalendarEvent) {
    const icon =
      event.icon && hasLoomiIcon(event.icon)
        ? html`<svg class="event-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${loomiIcon(event.icon)}</svg>`
        : nothing;
    return html`${icon}<span class="event-title-text">${event.title}</span>`;
  }

  private handleEventDoubleClick(event: Event, calendarEvent: CalendarEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.selectedEventId = calendarEvent.id;
    this.selectedReminderId = "";
    if (canEditEvent(calendarEvent, this.editable)) {
      this.openEditEventModal(calendarEvent);
    }
  }

  private handleEventContextMenu(event: MouseEvent, calendarEvent: CalendarEvent) {
    if (!canEditEvent(calendarEvent, this.editable)) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    this.selectedEventId = calendarEvent.id;
    this.selectedReminderId = "";
    this._contextTarget = { kind: "event", event: calendarEvent };
    void this.updateComplete.then(() => {
      this.renderRoot
        .querySelector<HTMLElement & { showAt(clientX: number, clientY: number): void }>(
          "#calendar-context-menu",
        )
        ?.showAt(event.clientX, event.clientY);
    });
  }

  private handleContextEdit = () => {
    const target = this._contextTarget;
    if (target?.kind === "event" && canEditEvent(target.event, this.editable)) {
      this.openEditEventModal(target.event);
    } else if (target?.kind === "reminder" && this.canEditReminder(target.reminder)) {
      this.openEditReminderModal(target.reminder);
    }
    this._contextTarget = undefined;
  };

  private handleContextDelete = () => {
    const target = this._contextTarget;
    if (target?.kind === "event" && canEditEvent(target.event, this.editable)) {
      this.confirmDeleteEvent(target.event);
    } else if (target?.kind === "reminder" && this.canEditReminder(target.reminder)) {
      this.confirmDeleteReminder(target.reminder);
    }
    this._contextTarget = undefined;
  };

  private isEventSelected(event: CalendarEvent) {
    return this.selectedEventId === event.id;
  }

  private isReminderSelected(reminder: CalendarReminder) {
    return this.selectedReminderId === reminder.id;
  }

  private get selectedEvent() {
    return this.events.find((event) => event.id === this.selectedEventId);
  }

  private get selectedReminder() {
    return this.reminders.find((reminder) => reminder.id === this.selectedReminderId);
  }

  private clearSelection() {
    this.selectedEventId = "";
    this.selectedReminderId = "";
  }

  private canEditReminder(reminder: CalendarReminder) {
    if (reminder.editable === false) {
      return false;
    }
    if (reminder.editable === true) {
      return true;
    }
    return this.editable;
  }

  private handleReminderClick(event: Event, reminder: CalendarReminder) {
    event.stopPropagation();
    this.selectedReminderId = reminder.id;
    this.selectedEventId = "";
    this.dispatchEvent(
      new CustomEvent<CalendarReminderClickDetail>("loomi-reminder-click", {
        detail: { reminder },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private handleReminderDoubleClick(event: Event, reminder: CalendarReminder) {
    event.preventDefault();
    event.stopPropagation();
    this.selectedReminderId = reminder.id;
    this.selectedEventId = "";
    if (this.canEditReminder(reminder)) {
      this.openEditReminderModal(reminder);
    }
  }

  private handleReminderContextMenu(event: MouseEvent, reminder: CalendarReminder) {
    if (!this.canEditReminder(reminder)) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    this.selectedReminderId = reminder.id;
    this.selectedEventId = "";
    this._contextTarget = { kind: "reminder", reminder };
    void this.updateComplete.then(() => {
      this.renderRoot
        .querySelector<HTMLElement & { showAt(clientX: number, clientY: number): void }>(
          "#calendar-context-menu",
        )
        ?.showAt(event.clientX, event.clientY);
    });
  }

  private handleReminderDoneChange(event: Event, reminder: CalendarReminder) {
    const checked = (event.currentTarget as HTMLInputElement).checked;
    this.dispatchReminderChange({ ...reminder, done: checked }, reminder.due);
  }

  private handleReminderKeydown(event: KeyboardEvent, reminder: CalendarReminder) {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }

    event.preventDefault();
    this.selectedReminderId = reminder.id;
    this.selectedEventId = "";
  }

  private handleKeydown(event: KeyboardEvent) {
    if (this.isTypingTarget(event.composedPath()[0])) {
      return;
    }
    // Leave browser and OS shortcuts (Cmd+R, Ctrl+A, Alt+Left...) alone.
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    if ((event.key === "Backspace" || event.key === "Delete") && this.editable) {
      const selected = this.selectedEvent;
      if (selected && canEditEvent(selected, this.editable)) {
        event.preventDefault();
        this.confirmDeleteEvent(selected);
        return;
      }
      const selectedReminder = this.selectedReminder;
      if (selectedReminder && this.canEditReminder(selectedReminder)) {
        event.preventDefault();
        this.confirmDeleteReminder(selectedReminder);
        return;
      }
    }
    switch (event.key) {
      case "ArrowLeft":
        event.preventDefault();
        this.goPrev();
        break;
      case "ArrowRight":
        event.preventDefault();
        this.goNext();
        break;
      case "t":
      case "T":
        event.preventDefault();
        this.goToToday();
        break;
      default: {
        const shortcut = VIEW_OPTIONS.find(
          (option) => option.shortcut.toLowerCase() === event.key.toLowerCase(),
        );
        if (shortcut) {
          event.preventDefault();
          this.changeView(shortcut.id);
        }
      }
    }
  }

  private isTypingTarget(target: EventTarget | undefined): boolean {
    if (!(target instanceof HTMLElement)) {
      return false;
    }
    return Boolean(
      target.closest(
        "input, textarea, select, loomi-input, loomi-textarea, loomi-tag-input, loomi-select, loomi-datepicker, loomi-timepicker, [contenteditable='true']",
      ),
    );
  }

  private openDayView(date: Date) {
    this.date = startOfDay(date);
    this.changeView("day");
  }

  private changeView(view: CalendarView) {
    if (this.view === view) {
      return;
    }

    this.view = view;
    this.dispatchEvent(
      new CustomEvent<CalendarViewChangeDetail>("loomi-view-change", {
        detail: { view },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private goPrev() {
    let next = cloneDate(this.date);
    if (this.view === "month" || this.view === "agenda") {
      next = addMonths(next, -1);
    } else if (this.view === "week") {
      next.setDate(next.getDate() - 7);
    } else {
      next.setDate(next.getDate() - 1);
    }
    this.updateDate(next);
  }

  private goNext() {
    let next = cloneDate(this.date);
    if (this.view === "month" || this.view === "agenda") {
      next = addMonths(next, 1);
    } else if (this.view === "week") {
      next.setDate(next.getDate() + 7);
    } else {
      next.setDate(next.getDate() + 1);
    }
    this.updateDate(next);
  }

  private goToToday() {
    this.updateDate(new Date());
  }

  private updateDate(date: Date) {
    this.date = date;
    this._miniCalendarDate = cloneDate(date);
    this.dispatchEvent(
      new CustomEvent<CalendarDateChangeDetail>("loomi-date-change", {
        detail: { date },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private handleResourceEventPointerDown(
    pointerEvent: PointerEvent,
    event: CalendarEvent,
    day: Date,
    resourceId: string,
  ) {
    if (!canDragEvent(event, this.editable)) {
      return;
    }

    pointerEvent.stopPropagation();
    const track = pointerEvent.currentTarget as HTMLElement;
    const timeline = track.closest(".resource-timeline") as HTMLElement | null;
    const columnWidth = timeline
      ? timeline.clientWidth / Math.max(1, this.endHour - this.startHour)
      : 0;

    this._dragState = {
      eventId: event.id,
      mode: "move",
      pointerId: pointerEvent.pointerId,
      startPointerX: pointerEvent.clientX,
      startPointerY: pointerEvent.clientY,
      currentDeltaX: 0,
      currentDeltaY: 0,
      originalStart: cloneDate(event.start),
      originalEnd: cloneDate(event.end),
      originalResourceId: event.resourceId,
      day,
      resourceId,
      visibleDays: [day],
      columnWidth,
    };

    this.attachPointerListeners();
    capturePointer(track, pointerEvent.pointerId);
  }

  private toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
    this.persistSidebarPreference(this.sidebarOpen);
    this.dispatchEvent(
      new CustomEvent<CalendarSidebarToggleDetail>("loomi-sidebar-toggle", {
        detail: { open: this.sidebarOpen },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private readSidebarPreference(): boolean {
    try {
      const stored = localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (stored !== null) {
        return stored === "true";
      }
    } catch {
      // Ignore storage access errors (private mode, blocked storage, etc.).
    }
    return this.hasAttribute("sidebar-open");
  }

  private persistSidebarPreference(open: boolean) {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, open ? "true" : "false");
    } catch {
      // Ignore storage access errors.
    }
  }

  private shiftMiniCalendar(deltaMonths: number) {
    this._miniCalendarDate = addMonths(this._miniCalendarDate ?? this.date, deltaMonths);
  }

  private openCreateEventModal(start?: Date, end?: Date, allDay = false) {
    const defaultStart = start ?? this.getDefaultEventStart();
    const defaultEnd = end ?? addMinutes(defaultStart, this.slotMinutes);
    const timeFormat = this.getTimepickerFormat();
    this._eventDraft = {
      title: "",
      startDate: toInputDate(defaultStart),
      startTime: allDay ? "" : formatTimepickerValue(defaultStart, timeFormat),
      endDate: toInputDate(defaultEnd),
      endTime: allDay ? "" : formatTimepickerValue(defaultEnd, timeFormat),
      allDay,
      color: "primary",
      description: "",
      resourceId: "",
      recurrenceFrequency: "",
      reminderMinutes: "",
      invitees: "",
    };
  }

  private openCreateReminderModal(due?: Date) {
    const defaultDue = due ?? this.getDefaultEventStart();
    this._reminderDraft = {
      title: "",
      dueDate: toInputDate(defaultDue),
      dueTime: formatTimepickerValue(defaultDue, this.getTimepickerFormat()),
      color: "warning",
      description: "",
      done: false,
    };
  }

  private openEditEventModal(event: CalendarEvent) {
    const timeFormat = this.getTimepickerFormat();
    const allDay = Boolean(event.isAllDay);
    this._eventDraft = {
      eventId: event.id,
      title: event.title,
      startDate: toInputDate(event.start),
      startTime: allDay ? "" : formatTimepickerValue(event.start, timeFormat),
      endDate: toInputDate(event.end),
      endTime: allDay ? "" : formatTimepickerValue(event.end, timeFormat),
      allDay,
      color: event.color || "primary",
      description: event.description || "",
      resourceId: event.resourceId || "",
      recurrenceFrequency: event.recurrence?.frequency || "",
      reminderMinutes:
        event.reminder?.minutesBefore != null ? String(event.reminder.minutesBefore) : "",
      invitees: (event.invitees ?? []).map((invitee) => invitee.name).join(", "),
    };
  }

  private openEditReminderModal(reminder: CalendarReminder) {
    this._reminderDraft = {
      reminderId: reminder.id,
      title: reminder.title,
      dueDate: toInputDate(reminder.due),
      dueTime: formatTimepickerValue(reminder.due, this.getTimepickerFormat()),
      color: reminder.color || "warning",
      description: reminder.description || "",
      done: Boolean(reminder.done),
    };
  }

  private getTimepickerFormat(): "12" | "24" {
    try {
      const hour12 = new Intl.DateTimeFormat(this.resolvedLocale.replace("_", "-"), {
        hour: "numeric",
      }).resolvedOptions().hour12;
      return hour12 === false ? "24" : "12";
    } catch {
      return "12";
    }
  }

  private getColorSelectOptions() {
    return EVENT_COLORS.map((color) => ({
      value: color,
      label: this.t(`calendar.form.colors.${color}`),
    }));
  }

  private getResourceSelectOptions() {
    return [
      { value: "", label: this.t("calendar.form.none") },
      ...this.resources.map((resource) => ({
        value: resource.id,
        label: resource.label,
      })),
    ];
  }

  private getRecurrenceSelectOptions() {
    return [
      { value: "", label: this.t("calendar.form.recurrenceOptions.none") },
      { value: "daily", label: this.t("calendar.form.recurrenceOptions.daily") },
      { value: "weekly", label: this.t("calendar.form.recurrenceOptions.weekly") },
      { value: "monthly", label: this.t("calendar.form.recurrenceOptions.monthly") },
      { value: "yearly", label: this.t("calendar.form.recurrenceOptions.yearly") },
    ];
  }

  private getReminderSelectOptions() {
    return [
      { value: "", label: this.t("calendar.form.reminders.none") },
      { value: "0", label: this.t("calendar.form.reminders.atTime") },
      ...REMINDER_MINUTES.filter((minutes) => minutes !== "0").map((minutes) => ({
        value: minutes,
        label: this.getReminderOptionLabel(minutes),
      })),
    ];
  }

  private getReminderOptionLabel(minutes: string) {
    if (minutes === "0") {
      return this.t("calendar.form.reminders.atTime");
    }
    if (minutes === "60") {
      return this.t("calendar.form.reminders.hourBefore");
    }
    if (minutes === "1440") {
      return this.t("calendar.form.reminders.dayBefore");
    }
    return this.t("calendar.form.reminders.minutesBefore", { minutes });
  }

  private getReminderLabel(minutes: string) {
    return this.getReminderOptionLabel(minutes);
  }

  private getRecurrenceLabel(frequency: EventDraft["recurrenceFrequency"]) {
    if (!frequency) {
      return undefined;
    }
    return this.t(`calendar.form.recurrenceLabels.${frequency}`);
  }

  private handleDraftInput<K extends keyof EventDraft>(key: K) {
    return (event: Event) => {
      const source = event.currentTarget as { value?: EventDraft[K] };
      if (source.value !== undefined) {
        this.updateEventDraft(key, source.value as EventDraft[K]);
      }
    };
  }

  private handleDraftSelect<K extends keyof EventDraft>(key: K) {
    return (event: CustomEvent<{ value: string }>) => {
      this.updateEventDraft(key, event.detail.value as EventDraft[K]);
    };
  }

  private handleDraftDateChange(key: "startDate" | "endDate") {
    return (event: CustomEvent<{ dates?: string[] }>) => {
      const nextDate = event.detail.dates?.[0];
      if (nextDate) {
        this.updateEventDraft(key, nextDate);
      }
    };
  }

  private handleDraftTimeChange(key: "startTime" | "endTime") {
    return (event: CustomEvent<{ value: string }>) => {
      this.updateEventDraft(key, event.detail.value);
    };
  }

  private handleAllDayToggle(event: Event) {
    const checked = (event.currentTarget as { checked?: boolean }).checked ?? false;
    if (!this._eventDraft) {
      return;
    }

    const timeFormat = this.getTimepickerFormat();
    const next: EventDraft = { ...this._eventDraft, allDay: checked };
    if (checked) {
      next.startTime = "";
      next.endTime = "";
    } else {
      const defaultStartTime = timeFormat === "24" ? "09:00" : "9:00AM";
      const defaultEndTime = timeFormat === "24" ? "10:00" : "10:00AM";
      const baseStart = combineDateAndTime(next.startDate, defaultStartTime) ?? new Date();
      const baseEnd =
        combineDateAndTime(next.endDate, defaultEndTime) ?? addMinutes(baseStart, this.slotMinutes);
      next.startTime = formatTimepickerValue(baseStart, timeFormat);
      next.endTime = formatTimepickerValue(baseEnd, timeFormat);
    }
    this._eventDraft = next;
  }

  private handleReminderDraftInput<K extends keyof ReminderDraft>(key: K) {
    return (event: Event) => {
      const source = event.currentTarget as { value?: ReminderDraft[K] };
      if (source.value !== undefined) {
        this.updateReminderDraft(key, source.value as ReminderDraft[K]);
      }
    };
  }

  private handleReminderDraftSelect<K extends keyof ReminderDraft>(key: K) {
    return (event: CustomEvent<{ value: string }>) => {
      this.updateReminderDraft(key, event.detail.value as ReminderDraft[K]);
    };
  }

  private handleReminderDraftDateChange = (event: CustomEvent<{ dates?: string[] }>) => {
    const nextDate = event.detail.dates?.[0];
    if (nextDate) {
      this.updateReminderDraft("dueDate", nextDate);
    }
  };

  private handleReminderDraftTimeChange = (event: CustomEvent<{ value: string }>) => {
    this.updateReminderDraft("dueTime", event.detail.value);
  };

  private handleReminderDoneToggle = (event: Event) => {
    this.updateReminderDraft(
      "done",
      (event.currentTarget as { checked?: boolean }).checked ?? false,
    );
  };

  private getDefaultEventStart() {
    const next = cloneDate(this.date);
    const now = new Date();
    next.setHours(
      now.getHours(),
      Math.ceil(now.getMinutes() / this.slotMinutes) * this.slotMinutes,
      0,
      0,
    );
    return next;
  }

  private updateEventDraft<K extends keyof EventDraft>(key: K, value: EventDraft[K]) {
    if (!this._eventDraft) {
      return;
    }
    this._eventDraft = { ...this._eventDraft, [key]: value };
  }

  private updateReminderDraft<K extends keyof ReminderDraft>(key: K, value: ReminderDraft[K]) {
    if (!this._reminderDraft) {
      return;
    }
    this._reminderDraft = { ...this._reminderDraft, [key]: value };
  }

  private handleEventDraftSave(event: Event) {
    event.preventDefault();
    const draft = this._eventDraft;
    if (!draft || !draft.title.trim()) {
      return;
    }

    let start: Date | null;
    let end: Date | null;

    if (draft.allDay) {
      start = parseInputDate(draft.startDate);
      end = parseInputDate(draft.endDate);
      if (start) {
        start = startOfDay(start);
      }
      if (end) {
        end = endOfDay(end);
      }
    } else {
      start = combineDateAndTime(draft.startDate, draft.startTime);
      end = combineDateAndTime(draft.endDate, draft.endTime);
    }

    if (!start || !end) {
      return;
    }

    if (end <= start) {
      end = draft.allDay ? endOfDay(start) : addMinutes(start, this.slotMinutes);
    }

    const baseEvent = draft.eventId
      ? this.events.find((entry) => entry.id === draft.eventId)
      : undefined;
    const nextEvent: CalendarEvent = {
      ...(baseEvent ?? {}),
      id: draft.eventId || `evt_${Date.now()}`,
      title: draft.title.trim(),
      start,
      end,
      color: draft.color,
      isAllDay: draft.allDay,
      description: draft.description.trim() || undefined,
      resourceId: draft.resourceId || undefined,
      recurrence: draft.recurrenceFrequency
        ? {
            frequency: draft.recurrenceFrequency,
            label: this.getRecurrenceLabel(draft.recurrenceFrequency),
          }
        : undefined,
      reminder: draft.reminderMinutes
        ? {
            minutesBefore: Number(draft.reminderMinutes),
            label: this.getReminderLabel(draft.reminderMinutes),
          }
        : undefined,
      // Guests who were already invited keep their id, status and avatar.
      invitees: draft.invitees
        .split(",")
        .map((name) => name.trim())
        .filter(Boolean)
        .map(
          (name, index) =>
            baseEvent?.invitees?.find((invitee) => invitee.name === name) ?? {
              id: `inv_${Date.now()}_${index}`,
              name,
              status: "awaiting" as const,
            },
        ),
    };

    if (draft.eventId && baseEvent) {
      this.dispatchEvent(
        new CustomEvent<CalendarEventChangeDetail>("loomi-event-change", {
          detail: {
            event: nextEvent,
            previousStart: baseEvent.start,
            previousEnd: baseEvent.end,
            previousResourceId: baseEvent.resourceId,
          },
          bubbles: true,
          composed: true,
        }),
      );
    } else {
      this.dispatchEvent(
        new CustomEvent<CalendarEventCreateDetail>("loomi-event-create", {
          detail: { event: nextEvent },
          bubbles: true,
          composed: true,
        }),
      );
    }
    this._eventDraft = undefined;
  }

  private handleCreateEventCancel() {
    this._eventDraft = undefined;
  }

  private handleReminderDraftSave = (event: Event) => {
    event.preventDefault();
    const draft = this._reminderDraft;
    if (!draft || !draft.title.trim()) {
      return;
    }

    const due = combineDateAndTime(draft.dueDate, draft.dueTime);
    if (!due) {
      return;
    }

    const baseReminder = draft.reminderId
      ? this.reminders.find((entry) => entry.id === draft.reminderId)
      : undefined;
    const reminder: CalendarReminder = {
      ...(baseReminder ?? {}),
      id: draft.reminderId || `rem_${Date.now()}`,
      title: draft.title.trim(),
      due,
      color: draft.color,
      description: draft.description.trim() || undefined,
      done: draft.done,
    };

    if (draft.reminderId && baseReminder) {
      this.dispatchReminderChange(reminder, baseReminder.due);
    } else {
      this.dispatchEvent(
        new CustomEvent<CalendarReminderCreateDetail>("loomi-reminder-create", {
          detail: { reminder },
          bubbles: true,
          composed: true,
        }),
      );
    }
    this._reminderDraft = undefined;
  };

  private handleReminderDraftCancel = () => {
    this._reminderDraft = undefined;
  };

  confirmDeleteEvent(eventOrId: CalendarEvent | string): void {
    const event =
      typeof eventOrId === "string"
        ? this.events.find((entry) => entry.id === eventOrId)
        : eventOrId;
    if (!event) {
      return;
    }

    this.selectedEventId = event.id;
    this.selectedReminderId = "";
    this._deleteTarget = { kind: "event", event };
  }

  confirmDeleteReminder(reminderOrId: CalendarReminder | string): void {
    const reminder =
      typeof reminderOrId === "string"
        ? this.reminders.find((entry) => entry.id === reminderOrId)
        : reminderOrId;
    if (!reminder) {
      return;
    }

    this.selectedReminderId = reminder.id;
    this.selectedEventId = "";
    this._deleteTarget = { kind: "reminder", reminder };
  }

  deleteEvent(eventOrId: CalendarEvent | string): void {
    const event =
      typeof eventOrId === "string"
        ? this.events.find((entry) => entry.id === eventOrId)
        : eventOrId;
    if (!event) {
      return;
    }

    this.dispatchDeleteEvent(event);
  }

  deleteReminder(reminderOrId: CalendarReminder | string): void {
    const reminder =
      typeof reminderOrId === "string"
        ? this.reminders.find((entry) => entry.id === reminderOrId)
        : reminderOrId;
    if (!reminder) {
      return;
    }

    this.dispatchDeleteReminder(reminder);
  }

  private handleDeleteEvent(event: CalendarEvent) {
    this.confirmDeleteEvent(event);
  }

  private handleConfirmDeleteEvent = () => {
    const target = this._deleteTarget;
    if (!target) {
      return;
    }

    if (target.kind === "event") {
      this.dispatchDeleteEvent(target.event);
    } else {
      this.dispatchDeleteReminder(target.reminder);
    }
    this._deleteTarget = undefined;
    if (target.kind === "event" && this.selectedEventId === target.event.id) {
      this.selectedEventId = "";
    }
    if (target.kind === "reminder" && this.selectedReminderId === target.reminder.id) {
      this.selectedReminderId = "";
    }
  };

  private handleDeleteEventCancel = () => {
    this._deleteTarget = undefined;
  };

  private dispatchDeleteEvent(event: CalendarEvent) {
    this.dispatchEvent(
      new CustomEvent<CalendarEventDeleteDetail>("loomi-event-delete", {
        detail: { event },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private dispatchReminderChange(reminder: CalendarReminder, previousDue: Date) {
    this.dispatchEvent(
      new CustomEvent<CalendarReminderChangeDetail>("loomi-reminder-change", {
        detail: { reminder, previousDue },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private dispatchDeleteReminder(reminder: CalendarReminder) {
    this.dispatchEvent(
      new CustomEvent<CalendarReminderDeleteDetail>("loomi-reminder-delete", {
        detail: { reminder },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private handleDuplicateEvent(event: CalendarEvent) {
    const duplicate: CalendarEvent = {
      ...event,
      id: `evt_${Date.now()}`,
      title: `${event.title} (copy)`,
      start: addMinutes(cloneDate(event.start), this.slotMinutes),
      end: addMinutes(cloneDate(event.end), this.slotMinutes),
    };
    this.dispatchEvent(
      new CustomEvent<CalendarEventDuplicateDetail>("loomi-event-duplicate", {
        detail: { event: duplicate },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private getFormattedTitle() {
    if (this.view === "month" || this.view === "agenda") {
      return `${loomiMonthName(this.resolvedLocale, this.date.getMonth(), "long")} ${this.date.getFullYear()}`;
    }

    if (this.view === "day" || this.view === "resource") {
      return loomiDateFormatter(this.resolvedLocale, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      }).format(this.date);
    }

    const days = getVisibleWeekDays(this.date, this.weekStarts, this.showWeekends);
    const start = days[0];
    const end = days[days.length - 1];

    if (isSameDay(start, end)) {
      return loomiDateFormatter(this.resolvedLocale, {
        month: "long",
        day: "numeric",
        year: "numeric",
      }).format(start);
    }

    if (start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth()) {
      return `${loomiMonthName(this.resolvedLocale, start.getMonth(), "long")} ${start.getDate()} – ${end.getDate()}, ${start.getFullYear()}`;
    }

    if (start.getFullYear() === end.getFullYear()) {
      return `${loomiMonthName(this.resolvedLocale, start.getMonth(), "short")} ${start.getDate()} – ${loomiMonthName(this.resolvedLocale, end.getMonth(), "short")} ${end.getDate()}, ${start.getFullYear()}`;
    }

    return `${loomiDateFormatter(this.resolvedLocale, { month: "short", day: "numeric", year: "numeric" }).format(start)} – ${loomiDateFormatter(this.resolvedLocale, { month: "short", day: "numeric", year: "numeric" }).format(end)}`;
  }

  private getResourceLabel(resourceId: string) {
    return this.resources.find((resource) => resource.id === resourceId)?.label ?? resourceId;
  }

  private get resolvedLocale() {
    return this.locale || getLoomiLocale();
  }

  private get displayTimezone() {
    if (this.timezone) {
      return this.timezone;
    }

    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return "";
    }
  }
}

/** Event map for `<loomi-calendar>`. Detail shapes live in `./types.js`. */
export interface LoomiCalendarEventMap {
  "loomi-event-change": CustomEvent<CalendarEventChangeDetail>;
  "loomi-event-click": CustomEvent<CalendarEventClickDetail>;
  "loomi-event-create": CustomEvent<CalendarEventCreateDetail>;
  "loomi-event-delete": CustomEvent<CalendarEventDeleteDetail>;
  "loomi-event-duplicate": CustomEvent<CalendarEventDuplicateDetail>;
  "loomi-slot-select": CustomEvent<CalendarSlotSelectDetail>;
  "loomi-view-change": CustomEvent<CalendarViewChangeDetail>;
  "loomi-date-change": CustomEvent<CalendarDateChangeDetail>;
  "loomi-sidebar-toggle": CustomEvent<CalendarSidebarToggleDetail>;
  "loomi-reminder-click": CustomEvent<CalendarReminderClickDetail>;
  "loomi-reminder-create": CustomEvent<CalendarReminderCreateDetail>;
  "loomi-reminder-change": CustomEvent<CalendarReminderChangeDetail>;
  "loomi-reminder-delete": CustomEvent<CalendarReminderDeleteDetail>;
}

declare global {
  interface HTMLElementTagNameMap {
    "loomi-calendar": LoomiCalendar;
  }

  interface HTMLElementEventMap {
    "loomi-event-change": CustomEvent<CalendarEventChangeDetail>;
    "loomi-event-click": CustomEvent<CalendarEventClickDetail>;
    "loomi-event-create": CustomEvent<CalendarEventCreateDetail>;
    "loomi-event-delete": CustomEvent<CalendarEventDeleteDetail>;
    "loomi-event-duplicate": CustomEvent<CalendarEventDuplicateDetail>;
    "loomi-reminder-change": CustomEvent<CalendarReminderChangeDetail>;
    "loomi-reminder-click": CustomEvent<CalendarReminderClickDetail>;
    "loomi-reminder-create": CustomEvent<CalendarReminderCreateDetail>;
    "loomi-reminder-delete": CustomEvent<CalendarReminderDeleteDetail>;
    "loomi-sidebar-toggle": CustomEvent<CalendarSidebarToggleDetail>;
    "loomi-slot-select": CustomEvent<CalendarSlotSelectDetail>;
    "loomi-view-change": CustomEvent<CalendarViewChangeDetail>;
    "loomi-date-change": CustomEvent<CalendarDateChangeDetail>;
  }
}
