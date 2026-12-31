"use client";

import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Anchor } from "@/components/ui/anchor";
import { Button } from "@/components/ui/button";
import Paragraph from "@/components/ui/paragraph";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetCdcLessonReleases } from "@/lib/api-hooks";
import { TELEGRAM_SHORT_URL } from "@/lib/constants";
import { formatDateOnly, formatSingaporeDateTime } from "@/lib/date";
import {
  CdcLessonsService,
  FetchStatus,
  GoogleAnalyticsEvent,
  TopicTitle,
} from "@/lib/enums";
import { trackEvent } from "@/lib/google-analytics";

const COLLAPSED_ROWS_COUNT = 5;
const HEADING_ID = "cdc-bulk-releases-heading";
const CAPTION_ID = "cdc-bulk-releases-caption";
const CLASS_NAMES = {
  [CdcLessonsService.AUTO_CAR]: "3A",
  [CdcLessonsService.MANUAL_CAR]: "3",
};
const ALERT_LINKS = [
  {
    text: "Get Class 3A bulk alerts",
    url: `${TELEGRAM_SHORT_URL}/SGAlertsAdminBot?start=cdc_3a_lessons`,
    topicTitle: TopicTitle.CdcPracticalLessonSlotsAuto,
  },
  {
    text: "Get Class 3 bulk alerts",
    url: `${TELEGRAM_SHORT_URL}/SGAlertsAdminBot?start=cdc_3_lessons`,
    topicTitle: TopicTitle.CdcPracticalLessonSlotsManual,
  },
];

export function CdcBulkReleases() {
  const [fetchState, { items: releases }, getReleases] =
    useGetCdcLessonReleases();
  const [isExpanded, setIsExpanded] = useState(false);
  const isLoaded = fetchState === FetchStatus.Success;
  const hasNoReleases =
    fetchState === FetchStatus.Failure || (isLoaded && !releases.length);
  const visibleReleases = isExpanded
    ? releases
    : releases.slice(0, COLLAPSED_ROWS_COUNT);

  useEffect(() => {
    getReleases();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Narrower padding on mobile so the table fits without scrolling
  const firstSeenColumnClassName = "pl-0 pr-2 sm:px-4";
  const classColumnClassName = "px-1 sm:px-4";
  const slotsColumnClassName = "px-1 text-right sm:px-4";
  const earliestColumnClassName = "pl-2 pr-0 text-right sm:px-4";

  return (
    <div className="my-6">
      {!hasNoReleases && (
        <>
          <h2 id={HEADING_ID} className="text-xl font-semibold tracking-tight">
            Recent bulk releases
          </h2>
          <p className="mb-4 mt-2 leading-7">
            CDC does not announce when new slots open. From October 2025 to
            December 2026, 17 of 20 bulk releases were first seen on a
            Wednesday, Thursday or Friday.
          </p>
          <Table
            className="table-fixed"
            aria-labelledby={HEADING_ID}
            aria-describedby={CAPTION_ID}
            aria-busy={!isLoaded}
            data-clarity-unmask="true"
          >
            {/* Fixed widths, so the columns do not move when the releases load */}
            <colgroup>
              <col />
              <col className="w-12 sm:w-24" />
              <col className="w-12 sm:w-24" />
              <col className="w-24 sm:w-40" />
            </colgroup>
            <TableHeader>
              <TableRow>
                <TableHead className={firstSeenColumnClassName}>
                  First seen
                </TableHead>
                <TableHead className={classColumnClassName}>Class</TableHead>
                <TableHead className={slotsColumnClassName}>Slots</TableHead>
                <TableHead className={earliestColumnClassName}>
                  Earliest lesson
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoaded
                ? visibleReleases.map(
                    ({ service, slotsCount, earliestDate, detectedAt }) => (
                      <TableRow key={`${service}-${detectedAt}`}>
                        <TableCell className={firstSeenColumnClassName}>
                          {formatSingaporeDateTime(detectedAt)}
                        </TableCell>
                        <TableCell className={classColumnClassName}>
                          {CLASS_NAMES[service]}
                        </TableCell>
                        <TableCell
                          className={`${slotsColumnClassName} font-medium`}
                        >
                          {slotsCount}
                        </TableCell>
                        <TableCell className={earliestColumnClassName}>
                          {earliestDate
                            ? formatDateOnly(earliestDate, "short")
                            : "-"}
                        </TableCell>
                      </TableRow>
                    ),
                  )
                : Array.from({ length: COLLAPSED_ROWS_COUNT }).map(
                    (_, index) => (
                      <TableRow key={index}>
                        <TableCell className={firstSeenColumnClassName}>
                          {/* The date and time take two lines on mobile */}
                          <Skeleton className="h-10 w-full sm:h-5" />
                        </TableCell>
                        <TableCell className={classColumnClassName}>
                          <Skeleton className="h-5 w-full" />
                        </TableCell>
                        <TableCell className={slotsColumnClassName}>
                          <Skeleton className="h-5 w-full" />
                        </TableCell>
                        <TableCell className={earliestColumnClassName}>
                          <Skeleton className="h-5 w-full" />
                        </TableCell>
                      </TableRow>
                    ),
                  )}
            </TableBody>
          </Table>
          {(!isLoaded || releases.length > COLLAPSED_ROWS_COUNT) && (
            <Button
              variant="ghost"
              className="mt-2 w-full"
              disabled={!isLoaded}
              aria-expanded={isExpanded}
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? "Show fewer releases" : "Show older releases"}
            </Button>
          )}
          {/* Not a table caption, because the button must be between the rows and this text */}
          <div
            id={CAPTION_ID}
            className="mt-4 text-center text-sm text-muted-foreground"
            data-clarity-unmask="true"
          >
            A bulk release is 10 or more slots available at once. Times are when
            SG Alerts first saw the slots, in Singapore time. Some releases may
            be missing.
          </div>
        </>
      )}
      <Paragraph>
        To get private Telegram alerts for bulk releases only, open a link below
        and choose a minimum of 10 slots.
      </Paragraph>
      <ul className="mt-2 space-y-2">
        {ALERT_LINKS.map(({ text, url, topicTitle }) => (
          <li key={url}>
            <Anchor
              href={url}
              onClick={() =>
                trackEvent({
                  topicTitle,
                  linkText: text,
                  linkUrl: url,
                  event: GoogleAnalyticsEvent.TOPIC_CLICK,
                })
              }
              isExternal
            >
              {text}
            </Anchor>
          </li>
        ))}
      </ul>
    </div>
  );
}
