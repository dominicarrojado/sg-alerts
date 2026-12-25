import { render, screen, within } from "@testing-library/react";
import { useGetSavingsAccountsInfo } from "@/lib/api-hooks";
import { FetchStatus } from "@/lib/enums";
import { SavingsAccount, SavingsRequirements } from "@/lib/types";
import { SavingsAccountsTable } from "./savings-accounts-table";

jest.mock("../../../lib/api-hooks", () => ({
  useGetSavingsAccountsInfo: jest.fn(),
}));

const createRoute = (
  annualisedRate: number,
  referenceBalance: number,
  requirements: Partial<SavingsRequirements> = {},
) => ({
  id: `route-${annualisedRate}`,
  requirements: { details: "Bank conditions.", ...requirements },
  tiers: [{ upTo: null, rate: annualisedRate }],
  referenceBalance,
  annualisedRate,
});

const createAccount = (
  name: string,
  routes: SavingsAccount["routes"],
): SavingsAccount => ({
  id: name,
  bank: "bank",
  name,
  link: "https://example.com/account",
  sourceLinks: [],
  minimumBalance: 3000,
  fallBelowFee: 5,
  feeDetails: "",
  verifiedAt: "2026-12-25T02:12:15.027Z",
  routes,
  upcomingRoutes: [],
});

const renderTable = (
  items: Array<SavingsAccount>,
  fetchStatus = FetchStatus.Success,
) => {
  jest
    .mocked(useGetSavingsAccountsInfo)
    .mockReturnValue([
      fetchStatus,
      { items, updatedAt: "25 Dec 2026, 10:12 AM" },
      jest.fn(),
    ]);

  return render(<SavingsAccountsTable />);
};

const getCells = (name: string) => {
  const row = screen.getByRole("link", { name }).closest("tr") as HTMLElement;

  return within(row).getAllByRole("cell");
};

describe("SavingsAccountsTable", () => {
  it("shows the highest route with its balance and requirements", () => {
    renderTable([
      createAccount("OCBC 360", [
        createRoute(0.05, 50000),
        createRoute(2.75, 100000, {
          salary: 1800,
          monthlySavingsIncrease: 500,
          spend: 500,
        }),
        createRoute(1.55, 75000, { salary: 1800 }),
      ]),
    ]);

    const [, rate, qualify, balance] = getCells("OCBC 360");
    expect(rate).toHaveTextContent("2.75% p.a. on S$100,000");
    expect(rate).toHaveTextContent("Base: 0.05% p.a. on S$50,000");
    expect(rate).not.toHaveTextContent("1.55%");
    expect(qualify).toHaveTextContent(
      /^Salary S\$1,800Card spend S\$500Grow balance S\$500\/month$/,
    );
    expect(balance).toHaveTextContent("S$3,000S$5 fee if below");
    expect(screen.getByRole("link", { name: "OCBC 360" })).toHaveAttribute(
      "href",
      "https://example.com/account",
    );
  });

  it("shows placeholder amounts as any amount, with the combined total", () => {
    renderTable([
      createAccount("DBS Multiplier", [
        createRoute(2.2, 50000, {
          salary: 0.02,
          spend: 0.01,
          totalTransactionsMin: 30000,
        }),
      ]),
    ]);

    expect(getCells("DBS Multiplier")[2]).toHaveTextContent(
      /^Salary \(any amount\)Card spend \(any amount\)Salary \+ card spend S\$30,000$/,
    );
  });

  it("shows upper limits and the balance a route needs", () => {
    renderTable([
      createAccount("BOC SmartSaver", [
        createRoute(0.7, 100000, {
          spend: 750,
          spendBelow: 2500,
          minimumBalance: 1500,
        }),
      ]),
    ]);

    expect(getCells("BOC SmartSaver")[2]).toHaveTextContent(
      /^Card spend S\$750 to below S\$2,500Keep a balance of S\$1,500$/,
    );
  });

  it("treats a savings increase of 0 as a requirement", () => {
    renderTable([
      createAccount("UOB Stash", [
        createRoute(0.05, 100000),
        createRoute(1.925, 100000, { monthlySavingsIncrease: 0 }),
      ]),
    ]);

    const [, rate, qualify] = getCells("UOB Stash");
    expect(rate).toHaveTextContent("1.925% p.a. on S$100,000");
    expect(rate).toHaveTextContent("Base: 0.05% p.a.");
    expect(qualify).toHaveTextContent(/^Maintain or grow balance$/);
  });

  it("handles accounts with only a base route or no routes", () => {
    renderTable([
      createAccount("Base only", [createRoute(0.5, 25000)]),
      createAccount("No routes", []),
    ]);

    const [, baseRate, baseQualify] = getCells("Base only");
    expect(baseRate).toHaveTextContent("0.5% p.a. on S$25,000");
    expect(baseRate).not.toHaveTextContent("Base:");
    expect(baseQualify).toHaveTextContent(/^No bonus requirements$/);
    expect(getCells("No routes")[1]).toHaveTextContent("Rate not available");
  });

  it("keeps the API order and says it is not a ranking", () => {
    renderTable([
      createAccount("Lower", [createRoute(1, 1000)]),
      createAccount("Higher", [createRoute(3, 1000)]),
    ]);

    expect(
      screen.getAllByRole("link").map(({ textContent }) => textContent),
    ).toEqual(["Lower", "Higher"]);
    expect(screen.getByText(/This table is not a ranking/)).toBeInTheDocument();
  });

  it("shows a message when there are no accounts", () => {
    renderTable([]);

    expect(
      screen.getByText(/No savings accounts currently available/),
    ).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("renders nothing on failure", () => {
    const { container } = renderTable([], FetchStatus.Failure);

    expect(container).toBeEmptyDOMElement();
  });
});
