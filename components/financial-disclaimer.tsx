import Link from "next/link";
import React from "react";
import { InfoIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Anchor } from "@/components/ui/anchor";
import { FinancialDisclaimerType, Routes } from "@/lib/enums";
import { cn } from "@/lib/utils";

const DISCLAIMERS: Record<
  FinancialDisclaimerType,
  { title: string; description: string }
> = {
  [FinancialDisclaimerType.DepositRates]: {
    title: "Important Rate Notice & Disclaimer",
    description:
      "Interest rates, tenures and minimum deposits are scraped on a best-effort basis and may be outdated. This is not financial advice. Always verify current rates directly with the bank before depositing funds.",
  },
  [FinancialDisclaimerType.MilesCreditCards]: {
    title: "Important Promotional Notice & Disclaimer",
    description:
      "Bonus miles, earn rates and fees are scraped on a best-effort basis and subject to bank terms and caps. This is not financial advice. Always check official bank terms before applying.",
  },
  [FinancialDisclaimerType.SavingsAccounts]: {
    title: "Important Rate Notice & Disclaimer",
    description:
      "Interest rates, requirements and fees are scraped on a best-effort basis and may be outdated. This is not financial advice. Always check the bank's current rates and terms before opening an account.",
  },
};

type Props = {
  type: FinancialDisclaimerType;
  className?: string;
};

export default function FinancialDisclaimer({ type, className }: Props) {
  const { title, description } = DISCLAIMERS[type];

  return (
    <Alert role="note" className={cn("my-6", className)}>
      <InfoIcon className="h-4 w-4" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="text-muted-foreground">
        {description}{" "}
        <Link href={Routes.Disclaimer} passHref legacyBehavior>
          <Anchor>Read full disclaimer</Anchor>
        </Link>
        .
      </AlertDescription>
    </Alert>
  );
}
