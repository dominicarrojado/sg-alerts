import { render, screen } from "@testing-library/react";
import axios from "axios";
import Page from "./page";

jest.mock("axios", () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

describe("TicketmasterConcerts", () => {
  it("shows the heading, table and Telegram channel link", async () => {
    jest.mocked(axios.get).mockResolvedValue({
      data: { items: [], updatedAt: "" },
    });

    render(<Page />);

    expect(
      await screen.findByText("No concert tickets currently available."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: "Ticketmaster Concerts" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Subscribe Now" })).toHaveAttribute(
      "href",
      "https://t.me/SGAlertsTicketmasterConcerts",
    );
  });
});
