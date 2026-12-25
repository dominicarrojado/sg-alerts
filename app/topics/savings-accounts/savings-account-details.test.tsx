import { render, screen, within } from "@testing-library/react";
import { useGetSavingsAccountsInfo } from "@/lib/api-hooks";
import { FetchStatus, SavingsAccountId } from "@/lib/enums";
import { SavingsAccount, SavingsRoute } from "@/lib/types";
import { SavingsAccountDetails } from "./savings-account-details";

jest.mock("../../../lib/api-hooks", () => ({
  useGetSavingsAccountsInfo: jest.fn(),
}));

// The base route has an unexpected id on purpose: only its labels identify it
const baseRoute: SavingsRoute = {
  id: "standard",
  requirements: { details: "Base interest on the entire balance." },
  tiers: [{ upTo: null, rate: 0.05 }],
  referenceBalance: 10000,
  annualisedRate: 0.05,
};
const spendRoute: SavingsRoute = {
  id: "spend",
  requirements: {
    spend: 500,
    eligibleCards: "UOB One Card <b>and others</b>",
    details: "Spend on an <i>eligible</i> UOB Card.",
  },
  tiers: [
    { upTo: 75000, rate: 0.65 },
    { upTo: 125000, rate: 0.05 },
    { upTo: 150000, rate: 0.05 },
    { upTo: null, rate: 0.05 },
  ],
  referenceBalance: 75000,
  annualisedRate: 0.65,
};
const salaryRoute: SavingsRoute = {
  id: "spend-salary",
  requirements: { spend: 500, salary: 1600, details: "Credit your salary." },
  tiers: [
    { upTo: 75000, rate: 1 },
    { upTo: 125000, rate: 2.5 },
    { upTo: 150000, rate: 3.4 },
    { upTo: null, rate: 0.05 },
  ],
  referenceBalance: 150000,
  annualisedRate: 1.9,
};

const createAccount = (
  overrides: Partial<SavingsAccount> = {},
): SavingsAccount => ({
  id: "uob-one",
  bank: "uob",
  name: "UOB One",
  link: "https://example.com/account",
  sourceLinks: [],
  minimumBalance: 1000,
  fallBelowFee: 5,
  feeDetails: "Waived for first 6 months",
  // Same calendar day from Honolulu to Auckland
  verifiedAt: "2026-12-25T10:30:00.000Z",
  routes: [baseRoute, spendRoute, salaryRoute],
  upcomingRoutes: [],
  ...overrides,
});

const renderDetails = (
  items: Array<SavingsAccount>,
  fetchStatus = FetchStatus.Success,
) => {
  jest
    .mocked(useGetSavingsAccountsInfo)
    .mockReturnValue([
      fetchStatus,
      { items, updatedAt: "25 December 2026 at 10:12 am" },
      jest.fn(),
    ]);

  return render(<SavingsAccountDetails accountId={SavingsAccountId.UOB_ONE} />);
};

const getBlock = (name: string) =>
  screen.getByRole("heading", { level: 3, name }).parentElement!
    .parentElement as HTMLElement;
const getBands = (name: string) =>
  within(getBlock(name))
    .getAllByRole("row")
    .slice(1)
    .map((row) =>
      within(row)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    );

