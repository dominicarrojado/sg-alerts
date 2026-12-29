import { SavingsAccountsSortKey, SortDirection } from "./enums";
import { formatMoney } from "./number";
import {
  SavingsAccount,
  SavingsAccountsSort,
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

/** Estimated interest per month on the reference balance. */
function getMonthlyInterest({
  annualisedRate,
  referenceBalance,
}: SavingsRoute) {
  return (referenceBalance * annualisedRate) / 100 / 12;
}

/** Rounded monthly interest, or null below S$1. */
function formatMonthlyInterest(route: SavingsRoute) {
  const interest = getMonthlyInterest(route);

  return interest < 1 ? null : formatMoney(Math.round(interest));
}

export function getMonthlyInterestLabel(route: SavingsRoute) {
  const interest = formatMonthlyInterest(route);

  return interest ? `about ${interest} a month` : "less than S$1 a month";
}

export function getShortMonthlyInterestLabel(route: SavingsRoute) {
  const interest = formatMonthlyInterest(route);

  return interest ? `~${interest}` : "<S$1";
}

/** Sorts by each account's highest route. Accounts without routes stay last. */
export function sortSavingsAccounts(
  accounts: Array<SavingsAccount>,
  { key, direction }: SavingsAccountsSort,
) {
  const getValue = ({ routes }: SavingsAccount) => {
    const route = getHighestRoute(routes);

    if (!route) {
      return null;
    }

    return key === SavingsAccountsSortKey.Rate
      ? route.annualisedRate
      : getMonthlyInterest(route);
  };

  return [...accounts].sort((a, b) => {
    const valueA = getValue(a);
    const valueB = getValue(b);

    if (valueA === null || valueB === null) {
      return Number(valueA === null) - Number(valueB === null);
    }

    return direction === SortDirection.Ascending
      ? valueA - valueB
      : valueB - valueA;
  });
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
