"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "@/components/motion/FadeIn";
import {
  ArrowRight,
  Calendar,
  Clipboard,
  Clock,
  Compass,
  FileText,
  Images,
  Info,
  LayoutDashboard,
  MapPin,
  Phone,
  Scissors,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import PublicPageChrome from "@/components/layout/PublicPageChrome";
import { LoadingGrid } from "@/components/ui/LoadingGrid";
import { PhotoLightbox } from "@/components/ui/PhotoLightbox";
import { PageHeader } from "@/components/ui/PageHeader";
import { blurPlaceholder, imageSizes } from "@/lib/images";
import { salonBrand } from "@/lib/branding";
import { formatCurrency } from "@/lib/utils";
import { salonService } from "@/services/salonService";
import type { GalleryPhoto, Service, Stylist } from "@/lib/types";

interface ExploreFeature {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

const features: ExploreFeature[] = [
  {
    title: "Book an appointment",
    description:
      "Choose a service, pick a stylist or any available stylist, then select a date and time. The salon reviews and confirms your request.",
    href: "/book",
    icon: Calendar,
    badge: "No sign-in to start",
  },
  {
    title: "Services & pricing",
    description:
      "See every cut, colour, styling, beard, and treatment service with its real NPR price and how long it takes.",
    href: "/services",
    icon: Scissors,
  },
  {
    title: "Meet the stylists",
    description:
      "Meet the Uptown team, read their specialties, and book directly with the person you trust.",
    href: "/stylists",
    icon: Users,
  },
  {
    title: "Photo gallery",
    description:
      "Browse real salon work and transformations. Open any photo to see it larger and move through the lookbook.",
    href: "/gallery",
    icon: Images,
  },
  {
    title: "Style diagnostic",
    description:
      "Answer four quick questions about your look, face shape, hair texture, and goal. Get a service and stylist match you can book.",
    href: "/consultation",
    icon: Sparkles,
  },
  {
    title: "Discover your style",
    description:
      "Not sure what you want? Add a reference photo and a few preferences, then get style directions you can copy or share.",
    href: "/discover",
    icon: Compass,
  },
  {
    title: "Hair Passport",
    description:
      "Save your hair details, preferred cut, texture, and maintenance level so the team can understand your hair faster at every visit.",
    href: "/passport",
    icon: FileText,
    badge: "Sign-in",
  },
  {
    title: "Style DNA",
    description:
      "See your style preferences as simple scores. Recompute them from your Hair Passport whenever your preferences change.",
    href: "/style-dna",
    icon: Star,
    badge: "Sign-in",
  },
  {
    title: "Barber Brief",
    description:
      "Turn your details into clear instructions for your stylist. Copy, download, or share the brief before your appointment.",
    href: "/barber-brief",
    icon: Clipboard,
    badge: "Sign-in",
  },
  {
    title: "My dashboard",
    description:
      "Track appointments and notifications, edit your profile, copy your referral code, and follow your loyalty points and visit streak.",
    href: "/dashboard",
    icon: LayoutDashboard,
    badge: "Sign-in",
  },
  {
    title: "Contact & directions",
    description:
      "Find us at Ratan Complex in Birtamode, call the salon, or open the map for directions.",
    href: "/contact",
    icon: MapPin,
  },
  {
    title: "Staff portal",
    description:
      "Owner and admin accounts manage appointments, gallery photos, and salon statistics. A staff role is required to open it.",
    href: "/admin",
    icon: ShieldCheck,
    badge: "Staff only",
  },
];

type LoadErrors = {
  services: boolean;
  stylists: boolean;
  gallery: boolean;
};

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#b41429]">
          {eyebrow}
        </p>
        <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
          {title}
        </h2>
        <p className="mt-3 text-sm leading-7 text-[#b7aa9c]">{description}</p>
      </div>
      {action}
    </div>
  );
}

