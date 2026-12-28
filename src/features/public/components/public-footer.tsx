import Link from "next/link";
import { Dumbbell } from "lucide-react";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/lib/constants";

export function PublicFooter() {
  return (
    <footer className="border-t border-zinc-800 bg-zinc-950 py-14 text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-orange-500 text-zinc-950">
                <Dumbbell className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-sm font-bold tracking-wider uppercase">
                {siteConfig.brandName}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-zinc-400">
              {siteConfig.brandTagline}. Engineered for strength athletes,
              everyday lifters, and coach-guided progression.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Explore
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
                <a href="#contact" className="hover:text-white">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Membership
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <a href="#membership" className="hover:text-white">
                  Basic Plan
                </a>
              </li>
              <li>
                <a href="#membership" className="hover:text-white">
                  Standard Plan
                </a>
              </li>
              <li>
                <a href="#membership" className="hover:text-white">
                  Premium Plan
                </a>
              </li>
              <li>
                <Link href={ROUTES.login} className="hover:text-white">
                  Member & Staff Login
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Connect
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>{siteConfig.contact.address}</li>
              <li>{siteConfig.contact.cityStateZip}</li>
              <li>{siteConfig.contact.phone}</li>
              <li>{siteConfig.contact.email}</li>
              <li className="flex gap-3 pt-1 text-zinc-300">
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
          <p>
            © 2026 {siteConfig.brandName}. All rights reserved.
          </p>
          <p>Powered by Iron House Gym SaaS Platform</p>
        </div>
      </div>
    </footer>
  );
}
