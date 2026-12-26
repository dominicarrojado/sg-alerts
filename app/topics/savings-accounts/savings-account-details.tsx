"use client";

import { ReactNode, useEffect } from "react";
import { CheckCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Anchor } from "@/components/ui/anchor";
import { Alert, AlertTitle } from "@/components/ui/alert";
import FinancialDisclaimer from "@/components/financial-disclaimer";
import { useGetSavingsAccountsInfo } from "@/lib/api-hooks";
import { formatDate } from "@/lib/date";
import { formatMoney } from "@/lib/number";
import {
  formatRate,
  getHighestRoute,
  getMonthlyInterestLabel,
  getRequirementLabels,
} from "@/lib/savings-accounts";
import {
  FetchStatus,
  FinancialDisclaimerType,
  SavingsAccountId,
} from "@/lib/enums";
import { SavingsAccount, SavingsRoute } from "@/lib/types";
import { SavingsAccountRoute } from "./savings-account-route";

type Props = {
  accountId: SavingsAccountId;
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

function HighestRate({ route }: { route?: SavingsRoute }) {
  const labels = route ? getRequirementLabels(route.requirements) : [];

  return (
    <div className="min-h-[13.625rem] rounded-lg border bg-muted/40 p-4">
      <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Highest Rate
      </div>
      {route ? (
        <>
          <div className="mt-1 text-2xl font-bold">
            {formatRate(route.annualisedRate)}
          </div>
          <div className="mt-1 text-sm">
            on {formatMoney(route.referenceBalance)},{" "}
            {getMonthlyInterestLabel(
              route.referenceBalance,
              route.annualisedRate,
            )}
          </div>
          <div className="mt-4 text-sm font-medium">What it takes</div>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {labels.length > 0 ? (
              labels.map((label) => <li key={label}>{label}</li>)
            ) : (
              <li>No bonus requirements</li>
            )}
          </ul>
        </>
      ) : (
        <div className="mt-1 text-sm">Rates are currently not available.</div>
      )}
    </div>
  );
}

function AccountContent({ account }: { account: SavingsAccount }) {
  const {
    name,
    link,
    minimumBalance,
    fallBelowFee,
    feeDetails,
    verifiedAt,
    routes,
    upcomingRoutes,
  } = account;

  return (
    <div className="my-6 space-y-8" data-clarity-unmask="true">
      <HighestRate route={getHighestRoute(routes)} />
      {routes.length > 0 && (
        <Section title="Ways to earn">
          <p className="text-sm text-muted-foreground">
            The main rate is the average yearly rate for the balance shown with
            it. The table below it shows the rate for each part of your balance.
            Salary and card spend are monthly amounts.
          </p>
          {routes.map((route) => (
            <SavingsAccountRoute key={route.id} route={route} />
          ))}
        </Section>
      )}
      {upcomingRoutes.length > 0 && (
        <Section title="Upcoming changes">
          {upcomingRoutes.map((route) => (
            <SavingsAccountRoute
              key={`${route.id}-${route.effectiveFrom}`}
              route={route}
              isUpcoming
            />
          ))}
        </Section>
      )}
      <Section title="Minimum balance and fees">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-md border p-3">
            <div className="text-xs text-muted-foreground">Minimum balance</div>
            <div className="mt-1 text-lg font-semibold">
              {minimumBalance > 0 ? formatMoney(minimumBalance) : "None"}
            </div>
          </div>
          <div className="rounded-md border p-3">
            <div className="text-xs text-muted-foreground">Fall-below fee</div>
            <div className="mt-1 text-lg font-semibold">
              {fallBelowFee > 0 ? formatMoney(fallBelowFee) : "None"}
            </div>
          </div>
        </div>
        {feeDetails && (
          <p className="break-words text-sm text-muted-foreground">
            {feeDetails}
          </p>
        )}
      </Section>
      <p className="text-sm">
        <Anchor href={link} isExternal>
          View {name} on the bank&apos;s website
        </Anchor>
        <span className="mt-1 block text-xs text-muted-foreground">
          Checked on {formatDate(verifiedAt)}
        </span>
      </p>
    </div>
  );
}

// The number of routes is unknown until the data loads, so only the top of the
// page can match the loaded layout exactly
function LoadingContent() {
  return (
    <div className="my-6 space-y-8">
      <Skeleton className="h-[13.625rem] w-full rounded-lg" />
      <div className="space-y-3">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-20 w-full sm:h-[3.75rem]" />
        <Skeleton className="h-[12.1875rem] w-full rounded-md" />
        <Skeleton className="h-80 w-full rounded-md" />
        <Skeleton className="h-96 w-full rounded-md" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-7 w-60" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-[4.625rem] w-full rounded-md" />
          <Skeleton className="h-[4.625rem] w-full rounded-md" />
        </div>
        <Skeleton className="h-[3.75rem] w-full sm:h-10" />
      </div>
      <Skeleton className="h-10 w-3/5" />
    </div>
  );
}

export function SavingsAccountDetails({ accountId }: Props) {
  const [fetchState, savingsAccountsInfo, getSavingsAccountsInfo] =
    useGetSavingsAccountsInfo();
  const { items: accounts, updatedAt } = savingsAccountsInfo;
  const account = accounts.find(({ id }) => id === accountId);

  useEffect(() => {
    getSavingsAccountsInfo();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  let content: ReactNode = null;

  if (fetchState === FetchStatus.Success) {
    content = account ? (
      <AccountContent account={account} />
    ) : (
      <Alert className="my-6" data-clarity-unmask="true">
        <CheckCircle className="mt-1 h-4 w-4" />
        <AlertTitle className="leading-normal">
          Last updated on {updatedAt}. Account details are currently not
          available.
        </AlertTitle>
      </Alert>
    );
  } else if (fetchState !== FetchStatus.Failure) {
    content = <LoadingContent />;
  }

  return (
    <>
      {content}
      <FinancialDisclaimer type={FinancialDisclaimerType.SavingsAccounts} />
    </>
  );
}
