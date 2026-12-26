import {
  getBestRoute,
  getEffectiveRate,
  getMonthlyInterestLabel,
  getYearlyInterestLabel,
} from "./savings-accounts";
import {
  SavingsProfile,
  SavingsRateTier,
  SavingsRequirements,
  SavingsRoute,
} from "./types";

const createRoute = (
  id: string,
  rate: number,
  requirements: Partial<SavingsRequirements> = {},
): SavingsRoute => ({
  id,
  requirements: { details: "", ...requirements },
  tiers: [{ upTo: null, rate }],
  referenceBalance: 100000,
  annualisedRate: rate,
});

const createProfile = (
  profile: Partial<SavingsProfile> = {},
): SavingsProfile => ({
  balance: 50000,
  salary: 0,
  spend: 0,
  monthlySavingsIncrease: 0,
  ...profile,
});

const getBestRouteId = (
  routes: Array<SavingsRoute>,
  profile?: Partial<SavingsProfile>,
) => getBestRoute({ routes }, createProfile(profile))?.id;

// Trimmed from the API response of 26 Dec 2026
const UOB_ONE_TIERS: Array<SavingsRateTier> = [
  { upTo: 75000, rate: 1 },
  { upTo: 125000, rate: 2.5 },
  { upTo: 150000, rate: 3.4 },
  { upTo: null, rate: 0.05 },
];

describe("getEffectiveRate", () => {
  it.each([
    ["UOB One spend-salary", UOB_ONE_TIERS, 150000, 1.9],
    [
      "Maybank salary-spend",
      [
        { upTo: 20000, rate: 1.05 },
        { upTo: 50000, rate: 1.25 },
        { upTo: 75000, rate: 1.75 },
        { upTo: null, rate: 0.25 },
      ],
      75000,
      1.363333,
    ],
    [
      "UOB Stash save",
      [
        { upTo: 10000, rate: 0.05 },
        { upTo: 40000, rate: 1.5 },
        { upTo: 70000, rate: 1.9 },
        { upTo: 100000, rate: 3 },
        { upTo: null, rate: 0.05 },
      ],
      100000,
      1.925,
    ],
    ["DBS base", [{ upTo: null, rate: 0.05 }], 50000, 0.05],
  ])(
    "matches the API's rate at its reference balance for %s",
    (_, tiers, referenceBalance, annualisedRate) => {
      expect(getEffectiveRate(tiers, referenceBalance)).toBe(annualisedRate);
    },
  );

  it("applies each rate only to the money inside its band", () => {
    expect(getEffectiveRate(UOB_ONE_TIERS, 75000)).toBe(1);
    expect(getEffectiveRate(UOB_ONE_TIERS, 100000)).toBe(1.375);
    // Money above the last cap earns the lowest rate
    expect(getEffectiveRate(UOB_ONE_TIERS, 300000)).toBe(0.975);
  });

  it("gives equal rates for the same rate split into bands", () => {
    const splitTiers = [10000, 40000, 70000, 100000, null].map((upTo) => ({
      upTo,
      rate: 0.05,
    }));

    [123, 33333.33, 99999, 123456].forEach((balance) => {
      expect(getEffectiveRate(splitTiers, balance)).toBe(0.05);
    });
  });

  it.each([0, -1000])("returns 0 for a balance of %s", (balance) => {
    expect(getEffectiveRate(UOB_ONE_TIERS, balance)).toBe(0);
  });
});

