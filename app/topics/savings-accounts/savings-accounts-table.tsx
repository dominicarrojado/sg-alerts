"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown, CheckCircle } from "lucide-react";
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
import { useGetSavingsAccountsInfo } from "@/lib/api-hooks";
import { formatMoney } from "@/lib/number";
import {
  formatRate,
  getHighestRoute,
  getRequirementLabels,
  getShortMonthlyInterestLabel,
  sortSavingsAccounts,
} from "@/lib/savings-accounts";
import {
  FetchStatus,
  SavingsAccountsSortKey,
  SortDirection,
} from "@/lib/enums";
import { SavingsAccountsSort, SavingsRequirements } from "@/lib/types";
import { cn } from "@/lib/utils";

type Props = {
  accountLinks?: Partial<Record<string, string>>;
};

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

const SORT_ICONS = {
  [SortDirection.Ascending]: ArrowUp,
  [SortDirection.Descending]: ArrowDown,
};

type SortableTableHeadProps = {
  label: string;
  sortKey: SavingsAccountsSortKey;
  sort?: SavingsAccountsSort;
  onSort: (sort: SavingsAccountsSort) => void;
  className?: string;
};

function SortableTableHead({
  label,
  sortKey,
  sort,
  onSort,
  className,
}: SortableTableHeadProps) {
  const direction = sort?.key === sortKey ? sort.direction : undefined;
  const Icon = direction ? SORT_ICONS[direction] : ArrowUpDown;
  const words = label.split(" ");
  const lastWord = words.pop();

  return (
    <TableHead aria-sort={direction} className={className}>
      <button
        type="button"
        className="min-h-[3rem] w-full rounded-sm text-right hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        onClick={() =>
          onSort({
            key: sortKey,
            direction:
              direction === SortDirection.Descending
                ? SortDirection.Ascending
                : SortDirection.Descending,
          })
        }
      >
        {words.join(" ")}{" "}
        {/* Keeps the icon beside the last word when the label wraps */}
        <span className="whitespace-nowrap">
          {lastWord}
          <Icon
            aria-hidden="true"
            className={cn(
              "ml-1 inline h-3.5 w-3.5",
              direction ? "text-foreground" : "opacity-50",
            )}
          />
        </span>
      </button>
    </TableHead>
  );
}

export function SavingsAccountsTable({ accountLinks }: Props) {
  const [fetchState, savingsAccountsInfo, getSavingsAccountsInfo] =
    useGetSavingsAccountsInfo();
  const { items: accounts, updatedAt } = savingsAccountsInfo;
  const [sort, setSort] = useState<SavingsAccountsSort>();

  useEffect(() => {
    getSavingsAccountsInfo();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (fetchState === FetchStatus.Failure) {
    return null;
  }

  // Shared by the skeleton and loaded rows so the layout does not shift
  const accountCellClassName =
    "flex min-h-[4.5rem] flex-col justify-center sm:min-h-[3.5rem]";
  const accountColumnClassName = "pl-0 pr-2 sm:px-4";
  const rateColumnClassName = "px-2 text-right sm:px-4";
  const interestColumnClassName = "pl-2 pr-0 text-right sm:px-4";

  const tableColumns = (
    <colgroup>
      <col />
      <col className="w-[6.5rem] sm:w-36" />
      <col className="w-[4.5rem] sm:w-40" />
    </colgroup>
  );
  const tableHeader = (
    <TableHeader>
      <TableRow>
        <TableHead className={accountColumnClassName}>Account</TableHead>
        <SortableTableHead
          label="Highest Rate"
          sortKey={SavingsAccountsSortKey.Rate}
          sort={sort}
          onSort={setSort}
          className={rateColumnClassName}
        />
        <SortableTableHead
          label="Interest / Month"
          sortKey={SavingsAccountsSortKey.Interest}
          sort={sort}
          onSort={setSort}
          className={interestColumnClassName}
        />
      </TableRow>
    </TableHeader>
  );
  const tableNotes = (
    <small>
      This table is not a ranking. Each rate is the average yearly rate for the
      balance below it, and those balances differ between accounts.
      <br />
      Interest per month is an estimate for the balance shown. It assumes that
      you meet the requirements every month, and is not the most an account can
      pay. A higher amount can simply come from a larger balance.
      <br />
      Salary and card spend are monthly amounts. Banks set their own rules on
      which salary credits and cards count.
    </small>
  );

  if (fetchState !== FetchStatus.Success) {
    return (
      <Table className="my-6 table-fixed">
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
                <Skeleton className="ml-auto mt-2 h-3 w-4/5" />
              </TableCell>
              <TableCell className={interestColumnClassName}>
                <Skeleton className="ml-auto h-4 w-4/5" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  if (accounts.length === 0) {
    return (
      <Alert className="my-6" data-clarity-unmask="true">
        <CheckCircle className="mt-1 h-4 w-4" />
        <AlertTitle className="leading-normal">
          Last updated on {updatedAt}. No savings accounts currently available.
        </AlertTitle>
      </Alert>
    );
  }

  const sortedAccounts = sort ? sortSavingsAccounts(accounts, sort) : accounts;

  return (
    <Table className="my-6 table-fixed" data-clarity-unmask="true">
      {tableColumns}
      <TableCaption>
        Last updated on {updatedAt}. <br />
        {tableNotes}
      </TableCaption>
      {tableHeader}
      <TableBody>
        {sortedAccounts.map(({ id, name, link, routes }) => {
          const route = getHighestRoute(routes);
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
                  {route && (
                    <div className="mt-1 text-xs text-muted-foreground">
                      {getRequirementSummary(route.requirements)}
                    </div>
                  )}
                </div>
              </TableCell>
              <TableCell
                className={cn(rateColumnClassName, "whitespace-nowrap")}
              >
                {route ? (
                  <>
                    <div className="font-medium">
                      {formatRate(route.annualisedRate)}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      on {formatMoney(route.referenceBalance)}
                    </div>
                  </>
                ) : (
                  "-"
                )}
              </TableCell>
              <TableCell className={interestColumnClassName}>
                {route ? getShortMonthlyInterestLabel(route) : "-"}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
