"use client";
import { useState, useEffect, useSyncExternalStore, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Menu,
  X,
  Scissors,
  Bell,
  ChevronDown,
  Moon,
  Sun,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationContext";
import { salonBrand } from "@/lib/branding";
import {
  actionIcons,
  isActivePath,
  mainNavLinks,
} from "@/components/layout/navigation";

export default function Navbar({ showAnnouncement = false }: { showAnnouncement?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const lightMode = useSyncExternalStore((onChange) => { window.addEventListener("uptown-theme-change", onChange); return () => window.removeEventListener("uptown-theme-change", onChange); }, () => localStorage.getItem("uptown-theme") === "light", () => false);
  const { user, logout } = useAuth();
  const { notifications, unreadCount } = useNotifications();

  // The main navigation is identical on every page. Users rely on muscle
  // memory; hiding a destination on the home page breaks that expectation.
  const visibleNavLinks = mainNavLinks;

  useEffect(() => {
    let frame = 0;
    const handler = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 20);
        frame = 0;
      });
    };
    window.addEventListener("scroll", handler);
    return () => {
      window.removeEventListener("scroll", handler);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
  useEffect(() => {
    const closeMenus = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (isOpen) menuButtonRef.current?.focus();
        setIsOpen(false);
        setUserMenuOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", closeMenus);
    return () => window.removeEventListener("keydown", closeMenus);
  }, [isOpen]);
  useEffect(() => {
    document.documentElement.dataset.theme = lightMode ? "light" : "dark";
  }, [lightMode]);

  const toggleTheme = () => {
    const next = !lightMode;
    document.documentElement.dataset.theme = next ? "light" : "dark";
    localStorage.setItem("uptown-theme", next ? "light" : "dark");
    window.dispatchEvent(new Event("uptown-theme-change"));
  };

  const openSearch = () => {
    setIsOpen(false);
    window.dispatchEvent(new Event("uptown:open-search"));
  };

  const closeAll = () => {
    setUserMenuOpen(false);
    setNotifOpen(false);
  };

  const SearchIcon = actionIcons.search;
  const DashboardIcon = actionIcons.dashboard;
  const BookIcon = actionIcons.book;
  const AccountIcon = actionIcons.account;
  const SettingsIcon = actionIcons.settings;
  const LogoutIcon = actionIcons.logout;
  const StarIcon = actionIcons.points;
  const FlameIcon = actionIcons.streak;
  const CrownIcon = actionIcons.owner;
  const SignInIcon = actionIcons.signIn;

  const notificationList = (
    <>
      <div className="border-b border-[#2e2b26] px-4 py-3">
        <p className="text-sm font-semibold text-white">Notifications</p>
      </div>
      <div className="max-h-72 overflow-y-auto">
        {notifications.length === 0 ? (
          <p className="p-4 text-sm text-[#b7aa9c]">No notifications yet.</p>
        ) : (
          notifications.slice(0, 6).map((n) => (
            <div key={n.id} className={`border-b border-[#2e2b26]/50 px-4 py-3 transition-colors hover:bg-[#2e2b26]/30 ${n.status !== "read" ? "bg-[#c5a880]/5" : ""}`}>
              {n.type === "35_day_reminder" && (
                <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-[#c86d51]/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#e39378]">
                  <Scissors className="h-3 w-3" aria-hidden="true" /> Time for a Trim
                </span>
              )}
              {(n.type === "booking_request" || n.type === "booking_request_received") && (
                <span className="mb-1 inline-block rounded-full border border-amber-700/40 bg-amber-950/50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
                  {n.type === "booking_request" ? "New booking request" : "Awaiting confirmation"}
                </span>
              )}
              {n.type === "booking_request_cancelled" && (
                <span className="mb-1 inline-block rounded-full bg-[#2e2b26] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#b7aa9c]">Request cancelled</span>
              )}
              {n.type === "booking_confirmed" && (
                <span className="mb-1 inline-block rounded-full bg-[#c5a880]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#dfc8a8]">Appointment confirmed</span>
              )}
              {n.type === "booking_declined" && (
                <span className="mb-1 inline-block rounded-full bg-red-950/50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-red-300">Appointment update</span>
              )}
              <p className="text-xs leading-relaxed text-[#f3efe6]">{n.message}</p>
              <p className="mt-1 text-[10px] text-[#b7aa9c]">{new Date(n.sentAt).toLocaleDateString()}</p>
            </div>
          ))
        )}
      </div>
      {notifications.length > 0 && (
        <Link
          href="/dashboard"
          onClick={() => { setNotifOpen(false); closeAll(); }}
          className="block px-4 py-3 text-center text-xs font-medium text-[#dfc8a8] transition-colors hover:bg-[#2e2b26]/30"
        >
          View all in Dashboard →
        </Link>
      )}
    </>
  );

  return (
    <>
      {showAnnouncement && (
        <div className="fixed inset-x-0 top-0 z-[60] h-9 border-b border-[#c5a880]/20 bg-[#17130f]/95 px-4 backdrop-blur-md">
          <div className="mx-auto flex h-full max-w-7xl items-center justify-center gap-3 sm:justify-between">
            <p className="hidden text-xs font-medium tracking-wide text-[#b7aa9c] sm:block">A little time for yourself, right here in Birtamode</p>
            <span className="text-xs font-medium tracking-wide text-[#b7aa9c] sm:hidden">Your style, your way · Birtamode</span>
            <Link href="/book" className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.1em] text-[#dfc8a8] transition-colors hover:text-white">
              Book your visit <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      )}
      <motion.header
        initial={reduceMotion ? false : { y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed ${showAnnouncement ? "top-9" : "top-0"} left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[#0d0c0b]/95 backdrop-blur-xl border-b border-[#2e2b26]"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo always returns home */}
            <Link href="/" aria-label={`${salonBrand.name} home`} title="Uptown Hair home" className="flex items-center gap-3 rounded-lg group">
              <div className="relative w-10 h-10 rounded-full overflow-hidden border border-[#c5a880]/60 bg-[#c5a880] transform group-hover:rotate-3 transition-transform duration-300 shadow-lg shadow-black/20">
                <Image src={salonBrand.logoSrc} alt={`${salonBrand.name} logo`} width={40} height={40} className="w-full h-full object-cover" />
              </div>
              <div>
                <span className="block max-w-[10.5rem] truncate whitespace-nowrap font-display text-base font-semibold leading-tight tracking-wide text-white sm:max-w-none sm:text-lg">
                  {showAnnouncement ? "Uptown Hair" : salonBrand.name}
                </span>
                <p className="hidden text-xs tracking-wide text-[#c5a880] sm:block">{salonBrand.location}</p>
              </div>
            </Link>

            {/* Desktop nav — icon + label, active page highlighted */}
            <nav aria-label="Main navigation" className="hidden xl:flex items-center gap-0.5 2xl:gap-2">
              {visibleNavLinks.map((link) => {
                const Icon = link.icon;
                const active = isActivePath(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    title={link.label}
                    className={`group relative inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium transition-colors hover:bg-white/5 hover:text-[#dfc8a8] aria-[current=page]:bg-[#c5a880]/10 aria-[current=page]:text-[#dfc8a8] 2xl:gap-2 2xl:px-3.5 2xl:text-sm`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 transition-colors ${active ? "text-[#dfc8a8]" : "text-[#b7aa9c] group-hover:text-[#dfc8a8]"}`} aria-hidden="true" />
                    <span>{link.label}</span>
                    <span aria-hidden="true" className={`absolute inset-x-2.5 -bottom-1 h-0.5 origin-left rounded-full bg-[#c5a880] transition-transform duration-200 ${active ? "scale-x-100" : "scale-x-0"}`} />
                  </Link>
                );
              })}
            </nav>

            {/* Right side actions */}
            <div className="hidden xl:flex items-center gap-1.5 2xl:gap-3">
              <button type="button" onClick={openSearch} aria-label="Search site" title="Search site (Ctrl K)" className="flex h-11 min-h-11 items-center justify-center gap-2 rounded-lg border border-[#2e2b26] px-3 py-2 text-[#b7aa9c] transition-colors hover:border-[#c5a880] hover:text-[#dfc8a8] 2xl:w-auto"><SearchIcon className="h-4 w-4" /><span className="hidden text-xs 2xl:inline">Search</span><kbd className="hidden rounded border border-[#2e2b26] px-1 text-[10px] 2xl:inline">?K</kbd></button>
              <button type="button" onClick={toggleTheme} aria-label={lightMode ? "Switch to dark mode" : "Switch to light mode"} title={lightMode ? "Switch to dark mode" : "Switch to light mode"} className="flex h-11 w-11 items-center justify-center rounded-full border border-[#2e2b26] text-[#b7aa9c] transition-colors hover:border-[#c5a880] hover:text-[#dfc8a8]">{lightMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}</button>
              {user ? (
                <>
                  {/* Notification bell */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setNotifOpen(!notifOpen)}
                      aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
                      title="Notifications"
                      aria-expanded={notifOpen}
                      aria-haspopup="true"
                      className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#2e2b26] text-[#b7aa9c] transition-colors hover:border-[#c5a880] hover:text-[#dfc8a8]"
                    >
                      <Bell className="h-4 w-4" />
                      {unreadCount > 0 && (
                        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c86d51] px-1 text-[10px] font-bold text-white">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                    <AnimatePresence>
                      {notifOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          className="absolute right-0 top-12 w-80 overflow-hidden rounded-xl border border-[#2e2b26] bg-[#1a1816] shadow-2xl"
                        >
                          {notificationList}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Account menu */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setUserMenuOpen(!userMenuOpen)}
                      aria-label="Open account menu"
                      title="Account menu"
                      aria-expanded={userMenuOpen}
                      aria-haspopup="true"
                      className="flex min-h-11 items-center gap-2 rounded-full border border-[#2e2b26] py-1.5 pl-2 pr-2 transition-colors hover:border-[#c5a880] 2xl:pr-3"
                    >
                      <div className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-[#c5a880]">
                        {user.profilePhotoUrl ? (
                          <Image src={user.profilePhotoUrl} alt={`${user.fullName} profile photo`} width={28} height={28} unoptimized className="h-full w-full object-cover" />
                        ) : (
                          <AccountIcon className="h-4 w-4 text-[#141312]" />
                        )}
                      </div>
                      <span className="hidden text-sm font-medium text-[#f3efe6] 2xl:inline">{user.fullName.split(" ")[0]}</span>
                      {user.styleStreak > 0 && (
                        <span className="hidden items-center gap-0.5 text-xs text-[#e39378] 2xl:inline-flex" title={`${user.styleStreak} visit streak`}>
                          <FlameIcon className="h-3.5 w-3.5" aria-hidden="true" /> {user.styleStreak}
                        </span>
                      )}
                      <ChevronDown className="h-3 w-3 text-[#b7aa9c]" />
                    </button>
                    <AnimatePresence>
                      {userMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          className="absolute right-0 top-12 w-60 overflow-hidden rounded-xl border border-[#2e2b26] bg-[#1a1816] shadow-2xl"
                        >
                          <div className="border-b border-[#2e2b26] px-4 py-3">
                            <p className="truncate text-sm font-semibold text-white">{user.fullName}</p>
                            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#dfc8a8]">
                              <StarIcon className="h-3.5 w-3.5" aria-hidden="true" /> {user.loyaltyPoints} points
                            </p>
                          </div>
                          <Link href="/dashboard" title="My dashboard" className="flex min-h-11 items-center gap-3 px-4 text-sm text-[#e0d8cd] transition-colors hover:bg-[#2e2b26]/40 hover:text-white" onClick={() => setUserMenuOpen(false)}>
                            <DashboardIcon className="h-4 w-4 text-[#c5a880]" aria-hidden="true" /> My Dashboard
                          </Link>
                          <Link href="/book" title="Book an appointment" className="flex min-h-11 items-center gap-3 px-4 text-sm text-[#e0d8cd] transition-colors hover:bg-[#2e2b26]/40 hover:text-white" onClick={() => setUserMenuOpen(false)}>
                            <BookIcon className="h-4 w-4 text-[#c5a880]" aria-hidden="true" /> Book Appointment
                          </Link>
                          {(user.role === "ADMIN" || user.role === "OWNER") && (
                            <Link href="/admin" title="Salon admin portal" className="flex min-h-11 items-center gap-3 px-4 text-sm text-[#dfc8a8] transition-colors hover:bg-[#2e2b26]/40" onClick={() => setUserMenuOpen(false)}>
                              {user.role === "OWNER" ? <CrownIcon className="h-4 w-4" aria-hidden="true" /> : <SettingsIcon className="h-4 w-4" aria-hidden="true" />}
                              {user.role === "OWNER" ? "Owner Studio" : "Admin Panel"}
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={async () => { setUserMenuOpen(false); await logout(); router.push("/auth"); }}
                            className="flex min-h-11 w-full items-center gap-3 border-t border-[#2e2b26] px-4 text-sm text-[#e39378] transition-colors hover:bg-[#2e2b26]/40"
                          >
                            <LogoutIcon className="h-4 w-4" aria-hidden="true" /> Sign Out
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                <Link href="/auth" title="Sign in" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#f3efe6] transition-colors hover:text-[#dfc8a8]">
                  <SignInIcon className="h-4 w-4" aria-hidden="true" /> Sign In
                </Link>
              )}

              <Link
                href="/book"
                title="Book an appointment"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#c5a880] px-4 py-2.5 text-xs font-semibold text-[#141312] transition-all duration-200 hover:bg-[#dfc8a8] hover:shadow-lg hover:shadow-[#c5a880]/25 2xl:px-5"
              >
                <BookIcon className="h-4 w-4" aria-hidden="true" /> Book Now
              </Link>
            </div>

            {/* Mobile header actions: familiar icon-only controls with tooltips */}
            <div className="flex items-center gap-1.5 xl:hidden">
              <button type="button" onClick={openSearch} aria-label="Search site" title="Search site" className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#3d3932] text-[#b7aa9c] transition-colors hover:border-[#c5a880] hover:text-[#dfc8a8]">
                <SearchIcon className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
                title="Notifications"
                aria-expanded={notifOpen}
                aria-haspopup="true"
                className="relative flex h-11 w-11 items-center justify-center rounded-lg border border-[#3d3932] text-[#b7aa9c] transition-colors hover:border-[#c5a880] hover:text-[#dfc8a8]"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c86d51] px-1 text-[10px] font-bold text-white">{unreadCount}</span>
                )}
              </button>
              <button
                ref={menuButtonRef}
                aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
                title={isOpen ? "Close menu" : "Open menu"}
                aria-expanded={isOpen}
                aria-controls="mobile-navigation"
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#3d3932] text-[#b7aa9c] transition-colors hover:border-[#c5a880] hover:text-[#dfc8a8]"
                onClick={() => { setNotifOpen(false); setIsOpen(!isOpen); }}
              >
                {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile notification panel */}
        <AnimatePresence>
          {notifOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="absolute left-4 right-4 top-16 z-50 overflow-hidden rounded-xl border border-[#2e2b26] bg-[#1a1816] shadow-2xl xl:hidden"
            >
              {notificationList}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden border-t border-[#2e2b26] bg-[#141312] xl:hidden"
              id="mobile-navigation"
            >
              <div className="max-h-[calc(100dvh-5rem)] overflow-y-auto px-4 py-4 pb-safe">
                <div className="flex gap-2">
                  <button type="button" onClick={openSearch} className="flex min-h-11 flex-1 items-center gap-2 rounded-lg border border-[#2e2b26] px-3 text-sm text-[#f3efe6]"><SearchIcon className="h-4 w-4" /> Search site</button>
                  <button type="button" onClick={toggleTheme} aria-label="Toggle color theme" title="Toggle color theme" className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#2e2b26] text-[#dfc8a8]">{lightMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}</button>
                </div>
                <nav aria-label="Main navigation" className="mt-4 space-y-1">
                  {visibleNavLinks.map((link) => {
                    const Icon = link.icon;
                    const active = isActivePath(pathname, link.href);
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setIsOpen(false)}
                        className={`flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium transition-colors hover:bg-white/5 hover:text-[#dfc8a8] aria-[current=page]:bg-[#c5a880]/10 aria-[current=page]:text-[#dfc8a8] ${pathname === link.href ? "bg-[#c5a880]/10 text-[#dfc8a8]" : "text-[#f3efe6]"}`}
                      >
                        <Icon className="h-4 w-4 shrink-0 text-[#b7aa9c]" aria-hidden="true" />
                        {link.label}
                        {active && <span aria-hidden="true" className="ml-auto h-1.5 w-1.5 rounded-full bg-[#c5a880]" />}
                      </Link>
                    );
                  })}
                </nav>
                <div className="mt-3 space-y-1 border-t border-[#2e2b26] pt-3">
                  {user ? (
                    <>
                      {(user.role === "ADMIN" || user.role === "OWNER") && (
                        <Link href="/admin" onClick={() => setIsOpen(false)} className="flex min-h-11 items-center gap-3 px-3 font-medium text-[#dfc8a8]">
                          {user.role === "OWNER" ? <CrownIcon className="h-4 w-4" aria-hidden="true" /> : <SettingsIcon className="h-4 w-4" aria-hidden="true" />}
                          {user.role === "OWNER" ? "Owner Studio" : "Admin Panel"}
                        </Link>
                      )}
                      <Link href="/dashboard" onClick={() => setIsOpen(false)} className="flex min-h-11 items-center gap-3 px-3 font-medium text-[#dfc8a8]">
                        <DashboardIcon className="h-4 w-4" aria-hidden="true" /> My Dashboard
                        {user.styleStreak > 0 && <span className="inline-flex items-center gap-0.5 text-xs text-[#e39378]"><FlameIcon className="h-3.5 w-3.5" aria-hidden="true" />{user.styleStreak}</span>}
                      </Link>
                      <button type="button" onClick={async () => { setIsOpen(false); await logout(); router.push("/auth"); }} className="flex min-h-11 items-center gap-3 px-3 text-sm text-[#e39378]">
                        <LogoutIcon className="h-4 w-4" aria-hidden="true" /> Sign Out
                      </button>
                    </>
                  ) : (
                    <Link href="/auth" onClick={() => setIsOpen(false)} className="flex min-h-11 items-center gap-3 px-3 font-medium text-[#f3efe6]">
                      <SignInIcon className="h-4 w-4" aria-hidden="true" /> Sign In
                    </Link>
                  )}
                  <Link href="/book" onClick={() => setIsOpen(false)} className="mt-2 flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#c5a880] px-5 py-3 text-center font-semibold text-[#141312]">
                    <BookIcon className="h-4 w-4" aria-hidden="true" /> Book an Appointment
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Close dropdowns on outside click */}
      {(userMenuOpen || notifOpen) && (
        <div className="fixed inset-0 z-40" onClick={closeAll} aria-hidden="true" />
      )}
    </>
  );
}
