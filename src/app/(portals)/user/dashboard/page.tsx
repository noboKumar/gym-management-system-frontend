"use client";

import { Check, Clock, Mail, MapPin, Phone, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { JoinRequestSection } from "@/features/portals/user/join-request-section";
import {
  usePublicBrandingQuery,
  usePublicPlansQuery,
} from "@/features/public-website/services/public-api";
import { formatCurrency } from "@/lib/utils";

export default function UserDashboardPage() {
  const { getEffectiveUserForRole } = useAuth();
  const user = getEffectiveUserForRole("USER");
  const { data: plans, isLoading: plansLoading } = usePublicPlansQuery();
  const { data: branding } = usePublicBrandingQuery();

  const gymName = branding?.gymName ?? siteConfig.brandName;
  const gymAddress = branding?.address ?? `${siteConfig.contact.address}, ${siteConfig.contact.cityStateZip}`;
  const gymPhone = branding?.phone ?? siteConfig.contact.phone;
  const gymEmail = branding?.email ?? siteConfig.contact.email;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user.name}`}
        description={`Prospective Member Portal · Explore ${gymName} plans and submit a join request.`}
      />

      <section
        aria-label="Account summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <StatCard
          label="Account Status"
          value={user.status ?? "Prospective"}
          description="Submit a join request to activate membership"
          icon={Sparkles}
        />
        <StatCard
          label="Available Plans"
          value={plans ? `${plans.length} Tiers` : "Loading..."}
          description="Transparent BDT membership tiers"
          icon={Check}
        />
        <StatCard
          label="Club Hours Today"
          value={siteConfig.contact.hours.weekdays}
          description="Walk-in tours welcome"
          icon={Clock}
        />
      </section>

      {/* Membership plans */}
      <section id="plans" className="space-y-3">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Membership Plans
          </h2>
          <p className="text-xs text-muted-foreground">
            Compare available tiers before submitting your join request below.
          </p>
        </div>

        {plansLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="h-56 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {(plans ?? []).map((plan) => (
              <Card key={plan.id} className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{plan.name}</CardTitle>
                    <span className="text-base font-semibold tabular-nums text-foreground">
                      {formatCurrency(Number(plan.priceBdt))}
                      <span className="text-xs font-normal text-muted-foreground">
                        /{plan.durationDays}d
                      </span>
                    </span>
                  </div>
                  <CardDescription>
                    Reg. fee: {formatCurrency(Number(plan.registrationFeeBdt))}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-xs text-muted-foreground">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Join Request Form & Status */}
      <JoinRequestSection />

      {/* Gym Info / Contact & Profile Summary */}
      <section
        id="contact"
        className="grid grid-cols-1 gap-4 lg:grid-cols-2"
      >
        <Card>
          <CardHeader>
            <CardTitle>Gym Information &amp; Contact</CardTitle>
            <CardDescription>
              Reach our front desk for facility tours or membership questions.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-muted-foreground">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-foreground" />
              <span>{gymAddress}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-foreground" />
              <span>{gymPhone}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-foreground" />
              <span>{gymEmail}</span>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-foreground" />
              <span>
                Mon–Fri {siteConfig.contact.hours.weekdays} · Sat{" "}
                {siteConfig.contact.hours.saturday} · Sun{" "}
                {siteConfig.contact.hours.sunday}
              </span>
            </p>
          </CardContent>
        </Card>

        <Card id="profile">
          <CardHeader>
            <CardTitle>Profile Settings</CardTitle>
            <CardDescription>
              Authenticated account details.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted-foreground">Name</span>
              <span className="font-medium text-foreground">{user.name}</span>
            </div>
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted-foreground">Email</span>
              <span className="font-medium text-foreground">{user.email}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted-foreground">Role</span>
              <span className="font-medium text-foreground">{user.title}</span>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
