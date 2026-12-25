import { render, screen } from "@testing-library/react";
import Page from "./page";

describe("SavingsAccounts", () => {
  it("renders without throwing", () => {
    render(<Page />);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Best High-Interest Savings Accounts in Singapore",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Subscribe Now" })).toHaveAttribute(
      "href",
      "https://t.me/SGAlertsSavingsAccounts",
    );
  });
});
