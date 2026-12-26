import { render, screen } from "@testing-library/react";
import Page from "./page";

describe("Money", () => {
  it("links to the savings accounts topic page and Telegram channel", () => {
    render(<Page />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Money in Singapore" }),
    ).toBeInTheDocument();

    const channelLink = screen.getByRole("link", {
      name: "💰 Savings Accounts",
    });
    expect(channelLink).toHaveAttribute(
      "href",
      "https://t.me/SGAlertsSavingsAccounts",
    );

    const topicLinks = screen
      .getAllByRole("link", { name: "View Details" })
      .map((link) => link.getAttribute("href"));
    expect(topicLinks).toContain("/topics/savings-accounts/");
  });
});
