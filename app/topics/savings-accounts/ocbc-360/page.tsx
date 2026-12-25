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

const title = "OCBC 360 Account - Interest Rates & Requirements";
const description =
  "Check OCBC 360 Account interest rates in Singapore by balance, with the salary, savings growth and card spend requirements, minimum balance and fall-below fee.";
const url = Routes.SavingsAccountsOcbc360;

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

export default function Ocbc360Page() {
  return (
    <Container>
      <div className="space-y-2">
        <Heading>OCBC 360 Account</Heading>
        <Subheading>
          See what the account pays for salary, savings growth and card spend,
          and what each bonus asks for.
        </Subheading>
      </div>
      <SavingsAccountDetails accountId={SavingsAccountId.OCBC_360} />
      <Paragraph>
        The OCBC 360 Account is a savings account with separate bonuses for
        crediting your salary, growing your balance and spending on an eligible
        OCBC card. You can earn each bonus on its own or combine them for a
        higher rate.
      </Paragraph>
      <Paragraph>
        The savings growth bonus compares your average daily balance with the
        month before, so a large withdrawal can cost you that bonus. Each rate
        also applies only to its own part of your balance, so check what you
        would earn on the amount you plan to keep.
      </Paragraph>
      <Paragraph>
        The rates here cover salary, savings growth and card spend bonuses only.
        Bonuses for insurance, investments or bill payments are not included.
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
