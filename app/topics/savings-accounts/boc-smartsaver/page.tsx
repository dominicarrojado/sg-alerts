import { Metadata } from "next";
import Link from "next/link";
import React from "react";
import { ArrowLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import Heading from "@/components/ui/heading";
import Subheading from "@/components/ui/subheading";
import Paragraph from "@/components/ui/paragraph";
import TelegramLinkButton from "@/components/telegram-link-button";
import AdUnit from "@/components/ad-unit";
import { SavingsAccountDetails } from "../savings-account-details";
import {
  Routes,
  SavingsAccountId,
  TelegramChannel,
  TopicTitle,
} from "@/lib/enums";
import { META_OPEN_GRAPH, META_TWITTER } from "@/app/shared-metadata";

const title = "BOC SmartSaver Account - Interest Rates & Requirements";
const description =
  "Check BOC SmartSaver interest rates in Singapore by balance, with the salary and card spend requirements, minimum balance and fees.";
const url = Routes.SavingsAccountsBocSmartsaver;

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

export default function BocSmartsaverPage() {
  return (
    <Container>
      <div className="space-y-2">
        <Heading>BOC SmartSaver Account</Heading>
        <Subheading>
          See what the account pays for salary and card spend, and the balance
          you need to keep to earn each bonus.
        </Subheading>
      </div>
      <SavingsAccountDetails accountId={SavingsAccountId.BOC_SMARTSAVER} />
      <Paragraph>
        BOC SmartSaver is a bonus interest programme from Bank of China. It pays
        separate bonuses for crediting your salary and spending on a BOC card.
        You can earn each bonus on its own or combine them for a higher rate.
      </Paragraph>
      <Paragraph>
        The card spend bonus depends on how much you spend in the month, so
        spending more can move you to a higher rate. To earn any bonus, you also
        need to keep a certain balance in the account. This is separate from the
        minimum balance that avoids the monthly fee, so check both.
      </Paragraph>
      <Paragraph>
        The rates here cover salary and card spend bonuses only. Bonuses for
        insurance, investments or bill payments are not included.
      </Paragraph>
      <AdUnit />
      <Paragraph>
        <span className="font-medium">SG Alerts</span> tracks savings account
        interest rates and requirements across major banks in Singapore.
        Subscribe to get a Telegram notification when they change.
      </Paragraph>
      <div className="sticky bottom-6 z-50 mt-8 text-center">
        <TelegramLinkButton
          channel={TelegramChannel.SavingsAccounts}
          linkText="Subscribe Now"
          className="shadow-md"
          topicTitle={TopicTitle.SavingsAccounts}
        />
      </div>
      <div className="mt-4 text-center">
        <Button variant="secondary" asChild>
          <Link href={Routes.SavingsAccounts}>
            <ArrowLeftIcon className="mr-2 h-4 w-4" />
            Back to All Savings Accounts
          </Link>
        </Button>
      </div>
    </Container>
  );
}
