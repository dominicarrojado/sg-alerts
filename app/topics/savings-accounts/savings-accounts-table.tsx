"use client";

import { useEffect } from "react";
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
import { useGetSavingsAccountsInfo } from "@/lib/api-hooks";
import { formatMoney } from "@/lib/number";
import {
  formatRate,
  getHighestRoute,
  getRequirementLabels,
} from "@/lib/savings-accounts";
import { FetchStatus } from "@/lib/enums";
import { SavingsRequirements } from "@/lib/types";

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

export function SavingsAccountsTable({ accountLinks }: Props) {
  const [fetchState, savingsAccountsInfo, getSavingsAccountsInfo] =
    useGetSavingsAccountsInfo();
  const { items: accounts, updatedAt } = savingsAccountsInfo;

  useEffect(() => {
    getSavingsAccountsInfo();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (fetchState === FetchStatus.Failure) {
    return null;
  }

  // Shared by the skeleton and loaded rows so the layout does not shift
  const accountCellClassName = "flex min-h-[3.5rem] flex-col justify-center";
  const accountColumnClassName = "pl-0 pr-2 sm:px-4";
  const rateColumnClassName = "whitespace-nowrap pl-2 pr-0 text-right sm:px-4";
  const balanceColumnClassName =
    "hidden whitespace-nowrap text-right sm:table-cell";

  const tableColumns = (
    <colgroup>
      <col />
      <col className="w-24 sm:w-36" />
      <col className="hidden sm:table-column sm:w-36" />
    </colgroup>
  );
  const tableHeader = (
    <TableHeader>
      <TableRow>
        <TableHead className={accountColumnClassName}>Account</TableHead>
        <TableHead className={rateColumnClassName}>Highest Rate</TableHead>
        <TableHead className={balanceColumnClassName}>For Balance</TableHead>
      </TableRow>
    </TableHeader>
  );
  const tableNotes = (
    <small>
      This table is not a ranking. Each rate is the average yearly rate for the
      balance shown with it. Those balances differ between accounts and are not
      always the most that earns bonus interest.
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
                <Skeleton className="ml-auto mt-2 h-3 w-4/5 sm:hidden" />
              </TableCell>
              <TableCell className={balanceColumnClassName}>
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

  return (
    <Table className="my-6 table-fixed" data-clarity-unmask="true">
      {tableColumns}
      <TableCaption>
        Last updated on {updatedAt}. <br />
        {tableNotes}
      </TableCaption>
      {tableHeader}
      <TableBody>
        {accounts.map(({ id, name, link, routes }) => {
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
              <TableCell className={rateColumnClassName}>
                {route ? (
                  <>
                    <div className="font-medium">
                      {formatRate(route.annualisedRate)}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground sm:hidden">
                      on {formatMoney(route.referenceBalance)}
                    </div>
                  </>
                ) : (
                  "-"
                )}
              </TableCell>
              <TableCell className={balanceColumnClassName}>
                {route ? formatMoney(route.referenceBalance) : "-"}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
