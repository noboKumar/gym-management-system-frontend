"use client";

import * as React from "react";
import Link from "next/link";
import { Dumbbell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/lib/constants";

export function PublicFooter() {
  const [newsletterEmail, setNewsletterEmail] = React.useState("");
  const [subscribed, setSubscribed] = React.useState(false);

  const handleNewsletterSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail("");
  };

  return (
    <footer className="border-t border-zinc-800 bg-zinc-950 py-16 text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Newsletter */}
          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-center gap-2.5 text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 text-zinc-950">
                <Dumbbell className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-heading text-base font-bold tracking-wider uppercase">
                {siteConfig.brandName}
              </span>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-zinc-400">
              {siteConfig.brandTagline}. Engineered for strength athletes,
              everyday lifters, and coach-guided progression.
            </p>

            <form
              onSubmit={handleNewsletterSubmit}
              className="max-w-sm space-y-2 pt-2"
            >
              <label
                htmlFor="footer-newsletter"
                className="block text-[11px] font-semibold tracking-wider text-zinc-300 uppercase"
              >
                Training Dispatches (Demo UI)
              </label>
              <div className="flex gap-2">
                <Input
                  id="footer-newsletter"
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    setSubscribed(false);
                  }}
                  placeholder="Enter your email"
                  className="h-9 border-zinc-800 bg-zinc-900 text-xs text-white placeholder:text-zinc-500"
                />
                <Button
                  type="submit"
                  size="sm"
                  className="h-9 shrink-0 bg-orange-500 px-4 text-xs font-semibold text-zinc-950 uppercase hover:bg-orange-400"
                >
                  Join
                </Button>
              </div>
              {subscribed ? (
                <p className="text-[11px] text-emerald-400">
                  Preview confirmed (not persisted without backend).
                </p>
              ) : null}
            </form>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Club
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <a href="#about" className="hover:text-white">
                  About
                </a>
              </li>
              <li>
                <a href="#facilities" className="hover:text-white">
                  Facilities
                </a>
              </li>
              <li>
                <a href="#trainers" className="hover:text-white">
                  Trainers
                </a>
              </li>
              <li>
                <a href="#location" className="hover:text-white">
                  Location
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Membership
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <a href="#membership" className="hover:text-white">
                  Plans &amp; Pricing
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-white">
                  Book a Tour
                </a>
              </li>
              <li>
                <Link href={ROUTES.login} className="hover:text-white">
                  Member &amp; Staff Login
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Contact &amp; Social
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>{siteConfig.contact.address}</li>
              <li>{siteConfig.contact.cityStateZip}</li>
              <li>{siteConfig.contact.phone}</li>
              <li>{siteConfig.contact.email}</li>
              <li className="flex gap-4 pt-1 text-zinc-300">
                <a href="#contact" className="hover:text-orange-400">
                  Instagram
                </a>
                <a href="#contact" className="hover:text-orange-400">
                  YouTube
                </a>
                <a href="#contact" className="hover:text-orange-400">
                  X
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-zinc-800 pt-6 text-xs text-zinc-500 sm:flex-row">
          <p>© 2026 {siteConfig.brandName}. All rights reserved.</p>
          <p>Iron House Gym SaaS Platform</p>
        </div>
      </div>
    </footer>
  );
}
