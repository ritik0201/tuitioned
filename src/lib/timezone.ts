export interface TimezoneOption {
  value: string;
  label: string;
  shortCode: string;
}

const SHORT_TZ_TO_IANA: Record<string, string> = {
  IST: "Asia/Kolkata",
  UTC: "UTC",
  EST: "America/New_York",
  EDT: "America/New_York",
  CST: "America/Chicago",
  CDT: "America/Chicago",
  MST: "America/Denver",
  MDT: "America/Denver",
  PST: "America/Los_Angeles",
  PDT: "America/Los_Angeles",
  GMT: "Europe/London",
  BST: "Europe/London",
  CET: "Europe/Paris",
  CEST: "Europe/Paris",
  GST: "Asia/Dubai",
  SGT: "Asia/Singapore",
  JST: "Asia/Tokyo",
  AEST: "Australia/Sydney",
  AEDT: "Australia/Sydney",
  NZST: "Pacific/Auckland",
  NZDT: "Pacific/Auckland",
};

/**
 * Normalizes a timezone string (including short codes like "IST") into a valid IANA timezone.
 */
export function normalizeIanaTimezone(tz?: string): string {
  const fallback =
    (typeof Intl !== "undefined" && Intl.DateTimeFormat().resolvedOptions().timeZone) ||
    "Asia/Kolkata";

  if (!tz || !tz.trim()) return fallback;
  const cleaned = tz.trim();
  const mapped = SHORT_TZ_TO_IANA[cleaned.toUpperCase()] || cleaned;

  try {
    new Intl.DateTimeFormat("en-US", { timeZone: mapped });
    return mapped;
  } catch {
    return fallback;
  }
}

/**
 * Formats a Date/ISO timestamp into YYYY-MM-DD and HH:mm in the specified IANA timezone.
 */
