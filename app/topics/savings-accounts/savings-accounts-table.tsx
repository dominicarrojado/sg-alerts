"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle } from "lucide-react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Anchor } from "@/components/ui/anchor";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGetSavingsAccountsInfo } from "@/lib/api-hooks";
import { formatMoney } from "@/lib/number";
import {
  formatRate,
  getBestRoute,
  getEffectiveRate,
  getMonthlyInterestLabel,
  getRequirementLabels,
  getYearlyInterestLabel,
} from "@/lib/savings-accounts";
import { FetchStatus } from "@/lib/enums";
import {
  SavingsAccount,
  SavingsProfile,
  SavingsRequirements,
} from "@/lib/types";

type Props = {
  accountLinks?: Partial<Record<string, string>>;
};

const PROFILE_FIELDS: Array<{ name: keyof SavingsProfile; label: string }> = [
  { name: "balance", label: "Balance (S$)" },
  { name: "salary", label: "Monthly salary (S$)" },
  { name: "spend", label: "Monthly card spend (S$)" },
  { name: "monthlySavingsIncrease", label: "Monthly balance increase (S$)" },
];

const DEFAULT_PROFILE_INPUTS: Record<keyof SavingsProfile, string> = {
  balance: "50000",
  salary: "3000",
  spend: "500",
  monthlySavingsIncrease: "0",
};

/** Empty, negative and invalid amounts count as 0. */
function parseAmount(text: string) {
  const amount = Number(text);

  return Number.isFinite(amount) && amount > 0 ? amount : 0;
}

function getRequirementSummary(requirements: SavingsRequirements) {
  const { salary, spend, totalTransactionsMin } = requirements;
  // A combined total already implies "any amount" of salary and card spend
  const isImplied = (amount?: number) =>
    totalTransactionsMin !== undefined && amount !== undefined && amount < 1;
  const labels = getRequirementLabels({
    ...requirements,
    salary: isImplied(salary) ? undefined : salary,
    spend: isImplied(spend) ? undefined : spend,
  });

  return labels.join(" · ") || "No bonus requirements";
}

/** Sorts by estimated rate. Accounts without a matching route come last. */
function getResults(accounts: Array<SavingsAccount>, profile: SavingsProfile) {
  return accounts
    .map((account) => {
      const route = getBestRoute(account, profile);

      return {
        account,
        route,
        rate: route ? getEffectiveRate(route.tiers, profile.balance) : -1,
      };
    })
    .sort((a, b) => b.rate - a.rate);
}

function getUnavailableMessage({ routes }: SavingsAccount) {
  return routes.length > 0
    ? "No rate matches these amounts"
    : "Rates are currently not available";
}

