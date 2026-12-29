"use client";

import type { MemberCardData } from "@/types/membership-card";
import { MembershipCard } from "./MembershipCard";

interface CardPrintLayoutProps {
  cards: MemberCardData[];
}

/**
 * Dedicated print-only card container.
 * - Single card: renders a 54mm x 86mm portrait card via `.membership-card-print`.
 * - Multiple cards (bulk admin print): renders a 3-column A4 grid.
 */
export function CardPrintLayout({ cards }: CardPrintLayoutProps) {
  if (cards.length === 0) return null;

  if (cards.length === 1) {
    return (
      <div
        className="membership-card-print hidden print:block"
        aria-hidden="true"
      >
        <MembershipCard card={cards[0]} variant="print" />
      </div>
    );
  }

  return (
    <div
      className="print-cards-sheet hidden print:block"
      aria-hidden="true"
    >
      <div className="grid grid-cols-3 gap-[6mm]">
        {cards.map((card) => (
          <div key={card.id} className="break-inside-avoid">
            <MembershipCard card={card} variant="print" />
          </div>
        ))}
      </div>
    </div>
  );
}
