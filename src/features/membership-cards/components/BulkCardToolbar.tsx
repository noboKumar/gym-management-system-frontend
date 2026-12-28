"use client";

import { Download, Eye, IdCard, Printer, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BulkCardToolbarProps {
  selectedCount: number;
  onGenerateSelected: () => void;
  onPreviewSelected: () => void;
  onDownloadSelected: () => void;
  onRequestBulkPrint: () => void;
  onClearSelection: () => void;
  isDownloading?: boolean;
}

export function BulkCardToolbar({
  selectedCount,
  onGenerateSelected,
  onPreviewSelected,
  onDownloadSelected,
  onRequestBulkPrint,
  onClearSelection,
  isDownloading = false,
}: BulkCardToolbarProps) {
  if (selectedCount === 0) return null;

  return (
    <div
      role="region"
      aria-label="Bulk membership card actions"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-orange-500/40 bg-orange-500/10 px-4 py-3 print:hidden"
    >
      <div className="flex items-center gap-3">
        <span className="text-xs font-semibold text-foreground">
          Selected: {selectedCount}{" "}
          {selectedCount === 1 ? "Member" : "Members"}
        </span>
        <button
          type="button"
          onClick={onClearSelection}
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          Clear
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          onClick={onGenerateSelected}
          className="h-8 gap-1.5 text-xs"
        >
          <IdCard className="h-3.5 w-3.5" aria-hidden="true" />
          Generate {selectedCount} {selectedCount === 1 ? "Card" : "Cards"}
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onPreviewSelected}
          className="h-8 gap-1.5 text-xs"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          Preview
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onDownloadSelected}
          disabled={isDownloading}
          className="h-8 gap-1.5 text-xs"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          {isDownloading ? "Downloading..." : "Download"}
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onRequestBulkPrint}
          className="h-8 gap-1.5 text-xs"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          Print Selected
        </Button>
      </div>
    </div>
  );
}
