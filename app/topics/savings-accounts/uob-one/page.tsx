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

const title = "UOB One Account - Interest Rates & Requirements";
const description =
  "Check UOB One Account interest rates in Singapore by balance, with the card spend and salary requirements, minimum balance and fall-below fee.";
const url = Routes.SavingsAccountsUobOne;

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

export default function UobOnePage() {
  return (
    <Container>
      <div className="space-y-2">
        <Heading>UOB One Account</Heading>
        <Subheading>
          See what the account pays at each balance, and the card spend and
          salary it asks for.
        </Subheading>
      </div>
      <SavingsAccountDetails accountId={SavingsAccountId.UOB_ONE} />
      <Paragraph>
        The UOB One Account is a savings account that pays bonus interest for
        spending on an eligible UOB card. Crediting your salary as well unlocks
        higher rates, but salary alone does not earn a bonus here.
      </Paragraph>
      <Paragraph>
        The rate changes as your balance grows, and each rate applies only to
        its own part of your balance. This makes the account most useful for
        people who already use a UOB card every month and keep a larger balance.
        If you miss the card spend in a month, you earn only the base rate for
        that month.
      </Paragraph>
      <Paragraph>
        The rates here cover card spend and salary bonuses only. Bonuses for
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
