import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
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
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows the latest 5 draws until the older ones are requested", async () => {
    mockGet.mockResolvedValue({
      data: {
        items: Array.from({ length: 20 }, (_, index) => ({
          drawNumber: 4247 - index,
          drawDate: "2026-12-28",
          group1Prize: 1000000 + index,
          group1Winners: 1,
        })),
      },
    });

    render(<TotoDrawsTable />);

    const button = screen.getByRole("button", { name: "Show older draws" });
    expect(button).toBeDisabled();
    await waitFor(() => expect(button).toBeEnabled());

    const getDrawRows = () => screen.getAllByRole("row").slice(1);

    expect(button).toHaveAttribute("aria-expanded", "false");

    const table = screen.getByRole("table", { name: /^Latest TOTO draws\./ });
    const caption = screen.getByText(/^Latest TOTO draws\./);
    // The button is between the rows and the caption
    expect(table.compareDocumentPosition(button)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(button.compareDocumentPosition(caption)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(getDrawRows()).toHaveLength(5);
    expect(screen.getByText("S$1,000,000")).toBeInTheDocument();

    fireEvent.click(button);
    expect(button).toHaveAccessibleName("Show fewer draws");
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(getDrawRows()).toHaveLength(20);

    fireEvent.click(button);
    expect(getDrawRows()).toHaveLength(5);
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