describe("SavingsAccountDetails", () => {
  it("shows the highest rate with its balance, interest and requirements", () => {
    renderDetails([createAccount()]);

    const callout = screen.getByText("Highest Rate").parentElement!;
    expect(callout).toHaveTextContent(
      "1.9% p.a.on S$150,000, about S$238 a month",
    );
    expect(
      within(callout)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Salary S$1,600", "Card spend S$500"]);
  });

  it("shows each route with its progressive bands", () => {
    renderDetails([createAccount()]);

    expect(getBands("Salary S$1,600 · Card spend S$500")).toEqual([
      ["First S$75,000", "1% p.a."],
      ["Next S$50,000", "2.5% p.a."],
      ["Next S$25,000", "3.4% p.a."],
      ["Above S$150,000", "0.05% p.a."],
    ]);
    expect(getBands("Base rate (no bonus requirements)")).toEqual([
      ["Entire balance", "0.05% p.a."],
    ]);
  });

  it("merges neighbouring bands with equal rates", () => {
    renderDetails([createAccount()]);

    expect(getBands("Card spend S$500")).toEqual([
      ["First S$75,000", "0.65% p.a."],
      ["Above S$75,000", "0.05% p.a."],
    ]);
  });

  it("shows API text as plain text, with conditions collapsed", () => {
    renderDetails([createAccount()]);

    expect(
      screen.getByText("UOB One Card <b>and others</b>"),
    ).toBeInTheDocument();
    expect(
      screen
        .getByText("Spend on an <i>eligible</i> UOB Card.")
        .closest("details"),
    ).not.toHaveAttribute("open");
  });

  it("shows fees, the bank link and the checked date", () => {
    renderDetails([createAccount()]);

    expect(screen.getByText("Minimum balance").parentElement).toHaveTextContent(
      "S$1,000",
    );
    expect(screen.getByText("Fall-below fee").parentElement).toHaveTextContent(
      "S$5",
    );
    expect(screen.getByText("Waived for first 6 months")).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: "View UOB One on the bank's website",
      }),
    ).toHaveAttribute("href", "https://example.com/account");
    expect(screen.getByText("Checked on 25 December 2026")).toBeInTheDocument();
  });

  it("shows no fees as none", () => {
    renderDetails([
      createAccount({ minimumBalance: 0, fallBelowFee: 0, feeDetails: "" }),
    ]);

    expect(screen.getAllByText("None")).toHaveLength(2);
  });

  it("hides end dates and upcoming changes when there are none", () => {
    renderDetails([createAccount()]);

    expect(screen.queryByText(/Valid until/)).not.toBeInTheDocument();
    expect(screen.queryByText("Upcoming changes")).not.toBeInTheDocument();
  });

  it("shows end dates and upcoming changes when present", () => {
    renderDetails([
      createAccount({
        routes: [
          {
            ...spendRoute,
            effectiveFrom: "2026-01-01",
            effectiveTo: "2026-12-31",
          },
        ],
        upcomingRoutes: [{ ...salaryRoute, effectiveFrom: "2027-01-01" }],
      }),
    ]);

    expect(getBlock("Card spend S$500")).toHaveTextContent(
      "Valid until 31 December 2026",
    );
    expect(getBlock("Card spend S$500")).not.toHaveTextContent("Starts on");
    expect(
      screen.getByRole("heading", { name: "Upcoming changes" }),
    ).toBeInTheDocument();
    expect(getBlock("Salary S$1,600 · Card spend S$500")).toHaveTextContent(
      "Starts on 1 January 2027",
    );
  });

  it("keeps placeholder amounts and a savings increase of 0", () => {
    renderDetails([
      createAccount({
        routes: [
          {
            ...salaryRoute,
            requirements: {
              details: "",
              salary: 0.02,
              monthlySavingsIncrease: 0,
            },
          },
        ],
      }),
    ]);

    expect(
      getBlock("Salary (any amount) · Maintain or grow balance"),
    ).toBeInTheDocument();
  });

  it("handles an account with only a base route", () => {
    renderDetails([createAccount({ routes: [baseRoute] })]);

    expect(screen.getByText("Highest Rate").parentElement).toHaveTextContent(
      "0.05% p.a.on S$10,000, less than S$1 a monthWhat it takesNo bonus requirements",
    );
  });

  it("handles an account with no routes", () => {
    renderDetails([createAccount({ routes: [] })]);

    expect(
      screen.getByText("Rates are currently not available."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Ways to earn")).not.toBeInTheDocument();
    expect(screen.getByText("Fall-below fee")).toBeInTheDocument();
  });

  it("shows a message when the account is missing", () => {
    renderDetails([createAccount({ id: "other" })]);

    expect(
      screen.getByText(/Account details are currently not available/),
    ).toBeInTheDocument();
  });

  it("shows only the disclaimer on failure", () => {
    renderDetails([], FetchStatus.Failure);

    expect(screen.getByRole("note")).toBeInTheDocument();
    expect(screen.queryByText(/not available/)).not.toBeInTheDocument();
  });
});
