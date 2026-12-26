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

const setInput = (label: string, value: string) => {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
};

const setProfile = (
  balance: string,
  salary: string,
  spend: string,
  increase: string,
) => {
  setInput("Balance (S$)", balance);
  setInput("Monthly salary (S$)", salary);
  setInput("Monthly card spend (S$)", spend);
  setInput("Monthly balance increase (S$)", increase);
};

const getAccountNames = () =>
  screen.getAllByRole("link").map(({ textContent }) => textContent);

// The interest is in the rate cell on mobile and in its own cell on desktop
const getCells = (name: string) => {
  const row = screen.getByRole("link", { name }).closest("tr") as HTMLElement;

  return within(row).getAllByRole("cell");
};

describe("SavingsAccountsTable", () => {
  it("shows the best matching route with its interest and requirements", () => {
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

    const [account, rate, interest] = getCells("OCBC 360");
    expect(account).toHaveTextContent(/^OCBC 360Salary S\$1,800$/);
    expect(rate).toHaveTextContent(
      /^1\.55% p\.a\.about S\$65 a monthabout S\$775 a year$/,
    );
    expect(interest).toHaveTextContent(
      /^about S\$65 a monthabout S\$775 a year$/,
    );

    setInput("Monthly balance increase (S$)", "500");
    expect(getCells("OCBC 360")[0]).toHaveTextContent(
      /^OCBC 360Salary S\$1,800 · Card spend S\$500 · Grow balance S\$500\/month$/,
    );
    expect(getCells("OCBC 360")[1]).toHaveTextContent(/^2\.75% p\.a\./);
  });

  it("shows only the combined total when it implies any amount", () => {
    renderTable([
      createAccount("DBS Multiplier", [
        createRoute(1.8, 50000, {
          salary: 0.02,
          spend: 0.01,
          totalTransactionsMin: 500,
        }),
      ]),
    ]);

    expect(getCells("DBS Multiplier")[0]).toHaveTextContent(
      /^DBS MultiplierSalary \+ card spend S\$500$/,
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
          spend: 500,
          spendBelow: 2500,
          minimumBalance: 1500,
        }),
      ]),
    ]);

    expect(getCells("BOC SmartSaver")[0]).toHaveTextContent(
      /^BOC SmartSaverCard spend S\$500 to below S\$2,500 · Keep a balance of S\$1,500$/,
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
    expect(rate).toHaveTextContent(/^1\.925% p\.a\./);
  });

  it("keeps accounts without a matching route at the bottom", () => {
    renderTable([
      createAccount("No routes", []),
      createAccount("No match", [createRoute(5, 25000, { salary: 90000 })]),
      createAccount("Base only", [createRoute(0.5, 25000)]),
    ]);

    expect(getAccountNames()).toEqual(["Base only", "No routes", "No match"]);
    expect(getCells("Base only")[0]).toHaveTextContent(
      /^Base onlyNo bonus requirements$/,
    );
    expect(getCells("No routes").map((cell) => cell.textContent)).toEqual([
      "No routesRates are currently not available",
      "-",
      "-",
    ]);
    expect(getCells("No match").map((cell) => cell.textContent)).toEqual([
      "No matchNo rate matches these amounts",
      "-",
      "-",
    ]);
  });

  it("sorts by rate, keeps the API order for ties and the array as it is", () => {
    const items = [
      createAccount("Lower", [createRoute(1, 1000)]),
      createAccount("First tie", [createRoute(2, 1000)]),
      createAccount("Highest", [createRoute(3, 1000)]),
      createAccount("Second tie", [createRoute(2, 1000)]),
    ];
    const originalItems = [...items];
    renderTable(items);

    expect(getAccountNames()).toEqual([
      "Highest",
      "First tie",
      "Second tie",
      "Lower",
    ]);
    expect(items).toEqual(originalItems);
  });

  // Trimmed from the API response of 26 Dec 2026
  describe("with real rates", () => {
    const createTieredRoute = (
      tiers: SavingsAccount["routes"][number]["tiers"],
      requirements?: Partial<SavingsRequirements>,
    ) => ({ ...createRoute(0, 0, requirements), tiers });
    const accounts = [
      createAccount("CIMB FastSaver", [
        createTieredRoute([
          { upTo: 25000, rate: 0.5 },
          { upTo: 50000, rate: 1.08 },
          { upTo: 75000, rate: 1.58 },
          { upTo: null, rate: 0.5 },
        ]),
      ]),
      createAccount("DBS Multiplier", [
        createTieredRoute([{ upTo: null, rate: 0.05 }]),
        createTieredRoute(
          [
            { upTo: 50000, rate: 1.8 },
            { upTo: null, rate: 0.05 },
          ],
          {
            salary: 0.02,
            spend: 0.01,
            totalTransactionsMin: 500,
            totalTransactionsBelow: 15000,
          },
        ),
      ]),
      createAccount("OCBC 360", [
        createTieredRoute([{ upTo: null, rate: 0.05 }]),
        createTieredRoute(
          [
            { upTo: 75000, rate: 1.6 },
            { upTo: 100000, rate: 2.8 },
            { upTo: null, rate: 0.05 },
          ],
          { salary: 1800, spend: 500 },
        ),
        createTieredRoute(
          [
            { upTo: 75000, rate: 2.2 },
            { upTo: 100000, rate: 4.4 },
            { upTo: null, rate: 0.05 },
          ],
          { salary: 1800, spend: 500, monthlySavingsIncrease: 500 },
        ),
      ]),
      createAccount("UOB One", [
        createTieredRoute([{ upTo: null, rate: 0.05 }]),
        createTieredRoute(
          [
            { upTo: 75000, rate: 1 },
            { upTo: 125000, rate: 2.5 },
            { upTo: 150000, rate: 3.4 },
            { upTo: null, rate: 0.05 },
          ],
          { salary: 1600, spend: 500 },
        ),
      ]),
      createAccount("UOB Stash", [
        createTieredRoute(
          [
            { upTo: 10000, rate: 0.05 },
            { upTo: 40000, rate: 1.5 },
            { upTo: 70000, rate: 1.9 },
            { upTo: 100000, rate: 3 },
            { upTo: null, rate: 0.05 },
          ],
          { monthlySavingsIncrease: 0 },
        ),
      ]),
    ];
    const expectTopTwo = (expected: Array<[string, string]>) => {
      const names = getAccountNames().slice(0, 2);

      expect(names).toEqual(expected.map(([name]) => name));
      expected.forEach(([name, rate]) => {
        expect(
          within(getCells(name)[1]).getByText(`${rate}% p.a.`),
        ).toBeInTheDocument();
      });
    };

    it("uses the default amounts first", () => {
      renderTable(accounts);

      expectTopTwo([
        ["DBS Multiplier", "1.8"],
        ["OCBC 360", "1.6"],
      ]);
    });

    it.each<
      [string, string, string, string, [string, string], [string, string]]
    >([
      [
        "10000",
        "3000",
        "500",
        "0",
        ["DBS Multiplier", "1.8"],
        ["OCBC 360", "1.6"],
      ],
      [
        "50000",
        "3000",
        "800",
        "500",
        ["OCBC 360", "2.2"],
        ["DBS Multiplier", "1.8"],
      ],
      [
        "100000",
        "",
        "",
        "",
        ["UOB Stash", "1.925"],
        ["CIMB FastSaver", "0.915"],
      ],
      ["150000", "5000", "1000", "0", ["UOB One", "1.9"], ["UOB Stash", "1.3"]],
    ])(
      "ranks a balance of %s, salary of %s, spend of %s and increase of %s",
      (balance, salary, spend, increase, first, second) => {
        renderTable(accounts);
        setProfile(balance, salary, spend, increase);

        expectTopTwo([first, second]);
      },
    );
  });

  it.each(["", "0", "-5000"])(
    "asks for a balance instead of showing results for %p",
    (balance) => {
      renderTable([createAccount("Account", [createRoute(1, 1000)])]);
      const input = screen.getByLabelText("Balance (S$)");
      input.focus();
      setInput("Balance (S$)", balance);

      expect(screen.getByRole("status")).toHaveTextContent(/^Enter a balance/);
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
      expect(screen.getByLabelText("Balance (S$)")).toBe(input);
      expect(input).toHaveFocus();

      setInput("Balance (S$)", "1000");
      expect(screen.getByRole("table")).toBeInTheDocument();
      expect(input).toHaveFocus();
    },
  );

  it("counts empty and negative salary, spend and increase as 0", () => {
    renderTable([
      createAccount("Account", [
        createRoute(1, 1000),
        createRoute(2, 1000, { salary: 0.02 }),
      ]),
    ]);
    ["", "-3000"].forEach((amount) => {
      setProfile("50000", amount, amount, amount);

      expect(getCells("Account")[1]).toHaveTextContent(/^1% p\.a\./);
    });
  });

  it("warns about the fall-below fee only below the minimum balance", () => {
    renderTable([
      createAccount("With fee", [createRoute(1, 1000)]),
      {
        ...createAccount("Without fee", [createRoute(1, 1000)]),
        minimumBalance: 0,
        fallBelowFee: 0,
      },
    ]);

    setInput("Balance (S$)", "3000");
    expect(screen.queryByText(/^Fee of/)).not.toBeInTheDocument();

    setInput("Balance (S$)", "2999.99");
    expect(screen.getAllByText(/^Fee of/)).toHaveLength(1);
    expect(getCells("With fee")[0]).toHaveTextContent(
      /Fee of S\$5\/month may apply below S\$3,000$/,
    );
    // The fee is not deducted
    expect(getCells("With fee")[2]).toHaveTextContent(/^about S\$2 a month/);
  });

  it("shows the assumptions with the results", () => {
    renderTable([createAccount("Account", [createRoute(1, 1000)])]);

    const table = within(screen.getByRole("table"));
    expect(table.getByText(/card that the bank accepts/)).toBeVisible();
    expect(table.getByText(/you maintain your balance/)).toBeVisible();
    expect(table.getByText(/stay the same all year/)).toBeVisible();
    expect(table.getByText(/insurance, investments/)).toBeVisible();
  });

  it("masks the inputs and results in session recordings", () => {
    const { container } = renderTable([
      createAccount("Account", [createRoute(1, 1000)]),
    ]);

    [...screen.getAllByRole("spinbutton"), screen.getByRole("table")].forEach(
      (element) => {
        expect(
          element.closest('[data-clarity-mask="true"]'),
        ).toBeInTheDocument();
      },
    );
    expect(
      container.querySelector("[data-clarity-unmask]"),
    ).not.toBeInTheDocument();
  });

  it("shows only the inputs and a skeleton while loading", () => {
    renderTable([], FetchStatus.Loading);

    expect(screen.getAllByRole("spinbutton")).toHaveLength(4);
    expect(screen.queryByText(/% p\.a\./)).not.toBeInTheDocument();
    setInput("Balance (S$)", "");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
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
