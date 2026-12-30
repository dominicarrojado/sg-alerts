import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import axios from "axios";
import { ConcertsTable } from "./concerts-table";

jest.mock("axios", () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

const mockGet = jest.mocked(axios.get);

const createConcert = (title: string, dateTime: string) => ({
  id: `${title}-${dateTime}`,
  dateTime,
  title,
  venue: "National Stadium",
  imageUrl: "https://static.ticketmaster.sg/images/activity/test.jpg",
  bookingLink: "https://ticketmaster.sg/activity/detail/test",
});

const getConcertRows = () => screen.getAllByRole("row").slice(1);

describe("ConcertsTable", () => {
  // Run with TZ=America/New_York to check time zones west of Singapore
  it("shows each concert date, sorted by date and then title", async () => {
    mockGet.mockResolvedValue({
      data: {
        items: [
          createConcert("Unknown Date", "To be confirmed"),
          createConcert("Show B", "14 Apr 2027 (Wed.) 08:00 pm"),
          createConcert("Show B", "13 Apr 2027 (Tue.) 08:00 pm"),
          createConcert("Show A", "13 Apr 2027 (Tue.) 08:00 pm"),
          createConcert("No Time", "09 Jan 2027 (Sat.)"),
        ],
        updatedAt: "2026-12-30T05:45:24.136Z",
      },
    });

    render(<ConcertsTable />);

    await screen.findByText("No Time");

    expect(
      getConcertRows().map((row) => {
        const [concertCell, dateCell] = within(row).getAllByRole("cell");

        return [concertCell.firstChild?.textContent, dateCell.textContent];
      }),
    ).toEqual([
      ["No Time", "9 January 2027 (Saturday)"],
      ["Show A", "13 April 2027 @ 8:00 PM (Tuesday)"],
      ["Show B", "13 April 2027 @ 8:00 PM (Tuesday)"],
      ["Show B", "14 April 2027 @ 8:00 PM (Wednesday)"],
      ["Unknown Date", "To be confirmed"],
    ]);
    expect(mockGet).toHaveBeenCalledWith(
      expect.stringMatching(
        /\/concert-checker\/concerts-info\?service=ticketmaster$/,
      ),
    );

    const link = screen.getByRole("link", {
      name: "Find tickets for Show A on 13 April 2027 @ 8:00 PM (Tuesday)",
    });
    expect(link).toHaveTextContent("Find tickets");
    expect(link).toHaveAttribute(
      "href",
      "https://ticketmaster.sg/activity/detail/test",
    );
    expect(link).toHaveAttribute("target", "_blank");
    expect(screen.getByText(/Last updated on/)).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows 10 concerts until all are requested", async () => {
    mockGet.mockResolvedValue({
      data: {
        items: Array.from({ length: 12 }, (_, index) =>
          createConcert(`Show ${index}`, "13 Apr 2027 (Tue.) 08:00 pm"),
        ),
        updatedAt: "",
      },
    });

    render(<ConcertsTable />);

    const button = screen.getByRole("button", { name: "Show all concerts" });
    expect(button).toBeDisabled();
    await waitFor(() => expect(button).toBeEnabled());

    expect(button).toHaveAttribute("aria-expanded", "false");

    const table = screen.getByRole("table", {
      name: /Concerts with tickets on Ticketmaster now\./,
    });
    const caption = screen.getByText(
      /Concerts with tickets on Ticketmaster now\./,
    );
    // The button is between the rows and the caption
    expect(table.compareDocumentPosition(button)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(button.compareDocumentPosition(caption)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(getConcertRows()).toHaveLength(10);
    expect(
      screen.getByText("Concerts with tickets on Ticketmaster now."),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Last updated on/)).not.toBeInTheDocument();

    fireEvent.click(button);
    expect(button).toHaveAccessibleName("Show fewer concerts");
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(getConcertRows()).toHaveLength(12);

    fireEvent.click(button);
    expect(getConcertRows()).toHaveLength(10);
  });

  it.each([
    ["with the last updated time", "2026-12-30T05:45:24.136Z", 1],
    ["without the last updated time", "", 0],
  ])(
    "shows a message when there are no concerts, %s",
    async (_, updatedAt, updatedTextsCount) => {
      mockGet.mockResolvedValue({ data: { items: [], updatedAt } });

      render(<ConcertsTable />);

      expect(
        await screen.findByText("No concert tickets currently available."),
      ).toBeInTheDocument();
      expect(screen.queryAllByText(/^Last updated on/)).toHaveLength(
        updatedTextsCount,
      );
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
    },
  );

  it.each([
    ["the request fails", () => mockGet.mockRejectedValue(new Error("Failed"))],
    [
      "the response has no items",
      () => mockGet.mockResolvedValue({ data: {} }),
    ],
  ])("shows a loading table, then nothing when %s", async (_, mockResponse) => {
    mockResponse();

    const { container } = render(<ConcertsTable />);

    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
    await waitFor(() => expect(container).toBeEmptyDOMElement());
  });
});
