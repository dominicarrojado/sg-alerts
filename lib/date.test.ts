import { formatDateOnly } from "./date";

describe("formatDateOnly", () => {
  // Run with TZ=America/New_York to check time zones west of UTC
  it("keeps the calendar day of a date without a time", () => {
    expect(formatDateOnly("2027-01-01")).toBe("1 January 2027");
  });
});
