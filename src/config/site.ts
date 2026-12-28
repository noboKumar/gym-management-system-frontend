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
  currency: "BDT";
  logoUrl?: string;
  cardAccentColor: string;
  heroHeadline: string;
  heroSubheadline: string;
  contact: GymContactInfo;
}

/**
 * Centralized gym branding & public website configuration (Bangladesh Market).
 * Structured so future multi-tenant resolution can hydrate these values per gym.
 */
export const siteConfig: TenantThemeConfig = {
  brandName: "IRON HOUSE FITNESS",
  shortName: "Iron House",
  brandTagline: "Strength & Conditioning Club · Dhaka",
  tenantSlug: "iron-house-fitness-bd",
  supportEmail: "hello@ironhousefitness.bd",
  currency: "BDT",
  cardAccentColor: "#84cc16",
  heroHeadline: "BUILD YOUR STRONGER SELF.",
  heroSubheadline:
    "Train smarter. Get stronger. Become the best version of yourself with expert coaching and a community that pushes you forward.",
  contact: {
    address: "House 42, Road 11, Banani",
    cityStateZip: "Dhaka 1213, Bangladesh",
    phone: "01712-345678",
    email: "hello@ironhousefitness.bd",
    hours: {
      weekdays: "6:00 AM - 11:00 PM",
      saturday: "6:00 AM - 11:00 PM",
      sunday: "7:00 AM - 10:00 PM",
    },
  },
};
