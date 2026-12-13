import type { SalonDatabase, Service, Stylist, User } from "../types";

const DEFAULT_STYLISTS: Stylist[] = [
  {
    id: "stylist-1",
    name: "Aarav Sharma",
    bio: "Certified master barber with 8 years crafting razor-sharp skin fades, textured crops, and traditional hot-towel shaves.",
    specialty: "Precision Fades & Classic Barbering",
    photoUrl: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=600&auto=format&fit=crop&q=80",
    rating: 4.9,
    experienceYears: 8,
    active: true,
  },
  {
    id: "stylist-2",
    name: "Priya Shrestha",
    bio: "Internationally trained color artist specializing in dimensional balayage, honey blonde tones, and seamless root melts.",
    specialty: "Luxe Balayage & Creative Color",
    photoUrl: "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=600&auto=format&fit=crop&q=80",
    rating: 5.0,
    experienceYears: 6,
    active: true,
  },
  {
    id: "stylist-3",
    name: "Rohan Thapa",
    bio: "Sculptural stylist famed for precision bobs, wolf cuts, and effortless curtain bang transformations tailored to face shapes.",
    specialty: "Textured Layers & Modern Cuts",
    photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80",
    rating: 4.8,
    experienceYears: 7,
    active: true,
  },
  {
    id: "stylist-4",
    name: "Anita Adhikari",
    bio: "Holistic scalp therapist and spa specialist. Revitalizes dry, stressed hair with Ayurvedic botanicals and steam infusions.",
    specialty: "Scalp Therapy & Organic Treatments",
    photoUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop&q=80",
    rating: 4.9,
    experienceYears: 5,
    active: true,
  },
];

const DEFAULT_SERVICES: Service[] = [
  // Short Cuts
  {
    id: "srv-1",
    name: "Precision Barber Cut",
    category: "Short Cuts",
    price: 450,
    durationMinutes: 30,
    description: "Detailed scissor or clipper taper tailored to hair growth patterns, neck shave, and matte styling paste.",
    image: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=600&auto=format&fit=crop&q=80",
    popular: true,
  },
  {
    id: "srv-2",
    name: "Zero / Skin Fade & Hot Towel",
    category: "Short Cuts",
    price: 600,
    durationMinutes: 45,
    description: "Seamless foil shaver gradient with invigorating eucalyptus hot towel therapy and razor-clean perimeter.",
    image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&auto=format&fit=crop&q=80",
    popular: true,
  },
  {
    id: "srv-3",
    name: "Express Buzz & Sharp Outline",
    category: "Short Cuts",
    price: 350,
    durationMinutes: 20,
    description: "Uniform guard cut with precision hairline lineup, ear clean-up, and cooling aftershave splash.",
    image: "https://images.unsplash.com/photo-1517832606299-7ae9b720a186?w=600&auto=format&fit=crop&q=80",
  },
  // Long Cuts
  {
    id: "srv-4",
    name: "Signature Layered Haircut",
    category: "Long Cuts",
    price: 850,
    durationMinutes: 50,
    description: "Custom sectioning to enhance movement, remove bulk, and frame the collarbone and cheekbones beautifully.",
    image: "https://images.unsplash.com/photo-1560869713-7d0a29430803?w=600&auto=format&fit=crop&q=80",
    popular: true,
  },
  {
    id: "srv-5",
    name: "Editorial French Bob & Bangs",
    category: "Long Cuts",
    price: 800,
    durationMinutes: 45,
    description: "Sharp jawline blunt or textured cut with custom curtain, bottleneck, or micro bangs.",
    image: "https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: "srv-6",
    name: "Complete Restyle & Density Balance",
    category: "Long Cuts",
    price: 1100,
    durationMinutes: 60,
    description: "Major transformation from long to structured length, including consultation, hair wash, and round-brush finish.",
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&auto=format&fit=crop&q=80",
  },
  // Color
  {
    id: "srv-7",
    name: "Full Dimension Balayage",
    category: "Color",
    price: 4500,
    durationMinutes: 120,
    description: "Hand-painted sun-kissed ribbons, root smudge, gloss toner, and bond-protecting Olaplex treatment.",
    image: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=600&auto=format&fit=crop&q=80",
    popular: true,
  },
  {
    id: "srv-8",
    name: "Global Organic Rich Color",
    category: "Color",
    price: 2800,
    durationMinutes: 90,
    description: "Ammonia-free full coverage gloss or depth tint infused with argan oil for long-lasting vibrancy.",
    image: "https://images.unsplash.com/photo-1562322140-8baeececf3df?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: "srv-9",
    name: "Root Conceal & Gloss Finish",
    category: "Color",
    price: 1600,
    durationMinutes: 60,
    description: "Flawless grey coverage or tone matching on up to 2 inches of regrowth with illuminating gloss.",
    image: "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=600&auto=format&fit=crop&q=80",
  },
  // Styling
  {
    id: "srv-10",
    name: "Luxe Moroccan Oil Blowout",
    category: "Styling",
    price: 750,
    durationMinutes: 40,
    description: "Deep cleansing wash, scalp massage, and bouncy volume blow-dry with shine serum.",
    image: "https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?w=600&auto=format&fit=crop&q=80",
  },
  {
    id: "srv-11",
    name: "Formal Updo & Hollywood Waves",
    category: "Styling",
    price: 1400,
    durationMinutes: 60,
    description: "Intricate wedding, graduation, or red-carpet styling with long-wear setting spray and hair pins.",
    image: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=600&auto=format&fit=crop&q=80",
  },
  // Beard Trim
  {
    id: "srv-12",
    name: "Sculpted Beard & Straight-Razor Edge",
    category: "Beard Trim",
    price: 350,
    durationMinutes: 25,
    description: "Length fading, cheekline symmetry, mustache detail, warm lather, and cedarwood conditioning oil.",
    image: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=600&auto=format&fit=crop&q=80",
    popular: true,
  },
  {
    id: "srv-13",
    name: "Royal Hot Towel Shave",
    category: "Beard Trim",
    price: 500,
    durationMinutes: 35,
    description: "Three-stage steaming towel ritual, pre-shave cream, feather razor pass, and cold stone closing.",
    image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&auto=format&fit=crop&q=80",
  },
  // Treatments
  {
    id: "srv-14",
    name: "Keratin Smooth Gloss Treatment",
    category: "Treatments",
    price: 4200,
    durationMinutes: 90,
    description: "Eliminates frizz for up to 12 weeks while retaining natural body, luster, and humidity resistance.",
    image: "https://images.unsplash.com/photo-1560869713-7d0a29430803?w=600&auto=format&fit=crop&q=80",
    popular: true,
  },
  {
    id: "srv-15",
    name: "Ayurvedic Scalp Detox & Steam",
    category: "Treatments",
    price: 1200,
    durationMinutes: 45,
    description: "Brahmi, neem, and tea tree scalp scrub with ultrasonic micro-mist to eliminate dandruff and promote growth.",
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&auto=format&fit=crop&q=80",
  },
];

export const DEFAULT_GALLERY: SalonDatabase["galleryPhotos"] = [];

// NOTE: Default users are seeded with temporary passwords that MUST be changed after first login.
// Accounts must be provisioned through a trusted process; never seed public credentials.
const DEFAULT_USERS: User[] = [];

export function createInitialDatabase(): SalonDatabase {
  return {
    users: DEFAULT_USERS,
    stylists: DEFAULT_STYLISTS,
    services: DEFAULT_SERVICES,
    appointments: [],
    galleryPhotos: DEFAULT_GALLERY,
    notifications: [],
    loyaltyTransactions: [],
  };
}



