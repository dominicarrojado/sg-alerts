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
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetTotoDraws } from "@/lib/api-hooks";
import { formatDateOnly } from "@/lib/date";
import { FetchStatus } from "@/lib/enums";
import { formatMoney } from "@/lib/number";

const COLLAPSED_ROWS_COUNT = 5;
const CAPTION_ID = "toto-draws-table-caption";

export function TotoDrawsTable() {
  const [fetchState, { items: draws }, getTotoDraws] = useGetTotoDraws();
  const [isExpanded, setIsExpanded] = useState(false);
  const isLoaded = fetchState === FetchStatus.Success;
  const visibleDraws = isExpanded
    ? draws
    : draws.slice(0, COLLAPSED_ROWS_COUNT);

  useEffect(() => {
    getTotoDraws();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (fetchState === FetchStatus.Failure || (isLoaded && !draws.length)) {
    return null;
  }

  // Narrower padding on mobile so the table fits without scrolling
  const dateColumnClassName = "pl-0 pr-2 sm:px-4";
  const prizeColumnClassName = "pl-0 pr-2 text-right sm:px-4";
  const winnersColumnClassName = "pl-2 pr-0 text-right sm:px-4";

  return (
    <div className="my-6">
      <Table
        className="table-fixed"
        aria-labelledby={CAPTION_ID}
        aria-busy={!isLoaded}
        data-clarity-unmask="true"
      >
        {/* Fixed widths, so the columns do not move when the draws load */}
        <colgroup>
          <col />
          <col className="w-[6.25rem] sm:w-48" />
          <col className="w-20 sm:w-36" />
        </colgroup>
        <TableHeader>
          <TableRow>
            <TableHead className={dateColumnClassName}>Draw date</TableHead>
            <TableHead className={prizeColumnClassName}>
              Group 1 prize
            </TableHead>
            <TableHead className={winnersColumnClassName}>Winners</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoaded
            ? visibleDraws.map(
                ({ drawNumber, drawDate, group1Prize, group1Winners }) => (
                  <TableRow key={drawNumber}>
                    <TableCell className={dateColumnClassName}>
                      {formatDateOnly(drawDate)}
                    </TableCell>
                    <TableCell
                      className={`${prizeColumnClassName} font-medium`}
                    >
                      {formatMoney(group1Prize)}
                    </TableCell>
                    <TableCell className={winnersColumnClassName}>
                      {group1Winners || "No winner"}
                    </TableCell>
                  </TableRow>
                ),
              )
            : Array.from({ length: COLLAPSED_ROWS_COUNT }).map((_, index) => (
                <TableRow key={index}>
                  <TableCell className={dateColumnClassName}>
                    <Skeleton className="h-5 w-full" />
                  </TableCell>
                  <TableCell className={prizeColumnClassName}>
                    <Skeleton className="h-5 w-full" />
                  </TableCell>
                  <TableCell className={winnersColumnClassName}>
                    <Skeleton className="h-5 w-full" />
                  </TableCell>
                </TableRow>
              ))}
        </TableBody>
      </Table>
      {(!isLoaded || draws.length > COLLAPSED_ROWS_COUNT) && (
        <Button
          variant="ghost"
          className="mt-2 w-full"
          disabled={!isLoaded}
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? "Show fewer draws" : "Show older draws"}
        </Button>
      )}
      {/* Not a table caption, because the button must be between the rows and this text */}
      <div
        id={CAPTION_ID}
        className="mt-4 text-center text-sm text-muted-foreground"
        data-clarity-unmask="true"
      >
        Latest TOTO draws. The Group 1 prize is the total for all winners.
      </div>
    </div>
  );
}
