import type { ChartRange } from "./enums";

export function formatDate(
  date: string,
  month: Intl.DateTimeFormatOptions["month"] = "long",
): string {
  const dateObj = new Date(date);
  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month,
    day: "numeric",
  }).format(dateObj);

  return formattedDate;
}

// Parses a date without a time (YYYY-MM-DD) as local time, because UTC would
// show the previous day to visitors west of Singapore.
export function formatDateOnly(
  date: string,
  month?: Intl.DateTimeFormatOptions["month"],
): string {
  return formatDate(`${date}T00:00:00`, month);
}

// Shows Singapore time to every visitor, whatever their own time zone is.
export function formatSingaporeDateTime(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hourCycle: "h12",
    timeZone: "Asia/Singapore",
  })
    .format(new Date(date))
    .replace(/\s(?=[ap]m$)/, "\u00a0"); // Keeps "am" and "pm" on the same line as the time
}

export function formatDateTime(date: string): string {
  const dateObj = new Date(date);
  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h12",
  }).format(dateObj);

  return formattedDate;
}

export function formatTime(time: string): string {
  const timeValue = time.split(":");
  let hours = Number(timeValue[0]);
  const minutes = timeValue[1];
  const period = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;

  return `${hours}:${minutes} ${period}`;
}

export function formatChartTickDate(date: string, _range: ChartRange): string {
  const [year, month, day] = date.split("-").map(Number);
  const dateObj = new Date(year, month - 1, day);

  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "numeric",
  }).format(dateObj);
}

const MONTHS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];

// Parses "04 Apr 2027 (Sun.) 08:00 pm", where the time is optional. The parts
// are handled as UTC so the Singapore date and time are the same for everyone.
export function parseConcertDateTime(dateTime: string): {
  text: string;
  timestamp: number;
} {
  const match =
    /^(\d{1,2}) ([a-z]{3}) (\d{4}) \([a-z]+\.?\)(?: (0?[1-9]|1[0-2]):([0-5]\d) ([ap])m)?$/i.exec(
      dateTime,
    );
  const monthIndex = MONTHS.indexOf(match?.[2].toLowerCase() ?? "");
  // Sorts last
  const unmatched = { text: dateTime, timestamp: Number.MAX_SAFE_INTEGER };

  if (!match || monthIndex === -1) {
    return unmatched;
  }

  const [, day, , year, hour12, minutes, period] = match;
  const hours = hour12
    ? (Number(hour12) % 12) + (period.toLowerCase() === "p" ? 12 : 0)
    : 0;
  const timestamp = Date.UTC(
    Number(year),
    monthIndex,
    Number(day),
    hours,
    Number(minutes ?? 0),
  );

  // Date.UTC turns days that do not exist, such as 31 Feb, into another date
  if (new Date(timestamp).getUTCDate() !== Number(day)) {
    return unmatched;
  }

  const date = new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(timestamp);
  const weekday = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    timeZone: "UTC",
  }).format(timestamp);
  const time = hour12 ? ` @ ${formatTime(`${hours}:${minutes}`)}` : "";

  return { text: `${date}${time} (${weekday})`, timestamp };
}
