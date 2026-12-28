"use client";

import { Eye, Printer } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/utils";
import type { MemberCardData } from "@/types/membership-card";

interface MemberCardTableProps {
  cards: MemberCardData[];
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAllVisible: () => void;
  onPreviewCard: (card: MemberCardData) => void;
  onPrintSingle: (card: MemberCardData) => void;
}

export function MemberCardTable({
  cards,
  selectedIds,
  onToggleSelect,
  onToggleSelectAllVisible,
  onPreviewCard,
  onPrintSingle,
}: MemberCardTableProps) {
  const allVisibleSelected =
    cards.length > 0 && cards.every((card) => selectedIds.has(card.id));

  return (
    <div className="rounded-md border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-10">
              <input
                type="checkbox"
                checked={allVisibleSelected}
                onChange={onToggleSelectAllVisible}
                aria-label="Select all visible members"
                className="h-4 w-4 rounded border-border accent-orange-500"
              />
            </TableHead>
            <TableHead>Member</TableHead>
            <TableHead>Member ID</TableHead>
            <TableHead>Mobile</TableHead>
            <TableHead>Membership</TableHead>
            <TableHead>Card Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cards.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={7}
                className="py-10 text-center text-sm text-muted-foreground"
              >
                No members match your search criteria.
              </TableCell>
            </TableRow>
          ) : (
            cards.map((card) => {
              const isSelected = selectedIds.has(card.id);
              return (
                <TableRow
                  key={card.id}
                  data-state={isSelected ? "selected" : undefined}
                >
                  <TableCell>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect(card.id)}
                      aria-label={`Select ${card.memberName}`}
                      className="h-4 w-4 rounded border-border accent-orange-500"
                    />
                  </TableCell>
                  <TableCell>
                    <button
                      type="button"
                      onClick={() => onPreviewCard(card)}
                      className="flex items-center gap-2.5 text-left hover:underline"
                    >
                      <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-secondary">
                        {card.memberPhoto ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={card.memberPhoto}
                            alt={card.memberName}
                            className="h-full w-full object-cover grayscale"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center text-xs font-semibold text-secondary-foreground">
                            {card.memberInitials}
                          </span>
                        )}
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-foreground">
                          {card.memberName}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {card.packageName}
                        </p>
                      </div>
                    </button>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-xs text-foreground">
                      {card.memberId}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-xs text-muted-foreground">
                      {card.phone}
                    </span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={card.membershipStatus} />
                  </TableCell>
                  <TableCell>
                    {card.cardStatus === "generated" ? (
                      <div className="space-y-0.5">
                        <Badge variant="success">Generated</Badge>
                        {card.cardGeneratedAt ? (
                          <p className="text-[10px] text-muted-foreground">
                            {formatDate(card.cardGeneratedAt)}
                          </p>
                        ) : null}
                      </div>
                    ) : (
                      <Badge variant="muted">Not Generated</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onPreviewCard(card)}
                        className="h-7 gap-1 px-2 text-xs"
                      >
                        <Eye className="h-3 w-3" aria-hidden="true" />
                        Preview
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onPrintSingle(card)}
                        aria-label={`Print card for ${card.memberName}`}
                        className="h-7 w-7"
                      >
                        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
