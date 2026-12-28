"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import type { NavGroup } from "@/config/navigation";

interface BreadcrumbsProps {
  navigation: NavGroup[];
  rootLabel: string;
  rootHref: string;
}

export function Breadcrumbs({
  navigation,
  rootLabel,
  rootHref,
}: BreadcrumbsProps) {
  const pathname = usePathname();

  const crumbs = React.useMemo(() => {
    const items: { label: string; href: string }[] = [
      { label: rootLabel, href: rootHref },
    ];

    if (pathname === rootHref) {
      return items;
    }

    for (const group of navigation) {
      for (const item of group.items) {
        const cleanHref = item.href.split("#")[0];
        if (cleanHref !== rootHref && pathname.startsWith(cleanHref)) {
          items.push({ label: group.label, href: item.href });
          items.push({ label: item.title, href: item.href });
          return items;
        }
      }
    }

    return items;
  }, [navigation, pathname, rootHref, rootLabel]);

  return (
    <nav
      aria-label="Breadcrumb"
      className="hidden min-w-0 items-center gap-1.5 text-xs sm:flex"
    >
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1;
        return (
          <React.Fragment key={`${crumb.href}-${crumb.label}`}>
            {index > 0 ? (
              <ChevronRight
                className="h-3.5 w-3.5 shrink-0 text-muted-foreground/70"
                aria-hidden="true"
              />
            ) : null}
            {isLast ? (
              <span className="truncate font-medium text-foreground">
                {crumb.label}
              </span>
            ) : (
              <Link
                href={crumb.href}
                className="truncate text-muted-foreground transition-colors hover:text-foreground"
              >
                {crumb.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
