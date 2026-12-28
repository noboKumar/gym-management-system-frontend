"use client";

import * as React from "react";
import Link from "next/link";
import { Dumbbell, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", href: "#home", id: "home" },
  { label: "About", href: "#about", id: "about" },
  { label: "Facilities", href: "#facilities", id: "facilities" },
  { label: "Gallery", href: "#gallery", id: "gallery" },
  { label: "Trainers", href: "#trainers", id: "trainers" },
  { label: "Membership", href: "#membership", id: "membership" },
  { label: "Location", href: "#location", id: "location" },
  { label: "Contact", href: "#contact", id: "contact" },
] as const;

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const [activeId, setActiveId] = React.useState<string>("home");

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0.05 }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled || mobileOpen
          ? "border-b border-zinc-800/90 bg-zinc-950/95 backdrop-blur-md"
          : "bg-gradient-to-b from-zinc-950/85 via-zinc-950/40 to-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="#home"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 text-zinc-950">
            <Dumbbell className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-heading text-base font-bold tracking-wider uppercase sm:text-lg">
            {siteConfig.brandName}
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Public navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "text-xs font-semibold tracking-wider uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500",
                  isActive
                    ? "text-orange-400"
                    : "text-zinc-300 hover:text-white"
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Button
            asChild
            size="sm"
            variant="ghost"
            className="text-xs font-semibold tracking-wider text-zinc-200 uppercase hover:bg-zinc-900 hover:text-white"
          >
            <Link href={ROUTES.login}>Login</Link>
          </Button>
          <Button
            asChild
            size="sm"
            className="bg-orange-500 px-4 text-xs font-semibold tracking-wider text-zinc-950 uppercase hover:bg-orange-400"
          >
            <a href="#membership">Join Now</a>
          </Button>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 text-zinc-200 transition-colors hover:bg-zinc-900 lg:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen ? (
        <div className="border-t border-zinc-800 bg-zinc-950 px-4 py-5 lg:hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <nav className="flex flex-col space-y-1.5" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "px-3 py-2 text-sm font-semibold tracking-wider uppercase transition-colors hover:bg-zinc-900 hover:text-white",
                  activeId === item.id ? "text-orange-400" : "text-zinc-300"
                )}
              >
                {item.label}
              </a>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-3">
              <Button
                asChild
                variant="outline"
                className="border-zinc-700 bg-zinc-900 text-white hover:bg-zinc-800"
              >
                <Link href={ROUTES.login} onClick={() => setMobileOpen(false)}>
                  Login
                </Link>
              </Button>
              <Button
                asChild
                className="bg-orange-500 font-semibold text-zinc-950 hover:bg-orange-400"
              >
                <a href="#membership" onClick={() => setMobileOpen(false)}>
                  Join Now
                </a>
              </Button>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