function SectionMessage({
  title,
  message,
  onRetry,
  error = false,
}: {
  title: string;
  message: string;
  onRetry?: () => void;
  error?: boolean;
}) {
  return (
    <div
      role={error ? "alert" : "status"}
      className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-lg border border-[#ded5c8] bg-white px-6 py-12 text-center"
    >
      <p className="text-lg font-semibold text-[#2c2823]">{title}</p>
      <p className="text-sm leading-6 text-[#645b50]">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="min-h-11 rounded-lg bg-[#b41429] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#8e1022]"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export default function ExploreContent() {
  const [services, setServices] = useState<Service[]>([]);
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<LoadErrors>({
    services: false,
    stylists: false,
    gallery: false,
  });
  const [reloadKey, setReloadKey] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const retry = useCallback(() => {
    setLoading(true);
    setErrors({ services: false, stylists: false, gallery: false });
    setReloadKey((key) => key + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadGallery = () =>
      fetch("/api/gallery", { credentials: "include" }).then((response) => {
        if (!response.ok) throw new Error("Gallery could not be loaded.");
        return response.json() as Promise<{ photos?: GalleryPhoto[] }>;
      });

    const load = async () => {
      const [serviceResult, stylistResult, galleryResult] =
        await Promise.allSettled([
          salonService.getServices(),
          salonService.getStylists(),
          loadGallery(),
        ]);

      if (cancelled) return;

      if (serviceResult.status === "fulfilled") {
        setServices(Array.isArray(serviceResult.value.services) ? serviceResult.value.services : []);
      } else {
        setErrors((current) => ({ ...current, services: true }));
      }

      if (stylistResult.status === "fulfilled") {
        setStylists(Array.isArray(stylistResult.value.stylists) ? stylistResult.value.stylists : []);
      } else {
        setErrors((current) => ({ ...current, stylists: true }));
      }

      if (galleryResult.status === "fulfilled") {
        const loaded = Array.isArray(galleryResult.value.photos) ? galleryResult.value.photos : [];
        setPhotos(loaded);
      } else {
        setErrors((current) => ({ ...current, gallery: true }));
      }

      setLoading(false);
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const activeStylists = useMemo(
    () => stylists.filter((stylist) => stylist.active),
    [stylists]
  );
  const featuredServices = useMemo(() => {
    const highlighted = services.filter((service) => service.popular);
    return (highlighted.length > 0 ? highlighted : services).slice(0, 3);
  }, [services]);
  const featuredStylists = useMemo(() => activeStylists.slice(0, 4), [activeStylists]);
  const featuredPhotos = useMemo(
    () =>
      [...photos]
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
        .slice(0, 6),
    [photos]
  );

  const serviceCount = loading ? "…" : errors.services ? "–" : String(services.length);
  const stylistCount = loading ? "…" : errors.stylists ? "–" : String(activeStylists.length);

  const journey = [
    {
      title: "Explore the real menu",
      body: `${serviceCount} services with clear prices and durations, so you know what to expect before you arrive.`,
      href: "/services",
      link: "See services",
    },
    {
      title: "Choose your person and slot",
      body: `${stylistCount} active stylists, live busy times, and a four-step booking flow that remembers your draft.`,
      href: "/book",
      link: "Start booking",
    },
    {
      title: "Save your style details",
      body: "Hair Passport feeds your Style DNA and Barber Brief, so the team understands what you like.",
      href: "/passport",
      link: "Create passport",
    },
    {
      title: "Visit and keep track",
      body: "Your dashboard keeps appointments, notifications, loyalty points, and your visit streak together.",
      href: "/dashboard",
      link: "Open dashboard",
    },
  ];

  return (
    <PublicPageChrome>

      <main id="main-content" className="min-h-screen pb-24 lg:pb-0">
        <PageHeader
          eyebrow="Explore Uptown Hair"
          title="See everything in one place"
          description="A visual guide to the real services, stylists, photos, and style tools in the Uptown Hair app. Every photo and price below comes from the live salon data."
        >
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="#photo-tour"
              className="inline-flex min-h-11 items-center rounded-lg bg-[#d7192d] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#a30e21]"
            >
              See real photos
            </Link>
            <Link
              href="#bookable-services"
              className="inline-flex min-h-11 items-center rounded-lg border border-[#51483e] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#d7192d]"
            >
              Browse bookable services
            </Link>
          </div>
        </PageHeader>

        <section className="page-shell py-16 sm:py-20">
          <FadeIn>
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#ff5263]">
                What&apos;s included
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
                Pick the part you need right now
              </h2>
              <p className="mt-4 text-sm leading-7 text-[#b7aa9c]">
                You do not have to learn the whole app at once. These cards explain
                what each page is for and where it takes you.
              </p>
            </div>
          </FadeIn>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <FadeIn key={feature.href} delay={Math.min(index, 6) * 0.04}>
                  <Link
                    href={feature.href}
                    className="flex h-full flex-col rounded-lg border border-[#ded5c8] bg-white p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#ded5c8] bg-[#f7f3ec] text-[#b41429]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      {feature.badge && (
                        <span className="rounded-full border border-[#ded5c8] px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-[#645b50]">
                          {feature.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-[#2c2823]">
                      {feature.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-6 text-[#645b50]">
                      {feature.description}
                    </p>
                    <span className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#b41429]">
                      Open {feature.title} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </Link>
                </FadeIn>
              );
            })}
          </div>
        </section>

        <section className="border-y border-[#26231f] bg-[#141312] py-16 sm:py-20">
          <div className="page-shell">
            <SectionHeading
              eyebrow="How it works"
              title="From first look to your next visit"
              description="The app follows the same path a salon visit does: explore, choose, prepare, and come back."
            />
            <ol className="mt-10 grid gap-6 md:grid-cols-4">
              {journey.map((item, index) => (
                <li
                  key={item.title}
                  className="rounded-lg border border-[#ded5c8] bg-white p-5"
                >
                  <span className="font-display text-3xl font-bold text-[#b41429]">
                    0{index + 1}
                  </span>
                  <h3 className="mt-3 font-semibold text-[#2c2823]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#645b50]">{item.body}</p>
                  <Link
                    href={item.href}
                    className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#ff5263] hover:underline"
                  >
                    {item.link} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="photo-tour" className="page-shell scroll-mt-24 py-16 sm:py-20">
          <SectionHeading
            eyebrow="Photo tour"
            title="See real Uptown Hair work"
            description="These are live lookbook photos from the salon. Open any image for a larger view and use the arrows to keep browsing."
            action={
              <Link
                href="/gallery"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#51483e] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#d7192d] hover:text-[#ff5263]"
              >
                Open full gallery <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />
          <p className="mt-4 text-xs text-[#8f8579]">
            Click a photo to enlarge it. Arrow keys move between photos and Esc closes the viewer.
          </p>

          <div className="mt-8">
            {loading ? (
              <LoadingGrid count={6} columns="gallery" label="Loading gallery photos" />
            ) : errors.gallery ? (
              <SectionMessage
                error
                title="The lookbook is temporarily unavailable"
                message="Please try again. You can still view all salon information on this page."
                onRetry={retry}
              />
            ) : featuredPhotos.length === 0 ? (
              <SectionMessage
                title="No photos have been added yet"
                message="Please check back soon or ask the salon to share a few examples."
              />
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {featuredPhotos.map((photo, index) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setLightboxIndex(index)}
                    aria-label={`View photo: ${photo.caption}`}
                    className="dark-panel group relative aspect-square overflow-hidden rounded-lg border border-[#ded5c8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b41429]"
                  >
                    <Image
                      src={photo.imageUrl}
                      alt={photo.caption}
                      fill
                      sizes={imageSizes.card}
                      {...blurPlaceholder}
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span
                      className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"
                      aria-hidden="true"
                    />
                    <span
                      className="absolute bottom-0 left-0 right-0 p-3 text-left text-xs leading-tight text-white"
                      aria-hidden="true"
                    >
                      <span className="mb-1 inline-block rounded-full border border-[#d7192d]/30 bg-[#d7192d]/20 px-2 py-0.5 text-[10px] text-[#ff5263]">
                        {photo.category}
                      </span>
                      <span className="line-clamp-2 block">{photo.caption}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        <section id="bookable-services" className="border-y border-[#26231f] bg-[#141312] py-16 sm:py-20">
          <div className="page-shell scroll-mt-24">
            <SectionHeading
              eyebrow="Bookable services"
              title="A few real services you can book"
              description="Every card opens the booking flow with that service already selected. Full prices and durations are on the services page."
              action={
                <Link
                  href="/services"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#51483e] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#d7192d] hover:text-[#ff5263]"
                >
                  All services <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />

            <div className="mt-8">
              {loading ? (
                <LoadingGrid count={3} label="Loading featured services" />
              ) : errors.services ? (
                <SectionMessage
                  error
                  title="Services are temporarily unavailable"
                  message="Please try again, or call the salon to book by phone."
                  onRetry={retry}
                />
              ) : featuredServices.length === 0 ? (
                <SectionMessage
                  title="No services are listed right now"
                  message="Please check back soon or contact the salon directly."
                />
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {featuredServices.map((service) => (
                    <Link
                      key={service.id}
                      href={`/book?service=${service.id}`}
                      className="group flex h-full flex-col overflow-hidden rounded-lg border border-[#ded5c8] bg-white"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <Image
                          src={service.image}
                          alt={service.name}
                          fill
                          sizes={imageSizes.card}
                          {...blurPlaceholder}
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full border border-[#ded5c8] bg-[#f7f3ec] px-2.5 py-0.5 text-xs text-[#b41429]">
                            {service.category}
                          </span>
                          {service.popular && (
                            <span className="text-xs font-bold uppercase tracking-wide text-[#b41429]">
                              Popular
                            </span>
                          )}
                        </div>
                        <h3 className="mt-3 font-semibold text-[#2c2823]">{service.name}</h3>
                        <p className="mt-2 flex-1 text-sm leading-6 text-[#645b50]">
                          {service.description}
                        </p>
                        <div className="mt-5 flex items-end justify-between border-t border-[#ded5c8] pt-4">
                          <div>
                            <p className="text-lg font-bold text-[#b41429]">
                              {formatCurrency(service.price)}
                            </p>
                            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#645b50]">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              {service.durationMinutes} min
                            </p>
                          </div>
                          <span className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#2c2823]">
                            Book <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="page-shell py-16 sm:py-20">
          <SectionHeading
            eyebrow="The team"
            title="The people behind the chair"
            description="Choose a stylist by specialty, or leave the choice open when you book. These are the live active team profiles."
            action={
              <Link
                href="/stylists"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#51483e] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#d7192d] hover:text-[#ff5263]"
              >
                Meet the team <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          <div className="mt-8">
            {loading ? (
              <LoadingGrid count={4} columns="stylist" label="Loading stylists" />
            ) : errors.stylists ? (
              <SectionMessage
                error
                title="We couldn't load the team"
                message="Please try again. You can still book with any available stylist."
                onRetry={retry}
              />
            ) : featuredStylists.length === 0 ? (
              <SectionMessage
                title="Team details are being updated"
                message="Please check back soon, or book with any available stylist."
              />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {featuredStylists.map((stylist) => (
                  <Link
                    key={stylist.id}
                    href={`/book?stylist=${stylist.id}`}
                    className="group overflow-hidden rounded-lg border border-[#ded5c8] bg-white text-center"
                  >
                    <div className="dark-panel relative aspect-[3/4] overflow-hidden">
                      <Image
                        src={stylist.photoUrl}
                        alt={stylist.name}
                        fill
                        sizes={imageSizes.portrait}
                        {...blurPlaceholder}
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span
                        className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"
                        aria-hidden="true"
                      />
                      <span className="absolute bottom-4 left-4 right-4 text-left" aria-hidden="true">
                        <span className="block font-display text-lg font-bold text-white">
                          {stylist.name}
                        </span>
                        <span className="block text-xs text-[#ff5263]">
                          {stylist.specialty}
                        </span>
                      </span>
                    </div>
                    <div className="p-4">
                      <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#ff5263]">
                        <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        {stylist.rating} · {stylist.experienceYears} years
                      </p>
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#645b50]">
                        {stylist.bio}
                      </p>
                      <span className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#2c2823]">
                        Book with {stylist.name.split(" ")[0]}{" "}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="border-t border-[#26231f] bg-[#0a0908] py-14">
          <div className="page-shell grid gap-6 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#ff5263]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-white">Find us</p>
                <p className="mt-1 text-sm leading-6 text-[#a99c8e]">
                  Ratan Complex, Bhadrapur Bus Stand, Birtamode, Jhapa, Nepal
                </p>
                <a
                  href={salonBrand.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#ff5263] hover:underline"
                >
                  Open directions <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#ff5263]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-white">Call the salon</p>
                <a
                  href={`tel:${salonBrand.phone}`}
                  className="mt-1 inline-flex min-h-11 items-center text-sm text-[#a99c8e] hover:text-[#ff5263]"
                >
                  {salonBrand.phoneDisplay}
                </a>
                <p className="mt-1 text-xs text-[#8f8579]">
                  Hours may vary on special occasions.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Compass className="mt-0.5 h-5 w-5 shrink-0 text-[#ff5263]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-white">Need more help?</p>
                <p className="mt-1 text-sm leading-6 text-[#a99c8e]">
                  The contact page has the full address, hours, phone, email, and a message form.
                </p>
                <Link
                  href="/contact"
                  className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#ff5263] hover:underline"
                >
                  Contact us <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-[#26231f] bg-[#141312] py-14">
          <div className="page-shell">
            <SectionHeading
              eyebrow="Good to know"
              title="The information behind the app"
              description="These pages explain who we are, how your information is handled, and the rules for using the salon app."
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "About Uptown Hair",
                  href: "/about",
                  icon: Info,
                  description: "Our story, our Birtamode location, and the people behind the salon.",
                },
                {
                  title: "Privacy policy",
                  href: "/privacy",
                  icon: ShieldCheck,
                  description: "What data the app collects, why it is used, and the choices you have.",
                },
                {
                  title: "Terms of use",
                  href: "/terms",
                  icon: FileText,
                  description: "The simple rules for bookings, accounts, loyalty points, and site use.",
                },
                {
                  title: "Data declaration",
                  href: "/data-declaration",
                  icon: Clipboard,
                  description: "A clear record of the information used by this salon application.",
                },
              ].map(({ title, href, icon: Icon, description }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex h-full flex-col rounded-lg border border-[#ded5c8] bg-white p-5"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#ded5c8] bg-[#f7f3ec] text-[#b41429]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-semibold text-[#2c2823]">{title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-[#645b50]">
                    {description}
                  </p>
                  <span className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#b41429]">
                    Read more <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="page-shell py-16 text-center sm:py-20">
          <div className="rounded-lg border border-[#ded5c8] bg-white p-8">
            <h2 className="font-display text-2xl font-bold text-[#2c2823] sm:text-3xl">
              Ready to turn what you saw into your next look?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[#645b50]">
              Start with a service, explore your style tools, or check with the
              salon first. Everything is one click away.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/book"
                className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#b41429] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#8e1022]"
              >
                Book an appointment <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/consultation"
                className="inline-flex min-h-12 items-center rounded-lg border border-[#ded5c8] px-7 text-sm font-semibold text-[#2c2823] transition-colors hover:border-[#b41429] hover:text-[#b41429]"
              >
                Find my style
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PhotoLightbox
        photos={featuredPhotos}
        activeIndex={lightboxIndex}
        onIndexChange={setLightboxIndex}
        onClose={closeLightbox}
      />
    </PublicPageChrome>
  );
}
