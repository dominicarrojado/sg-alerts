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

const title = "UOB Stash Account - Interest Rates & Requirements";
const description =
  "Check UOB Stash Account interest rates in Singapore by balance, with the savings requirement, minimum balance and fall-below fee.";
const url = Routes.SavingsAccountsUobStash;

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

export default function UobStashPage() {
  return (
    <Container>
      <div className="space-y-2">
        <Heading>UOB Stash Account</Heading>
        <Subheading>
          See what the account pays at each balance when you keep or grow your
          savings.
        </Subheading>
      </div>
      <SavingsAccountDetails accountId={SavingsAccountId.UOB_STASH} />
      <Paragraph>
        The UOB Stash Account is a savings account that pays bonus interest when
        you maintain or grow your balance. It does not ask for a salary credit
        or card spend, so it can suit savings that you do not plan to touch.
      </Paragraph>
      <Paragraph>
        UOB compares your average balance for the month with the month before.
        If it drops, you earn only the base rate for that month. Each rate
        applies only to its own part of your balance, and larger balances earn
        higher rates up to a cap.
      </Paragraph>
      <Paragraph>
        The rates here cover the bonus for maintaining or growing your balance
        only. Other promotions from the bank are not included.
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
