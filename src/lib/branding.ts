import { publicConfig } from "@/config/public";

export const salonBrand = {
  name: "Uptown Hair",
  location: "Birtamode, Nepal",
  instagramUrl: "https://www.instagram.com/uptownhsalon/",
  instagramHandle: "@uptownhsalon",
  contactEmail: publicConfig.contactEmail,
  phone: "+9779801234567",
  phoneDisplay: "+977 980-1234567",
  // Public static asset, available at this path in development and production.
  logoSrc: "/salon-logo.jpg",
  // One canonical destination so every "directions" link agrees.
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Bhadrapur+Bus+Stand+Birtamode+Nepal",
};

/** Shared opening hours. Rendered by both the contact page and the footer. */
export const salonHours = [
  { days: "Monday – Friday", hours: "9:00 AM – 8:00 PM", tone: "normal" },
  { days: "Saturday – Sunday", hours: "8:00 AM – 9:00 PM", tone: "normal" },
  { days: "Public Holidays", hours: "10:00 AM – 6:00 PM", tone: "holiday" },
] as const;

export const salonHoursSummary = "Daily: 9 AM – 8 PM (extended hours on weekends)";
