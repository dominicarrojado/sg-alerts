"use client";

import { useEffect } from "react";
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
import { getRequirementLabels } from "@/lib/savings-accounts";
import { FetchStatus } from "@/lib/enums";
import { SavingsAccount, SavingsRoute } from "@/lib/types";

const formatRate = (route: SavingsRoute) =>
  `${route.annualisedRate.toLocaleString("en-SG")}% p.a.`;

function getAccountSummary({ routes }: SavingsAccount) {
  const highestRoute = routes.reduce<SavingsRoute | undefined>(
    (highest, route) =>
      !highest || route.annualisedRate > highest.annualisedRate
        ? route
        : highest,
    undefined,
  );
  const baseRoute = routes.find(
    (route) => getRequirementLabels(route.requirements).length === 0,
  );

  return {
    highestRoute,
    baseRoute: baseRoute === highestRoute ? undefined : baseRoute,
    labels: highestRoute ? getRequirementLabels(highestRoute.requirements) : [],
  };
}

export function SavingsAccountsTable() {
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
  const rateCellClassName =
    "flex min-h-[10.5rem] flex-col justify-center sm:min-h-[5.5rem]";

  const tableColumns = (
    <colgroup>
      <col className="w-[38%] sm:w-[23%]" />
      <col className="w-[62%] sm:w-[26%]" />
      <col className="hidden sm:table-column sm:w-[29%]" />
      <col className="hidden sm:table-column sm:w-[22%]" />
    </colgroup>
  );
  const tableHeader = (
    <TableHeader>
      <TableRow>
        <TableHead>Account</TableHead>
        <TableHead>
          Highest Rate
          <div className="font-normal text-muted-foreground sm:hidden">
            / To Qualify & Min. Balance
          </div>
        </TableHead>
        <TableHead className="hidden sm:table-cell">To Qualify</TableHead>
        <TableHead className="hidden text-right sm:table-cell">
          Min. Balance
        </TableHead>
      </TableRow>
    </TableHeader>
  );
  const tableNotes = (
    <small>
      This table is not a ranking. Each rate is the average yearly rate at the
      balance shown beside it, and those balances differ between accounts.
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
              <TableCell>
                <Skeleton className="h-4 w-3/4" />
              </TableCell>
              <TableCell>
                <div className={rateCellClassName}>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-3 w-3/5" />
                    <Skeleton className="h-3 w-4/5" />
                  </div>
                  <div className="mt-3 space-y-2 sm:hidden">
                    <Skeleton className="h-3 w-3/5" />
                    <Skeleton className="h-3 w-3/5" />
                    <Skeleton className="h-3 w-4/5" />
                  </div>
                </div>
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                <div className="space-y-2">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </TableCell>
              <TableCell className="hidden sm:table-cell">
                <Skeleton className="ml-auto h-4 w-3/4" />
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
        {accounts.map((account) => {
          const { id, name, link, minimumBalance, fallBelowFee } = account;
          const { highestRoute, baseRoute, labels } =
            getAccountSummary(account);
          const qualifyContent = labels.length ? (
            <ul className="space-y-1">
              {labels.map((label) => (
                <li key={label}>{label}</li>
              ))}
            </ul>
          ) : (
            <div>{highestRoute ? "No bonus requirements" : "-"}</div>
          );
          const feeText = fallBelowFee
            ? `${formatMoney(fallBelowFee)} fee if below`
            : "No fall-below fee";

          return (
            <TableRow key={id}>
              <TableCell>
                <Anchor href={link} isExternal>
                  {name}
                </Anchor>
              </TableCell>

              <TableCell>
                <div className={rateCellClassName}>
                  {highestRoute ? (
                    <div>
                      <span className="font-medium">
                        {formatRate(highestRoute)}
                      </span>{" "}
                      <span className="whitespace-nowrap text-xs text-muted-foreground">
                        on {formatMoney(highestRoute.referenceBalance)}
                      </span>
                    </div>
                  ) : (
                    <div>Rate not available</div>
                  )}
                  {baseRoute && (
                    <div className="mt-1 text-xs text-muted-foreground">
                      Base: {formatRate(baseRoute)} on{" "}
                      {formatMoney(baseRoute.referenceBalance)}
                    </div>
                  )}

                  <div className="mt-2 space-y-2 text-xs sm:hidden">
                    {qualifyContent}
                    <div>
                      <span className="text-muted-foreground">
                        Min. balance:{" "}
                      </span>
                      {formatMoney(minimumBalance)}
                      <div className="text-muted-foreground">{feeText}</div>
                    </div>
                  </div>
                </div>
              </TableCell>

              <TableCell className="hidden text-xs sm:table-cell">
                {qualifyContent}
              </TableCell>

              <TableCell className="hidden text-right sm:table-cell">
                <div className="font-medium">{formatMoney(minimumBalance)}</div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {feeText}
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
