import { render, screen } from "@testing-library/react";
import Page, { metadata } from "./page";

describe("UobStashPage", () => {
  it("renders without throwing", () => {
    render(<Page />);
    expect(
      screen.getByRole("heading", { level: 1, name: "UOB Stash Account" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Subscribe Now" })).toHaveAttribute(
      "href",
      "https://t.me/SGAlertsSavingsAccounts",
    );
    expect(
      screen.getByRole("link", { name: "Back to All Savings Accounts" }),
    ).toHaveAttribute("href", "/topics/savings-accounts");
    expect(metadata.alternates?.canonical).toBe(
      "/topics/savings-accounts/uob-stash/",
    );
  });
});
