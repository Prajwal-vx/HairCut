import type { LucideIcon } from "lucide-react";
import {
  Home,
  Scissors,
  Sparkles,
  Users,
  Images,
  Info,
  MessageCircle,
  LayoutDashboard,
  PlusCircle,
  UserCircle,
  Search,
  Bell,
  Settings,
  LogOut,
  Menu,
  Star,
  Flame,
  Crown,
  LogIn,
  Compass,
} from "lucide-react";

/**
 * One source of truth for navigation labels and icons. Keeping both in sync
 * across the header, mobile tab bar and menus is what makes the app feel
 * predictable — the same destination always uses the same icon.
 */
export interface AppNavLink {
  href: string;
  label: string;
  shortLabel?: string;
  icon: LucideIcon;
}

export const mainNavLinks: AppNavLink[] = [
  { href: "/", label: "Home", shortLabel: "Home", icon: Home },
  { href: "/explore", label: "Explore", shortLabel: "Explore", icon: Compass },
  { href: "/services", label: "Services", shortLabel: "Services", icon: Scissors },
  { href: "/consultation", label: "Style Diagnostic", shortLabel: "Diagnostic", icon: Sparkles },
  { href: "/stylists", label: "Stylists", shortLabel: "Stylists", icon: Users },
  { href: "/gallery", label: "Gallery", shortLabel: "Gallery", icon: Images },
  { href: "/about", label: "About", shortLabel: "About", icon: Info },
  { href: "/contact", label: "Contact", shortLabel: "Contact", icon: MessageCircle },
];

function navLink(href: string): AppNavLink {
  const link = mainNavLinks.find((item) => item.href === href);
  if (!link) throw new Error(`Missing navigation link: ${href}`);
  return link;
}

/** The five primary destinations shown in the fixed mobile tab bar. */
export const mobileNavLinks: AppNavLink[] = [
  navLink("/"),
  navLink("/services"),
  { href: "/book", label: "Book an appointment", shortLabel: "Book", icon: PlusCircle },
  navLink("/gallery"),
  { href: "/dashboard", label: "My account", shortLabel: "Account", icon: UserCircle },
];

/** Shared action icons so icon-only controls look identical everywhere. */
export const actionIcons = {
  search: Search,
  notifications: Bell,
  dashboard: LayoutDashboard,
  book: PlusCircle,
  account: UserCircle,
  settings: Settings,
  logout: LogOut,
  menu: Menu,
  points: Star,
  streak: Flame,
  owner: Crown,
  signIn: LogIn,
} satisfies Record<string, LucideIcon>;

export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
