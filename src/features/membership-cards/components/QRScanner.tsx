"use client";

import * as React from "react";
import { QrCode, ScanLine } from "lucide-react";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import type { BDMemberRecord } from "@/mocks/bd-members";

interface QRScannerProps {
  query: string;
  onQueryChange: (value: string) => void;
  onScanToken: (tokenOrQuery: string) => void;
  sampleMembers: BDMemberRecord[];
}

export function QRScanner({
  query,
  onQueryChange,
  onScanToken,
  sampleMembers,
}: QRScannerProps) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" && query.trim()) {
      event.preventDefault();
      onScanToken(query.trim());
    }
  };

  return (
    <div className="space-y-3" onKeyDown={handleKeyDown}>
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <SearchInput
          value={query}
          onChange={onQueryChange}
          placeholder="Scan QR token (ihf_qr_...), enter MEM-000124, or 01712345678"
          containerClassName="flex-1"
          className="h-11 text-sm"
        />
        <Button
          type="button"
          size="lg"
          onClick={() => onScanToken(query.trim())}
          disabled={!query.trim()}
          className="h-11 gap-2"
        >
          <ScanLine className="h-4 w-4" aria-hidden="true" />
          Process Scan
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-medium text-muted-foreground">
          Simulate QR Card Scan:
        </span>
        {sampleMembers.slice(0, 4).map((member) => (
          <Button
            key={member.id}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              onQueryChange(member.qrToken);
              onScanToken(member.qrToken);
            }}
            className="h-7 gap-1 text-[11px]"
          >
            <QrCode className="h-3 w-3" aria-hidden="true" />
            {member.name.split(" ")[0]} ({member.membershipStatus})
          </Button>
        ))}
      </div>
    </div>
  );
}
