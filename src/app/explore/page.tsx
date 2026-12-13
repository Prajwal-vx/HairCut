import type { Metadata } from "next";
import ExploreContent from "@/components/explore/ExploreContent";

export const metadata: Metadata = {
  title: "Explore Uptown Hair",
  description:
    "A visual guide to Uptown Hair: see real salon photos, services, stylists, booking, Hair Passport, Style DNA, Barber Brief, style tools, and your dashboard.",
  alternates: { canonical: "/explore" },
};

export default function ExplorePage() {
  return <ExploreContent />;
}
