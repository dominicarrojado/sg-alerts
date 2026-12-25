import { render, screen } from "@testing-library/react";
import Page, { metadata } from "./page";

describe("BocSmartsaverPage", () => {
  it("renders without throwing", () => {
    render(<Page />);
    expect(
      screen.getByRole("heading", { level: 1, name: "BOC SmartSaver Account" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Subscribe Now" })).toHaveAttribute(
      "href",
      "https://t.me/SGAlertsSavingsAccounts",
    );
    expect(
      screen.getByRole("link", { name: "Back to All Savings Accounts" }),
    ).toHaveAttribute("href", "/topics/savings-accounts");
    expect(metadata.alternates?.canonical).toBe(
      "/topics/savings-accounts/boc-smartsaver/",
    );
  });
});
