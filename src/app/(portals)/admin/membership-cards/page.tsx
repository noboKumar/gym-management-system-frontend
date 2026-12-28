"use client";

import * as React from "react";
import { Printer } from "lucide-react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BulkCardToolbar } from "@/features/membership-cards/components/BulkCardToolbar";
import { CardPrintLayout } from "@/features/membership-cards/components/CardPrintLayout";
import {
  MemberCardStats,
  type CardStatusFilter,
} from "@/features/membership-cards/components/MemberCardStats";
import { MemberCardTable } from "@/features/membership-cards/components/MemberCardTable";
import { MembershipCard } from "@/features/membership-cards/components/MembershipCard";
import { MembershipCardPreview } from "@/features/membership-cards/components/MembershipCardPreview";
import {
  createOpaqueQrToken,
  getDefaultGymBranding,
  mapMemberToCardData,
} from "@/features/membership-cards/services/card-service";
import { downloadMembershipCardPng } from "@/features/membership-cards/utils/download-card";
import { MOCK_BD_MEMBERS } from "@/mocks/bd-members";
import type { MemberCardData } from "@/types/membership-card";

export default function AdminMembershipCardsPage() {
  const [cards, setCards] = React.useState<MemberCardData[]>(() => {
    const branding = getDefaultGymBranding();
    return MOCK_BD_MEMBERS.map((m) => mapMemberToCardData(m, branding));
  });

  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] =
    React.useState<CardStatusFilter>("all");
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());
  const [previewCard, setPreviewCard] = React.useState<MemberCardData | null>(
    null
  );
  const [bulkPreviewOpen, setBulkPreviewOpen] = React.useState(false);
  const [printConfirmOpen, setPrintConfirmOpen] = React.useState(false);
  const [cardsToPrint, setCardsToPrint] = React.useState<MemberCardData[]>([]);
  const [isDownloading, setIsDownloading] = React.useState(false);
  const [statusNotice, setStatusNotice] = React.useState<string | null>(null);

  const filteredCards = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return cards.filter((c) => {
      if (statusFilter === "active") {
        if (c.approvalStatus !== "approved" || c.membershipStatus !== "active") {
          return false;
        }
      } else if (statusFilter === "frozen") {
        if (c.approvalStatus !== "approved" || c.membershipStatus !== "frozen") {
          return false;
        }
      } else if (statusFilter === "inactive") {
        if (
          c.approvalStatus !== "approved" ||
          (c.membershipStatus !== "expired" &&
            c.membershipStatus !== "suspended")
        ) {
          return false;
        }
      }

      if (!q) return true;
      return (
        c.memberName.toLowerCase().includes(q) ||
        c.memberId.toLowerCase().includes(q) ||
        c.phone.includes(q)
      );
    });
  }, [cards, search, statusFilter]);

  // Only approved members are eligible for official card printing
  const eligibleFilteredCards = React.useMemo(
    () => filteredCards.filter((c) => c.approvalStatus === "approved"),
    [filteredCards]
  );

  const selectedCards = React.useMemo(
    () =>
      filteredCards.filter(
        (c) => selectedIds.has(c.id) && c.approvalStatus === "approved"
      ),
    [filteredCards, selectedIds]
  );

  const handleFilterChange = (nextFilter: CardStatusFilter) => {
    setStatusFilter(nextFilter);
    setSelectedIds(new Set());
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleSelectAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      const allSelected =
        eligibleFilteredCards.length > 0 &&
        eligibleFilteredCards.every((c) => next.has(c.id));
      if (allSelected) {
        for (const c of eligibleFilteredCards) next.delete(c.id);
      } else {
        for (const c of eligibleFilteredCards) next.add(c.id);
      }
      return next;
    });
  };

  const handleSelectAllFiltered = () => {
    setSelectedIds(new Set(eligibleFilteredCards.map((c) => c.id)));
  };

  const handleSelectAllRegistered = () => {
    setStatusFilter("all");
    setSelectedIds(
      new Set(
        cards.filter((c) => c.approvalStatus === "approved").map((c) => c.id)
      )
    );
  };

  const handleGenerateSelected = () => {
    setCards((prev) =>
      prev.map((c) =>
        selectedIds.has(c.id) && c.approvalStatus === "approved"
          ? {
              ...c,
              cardStatus: "generated",
              cardGeneratedAt: c.cardGeneratedAt ?? "2026-12-28",
            }
          : c
      )
    );
    setStatusNotice(
      `Generated / verified ID cards for ${selectedCards.length} approved member(s). Existing QR tokens preserved.`
    );
  };

  const handleRegenerateQr = (memberId: string) => {
    const newToken = createOpaqueQrToken(memberId);
    setCards((prev) =>
      prev.map((c) =>
        c.memberId === memberId
          ? { ...c, qrToken: newToken, cardGeneratedAt: "2026-12-28" }
          : c
      )
    );
    setPreviewCard((prev) =>
      prev && prev.memberId === memberId ? { ...prev, qrToken: newToken } : prev
    );
    setStatusNotice(`Regenerated opaque QR token for ${memberId} (Demo).`);
  };

  const triggerPrintFor = (list: MemberCardData[]) => {
    const eligible = list.filter((c) => c.approvalStatus === "approved");
    if (eligible.length === 0) return;
    setCardsToPrint(eligible);
    setPrintConfirmOpen(false);
    setPreviewCard(null);
    requestAnimationFrame(() => {
      window.print();
    });
  };

  const handleDownloadSelected = async () => {
    if (selectedCards.length === 0) return;
    setIsDownloading(true);
    try {
      for (const card of selectedCards) {
        const svgEl =
          document.querySelector<SVGSVGElement>(
            `[data-card-id="${card.memberId}"] svg`
          ) ?? null;
        await downloadMembershipCardPng(card, svgEl);
      }
    } finally {
      setIsDownloading(false);
    }
  };

  const allApprovedCount = cards.filter(
    (c) => c.approvalStatus === "approved"
  ).length;

  return (
    <>
      <div className="space-y-6 print:hidden">
        <PageHeader
          title="Membership ID Cards"
          description="Generate, preview, download, and bulk-print 54mm × 86mm vertical front-side membership cards."
          actions={
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => triggerPrintFor(eligibleFilteredCards)}
                disabled={eligibleFilteredCards.length === 0}
                className="gap-1.5"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Print Filtered ({eligibleFilteredCards.length})
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setCardsToPrint(
                    cards.filter((c) => c.approvalStatus === "approved")
                  );
                  setPrintConfirmOpen(true);
                }}
                className="gap-1.5"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Print All Approved ({allApprovedCount})
              </Button>
            </div>
          }
        />

        {/* Dynamic Member Statistics (Click to filter) */}
        <MemberCardStats
          cards={cards}
          activeFilter={statusFilter}
          onFilterChange={handleFilterChange}
        />

        {statusNotice ? (
          <div
            role="status"
            className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-400"
          >
            {statusNotice}
          </div>
        ) : null}

        <BulkCardToolbar
          selectedCount={selectedCards.length}
          onGenerateSelected={handleGenerateSelected}
          onPreviewSelected={() => setBulkPreviewOpen(true)}
          onDownloadSelected={handleDownloadSelected}
          onRequestBulkPrint={() => {
            setCardsToPrint(selectedCards);
            setPrintConfirmOpen(true);
          }}
          onClearSelection={() => setSelectedIds(new Set())}
          isDownloading={isDownloading}
        />

        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>
                Member Card Registry ({filteredCards.length})
              </CardTitle>
              <CardDescription>
                Select approved members to generate or bulk-print cards.
                Pending applicants are excluded from card printing.
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search name, MEM ID, mobile..."
                containerClassName="w-full sm:w-60"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleSelectAllFiltered}
                className="h-8 text-xs"
              >
                Select Filtered
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleSelectAllRegistered}
                className="h-8 text-xs"
              >
                Select All Approved
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            <MemberCardTable
              cards={filteredCards}
              selectedIds={selectedIds}
              onToggleSelect={handleToggleSelect}
              onToggleSelectAllVisible={handleToggleSelectAllVisible}
              onPreviewCard={(card) => {
                if (card.approvalStatus !== "approved") {
                  setStatusNotice(
                    `${card.memberName} is ${card.approvalStatus}; only approved members can be issued official ID cards.`
                  );
                  return;
                }
                setPreviewCard(card);
              }}
              onPrintSingle={(card) => {
                if (card.approvalStatus !== "approved") {
                  setStatusNotice(
                    `${card.memberName} is ${card.approvalStatus}; only approved members can print official ID cards.`
                  );
                  return;
                }
                triggerPrintFor([card]);
              }}
            />
          </CardContent>
        </Card>

        {/* Individual Card Preview Modal */}
        <MembershipCardPreview
          card={previewCard}
          open={previewCard !== null}
          onOpenChange={(open) => {
            if (!open) setPreviewCard(null);
          }}
          onPrintSingle={(card) => triggerPrintFor([card])}
          onRegenerateQr={handleRegenerateQr}
        />

        {/* Bulk Preview Modal */}
        <Dialog open={bulkPreviewOpen} onOpenChange={setBulkPreviewOpen}>
          <DialogContent className="max-h-[85vh] max-w-4xl overflow-y-auto print:hidden">
            <DialogHeader>
              <DialogTitle>
                Selected Membership Cards ({selectedCards.length})
              </DialogTitle>
              <DialogDescription>
                Front-side 54mm × 86mm cards ready for A4 sheet printing.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-wrap justify-center gap-6 rounded-lg bg-zinc-200/70 p-6 dark:bg-zinc-900">
              {selectedCards.map((card) => (
                <MembershipCard key={card.id} card={card} variant="preview" />
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                onClick={() => {
                  setBulkPreviewOpen(false);
                  setCardsToPrint(selectedCards);
                  setPrintConfirmOpen(true);
                }}
                className="gap-1.5"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                Print {selectedCards.length} Cards
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Print Confirmation Dialog */}
        <ConfirmDialog
          open={printConfirmOpen}
          onOpenChange={setPrintConfirmOpen}
          title={`Print ${cardsToPrint.length} Membership ${cardsToPrint.length === 1 ? "Card" : "Cards"}?`}
          description="Cards will be arranged on A4 sheets at physical 54mm × 86mm vertical dimensions (front side only) with cutting margins."
          confirmLabel={`Print ${cardsToPrint.length} ${cardsToPrint.length === 1 ? "Card" : "Cards"}`}
          onConfirm={() => triggerPrintFor(cardsToPrint)}
        />
      </div>

      {/* Print-only A4 layout */}
      <CardPrintLayout cards={cardsToPrint} />
    </>
  );
}
