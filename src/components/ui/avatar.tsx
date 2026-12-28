import * as React from "react";
import { cn } from "@/lib/utils";

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  initials: string;
}

function Avatar({ initials, className, ...props }: AvatarProps) {
  return (
    <div
      className={cn(
        "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-xs font-semibold text-secondary-foreground select-none",
        className
      )}
      {...props}
    >
      {initials}
    </div>
  );
}

export { Avatar };
