import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateOnly } from "@/lib/date";
import { formatMoney } from "@/lib/number";
import {
  formatRate,
  getRateBands,
  getRequirementLabels,
} from "@/lib/savings-accounts";
import { SavingsRoute } from "@/lib/types";

type Props = {
  route: SavingsRoute;
  isUpcoming?: boolean;
};

export function SavingsAccountRoute({ route, isUpcoming }: Props) {
  const {
    requirements,
    tiers,
    referenceBalance,
    annualisedRate,
    effectiveFrom,
    effectiveTo,
  } = route;
  const { eligibleCards, details } = requirements;
  const labels = getRequirementLabels(requirements);

  return (
    <div className="space-y-3 rounded-md border p-4 text-sm">
      <div>
        <h3 className="font-medium">
          {labels.join(" · ") || "Base rate (no bonus requirements)"}
        </h3>
        <div className="mt-1">
          <span className="text-lg font-semibold">
            {formatRate(annualisedRate)}
          </span>{" "}
          <span className="text-muted-foreground">
            on {formatMoney(referenceBalance)}
          </span>
        </div>
        {isUpcoming && effectiveFrom && (
          <div className="mt-1 text-xs text-muted-foreground">
            Starts on {formatDateOnly(effectiveFrom)}
          </div>
        )}
        {effectiveTo && (
          <div className="mt-1 text-xs text-muted-foreground">
            Valid until {formatDateOnly(effectiveTo)}
          </div>
        )}
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="h-8 px-0">Part of balance</TableHead>
            <TableHead className="h-8 px-0 text-right">Rate</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {getRateBands(tiers).map(({ label, rate }, index) => (
            // Labels can repeat, because bands can have the same width
            <TableRow key={index}>
              <TableCell className="px-0 py-2">{label}</TableCell>
              <TableCell className="px-0 py-2 text-right">
                {formatRate(rate)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {eligibleCards && (
        <p className="break-words text-xs text-muted-foreground">
          <span className="font-medium text-foreground">Eligible cards: </span>
          {eligibleCards}
        </p>
      )}
      {details && (
        <details>
          <summary className="cursor-pointer text-xs font-medium">
            Full conditions from the bank
          </summary>
          <p className="mt-2 whitespace-pre-line break-words text-xs text-muted-foreground">
            {details}
          </p>
        </details>
      )}
    </div>
  );
}
