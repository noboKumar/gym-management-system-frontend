"use client";

import type { MemberCardData } from "@/types/membership-card";
import { MembershipCard } from "./MembershipCard";

interface CardPrintLayoutProps {
  cards: MemberCardData[];
}

/**
 * Dedicated print-only A4 sheet arranging vertical 54mm x 86mm front-side cards
 * with cutting margins. Hidden on screen; exclusively shown during @media print.
 */
export function CardPrintLayout({ cards }: CardPrintLayoutProps) {
  if (cards.length === 0) return null;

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
