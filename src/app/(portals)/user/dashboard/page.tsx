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
import { JoinRequestSection } from "@/features/portals/user/join-request-section";
import { DEMO_ACCOUNTS } from "@/lib/auth/auth-config";
import { formatCurrency } from "@/lib/utils";
import { MOCK_MEMBERSHIP_PLANS } from "@/mocks/membership-plans";

export default function UserDashboardPage() {
  const user = DEMO_ACCOUNTS.USER.user;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user.name}`}
        description={`Prospective Member Portal · Explore ${siteConfig.brandName} plans and submit a join request.`}
      />

      <section
        aria-label="Account summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <StatCard
          label="Account Status"
          value="Prospective"
          description="Submit a join request to activate membership"
          icon={Sparkles}
        />
        <StatCard
          label="Available Plans"
          value="3 Tiers"
          description="Basic, Standard, and Premium"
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

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {MOCK_MEMBERSHIP_PLANS.map((plan) => (
            <Card key={plan.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{plan.name}</CardTitle>
                  <span className="text-base font-semibold tabular-nums text-foreground">
                    {formatCurrency(plan.monthlyPrice)}
                    <span className="text-xs font-normal text-muted-foreground">
                      /mo
                    </span>
                  </span>
                </div>
                <CardDescription>{plan.durationLabel}</CardDescription>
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
            <CardTitle>Gym Information & Contact</CardTitle>
            <CardDescription>
              Reach our front desk for facility tours or membership questions.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-muted-foreground">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-foreground" />
              <span>
                {siteConfig.contact.address}, {siteConfig.contact.cityStateZip}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-foreground" />
              <span>{siteConfig.contact.phone}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-foreground" />
              <span>{siteConfig.contact.email}</span>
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
              Demo account details (editable once connected to backend).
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
