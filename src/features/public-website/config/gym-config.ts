import { siteConfig } from "@/config/site";

/**
 * Configurable gym location & Google Maps settings.
 * Note: Coordinates below are demonstration coordinates for preview purposes.
 * Replace with your verified gym address and coordinates or set NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL.
 */
export const gymConfig = {
  name: siteConfig.brandName,
  tagline: siteConfig.brandTagline,
  phone: siteConfig.contact.phone,
  email: siteConfig.contact.email,
  hours: siteConfig.contact.hours,
  location: {
    address: `${siteConfig.contact.address}, ${siteConfig.contact.cityStateZip}`,
    latitude: 23.8103,
    longitude: 90.4125,
    isDemoCoordinates: true,
    googleMapsUrl:
      "https://www.google.com/maps/search/?api=1&query=23.8103,90.4125",
    embedUrl:
      process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL ??
      "https://maps.google.com/maps?q=23.8103,90.4125&z=15&output=embed",
  },
} as const;
