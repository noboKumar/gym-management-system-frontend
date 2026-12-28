"use client";

import { Dumbbell } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MemberCardData } from "@/types/membership-card";
import { QRCodeDisplay } from "./QRCodeDisplay";

interface MembershipCardProps {
  card: MemberCardData;
  /**
   * "preview" uses responsive screen dimensions (270px x 430px, exact 54:86 ratio).
   * "print" uses physical millimeter dimensions (54mm x 86mm).
   */
  variant?: "preview" | "print";
  className?: string;
}

export function MembershipCard({
  card,
  variant = "preview",
  className,
}: MembershipCardProps) {
  const isPrint = variant === "print";
  const accent = card.accentColor || "#84cc16";

  const words = card.gymName.trim().split(" ");
  const primaryTitle = words.slice(0, 2).join(" ");
  const secondaryTitle = words.slice(2).join(" ") || card.gymSubtitle;

  return (
    <article
      data-card-id={card.memberId}
      className={cn(
        "relative flex flex-col justify-between overflow-hidden border border-zinc-900 bg-[#FAF8F3] text-zinc-950 select-none",
        isPrint
          ? "h-[86mm] w-[54mm] p-[4mm] shadow-none"
          : "h-[430px] w-[270px] rounded-xl p-5 shadow-md",
        className
      )}
    >
      {/* Top section: Gym logo, name & MEMBER ACCESS */}
      <header className="space-y-1.5 border-b border-zinc-900/15 pb-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            {card.gymLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={card.gymLogo}
                alt={card.gymName}
                className={cn(
                  "shrink-0 object-contain",
                  isPrint ? "h-[4.5mm] w-[4.5mm]" : "h-5 w-5"
                )}
              />
            ) : (
              <span
                className={cn(
                  "flex shrink-0 items-center justify-center rounded-sm bg-zinc-950 text-[#FAF8F3]",
                  isPrint ? "h-[4.5mm] w-[4.5mm]" : "h-5 w-5"
                )}
              >
                <Dumbbell
                  className={isPrint ? "h-[2.8mm] w-[2.8mm]" : "h-3 w-3"}
                  aria-hidden="true"
                />
              </span>
            )}
            <div className="flex min-w-0 items-baseline gap-1 font-heading text-[11px] font-bold tracking-wider uppercase">
              <span className="truncate">{primaryTitle}</span>
              <span style={{ color: accent }} aria-hidden="true">
                /
              </span>
              <span className="truncate text-zinc-600">{secondaryTitle}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-mono text-[9px] font-semibold tracking-[0.2em] text-zinc-600 uppercase">
            MEMBER ACCESS
          </span>
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: accent }}
            aria-hidden="true"
          />
        </div>
      </header>

      {/* Middle section: Portrait, Full Name, Member ID */}
      <div className="flex flex-col items-center py-2 text-center">
        <div
          className={cn(
            "relative overflow-hidden rounded-full border border-zinc-900/20 bg-zinc-200",
            isPrint ? "h-[20mm] w-[20mm]" : "h-24 w-24"
          )}
        >
          {card.memberPhoto ? (
            // Standard img ensures synchronous sharp rendering in print & export
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={card.memberPhoto}
              alt={card.memberName}
              className="h-full w-full object-cover grayscale contrast-115"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-zinc-900 font-heading text-xl font-bold text-[#FAF8F3]">
              {card.memberInitials}
            </div>
          )}
        </div>

        <h3
          className={cn(
            "mt-2.5 font-heading font-bold tracking-tight text-zinc-950 uppercase",
            isPrint ? "text-[13pt] leading-tight" : "text-xl leading-tight"
          )}
        >
          {card.memberName}
        </h3>

        <p
          className={cn(
            "mt-0.5 font-mono font-medium tracking-wider text-zinc-600 uppercase",
            isPrint ? "text-[7pt]" : "text-[11px]"
          )}
        >
          MEMBER ID {card.memberId}
        </p>
      </div>

      {/* Bottom section: Large readable QR code + SCAN FOR CHECK-IN + accent bar */}
      <footer className="flex flex-col items-center gap-1.5 border-t border-zinc-900/15 pt-2.5">
        <QRCodeDisplay
          value={card.qrToken}
          size={isPrint ? 88 : 114}
          bgColor="#FAF8F3"
          fgColor="#09090B"
        />

        <p
          className={cn(
            "font-mono font-semibold tracking-[0.18em] text-zinc-700 uppercase",
            isPrint ? "text-[6.5pt]" : "text-[10px]"
          )}
        >
          SCAN FOR CHECK-IN
        </p>

        <div
          className={cn("rounded-full", isPrint ? "h-[1.2mm] w-[14mm]" : "h-1 w-14")}
          style={{ backgroundColor: accent }}
          aria-hidden="true"
        />
      </footer>
    </article>
  );
}
