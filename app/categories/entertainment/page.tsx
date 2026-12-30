import { Metadata } from "next";
import React from "react";
import { Container } from "@/components/ui/container";
import Heading from "@/components/ui/heading";
import Subheading from "@/components/ui/subheading";
import { Routes } from "@/lib/enums";
import { META_OPEN_GRAPH, META_TWITTER } from "@/app/shared-metadata";
import PageSeparator from "@/components/page-separator";
import SubscribeForm from "@/components/subscribe-form";
import TelegramChannels from "@/components/telegram-channels";
import {
  ENTERTAINMENT_NOTIFICATION_SETTINGS,
  ENTERTAINMENT_TELEGRAM_CHANNELS,
} from "@/lib/content";

const title = "Entertainment in Singapore";
const description =
  "Subscribe to get notified on topics related to entertainment in Singapore such as concert tickets and new movie releases.";
const url = Routes.EntertainmentCategory;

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

export default function Entertainment() {
  return (
    <>
      <Container>
        <div className="mb-6 space-y-2">
          <Heading>{title}</Heading>
          <Subheading>{description}</Subheading>
        </div>
        <TelegramChannels channels={ENTERTAINMENT_TELEGRAM_CHANNELS} />
        <PageSeparator>OR</PageSeparator>
        <SubscribeForm
          defaultTopics={ENTERTAINMENT_NOTIFICATION_SETTINGS}
          backButtonRoute={Routes.Home}
        />
      </Container>
    </>
  );
}
