"use client";

import { useEffect } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetTotoDraws } from "@/lib/api-hooks";
import { formatDateOnly } from "@/lib/date";
import { FetchStatus } from "@/lib/enums";
import { formatMoney } from "@/lib/number";

// The API returns up to this many draws
const SKELETON_ROWS_COUNT = 20;

export function TotoDrawsTable() {
  const [fetchState, { items: draws }, getTotoDraws] = useGetTotoDraws();
  const isLoaded = fetchState === FetchStatus.Success;

  useEffect(() => {
    getTotoDraws();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (fetchState === FetchStatus.Failure || (isLoaded && !draws.length)) {
    return null;
  }

  // Narrower padding on mobile so the table fits without scrolling
  const dateColumnClassName = "pl-0 pr-2 sm:px-4";
  const prizeColumnClassName = "px-2 text-right sm:px-4";
  const winnersColumnClassName = "pl-2 pr-0 text-right sm:px-4";

  return (
    <Table
      className="my-6 caption-top"
      aria-busy={!isLoaded}
      data-clarity-unmask="true"
    >
      <TableCaption className="mb-2 mt-0 text-left sm:px-4">
        Latest TOTO draws. The Group 1 prize is the total for all winners.
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className={dateColumnClassName}>Draw date</TableHead>
          <TableHead className={prizeColumnClassName}>Group 1 prize</TableHead>
          <TableHead className={winnersColumnClassName}>Winners</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoaded
          ? draws.map(
              ({ drawNumber, drawDate, group1Prize, group1Winners }) => (
                <TableRow key={drawNumber}>
                  <TableCell className={dateColumnClassName}>
                    {formatDateOnly(drawDate)}
                  </TableCell>
                  <TableCell className={`${prizeColumnClassName} font-medium`}>
                    {formatMoney(group1Prize)}
                  </TableCell>
                  <TableCell className={winnersColumnClassName}>
                    {group1Winners || "No winner"}
                  </TableCell>
                </TableRow>
              ),
            )
          : Array.from({ length: SKELETON_ROWS_COUNT }).map((_, index) => (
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
  );
}
