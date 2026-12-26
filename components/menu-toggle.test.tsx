import { fireEvent, render, screen } from "@testing-library/react";
import MenuToggle from "./menu-toggle";

describe("MenuToggle", () => {
  it("links to the savings accounts topic page", () => {
    render(<MenuToggle />);
    fireEvent.click(screen.getByRole("button", { name: "Toggle menu" }));

    expect(
      screen.getByRole("link", { name: "Savings Accounts" }),
    ).toHaveAttribute("href", "/topics/savings-accounts/");
  });
});
