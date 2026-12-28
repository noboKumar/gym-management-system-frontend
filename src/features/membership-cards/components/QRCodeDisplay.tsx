"use client";

import { QRCodeSVG } from "qrcode.react";
import { cn } from "@/lib/utils";

interface QRCodeDisplayProps {
  value: string;
  size?: number;
  bgColor?: string;
  fgColor?: string;
  className?: string;
}

export function QRCodeDisplay({
  value,
  size = 112,
  bgColor = "#FAF8F3",
  fgColor = "#09090B",
  className,
}: QRCodeDisplayProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center bg-[#FAF8F3]",
        className
      )}
    >
      <QRCodeSVG
        value={value}
        size={size}
        level="M"
        bgColor={bgColor}
        fgColor={fgColor}
        marginSize={2}
      />
    </div>
  );
}
