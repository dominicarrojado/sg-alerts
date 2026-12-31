import {
  formatDateOnly,
  formatSingaporeDateTime,
  parseConcertDateTime,
} from "./date";

describe("formatDateOnly", () => {
  // Run with TZ=America/New_York to check time zones west of UTC
  it("keeps the calendar day of a date without a time", () => {
    expect(formatDateOnly("2027-01-01")).toBe("1 January 2027");
    expect(formatDateOnly("2027-01-01", "short")).toBe("1 Jan 2027");
  });
});

describe("formatSingaporeDateTime", () => {
  // Run with TZ=America/New_York to check other time zones
  it.each([
    ["2026-12-03T02:31:11.000Z", "Thu, 3 Dec 2026, 10:31\u00a0am"],
    // Already the next day in Singapore
    ["2025-10-14T23:31:09.000Z", "Wed, 15 Oct 2025, 7:31\u00a0am"],
  ])("shows %s in Singapore time", (date, text) => {
    expect(formatSingaporeDateTime(date)).toBe(text);
  });
});

describe("parseConcertDateTime", () => {
  it.each([
    [
      "04 Apr 2027 (Sun.) 08:00 pm",
      "4 April 2027 @ 8:00 PM (Sunday)",
      Date.UTC(2027, 3, 4, 20),
    ],
    ["04 Apr 2027 (Sun.)", "4 April 2027 (Sunday)", Date.UTC(2027, 3, 4)],
    [
      "31 Dec 2027 (Fri.) 12:00 am",
      "31 December 2027 @ 12:00 AM (Friday)",
      Date.UTC(2027, 11, 31),
    ],
    [
      "31 Dec 2027 (Fri.) 12:30 pm",
      "31 December 2027 @ 12:30 PM (Friday)",
      Date.UTC(2027, 11, 31, 12, 30),
    ],
  ])("formats %s", (dateTime, text, timestamp) => {
    expect(parseConcertDateTime(dateTime)).toEqual({ text, timestamp });
  });

  it.each([
    "To be confirmed",
    "04 Foo 2027 (Sun.) 08:00 pm",
    "31 Feb 2027 (Sun.)",
    "04 Apr 2027 (Sun.) 13:00 pm",
    "04 Apr 2027 (Sun.) 08:60 pm",
    "",
  ])("keeps unmatched text and sorts it last: %p", (dateTime) => {
    expect(parseConcertDateTime(dateTime)).toEqual({
      text: dateTime,
      timestamp: Number.MAX_SAFE_INTEGER,
    });
  });
});
