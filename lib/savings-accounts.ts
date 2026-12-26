import { formatMoney } from "./number";
import {
  SavingsAccount,
  SavingsProfile,
  SavingsRateTier,
  SavingsRequirements,
  SavingsRoute,
} from "./types";

function getAmountLabel(name: string, min?: number, below?: number) {
  if (min === undefined && below === undefined) {
    return null;
  }

  if (min === undefined || min < 1) {
    // The API uses placeholders below S$1 (e.g. 0.01) to mean "any amount"
    return below === undefined
      ? `${name} (any amount)`
      : `${name} below ${formatMoney(below)}`;
  }

  return below === undefined
    ? `${name} ${formatMoney(min)}`
    : `${name} ${formatMoney(min)} to below ${formatMoney(below)}`;
}

function getSavingsIncreaseLabel(increase?: number) {
  if (increase === undefined) {
    return null;
  }

  // 0 is a real requirement: the balance must not drop
  return increase === 0
    ? "Maintain or grow balance"
    : `Grow balance ${formatMoney(increase)}/month`;
}

export function getRequirementLabels(
  requirements: SavingsRequirements,
): Array<string> {
  const {
    salary,
    spend,
    spendBelow,
    totalTransactionsMin,
    totalTransactionsBelow,
    monthlySavingsIncrease,
    minimumBalance,
  } = requirements;

  return [
    getAmountLabel("Salary", salary),
    getAmountLabel("Card spend", spend, spendBelow),
    getAmountLabel(
      "Salary + card spend",
      totalTransactionsMin,
      totalTransactionsBelow,
    ),
    getSavingsIncreaseLabel(monthlySavingsIncrease),
    minimumBalance ? `Keep a balance of ${formatMoney(minimumBalance)}` : null,
  ].filter((label): label is string => label !== null);
}

export function getHighestRoute(routes: Array<SavingsRoute>) {
  return routes.reduce<SavingsRoute | undefined>(
    (highest, route) =>
      !highest || route.annualisedRate > highest.annualisedRate
        ? route
        : highest,
    undefined,
  );
}

export function formatRate(rate: number) {
  return `${rate.toLocaleString("en-SG")}% p.a.`;
}

/**
 * Averages the rate over the whole balance, because each tier's rate applies
 * only to the part of the balance inside that tier.
 */
export function getEffectiveRate(
  tiers: Array<SavingsRateTier>,
  balance: number,
) {
  if (balance <= 0) {
    return 0;
  }

  let from = 0;
  let effectiveRate = 0;

  tiers.forEach(({ upTo, rate }) => {
    const to = Math.min(upTo ?? balance, balance);
    effectiveRate += ((to - from) / balance) * rate;
    from = to;
  });

  // Same precision as the API. It also keeps equal rates equal when sorting,
  // despite floating point errors
  return Number(effectiveRate.toFixed(6));
}

function isRouteMatch(
  { requirements }: SavingsRoute,
  { balance, salary, spend, monthlySavingsIncrease }: SavingsProfile,
) {
  const totalTransactions = salary + spend;

  return (
    balance >= (requirements.minimumBalance ?? 0) &&
    salary >= (requirements.salary ?? 0) &&
    spend >= (requirements.spend ?? 0) &&
    spend < (requirements.spendBelow ?? Infinity) &&
    totalTransactions >= (requirements.totalTransactionsMin ?? 0) &&
    totalTransactions < (requirements.totalTransactionsBelow ?? Infinity) &&
    monthlySavingsIncrease >= (requirements.monthlySavingsIncrease ?? 0)
  );
}

/** Finds the route that pays the most among those the profile qualifies for. */
export function getBestRoute(
  { routes }: Pick<SavingsAccount, "routes">,
  profile: SavingsProfile,
) {
  const getRate = ({ tiers }: SavingsRoute) =>
    getEffectiveRate(tiers, profile.balance);

  return routes
    .filter((route) => isRouteMatch(route, profile))
    .reduce<
      SavingsRoute | undefined
    >((best, route) => (!best || getRate(route) > getRate(best) ? route : best), undefined);
}

function getInterestLabel(interest: number, period: string) {
  return interest < 1
    ? `less than S$1 a ${period}`
    : `about ${formatMoney(Math.round(interest))} a ${period}`;
}

export function getMonthlyInterestLabel(balance: number, rate: number) {
  return getInterestLabel((balance * rate) / 100 / 12, "month");
}

export function getYearlyInterestLabel(balance: number, rate: number) {
  return getInterestLabel((balance * rate) / 100, "year");
}

/** Labels each balance band, merging neighbouring bands with equal rates. */
export function getRateBands(tiers: Array<SavingsRateTier>) {
  const mergedTiers = tiers.filter(
    ({ rate }, index) => rate !== tiers[index + 1]?.rate,
  );

  return mergedTiers.map(({ upTo, rate }, index) => {
    const from = mergedTiers[index - 1]?.upTo ?? 0;
    let label = `Next ${formatMoney((upTo ?? 0) - from)}`;

    if (upTo === null) {
      label = from === 0 ? "Entire balance" : `Above ${formatMoney(from)}`;
    } else if (from === 0) {
      label = `First ${formatMoney(upTo)}`;
    }

    return { label, rate };
  });
}
