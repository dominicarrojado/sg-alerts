import { formatMoney } from "./number";
import { SavingsRequirements } from "./types";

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
