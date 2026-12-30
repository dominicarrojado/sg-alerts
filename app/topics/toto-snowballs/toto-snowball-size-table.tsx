import React from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Paragraph from "@/components/ui/paragraph";

// Source: 313 TOTO draws, 2024-01-01 to 2026-12-28. Refresh about once a year.
// Counting restarts at the 1st draw after a Group 1 win, or after a 4th draw
// even if nobody won. The first draw in the data is counted as a 1st draw.
// "prize" is the median Group 1 prize. "reached" is draws counted / 1st draws.
const SNOWBALL_SIZES = [
  { draw: "1st", prize: "S$1.3M", reached: "Always", won: "38%" },
  { draw: "2nd", prize: "S$3.0M", reached: "63%", won: "49%" },
  { draw: "3rd", prize: "S$5.9M", reached: "32%", won: "63%" },
  { draw: "4th", prize: "S$12.8M", reached: "12%", won: "94%" },
];

export default function TotoSnowballSizeTable() {
  return (
    <section className="my-8">
      <h2 className="text-xl font-semibold tracking-tight">
        How big does the TOTO snowball get?
      </h2>
      <Paragraph>
        The 1st draw is the one right after the top prize was won or reset. Each
        later row means nobody won in the draws before it.
      </Paragraph>
      <Table className="mt-4" data-clarity-unmask="true">
        <TableCaption>
          Based on 313 draws, January 2024 to December 2026.
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="px-2 sm:px-4">Draw</TableHead>
            <TableHead className="px-2 sm:px-4">Typical top prize</TableHead>
            <TableHead className="px-2 sm:px-4">
              How often it gets this far
            </TableHead>
            <TableHead className="px-2 text-right sm:px-4">
              Someone won
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {SNOWBALL_SIZES.map(({ draw, prize, reached, won }) => (
            <TableRow key={draw}>
              <TableCell className="px-2 sm:px-4">{draw}</TableCell>
              <TableCell className="px-2 font-medium sm:px-4">
                {prize}
              </TableCell>
              <TableCell className="px-2 sm:px-4">{reached}</TableCell>
              <TableCell className="px-2 text-right sm:px-4">{won}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Paragraph>
        &quot;Typical&quot; is the median, and the prize is the total shared by
        all winners. The top prize was S$10M or more in 23 of the 313 draws,
        about 1 in 14.
      </Paragraph>
      <Paragraph>
        &quot;Someone won&quot; means any player. Your own chance of winning is
        the same in every draw, and past draws do not predict future ones.
      </Paragraph>
    </section>
  );
}