describe("getBestRoute", () => {
  it("picks the highest rate for the balance, not the highest listed rate", () => {
    const capped: SavingsRoute = {
      ...createRoute("capped", 3),
      tiers: [
        { upTo: 10000, rate: 3 },
        { upTo: null, rate: 0.05 },
      ],
    };
    const routes = [capped, createRoute("flat", 1)];

    expect(getBestRouteId(routes, { balance: 10000 })).toBe("capped");
    expect(getBestRouteId(routes, { balance: 100000 })).toBe("flat");
  });

  it("needs every requirement to be met", () => {
    const routes = [
      createRoute("all", 2, {
        salary: 1800,
        spend: 500,
        monthlySavingsIncrease: 500,
        minimumBalance: 1500,
      }),
    ];
    const profile = {
      balance: 1500,
      salary: 1800,
      spend: 500,
      monthlySavingsIncrease: 500,
    };

    expect(getBestRouteId(routes, profile)).toBe("all");
    Object.entries(profile).forEach(([name, amount]) => {
      expect(
        getBestRouteId(routes, { ...profile, [name]: amount - 0.01 }),
      ).toBeUndefined();
    });
  });

  it("moves to the next BOC spend band at exactly S$2,500", () => {
    const routes = [
      createRoute("base", 0.1),
      createRoute("spend-1", 0.7, { spend: 750, spendBelow: 2500 }),
      createRoute("spend-2", 1, { spend: 2500 }),
    ];

    expect(getBestRouteId(routes, { spend: 749.99 })).toBe("base");
    expect(getBestRouteId(routes, { spend: 2499.99 })).toBe("spend-1");
    expect(getBestRouteId(routes, { spend: 2500 })).toBe("spend-2");
  });

  it("treats spendBelow as an exclusive limit", () => {
    const routes = [createRoute("spend-1", 0.7, { spendBelow: 2500 })];

    expect(getBestRouteId(routes, { spend: 2499.99 })).toBe("spend-1");
    expect(getBestRouteId(routes, { spend: 2500 })).toBeUndefined();
  });

  describe("DBS combined salary and card spend", () => {
    const anyAmount = { salary: 0.02, spend: 0.01 };
    const lowerBand = createRoute("500", 1.8, {
      ...anyAmount,
      totalTransactionsMin: 500,
      totalTransactionsBelow: 15000,
    });
    const upperBand = createRoute("15000", 1.9, {
      ...anyAmount,
      totalTransactionsMin: 15000,
      totalTransactionsBelow: 30000,
    });

    it("moves to the next band at a total of exactly S$15,000", () => {
      const routes = [lowerBand, upperBand];

      expect(getBestRouteId(routes, { salary: 14000, spend: 999.99 })).toBe(
        "500",
      );
      expect(getBestRouteId(routes, { salary: 14000, spend: 1000 })).toBe(
        "15000",
      );
      // The upper limit is exclusive
      expect(
        getBestRouteId([lowerBand], { salary: 14000, spend: 1000 }),
      ).toBeUndefined();
    });

    it("needs both a salary and card spend", () => {
      expect(getBestRouteId([lowerBand], { salary: 3000 })).toBeUndefined();
      expect(getBestRouteId([lowerBand], { spend: 3000 })).toBeUndefined();
      expect(getBestRouteId([lowerBand], { salary: 499, spend: 1 })).toBe(
        "500",
      );
    });
  });

  it("meets a savings increase of 0 without any increase", () => {
    expect(
      getBestRouteId([
        createRoute("base", 0.05),
        createRoute("save", 1.925, { monthlySavingsIncrease: 0 }),
      ]),
    ).toBe("save");
  });

  it("returns nothing when no route matches or there are none", () => {
    expect(
      getBestRouteId([createRoute("salary", 1, { salary: 1 })]),
    ).toBeUndefined();
    expect(getBestRouteId([])).toBeUndefined();
  });
});

describe("interest labels", () => {
  it("rounds to the nearest dollar", () => {
    expect(getMonthlyInterestLabel(50000, 2.2)).toBe("about S$92 a month");
    expect(getYearlyInterestLabel(50000, 2.2)).toBe("about S$1,100 a year");
  });

  it("does not show amounts below S$1 as 0", () => {
    expect(getMonthlyInterestLabel(1000, 0.05)).toBe("less than S$1 a month");
    expect(getYearlyInterestLabel(1000, 0.05)).toBe("less than S$1 a year");
  });
});
