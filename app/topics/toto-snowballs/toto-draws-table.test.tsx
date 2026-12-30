import { render, screen, waitFor, within } from "@testing-library/react";
import axios from "axios";
import { TotoDrawsTable } from "./toto-draws-table";

jest.mock("axios", () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

const mockGet = jest.mocked(axios.get);

const getCellTexts = (row: HTMLElement) =>
  within(row)
    .getAllByRole("cell")
    .map(({ textContent }) => textContent);

describe("TotoDrawsTable", () => {
  // Run with TZ=America/New_York to check time zones west of UTC
  it("shows the date, total prize and winners of each draw", async () => {
    mockGet.mockResolvedValue({
      data: {
        items: [
          {
            drawNumber: 4247,
            drawDate: "2026-12-28",
            group1Prize: 5943021,
            group1Winners: 1,
          },
          {
            drawNumber: 4246,
            drawDate: "2026-12-24",
            group1Prize: 3071601,
            group1Winners: 0,
          },
        ],
      },
    });

    render(<TotoDrawsTable />);

    await screen.findByText("28 December 2026");

    const [, ...rows] = screen.getAllByRole("row");
    expect(rows.map(getCellTexts)).toEqual([
      ["28 December 2026", "S$5,943,021", "1"],
      ["24 December 2026", "S$3,071,601", "No winner"],
    ]);
    expect(mockGet).toHaveBeenCalledWith(
      expect.stringMatching(/\/lottery-draws\?service=toto$/),
    );
  });

  it.each([
    ["the request fails", () => mockGet.mockRejectedValue(new Error("Failed"))],
    [
      "there are no draws",
      () => mockGet.mockResolvedValue({ data: { items: [] } }),
    ],
    [
      "the response has no items",
      () => mockGet.mockResolvedValue({ data: {} }),
    ],
  ])("shows a loading table, then nothing when %s", async (_, mockResponse) => {
    mockResponse();

    const { container } = render(<TotoDrawsTable />);

    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
    await waitFor(() => expect(container).toBeEmptyDOMElement());
  });
});
