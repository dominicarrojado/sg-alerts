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

const title = "CIMB FastSaver Account - Interest Rates & Requirements";
const description =
  "Check CIMB FastSaver interest rates in Singapore by balance, with the requirements for any current bonus rates, minimum balance and fees.";
const url = Routes.SavingsAccountsCimbFastsaver;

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

export default function CimbFastsaverPage() {
  return (
    <Container>
      <div className="space-y-2">
        <Heading>CIMB FastSaver Account</Heading>
        <Subheading>
          See what the account pays at each balance, and what any current bonus
          rates ask for.
        </Subheading>
      </div>
      <SavingsAccountDetails accountId={SavingsAccountId.CIMB_FASTSAVER} />
      <Paragraph>
        The CIMB FastSaver Account is a savings account that pays interest
        without asking for a salary credit or card spend. The rate depends on
        your balance, and each rate applies only to its own part of it.
      </Paragraph>
      <Paragraph>
        CIMB can also offer bonus rates for a limited time, such as for
        crediting your salary or spending on a CIMB credit card. When there are
        any, they are listed above with the date they end. Check that date
        before you open an account for a bonus.
      </Paragraph>
      <Paragraph>
        Any bonus rates here cover salary and card spend only. Bonuses for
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