export function formatDateAndTimeInZone(
  dateInput: Date | string,
  timeZone?: string
): { date: string; time: string } {
  const parsed = new Date(dateInput);
  if (isNaN(parsed.getTime())) {
    return { date: "", time: "" };
  }

  const zone = normalizeIanaTimezone(timeZone);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(parsed);

  const get = (type: string) => parts.find((p) => p.type === type)?.value || "00";
  const hour = get("hour") === "24" ? "00" : get("hour");
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${hour}:${get("minute")}`,
  };
}

/**
 * Converts a naive date/time string ("YYYY-MM-DDTHH:mm") interpreted in the given IANA timezone
 * into an exact UTC Date instance. If the input already has an explicit offset or Z, parses directly.
 */
export function zonedDateTimeToUtc(dateTimeStr: string, timeZone?: string): Date | null {
  const trimmed = dateTimeStr.trim();
  if (!trimmed) return null;

  if (/(Z|[+-]\d{2}:?\d{2})$/i.test(trimmed)) {
    const parsed = new Date(trimmed);
    return isNaN(parsed.getTime()) ? null : parsed;
  }

  const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?/);
  if (!match) {
    const parsed = new Date(trimmed);
    return isNaN(parsed.getTime()) ? null : parsed;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4] ?? 0);
  const minute = Number(match[5] ?? 0);
  const second = Number(match[6] ?? 0);

  const zone = normalizeIanaTimezone(timeZone);
  const utcGuess = Date.UTC(year, month - 1, day, hour, minute, second);

  const getOffsetMs = (ts: number): number => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date(ts));
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value || 0);
    const h = get("hour") === 24 ? 0 : get("hour");
    const zonedAsUtc = Date.UTC(get("year"), get("month") - 1, get("day"), h, get("minute"), get("second"));
    return zonedAsUtc - ts;
  };

  const offset1 = getOffsetMs(utcGuess);
  const offset2 = getOffsetMs(utcGuess - offset1);
  return new Date(utcGuess - offset2);
}

const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

/**
 * Parses common 12-hour ("08:30 PM", "5:15am") or 24-hour ("20:30") time strings.
 */
export function parseTimeStringTo24Hour(
  timeStr: string
): { hour: number; minute: number } | null {
  const trimmed = timeStr.trim();
  if (!trimmed) return null;

  const match12 = trimmed.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (match12) {
    let hour = Number(match12[1]);
    const minute = Number(match12[2] ?? 0);
    const meridian = match12[3].toUpperCase();
    if (hour < 1 || hour > 12 || minute < 0 || minute > 59) return null;
    if (meridian === "AM") {
      if (hour === 12) hour = 0;
    } else {
      if (hour !== 12) hour += 12;
    }
    return { hour, minute };
  }

  const match24 = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (match24) {
    const hour = Number(match24[1]);
    const minute = Number(match24[2]);
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
    return { hour, minute };
  }

  return null;
}

/**
 * Converts a student's recurring weekday + time from studentTimeZone into IST (Asia/Kolkata).
 * Handles day rollovers across midnight and current DST offsets cleanly.
 */
export function convertWeekdayAndTimeToIST(
  studentDay: string | undefined,
  studentTime: string | undefined,
  studentTimeZone: string
): { teacherDay: string; teacherTime: string } | null {
  const parsedTime = studentTime ? parseTimeStringTo24Hour(studentTime) : null;
  if (!parsedTime) return null;

  const sourceZone = normalizeIanaTimezone(studentTimeZone);
  const now = new Date();

  const todayParts = new Intl.DateTimeFormat("en-US", {
    timeZone: sourceZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "long",
  }).formatToParts(now);

  const getPart = (t: string) => todayParts.find((p) => p.type === t)?.value || "";
  const todayYear = Number(getPart("year"));
  const todayMonth = Number(getPart("month"));
  const todayDate = Number(getPart("day"));
  const todayWeekday = getPart("weekday");

  let dayDelta = 0;
  const normalizedDay = (studentDay || "").trim();
  const targetDayIdx = WEEKDAY_NAMES.findIndex(
    (d) => d.toLowerCase() === normalizedDay.toLowerCase()
  );
  const todayWeekdayIdx = WEEKDAY_NAMES.findIndex(
    (d) => d.toLowerCase() === todayWeekday.toLowerCase()
  );

  if (targetDayIdx !== -1 && todayWeekdayIdx !== -1) {
    dayDelta = targetDayIdx - todayWeekdayIdx;
  }

  const refDate = new Date(Date.UTC(todayYear, todayMonth - 1, todayDate + dayDelta));
  const y = refDate.getUTCFullYear();
  const m = String(refDate.getUTCMonth() + 1).padStart(2, "0");
  const d = String(refDate.getUTCDate()).padStart(2, "0");
  const hh = String(parsedTime.hour).padStart(2, "0");
  const mm = String(parsedTime.minute).padStart(2, "0");

  const utcDate = zonedDateTimeToUtc(`${y}-${m}-${d}T${hh}:${mm}`, sourceZone);
  if (!utcDate) return null;

  const istParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(utcDate);

  const getIst = (t: string) => istParts.find((p) => p.type === t)?.value || "";
  const istHour24Raw = Number(getIst("hour"));
  const istHour24 = istHour24Raw === 24 ? 0 : istHour24Raw;
  const istMinute = getIst("minute").padStart(2, "0");
  const istWeekday = getIst("weekday");

  const meridian = istHour24 >= 12 ? "PM" : "AM";
  const hour12 = istHour24 % 12 === 0 ? 12 : istHour24 % 12;
  const formattedTime = `${String(hour12).padStart(2, "0")}:${istMinute} ${meridian}`;

  return {
    teacherDay: normalizedDay ? istWeekday : "",
    teacherTime: formattedTime,
  };
}

export const COMMON_TIMEZONES: TimezoneOption[] = [
  { value: "Asia/Kolkata", label: "IST - India Standard Time (Asia/Kolkata)", shortCode: "IST" },
  { value: "UTC", label: "UTC - Coordinated Universal Time", shortCode: "UTC" },
  { value: "America/New_York", label: "EST / EDT - Eastern Time (New York)", shortCode: "EST/EDT" },
  { value: "America/Chicago", label: "CST / CDT - Central Time (Chicago)", shortCode: "CST/CDT" },
  { value: "America/Denver", label: "MST / MDT - Mountain Time (Denver)", shortCode: "MST/MDT" },
  { value: "America/Los_Angeles", label: "PST / PDT - Pacific Time (Los Angeles)", shortCode: "PST/PDT" },
  { value: "Europe/London", label: "GMT / BST - UK Time (London)", shortCode: "GMT/BST" },
  { value: "Europe/Paris", label: "CET / CEST - Central European Time (Paris)", shortCode: "CET/CEST" },
  { value: "Asia/Dubai", label: "GST - Gulf Standard Time (Dubai)", shortCode: "GST" },
  { value: "Asia/Singapore", label: "SGT - Singapore Time", shortCode: "SGT" },
  { value: "Asia/Tokyo", label: "JST - Japan Standard Time (Tokyo)", shortCode: "JST" },
  { value: "Australia/Sydney", label: "AEST / AEDT - Australian Eastern (Sydney)", shortCode: "AEST/AEDT" },
  { value: "Pacific/Auckland", label: "NZST / NZDT - New Zealand Time", shortCode: "NZST/NZDT" }
];

/**
 * Returns a clean short display name for a timezone (e.g. "IST" instead of "Asia/Kolkata")
 */
export function getTimezoneDisplay(tz?: string, includeCity = false): string {
  if (!tz) return "IST";

  const cleanTz = tz.trim();

  // If already a short code
  if (["IST", "UTC", "EST", "EDT", "PST", "PDT", "CST", "CDT", "GMT", "BST", "GST", "SGT", "JST"].includes(cleanTz.toUpperCase())) {
    return cleanTz.toUpperCase();
  }

  // Exact match from common options
  const match = COMMON_TIMEZONES.find((item) => item.value === cleanTz);
  if (match) {
    return includeCity ? `${match.shortCode} (${match.value})` : match.shortCode;
  }

  // Known city fallbacks
  if (cleanTz.includes("Kolkata") || cleanTz.includes("Calcutta") || cleanTz.includes("India")) {
    return "IST";
  }

  // Try to derive short name via Intl format
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: cleanTz,
      timeZoneName: "short",
    }).formatToParts(new Date());
    const tzPart = parts.find((p) => p.type === "timeZoneName")?.value;
    if (tzPart && !tzPart.includes("/") && !tzPart.includes("GMT+") && !tzPart.includes("GMT-")) {
      return tzPart;
    }
  } catch (e) {
    // Ignore invalid IANA string fallback
  }

  // Fallback: replace slashes and underscores (e.g. "Asia/Kolkata" -> "Asia - Kolkata")
  return includeCity ? cleanTz : cleanTz.split("/").pop()?.replace(/_/g, " ") || cleanTz;
}

/**
 * Returns full dropdown options for admin timezone selector
 */
export function getTimezoneSelectOptions() {
  let allSupported: string[] = [];
  try {
    // @ts-ignore
    allSupported = Intl.supportedValuesOf("timeZone");
  } catch (e) {
    allSupported = COMMON_TIMEZONES.map((t) => t.value);
  }

  // Place COMMON_TIMEZONES first, then append other IANA timezones
  const optionsMap = new Map<string, { value: string; label: string }>();

  COMMON_TIMEZONES.forEach((tz) => {
    optionsMap.set(tz.value, { value: tz.value, label: tz.label });
  });

  allSupported.forEach((tz) => {
    if (!optionsMap.has(tz)) {
      const displayCode = getTimezoneDisplay(tz);
      optionsMap.set(tz, { value: tz, label: `${displayCode} (${tz})` });
    }
  });

  return Array.from(optionsMap.values());
}
