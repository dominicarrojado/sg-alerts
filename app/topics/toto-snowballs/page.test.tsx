import { render, screen } from "@testing-library/react";
import Page from "./page";

// Fetches the live prize on mount.
jest.mock("./toto-snowball-info", () => ({
  __esModule: true,
  default: () => null,
}));

describe("TotoSnowballs", () => {
  it("renders without throwing", () => {
    render(<Page />);
    expect(
      screen.getByRole("heading", { level: 1, name: "TOTO Snowballs" }),
    ).toBeInTheDocument();
  });

  it("shows how big the snowball gets", () => {
    render(<Page />);
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "How big does the TOTO snowball get?",
      }),
    ).toBeInTheDocument();
    [
      "1st S$1.3M Always 38%",
      "2nd S$3.0M 63% 49%",
      "3rd S$5.9M 32% 63%",
      "4th S$12.8M 12% 94%",
    ].forEach((name) => {
      expect(screen.getByRole("row", { name })).toBeInTheDocument();
    });
    expect(
      screen.getByText("Based on 313 draws, January 2024 to December 2026."),
    ).toBeInTheDocument();
  });
});
