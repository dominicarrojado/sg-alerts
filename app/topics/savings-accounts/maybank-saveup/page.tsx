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

const title = "Maybank SaveUp Account - Interest Rates & Requirements";
const description =
  "Check Maybank SaveUp interest rates in Singapore by balance, with the salary and card spend requirements, minimum balance and fall-below fee.";
const url = Routes.SavingsAccountsMaybankSaveup;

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

export default function MaybankSaveupPage() {
  return (
    <Container>
      <div className="space-y-2">
        <Heading>Maybank SaveUp Account</Heading>
        <Subheading>
          See what the account pays at each balance, and how salary and card
          spend raise the rate.
        </Subheading>
      </div>
      <SavingsAccountDetails accountId={SavingsAccountId.MAYBANK_SAVEUP} />
      <Paragraph>
        The Maybank SaveUp Account is a savings account that pays more interest
        when you use other Maybank products. Crediting your salary and spending
        on an eligible Maybank card each count as one product, and using both
        earns a higher rate.
      </Paragraph>
      <Paragraph>
        Each rate applies only to its own part of your balance, and rates rise
        with the balance up to a cap. A smaller balance can therefore earn a
        lower average rate than the highest rate shown here.
      </Paragraph>
      <Paragraph>
        The rates here cover salary and card spend bonuses only. Bonuses for
        other products, such as insurance, investments or loans, are not
        included.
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
