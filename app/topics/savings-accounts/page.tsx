import { Metadata } from "next";
import React from "react";
import { Container } from "@/components/ui/container";
import Heading from "@/components/ui/heading";
import Subheading from "@/components/ui/subheading";
import Paragraph from "@/components/ui/paragraph";
import TelegramLinkButton from "@/components/telegram-link-button";
import AdUnit from "@/components/ad-unit";
import FinancialDisclaimer from "@/components/financial-disclaimer";
import {
  FinancialDisclaimerType,
  Routes,
  TelegramChannel,
  TopicTitle,
} from "@/lib/enums";
import { SAVINGS_ACCOUNT_LINKS } from "@/lib/constants";
import { META_OPEN_GRAPH, META_TWITTER } from "@/app/shared-metadata";
import { SavingsAccountsTable } from "./savings-accounts-table";

const title = "Best High-Interest Savings Accounts in Singapore";
const description =
  "Compare interest rates, balances, and salary and card spend requirements for savings accounts in Singapore, including UOB One, OCBC 360 and DBS Multiplier.";
const url = Routes.SavingsAccounts;

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: url,
  },
  openGraph: {
    ...META_OPEN_GRAPH,
    title,
    description,
    url,
  },
  twitter: {
    ...META_TWITTER,
    title,
    description,
  },
};

export default function SavingsAccounts() {
  return (
    <Container>
      <div className="space-y-2">
        <Heading>{title}</Heading>
        <Subheading>
          Compare what each account could pay on your own balance, salary and
          card spend. The results are estimates, sorted by estimated rate.
        </Subheading>
      </div>
      <SavingsAccountsTable accountLinks={SAVINGS_ACCOUNT_LINKS} />
      <FinancialDisclaimer type={FinancialDisclaimerType.SavingsAccounts} />
      <Paragraph>
        High-yield savings accounts pay a low base rate, then add bonus interest
        when you meet monthly conditions such as crediting your salary, spending
        on an eligible card or growing your balance. Most banks pay the bonus
        only up to a balance cap, and money above the cap earns much less.
      </Paragraph>
      <Paragraph>
        The highest rate is only useful if you can meet its requirements every
        month. Your balance matters too: most accounts pay different rates on
        different parts of it, so the same account can pay a different average
        rate on a smaller or larger balance. The rates here cover salary, card
        spend and savings growth bonuses only, not bonuses for insurance,
        investments or bill payments.
      </Paragraph>
      <AdUnit />
      <Paragraph>
        <span className="font-medium">SG Alerts</span> is a free notification
        service that tracks savings account interest rates and requirements
        across major banks in Singapore. It sends you a Telegram notification
        when they change, so you know when it is time to review your account.
      </Paragraph>
      <Paragraph>
        To get started, simply click the button below to join the Telegram
        channel and start receiving savings account alerts.
      </Paragraph>
      <div className="sticky bottom-6 z-50 mt-8 text-center">
        <TelegramLinkButton
          channel={TelegramChannel.SavingsAccounts}
          linkText="Subscribe Now"
          className="shadow-md"
          topicTitle={TopicTitle.SavingsAccounts}
        />
      </div>
    </Container>
  );
}
