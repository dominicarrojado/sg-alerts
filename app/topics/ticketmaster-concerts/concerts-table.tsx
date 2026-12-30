"use client";

import { useEffect, useMemo, useState } from "react";
import { Ticket } from "lucide-react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Anchor } from "@/components/ui/anchor";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetConcertsInfo } from "@/lib/api-hooks";
import { sortArrayByKeys } from "@/lib/array";
import { parseConcertDateTime } from "@/lib/date";
import { FetchStatus } from "@/lib/enums";

const COLLAPSED_ROWS_COUNT = 10;

export function ConcertsTable() {
  const [fetchState, { items, updatedAt }, getConcertsInfo] =
    useGetConcertsInfo();
  const [isExpanded, setIsExpanded] = useState(false);
  const isLoaded = fetchState === FetchStatus.Success;
  const concerts = useMemo(
    () =>
      sortArrayByKeys(
        items.map((item) => {
          const { text, timestamp } = parseConcertDateTime(item.dateTime);

          return { ...item, date: text, timestamp };
        }),
        { timestamp: 1, title: 1 },
      ),
    [items],
  );
  const visibleConcerts = isExpanded
    ? concerts
    : concerts.slice(0, COLLAPSED_ROWS_COUNT);

  useEffect(() => {
    getConcertsInfo();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (fetchState === FetchStatus.Failure) {
    return null;
  }

  const updatedText = updatedAt && `Last updated on ${updatedAt}.`;

  if (isLoaded && !concerts.length) {
    return (
      <Alert className="my-6" data-clarity-unmask="true">
        <Ticket className="mt-1 h-4 w-4" />
        <AlertTitle className="leading-normal">
          No concert tickets currently available.
        </AlertTitle>
        {updatedText && <AlertDescription>{updatedText}</AlertDescription>}
      </Alert>
    );
  }

  // Narrower padding on mobile so the table fits without scrolling
  const concertColumnClassName = "pl-0 pr-2 sm:px-4";
  // On mobile, the date is below the title instead
  const dateColumnClassName = "hidden w-56 sm:table-cell";
  const linkColumnClassName = "w-24 pl-2 pr-0 text-right sm:w-32 sm:px-4";

  return (
    <div className="my-6">
      <Table
        className="table-fixed caption-top"
        aria-busy={!isLoaded}
        data-clarity-unmask="true"
      >
        <TableCaption className="mb-2 mt-0 text-left sm:px-4">
          Concerts with tickets on Ticketmaster now.{" "}
          {isLoaded ? (
            updatedText
          ) : (
            <Skeleton className="inline-block h-4 w-64 align-middle" />
          )}
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className={concertColumnClassName}>Concert</TableHead>
            <TableHead className={dateColumnClassName}>Date</TableHead>
            <TableHead className={linkColumnClassName}>
              <span className="sr-only">Tickets</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoaded
            ? visibleConcerts.map(({ id, title, venue, date, bookingLink }) => (
                <TableRow key={id}>
                  <TableCell
                    className={`${concertColumnClassName} break-words`}
                  >
                    <div className="font-medium">{title}</div>
                    <div className="mt-1 text-muted-foreground">{venue}</div>
                    <div className="mt-1 sm:hidden">{date}</div>
                  </TableCell>
                  <TableCell className={dateColumnClassName}>{date}</TableCell>
                  <TableCell className={linkColumnClassName}>
                    <Anchor
                      href={bookingLink}
                      aria-label={`Find tickets for ${title} on ${date}`}
                      isExternal
                    >
                      Find tickets
                    </Anchor>
                  </TableCell>
                </TableRow>
              ))
            : Array.from({ length: COLLAPSED_ROWS_COUNT }).map((_, index) => (
                <TableRow key={index}>
                  <TableCell className={concertColumnClassName}>
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="mt-1 h-5 w-2/3" />
                    <Skeleton className="mt-1 h-5 w-4/5 sm:hidden" />
                  </TableCell>
                  <TableCell className={dateColumnClassName}>
                    <Skeleton className="h-5 w-full" />
                  </TableCell>
                  <TableCell className={linkColumnClassName}>
                    <Skeleton className="h-5 w-full" />
                  </TableCell>
                </TableRow>
              ))}
        </TableBody>
      </Table>
      {(!isLoaded || concerts.length > COLLAPSED_ROWS_COUNT) && (
        <Button
          variant="ghost"
          className="mt-2 w-full"
          disabled={!isLoaded}
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? "Show fewer concerts" : "Show all concerts"}
        </Button>
      )}
    </div>
  );
}
