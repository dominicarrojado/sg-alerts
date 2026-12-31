import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import axios from "axios";
import { CdcBulkReleases } from "./cdc-bulk-releases";

jest.mock("axios", () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

const mockGet = jest.mocked(axios.get);

const getCellTexts = (row: HTMLElement) =>
  within(row)
    .getAllByRole("cell")
    .map(({ textContent }) => textContent);

const expectAlertLinks = () => {
  expect(
    screen.getByRole("link", { name: "Get Class 3A bulk alerts" }),
  ).toHaveAttribute(
    "href",
    "https://t.me/SGAlertsAdminBot?start=cdc_3a_lessons",
  );
  expect(
    screen.getByRole("link", { name: "Get Class 3 bulk alerts" }),
  ).toHaveAttribute(
    "href",
    "https://t.me/SGAlertsAdminBot?start=cdc_3_lessons",
  );
  expect(screen.getByText(/choose a minimum of 10 slots/)).toBeInTheDocument();
};

describe("CdcBulkReleases", () => {
  // Run with TZ=America/New_York to check other time zones
  it("shows when each release was seen, its class, slots and earliest lesson", async () => {
    mockGet.mockResolvedValue({
      data: {
        items: [
          {
            service: "auto-car",
            slotsCount: 10,
            earliestDate: "2027-01-24",
            detectedAt: "2026-12-03T02:31:11.000Z",
          },
          {
            service: "manual-car",
            slotsCount: 13,
            detectedAt: "2026-10-26T08:47:08.000Z",
          },
        ],
      },
    });

    render(<CdcBulkReleases />);

    await screen.findByText("Thu, 3 Dec 2026, 10:31 am");

    const table = screen.getByRole("table", { name: "Recent bulk releases" });
    const [, ...rows] = within(table).getAllByRole("row");
    expect(rows.map(getCellTexts)).toEqual([
      ["Thu, 3 Dec 2026, 10:31\u00a0am", "3A", "10", "24 Jan 2027"],
      ["Mon, 26 Oct 2026, 4:47\u00a0pm", "3", "13", "-"],
    ]);
    expect(mockGet).toHaveBeenCalledWith(
      expect.stringMatching(/\/cdc-lessons-snapshots\/releases$/),
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expectAlertLinks();
  });

  it("shows the latest 5 releases until the older ones are requested", async () => {
    mockGet.mockResolvedValue({
      data: {
        items: Array.from({ length: 8 }, (_, index) => ({
          service: "auto-car",
          slotsCount: 100 + index,
          earliestDate: "2027-01-24",
          detectedAt: new Date(Date.UTC(2026, 11, 20 - index)).toISOString(),
        })),
      },
    });

    render(<CdcBulkReleases />);

    const button = screen.getByRole("button", { name: "Show older releases" });
    expect(button).toBeDisabled();
    await waitFor(() => expect(button).toBeEnabled());

    const getReleaseRows = () => screen.getAllByRole("row").slice(1);

    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(getReleaseRows()).toHaveLength(5);
    expect(screen.getByText("100")).toBeInTheDocument();

    fireEvent.click(button);
    expect(button).toHaveAccessibleName("Show fewer releases");
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(getReleaseRows()).toHaveLength(8);

    fireEvent.click(button);
    expect(getReleaseRows()).toHaveLength(5);
  });

  it.each([
    ["the request fails", () => mockGet.mockRejectedValue(new Error("Failed"))],
    [
      "there are no releases",
      () => mockGet.mockResolvedValue({ data: { items: [] } }),
    ],
    [
      "the response has no items",
      () => mockGet.mockResolvedValue({ data: {} }),
    ],
  ])(
    "shows a loading table, then only the alert links when %s",
    async (_, mockResponse) => {
      mockResponse();

      render(<CdcBulkReleases />);

      expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
      expectAlertLinks();

      await waitFor(() =>
        expect(screen.queryByRole("table")).not.toBeInTheDocument(),
      );
      expect(screen.queryByRole("heading")).not.toBeInTheDocument();
      expect(
        screen.queryByText(/CDC does not announce/),
      ).not.toBeInTheDocument();
      expect(screen.queryByText(/A bulk release is/)).not.toBeInTheDocument();
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
      expectAlertLinks();
    },
  );
});
