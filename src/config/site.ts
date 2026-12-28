export interface GymContactInfo {
  address: string;
  cityStateZip: string;
  phone: string;
  email: string;
  hours: {
    weekdays: string;
    saturday: string;
    sunday: string;
  };
}

export interface TenantThemeConfig {
  brandName: string;
  shortName: string;
  brandTagline: string;
  tenantSlug: string;
  supportEmail: string;
  currency: string;
  heroHeadline: string;
  heroSubheadline: string;
  contact: GymContactInfo;
}

/**
 * Centralized gym branding & public website configuration.
 * Structured so future multi-tenant resolution can hydrate these values per gym.
 */
export const siteConfig: TenantThemeConfig = {
  brandName: "IRON HOUSE FITNESS",
  shortName: "Iron House",
  brandTagline: "Strength & Conditioning Club",
  tenantSlug: "iron-house-fitness",
  supportEmail: "hello@ironhousefitness.example",
  currency: "USD",
  heroHeadline: "BUILD YOUR STRONGER SELF.",
  heroSubheadline:
    "Train smarter. Get stronger. Become the best version of yourself with expert coaching and a community that pushes you forward.",
  contact: {
    address: "742 Mercer Industrial Way, Suite 100",
    cityStateZip: "Austin, TX 78704",
    phone: "(512) 555-0194",
    email: "hello@ironhousefitness.example",
    hours: {
      weekdays: "5:00 AM - 11:00 PM",
      saturday: "6:00 AM - 9:00 PM",
      sunday: "7:00 AM - 7:00 PM",
    },
  },
};