export function SavingsAccountsTable({ accountLinks }: Props) {
  const [fetchState, savingsAccountsInfo, getSavingsAccountsInfo] =
    useGetSavingsAccountsInfo();
  const { items: accounts, updatedAt } = savingsAccountsInfo;
  // Kept as text, so a field can be empty while typing. These are personal
  // amounts: do not store them or send them anywhere
  const [profileInputs, setProfileInputs] = useState(DEFAULT_PROFILE_INPUTS);
  const profile: SavingsProfile = {
    balance: parseAmount(profileInputs.balance),
    salary: parseAmount(profileInputs.salary),
    spend: parseAmount(profileInputs.spend),
    monthlySavingsIncrease: parseAmount(profileInputs.monthlySavingsIncrease),
  };
  const { balance } = profile;

  useEffect(() => {
    getSavingsAccountsInfo();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (fetchState === FetchStatus.Failure) {
    return null;
  }

  if (fetchState === FetchStatus.Success && accounts.length === 0) {
    return (
      <Alert className="my-6" data-clarity-unmask="true">
        <CheckCircle className="mt-1 h-4 w-4" />
        <AlertTitle className="leading-normal">
          Last updated on {updatedAt}. No savings accounts currently available.
        </AlertTitle>
      </Alert>
    );
  }

  // Shared by the skeleton and loaded rows so the layout does not shift
  const accountCellClassName = "flex min-h-[3.5rem] flex-col justify-center";
  const accountColumnClassName = "pl-0 pr-2 sm:px-4";
  const rateColumnClassName = "pl-2 pr-0 text-right sm:px-4";
  const interestColumnClassName = "hidden text-right sm:table-cell";

  const tableColumns = (
    <colgroup>
      <col />
      <col className="w-[8.5rem] sm:w-36" />
      <col className="hidden sm:table-column sm:w-48" />
    </colgroup>
  );
  const tableHeader = (
    <TableHeader>
      <TableRow>
        <TableHead className={accountColumnClassName}>Account</TableHead>
        <TableHead className={rateColumnClassName}>Estimated Rate</TableHead>
        <TableHead className={interestColumnClassName}>
          Estimated Interest
        </TableHead>
      </TableRow>
    </TableHeader>
  );
  const tableNotes = (
    <div className="mt-2 text-left text-xs">
      <p>
        Sorted by estimated rate, highest first. Each rate is the average yearly
        rate on your whole balance. These estimates assume that:
      </p>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        <li>
          Your card spend is on a card that the bank accepts, and your salary is
          credited in the way the bank requires.
        </li>
        <li>
          A monthly balance increase of 0 means you maintain your balance, which
          is enough for accounts that only ask you not to let it drop.
        </li>
        <li>
          Your balance and habits stay the same all year, and rates do not
          change.
        </li>
        <li>
          Bonuses for insurance, investments and other products are not
          included.
        </li>
        <li>
          Fall-below fees are not deducted, because banks waive them in
          different cases.
        </li>
      </ul>
    </div>
  );

  let results: ReactNode;

  if (fetchState !== FetchStatus.Success) {
    results = (
      <Table className="table-fixed">
        {tableColumns}
        <TableCaption>
          <Skeleton className="mx-auto h-5 w-1/2" />
          {tableNotes}
        </TableCaption>
        {tableHeader}
        <TableBody>
          {Array.from({ length: 8 }).map((_, index) => (
            <TableRow key={index}>
              <TableCell className={accountColumnClassName}>
                <div className={accountCellClassName}>
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="mt-2 h-3 w-4/5" />
                </div>
              </TableCell>
              <TableCell className={rateColumnClassName}>
                <Skeleton className="ml-auto h-4 w-4/5" />
                <Skeleton className="ml-auto mt-2 h-3 w-full sm:hidden" />
                <Skeleton className="ml-auto mt-1 h-3 w-full sm:hidden" />
              </TableCell>
              <TableCell className={interestColumnClassName}>
                <Skeleton className="ml-auto h-4 w-full" />
                <Skeleton className="ml-auto mt-2 h-3 w-4/5" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  } else if (balance === 0) {
    results = (
      <p
        role="status"
        className="rounded-md border p-4 text-sm text-muted-foreground"
      >
        Enter a balance above S$0 to see the estimated rate and interest for
        each account.
      </p>
    );
  } else {
    results = (
      <Table className="table-fixed">
        {tableColumns}
        <TableCaption>
          Last updated on {updatedAt}.{tableNotes}
        </TableCaption>
        {tableHeader}
        <TableBody>
          {getResults(accounts, profile).map(({ account, route, rate }) => {
            const { id, name, link, minimumBalance, fallBelowFee } = account;
            const internalLink = accountLinks?.[id];

            return (
              <TableRow key={id}>
                <TableCell className={accountColumnClassName}>
                  <div className={accountCellClassName}>
                    <div>
                      {internalLink ? (
                        <Link
                          href={internalLink}
                          className="font-medium underline underline-offset-4"
                        >
                          {name}
                        </Link>
                      ) : (
                        <Anchor href={link} isExternal>
                          {name}
                        </Anchor>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {route
                        ? getRequirementSummary(route.requirements)
                        : getUnavailableMessage(account)}
                    </div>
                    {fallBelowFee > 0 && balance < minimumBalance && (
                      <div className="mt-1 text-xs text-amber-700 dark:text-amber-400">
                        Fee of {formatMoney(fallBelowFee)}/month may apply below{" "}
                        {formatMoney(minimumBalance)}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell className={rateColumnClassName}>
                  {route ? (
                    <>
                      <div className="font-medium">{formatRate(rate)}</div>
                      <div className="mt-1 break-words text-xs text-muted-foreground sm:hidden">
                        <div>{getMonthlyInterestLabel(balance, rate)}</div>
                        <div>{getYearlyInterestLabel(balance, rate)}</div>
                      </div>
                    </>
                  ) : (
                    "-"
                  )}
                </TableCell>
                <TableCell className={interestColumnClassName}>
                  {route ? (
                    <div className="break-words">
                      <div>{getMonthlyInterestLabel(balance, rate)}</div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {getYearlyInterestLabel(balance, rate)}
                      </div>
                    </div>
                  ) : (
                    "-"
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    );
  }

  // Masked in session recordings, because the results reveal the user's amounts
  return (
    <div className="my-6 space-y-6" data-clarity-mask="true">
      <fieldset>
        <legend className="font-medium">Your numbers</legend>
        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-4">
          {PROFILE_FIELDS.map(({ name, label }) => (
            <div key={name} className="flex flex-col justify-end gap-2">
              <Label htmlFor={`savings-${name}`} className="leading-tight">
                {label}
              </Label>
              <Input
                id={`savings-${name}`}
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                autoComplete="off"
                value={profileInputs[name]}
                onChange={({ target }) =>
                  setProfileInputs((inputs) => ({
                    ...inputs,
                    [name]: target.value,
                  }))
                }
              />
            </div>
          ))}
        </div>
      </fieldset>
      {results}
    </div>
  );
}
