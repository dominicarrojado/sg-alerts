import { Metadata } from "next";
import React from "react";
import { Container } from "@/components/ui/container";
import { Anchor } from "@/components/ui/anchor";
import Heading from "@/components/ui/heading";
import Subheading from "@/components/ui/subheading";
import Paragraph from "@/components/ui/paragraph";
import TelegramLinkButton from "@/components/telegram-link-button";
import AdUnit from "@/components/ad-unit";
import { Routes, TelegramChannel, TopicTitle } from "@/lib/enums";
import { META_OPEN_GRAPH, META_TWITTER } from "@/app/shared-metadata";
import { ConcertsTable } from "./concerts-table";

const title = "Ticketmaster Concerts";
const description =
  "Subscribe to SG Alerts to get notified when sold-out concert tickets become available again on Ticketmaster Singapore.";
const url = Routes.TicketmasterConcerts;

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

export default function TicketmasterConcerts() {
  return (
    <Container>
      <div className="space-y-2">
        <Heading>{title}</Heading>
        <Subheading>
          Subscribe to get notified when sold-out concert tickets become
          available again on Ticketmaster Singapore.
        </Subheading>
      </div>
      <ConcertsTable />
      <Paragraph>
        <Anchor href="https://ticketmaster.sg/categories/concerts" isExternal>
          Ticketmaster Singapore
        </Anchor>{" "}
        sells tickets for concerts at venues such as the National Stadium and
        Singapore Indoor Stadium. Popular shows can sell out, but tickets
        sometimes become available again later.
      </Paragraph>
      <AdUnit />
      <Paragraph>
        <span className="font-medium">SG Alerts</span> is a free service that
        checks Ticketmaster and sends a Telegram message with the concert, date,
        venue and booking link when a sold-out date has tickets again. Tickets
        can sell out again quickly, so an alert does not guarantee a ticket.
      </Paragraph>
      <Paragraph>
        To get started, click the button below to join the Telegram channel.
      </Paragraph>
      <div className="sticky bottom-6 z-50 mt-8 text-center">
        <TelegramLinkButton
          channel={TelegramChannel.TicketmasterConcerts}
          linkText="Subscribe Now"
          topicTitle={TopicTitle.TicketmasterConcerts}
        />
      </div>
      <Paragraph className="italic">
        Please note that <span className="font-medium">SG Alerts</span> is an
        independent service and is not affiliated with Ticketmaster.
      </Paragraph>
    </Container>
  );
}
