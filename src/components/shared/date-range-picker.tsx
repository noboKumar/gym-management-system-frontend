"use client";

import * as React from "react";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export type DateRangePreset = "7d" | "30d" | "90d" | "ytd";

const PRESET_LABELS: Record<DateRangePreset, string> = {
  "7d": "Last 7 days",
  "30d": "Last 30 days",
  "90d": "Last 90 days",
  ytd: "Year to date",
};

interface DateRangePickerProps {
  value?: DateRangePreset;
  onChange?: (preset: DateRangePreset) => void;
  className?: string;
}

export function DateRangePicker({
  value = "30d",
  onChange,
  className,
}: DateRangePickerProps) {
  const [internalValue, setInternalValue] = React.useState<DateRangePreset>(value);
  const activeValue = onChange ? value : internalValue;

  const handleSelect = (preset: DateRangePreset) => {
    setInternalValue(preset);
    onChange?.(preset);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn("h-8 gap-1.5 text-xs font-medium", className)}
        >
          <Calendar className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          <span>{PRESET_LABELS[activeValue]}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {(Object.keys(PRESET_LABELS) as DateRangePreset[]).map((preset) => (
          <DropdownMenuItem
            key={preset}
            onClick={() => handleSelect(preset)}
            className={cn(
              "text-xs",
              activeValue === preset && "bg-accent font-medium text-accent-foreground"
            )}
          >
            {PRESET_LABELS[preset]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
