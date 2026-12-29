import { fireEvent, render, screen, within } from "@testing-library/react";
import { useGetSavingsAccountsInfo } from "@/lib/api-hooks";
import { SAVINGS_ACCOUNT_LINKS } from "@/lib/constants";
import { FetchStatus, SavingsAccountId } from "@/lib/enums";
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

const mockAccounts = (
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
};

const renderTable = (...args: Parameters<typeof mockAccounts>) => {
  mockAccounts(...args);

  return render(<SavingsAccountsTable />);
};

const getCells = (name: string) => {
  const row = screen.getByRole("link", { name }).closest("tr") as HTMLElement;

  return within(row).getAllByRole("cell");
};

const getAccountNames = () =>
  screen.getAllByRole("link").map(({ textContent }) => textContent);

const clickHeader = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

const getHeader = (name: string) => screen.getByRole("columnheader", { name });

describe("SavingsAccountsTable", () => {
  it("shows the rate, balance, interest and requirements of the highest route", () => {
    renderTable([
      createAccount("OCBC 360", [
        createRoute(0.05, 50000),
        createRoute(2.75, 100000, {
          salary: 1800,
          monthlySavingsIncrease: 500,
          spend: 500,
        }),
        // Earns more a month, but at a lower rate
        createRoute(2, 200000, { salary: 1800 }),
      ]),
    ]);

    const [account, rate, interest] = getCells("OCBC 360");
    expect(account).toHaveTextContent(
      /^OCBC 360Salary S\$1,800 · Card spend S\$500 · Grow balance S\$500\/month$/,
    );
    expect(rate).toHaveTextContent(/^2\.75% p\.a\.on S\$100,000$/);
    expect(interest).toHaveTextContent(/^~S\$229$/);
    expect(screen.getByRole("link", { name: "OCBC 360" })).toHaveAttribute(
      "href",
      "https://example.com/account",
    );
  });

  it("shows only the combined total when it implies any amount", () => {
    renderTable([
      createAccount("DBS Multiplier", [
        createRoute(2.2, 50000, {
          salary: 0.02,
          spend: 0.01,
          totalTransactionsMin: 30000,
        }),
      ]),
    ]);

    expect(getCells("DBS Multiplier")[0]).toHaveTextContent(
      /^DBS MultiplierSalary \+ card spend S\$30,000$/,
    );
  });

  it("shows placeholder amounts as any amount without a combined total", () => {
    renderTable([
      createAccount("Any salary", [createRoute(1, 50000, { salary: 0.02 })]),
    ]);

    expect(getCells("Any salary")[0]).toHaveTextContent(
      /^Any salarySalary \(any amount\)$/,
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

    expect(getCells("BOC SmartSaver")[0]).toHaveTextContent(
      /^BOC SmartSaverCard spend S\$750 to below S\$2,500 · Keep a balance of S\$1,500$/,
    );
  });

  it("treats a savings increase of 0 as a requirement", () => {
    renderTable([
      createAccount("UOB Stash", [
        createRoute(0.05, 100000),
        createRoute(1.925, 100000, { monthlySavingsIncrease: 0 }),
      ]),
    ]);

    const [account, rate] = getCells("UOB Stash");
    expect(account).toHaveTextContent(/^UOB StashMaintain or grow balance$/);
    expect(rate).toHaveTextContent(/^1\.925% p\.a\.on S\$100,000$/);
  });

  it("handles accounts with only a base route or no routes", () => {
    renderTable([
      createAccount("Base only", [createRoute(0.5, 25000)]),
      createAccount("No routes", []),
    ]);

    const [account, rate, interest] = getCells("Base only");
    expect(account).toHaveTextContent(/^Base onlyNo bonus requirements$/);
    expect(rate).toHaveTextContent(/^0\.5% p\.a\.on S\$25,000$/);
    expect(interest).toHaveTextContent(/^~S\$10$/);
    expect(getCells("No routes").map((cell) => cell.textContent)).toEqual([
      "No routes",
      "-",
      "-",
    ]);
  });

  it("shows interest below S$1 without rounding it", () => {
    renderTable([
      createAccount("Below", [createRoute(0.05, 23000)]),
      createAccount("Exact", [createRoute(0.05, 24000)]),
    ]);

    expect(getCells("Below")[2]).toHaveTextContent(/^<S\$1$/);
    expect(getCells("Exact")[2]).toHaveTextContent(/^~S\$1$/);
  });

  it("keeps the API order when a later account earns more", () => {
    renderTable([
      createAccount("Lower", [createRoute(1, 12000)]),
      createAccount("Higher", [createRoute(3, 12000)]),
    ]);

    expect(getCells("Lower")[2]).toHaveTextContent(/^~S\$10$/);
    expect(getCells("Higher")[2]).toHaveTextContent(/^~S\$30$/);

    expect(
      screen.getAllByRole("link").map(({ textContent }) => textContent),
    ).toEqual(["Lower", "Higher"]);
    expect(screen.getByText(/This table is not a ranking/)).toBeInTheDocument();
  });

  it("sorts by rate or interest, starting high to low", () => {
    renderTable([
      createAccount("Small balance", [createRoute(2, 25000)]),
      createAccount("Low rate", [createRoute(1, 100000)]),
      createAccount("Large balance", [createRoute(1.9, 150000)]),
    ]);
    expect(getHeader("Highest Rate")).not.toHaveAttribute("aria-sort");

    clickHeader("Highest Rate");
    expect(getAccountNames()).toEqual([
      "Small balance",
      "Large balance",
      "Low rate",
    ]);
    expect(getHeader("Highest Rate")).toHaveAttribute(
      "aria-sort",
      "descending",
    );

    clickHeader("Highest Rate");
    expect(getAccountNames()).toEqual([
      "Low rate",
      "Large balance",
      "Small balance",
    ]);
    expect(getHeader("Highest Rate")).toHaveAttribute("aria-sort", "ascending");

    clickHeader("Interest / Month");
    expect(getAccountNames()).toEqual([
      "Large balance",
      "Low rate",
      "Small balance",
    ]);
    expect(getHeader("Interest / Month")).toHaveAttribute(
      "aria-sort",
      "descending",
    );
    expect(getHeader("Highest Rate")).not.toHaveAttribute("aria-sort");
  });

  it("keeps accounts without routes last in both directions", () => {
    renderTable([
      createAccount("No routes", []),
      createAccount("Lower", [createRoute(1, 12000)]),
      createAccount("Higher", [createRoute(3, 12000)]),
    ]);

    clickHeader("Highest Rate");
    expect(getAccountNames()).toEqual(["Higher", "Lower", "No routes"]);
    clickHeader("Highest Rate");
    expect(getAccountNames()).toEqual(["Lower", "Higher", "No routes"]);
  });

  it("sorts by exact interest when the rounded labels match", () => {
    renderTable([
      createAccount("Slightly less", [createRoute(1, 12000)]),
      createAccount("Slightly more", [createRoute(1, 12120)]),
    ]);
    expect(getCells("Slightly less")[2]).toHaveTextContent(/^~S\$10$/);
    expect(getCells("Slightly more")[2]).toHaveTextContent(/^~S\$10$/);

    clickHeader("Interest / Month");
    expect(getAccountNames()).toEqual(["Slightly more", "Slightly less"]);
  });

  it("keeps the API order for equal values in both directions", () => {
    renderTable([
      createAccount("First", [createRoute(2, 12000)]),
      createAccount("Second", [createRoute(2, 12000)]),
    ]);

    clickHeader("Highest Rate");
    expect(getAccountNames()).toEqual(["First", "Second"]);
    clickHeader("Highest Rate");
    expect(getAccountNames()).toEqual(["First", "Second"]);
  });

  it("links to the account page when there is one, otherwise to the bank", () => {
    mockAccounts([createAccount("uob-one", []), createAccount("Other", [])]);
    render(
      <SavingsAccountsTable
        accountLinks={{ "uob-one": "/topics/savings-accounts/uob-one/" }}
      />,
    );

    const internalLink = screen.getByRole("link", { name: "uob-one" });
    expect(internalLink.getAttribute("href")).toMatch(
      /^\/topics\/savings-accounts\/uob-one\/?$/,
    );
    expect(internalLink).not.toHaveAttribute("target");
    expect(screen.getByRole("link", { name: "Other" })).toHaveAttribute(
      "href",
      "https://example.com/account",
    );
  });

  it("links every known account to its own page", () => {
    const ids = Object.values(SavingsAccountId);
    mockAccounts(ids.map((id) => createAccount(id, [])));
    render(<SavingsAccountsTable accountLinks={SAVINGS_ACCOUNT_LINKS} />);

    ids.forEach((id) => {
      // The slug is the account id, except for the shortened bank name
      const slug = id.replace(/^sc-/, "standard-chartered-");

      expect(
        screen.getByRole("link", { name: id }).getAttribute("href"),
      ).toMatch(new RegExp(`^/topics/savings-accounts/${slug}/?$`));
    });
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
