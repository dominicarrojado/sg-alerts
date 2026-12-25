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

const title = "DBS Multiplier Account - Interest Rates & Requirements";
const description =
  "Check DBS Multiplier interest rates in Singapore by total monthly transactions, with the salary and card spend requirements, minimum balance and fees.";
const url = Routes.SavingsAccountsDbsMultiplier;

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

export default function DbsMultiplierPage() {
  return (
    <Container>
      <div className="space-y-2">
        <Heading>DBS Multiplier Account</Heading>
        <Subheading>
          See how your combined salary and card spend set the rate, and how much
          of your balance earns it.
        </Subheading>
      </div>
      <SavingsAccountDetails accountId={SavingsAccountId.DBS_MULTIPLIER} />
      <Paragraph>
        The DBS Multiplier Account is a savings account that adds up your
        monthly salary credit and eligible DBS or POSB credit card spend. The
        higher the total, the higher the rate.
      </Paragraph>
      <Paragraph>
        You need both a salary credit and some card spend to earn the rates
        shown here, but neither has its own minimum amount. Only the total
        matters. The higher rate applies up to a balance cap, and money above
        the cap earns much less.
      </Paragraph>
      <Paragraph>
        The rates here cover salary with one spending category, which is credit
        card spend. Bonuses that need other DBS products, such as home loans,
        insurance or investments, are not included.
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
