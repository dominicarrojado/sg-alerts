import { render, screen } from "@testing-library/react";
import Page from "./page";

describe("Entertainment", () => {
  beforeAll(() => {
    // jsdom does not have it, and the switches in the form need it
    global.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  });

  it("shows the concerts Telegram channel and the email form", () => {
    const { container } = render(<Page />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Entertainment in Singapore",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "🎫 Concert Tickets (Ticketmaster)" }),
    ).toHaveAttribute("href", "https://t.me/SGAlertsTicketmasterConcerts");

    const topicLinks = screen
      .getAllByRole("link", { name: "View Details" })
      .map((link) => link.getAttribute("href"));
    expect(topicLinks).toContain("/topics/ticketmaster-concerts/");

    // The movie pages link to this ID
    expect(container.querySelector("form#subscribe-form")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Go Back" })).toHaveLength(1);
  });
});
