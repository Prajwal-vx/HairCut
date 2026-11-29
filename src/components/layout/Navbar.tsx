"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Menu,
  X,
  Scissors,
  Bell,
  ChevronDown,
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
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead } = useNotifications();

  // The main navigation is identical on every page. Users rely on muscle
  // memory; hiding a destination on the home page breaks that expectation.
  const visibleNavLinks = mainNavLinks;
  // Home is reachable from the logo, so the explicit desktop links mirror the
  // same source of truth used by the mobile menu without duplicating labels.
  const desktopNavLinks = visibleNavLinks.filter((link) => link.href !== "/");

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
  const openSearch = () => {
    setIsOpen(false);
    window.dispatchEvent(new Event("uptown:open-search"));
  };

  const closeAll = () => {
    setIsOpen(false);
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
      <div className="flex items-center justify-between border-b border-[#2e2b26] px-4 py-3">
        <p className="text-sm font-semibold text-white">Notifications</p>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => { void Promise.all(notifications.filter((n) => n.status !== "read").map((n) => markAsRead(n.id))); }}
            className="min-h-11 rounded px-2 text-[11px] font-medium text-[#9e1e30] hover:underline"
          >
            Mark all read
          </button>
        )}
      </div>
      <div className="max-h-72 overflow-y-auto">
        {notifications.length === 0 ? (
          <p className="p-4 text-sm text-[#b7aa9c]">No notifications yet.</p>
        ) : (
          notifications.slice(0, 6).map((n) => (
            <button
              type="button"
              key={n.id}
              onClick={() => { if (n.status !== "read") void markAsRead(n.id); }}
              className={`block w-full border-b border-[#2e2b26]/50 px-4 py-3 text-left transition-colors hover:bg-[#2e2b26]/30 ${n.status !== "read" ? "bg-[#b41429]/5" : ""}`}
            >
              {n.type === "35_day_reminder" && (
                <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-[#9e1e30]/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#9e1e30]">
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
                <span className="mb-1 inline-block rounded-full bg-[#b41429]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#9e1e30]">Appointment confirmed</span>
              )}
              {n.type === "booking_declined" && (
                <span className="mb-1 inline-block rounded-full bg-red-950/50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-red-300">Appointment update</span>
              )}
              <p className="text-xs leading-relaxed text-[#f3efe6]">{n.message}</p>
              <p className="mt-1 text-[10px] text-[#b7aa9c]">{new Date(n.sentAt).toLocaleDateString()}</p>
            </button>
          ))
        )}
      </div>
      {notifications.length > 0 && (
        <Link
          href="/dashboard"
          onClick={() => { setNotifOpen(false); closeAll(); }}
          className="block px-4 py-3 text-center text-xs font-medium text-[#9e1e30] transition-colors hover:bg-[#2e2b26]/30"
        >
          View all in Dashboard →
        </Link>
      )}
    </>
  );

  return (
    <>
      {showAnnouncement && (
        <div className="fixed inset-x-0 top-0 z-[60] h-11 border-b border-[#ded5c8] bg-[#fffdf8] px-4 sm:h-9">
          <div className="mx-auto flex h-full max-w-7xl items-center justify-center gap-3 sm:justify-between">
            <p className="hidden text-xs font-medium tracking-wide text-[#b7aa9c] sm:block">A little time for yourself, right here in Birtamode</p>
            <span className="text-xs font-medium tracking-wide text-[#b7aa9c] sm:hidden">Your style, your way · Birtamode</span>
            <Link href="/book" className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[.1em] text-[#9e1e30] transition-colors hover:text-white sm:text-[10px]">
              Book your visit <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      )}
      <header
        className={`fixed ${showAnnouncement ? "top-11 sm:top-9" : "top-0"} left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[#fffdf8]/95 border-b border-[#ded5c8]"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo always returns home */}
            <Link href="/" aria-label={`${salonBrand.name} home`} title="Uptown Hair home" className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg group sm:gap-3">
              <div className="relative h-10 w-10 overflow-hidden rounded-full border border-[#b41429]/40 bg-[#fff1f3]">
                <Image src={salonBrand.logoSrc} alt={`${salonBrand.name} logo`} width={40} height={40} className="w-full h-full object-cover" />
              </div>
              <div>
                <span className="block max-w-[5.25rem] truncate whitespace-nowrap font-display text-base font-semibold leading-tight tracking-wide text-white min-[420px]:max-w-[8rem] sm:max-w-none sm:text-lg">
                  {showAnnouncement ? "Uptown Hair" : salonBrand.name}
                </span>
                <p className="hidden text-xs tracking-wide text-[#9e1e30] sm:block">{salonBrand.location}</p>
              </div>
            </Link>

            {/* Desktop nav — icon + label, active page highlighted */}
            <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-0.5 2xl:gap-1">
              {desktopNavLinks.map((link) => {
                const active = isActivePath(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    title={link.label}
                    className={`group relative inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 py-2 text-[11px] font-medium transition-colors hover:bg-[#f0e9de] hover:text-[#9e1e30] aria-[current=page]:bg-[#b41429]/10 aria-[current=page]:text-[#9e1e30] lg:px-3 lg:text-xs`}
                  >
                    <span>{link.label}</span>
                    <span aria-hidden="true" className={`absolute inset-x-2.5 -bottom-1 h-0.5 origin-left rounded-full bg-[#b41429] transition-transform duration-200 ${active ? "scale-x-100" : "scale-x-0"}`} />
                  </Link>
                );
              })}
            </nav>

            {/* Right side actions */}
            <div className="hidden lg:flex items-center gap-1.5 2xl:gap-3">
              <button type="button" onClick={openSearch} aria-label="Search site" title="Search site (Ctrl+K)" className="flex h-11 min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-[#2e2b26] px-3 py-2 text-[#b7aa9c] transition-colors hover:border-[#b41429] hover:text-[#9e1e30] 2xl:w-auto"><SearchIcon className="h-4 w-4" /><span className="hidden text-xs 2xl:inline">Search</span><kbd className="hidden rounded border border-[#2e2b26] px-1 text-[10px] 2xl:inline">Ctrl K</kbd></button>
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
                      className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#2e2b26] text-[#b7aa9c] transition-colors hover:border-[#b41429] hover:text-[#9e1e30]"
                    >
                      <Bell className="h-4 w-4" />
                      {unreadCount > 0 && (
                        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#b41429] px-1 text-[10px] font-bold text-[#fffdf8]">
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
                          className="absolute right-0 top-12 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-[#2e2b26] bg-[#fffdf8] shadow-lg"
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
                      className="flex min-h-11 items-center gap-2 rounded-full border border-[#2e2b26] py-1.5 pl-2 pr-2 transition-colors hover:border-[#b41429] 2xl:pr-3"
                    >
                      <div className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-[#b41429]">
                        {user.profilePhotoUrl ? (
                          <Image src={user.profilePhotoUrl} alt={`${user.fullName} profile photo`} width={28} height={28} unoptimized className="h-full w-full object-cover" />
                        ) : (
                          <AccountIcon className="h-4 w-4 text-[#fffdf8]" />
                        )}
                      </div>
                      <span className="hidden text-sm font-medium text-[#f3efe6] 2xl:inline">{user.fullName.split(" ")[0]}</span>
                      {user.styleStreak > 0 && (
                        <span className="hidden items-center gap-0.5 text-xs text-[#9e1e30] 2xl:inline-flex" title={`${user.styleStreak} visit streak`}>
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
                          className="absolute right-0 top-12 w-60 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-[#2e2b26] bg-[#fffdf8] shadow-lg"
                        >
                          <div className="border-b border-[#2e2b26] px-4 py-3">
                            <p className="truncate text-sm font-semibold text-white">{user.fullName}</p>
                            <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#9e1e30]">
                              <StarIcon className="h-3.5 w-3.5" aria-hidden="true" /> {user.loyaltyPoints} points
                            </p>
                          </div>
                          <Link href="/dashboard" title="My dashboard" className="flex min-h-11 items-center gap-3 px-4 text-sm text-[#e0d8cd] transition-colors hover:bg-[#2e2b26]/40 hover:text-white" onClick={() => setUserMenuOpen(false)}>
                            <DashboardIcon className="h-4 w-4 text-[#9e1e30]" aria-hidden="true" /> My Dashboard
                          </Link>
                          <Link href="/book" title="Book an appointment" className="flex min-h-11 items-center gap-3 px-4 text-sm text-[#e0d8cd] transition-colors hover:bg-[#2e2b26]/40 hover:text-white" onClick={() => setUserMenuOpen(false)}>
                            <BookIcon className="h-4 w-4 text-[#9e1e30]" aria-hidden="true" /> Book Appointment
                          </Link>
                          {(user.role === "ADMIN" || user.role === "OWNER") && (
                            <Link href="/admin" title="Salon admin portal" className="flex min-h-11 items-center gap-3 px-4 text-sm text-[#9e1e30] transition-colors hover:bg-[#2e2b26]/40" onClick={() => setUserMenuOpen(false)}>
                              {user.role === "OWNER" ? <CrownIcon className="h-4 w-4" aria-hidden="true" /> : <SettingsIcon className="h-4 w-4" aria-hidden="true" />}
                              {user.role === "OWNER" ? "Owner Studio" : "Admin Panel"}
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={async () => { setUserMenuOpen(false); await logout(); router.push("/auth"); }}
                            className="flex min-h-11 w-full items-center gap-3 border-t border-[#2e2b26] px-4 text-sm text-[#9e1e30] transition-colors hover:bg-[#2e2b26]/40"
                          >
                            <LogoutIcon className="h-4 w-4" aria-hidden="true" /> Sign Out
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                <Link href="/auth" title="Sign in" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#f3efe6] transition-colors hover:text-[#9e1e30]">
                  <SignInIcon className="h-4 w-4" aria-hidden="true" /> <span className="hidden 2xl:inline">Sign In</span>
                </Link>
              )}

              <Link
                href="/book"
                title="Book an appointment"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#b41429] px-4 py-2.5 text-xs font-semibold text-[#fffdf8] transition-colors hover:bg-[#8e1022] 2xl:px-5"
              >
                <BookIcon className="h-4 w-4" aria-hidden="true" /> Book Now
              </Link>
            </div>

            {/* Mobile header actions: familiar icon-only controls with tooltips */}
            <div className="flex items-center gap-1 lg:hidden sm:gap-1.5">
              <button type="button" onClick={openSearch} aria-label="Search site" title="Search site" className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#3d3932] text-[#b7aa9c] transition-colors hover:border-[#b41429] hover:text-[#9e1e30]">
                <SearchIcon className="h-5 w-5" />
              </button>
              {user && (
                <button
                  type="button"
                  onClick={() => setNotifOpen(!notifOpen)}
                  aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
                  title="Notifications"
                  aria-expanded={notifOpen}
                  aria-haspopup="true"
                  className="relative flex h-11 w-11 items-center justify-center rounded-lg border border-[#3d3932] text-[#b7aa9c] transition-colors hover:border-[#b41429] hover:text-[#9e1e30]"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#b41429] px-1 text-[10px] font-bold text-[#fffdf8]">{unreadCount}</span>
                  )}
                </button>
              )}
              <button
                ref={menuButtonRef}
                aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
                title={isOpen ? "Close menu" : "Open menu"}
                aria-expanded={isOpen}
                aria-controls="mobile-navigation"
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#3d3932] text-[#b7aa9c] transition-colors hover:border-[#b41429] hover:text-[#9e1e30]"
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
              className="absolute left-4 right-4 top-16 z-50 overflow-hidden rounded-xl border border-[#2e2b26] bg-[#fffdf8] shadow-lg lg:hidden"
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
              className="overflow-hidden border-t border-[#2e2b26] bg-[#141312] lg:hidden"
              id="mobile-navigation"
            >
              <div className="max-h-[calc(100dvh-5rem)] overflow-y-auto px-4 py-4 pb-safe">
                <div className="flex gap-2">
                  <button type="button" onClick={openSearch} className="flex min-h-11 flex-1 items-center gap-2 rounded-lg border border-[#2e2b26] px-3 text-sm text-[#f3efe6]"><SearchIcon className="h-4 w-4" /> Search site</button>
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
                        className={`flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium transition-colors hover:bg-[#f0e9de] hover:text-[#9e1e30] aria-[current=page]:bg-[#b41429]/10 aria-[current=page]:text-[#9e1e30] ${pathname === link.href ? "bg-[#b41429]/10 text-[#9e1e30]" : "text-[#f3efe6]"}`}
                      >
                        <Icon className="h-4 w-4 shrink-0 text-[#b7aa9c]" aria-hidden="true" />
                        {link.label}
                        {active && <span aria-hidden="true" className="ml-auto h-1.5 w-1.5 rounded-full bg-[#b41429]" />}
                      </Link>
                    );
                  })}
                </nav>
                <div className="mt-3 space-y-1 border-t border-[#2e2b26] pt-3">
                  {user ? (
                    <>
                      {(user.role === "ADMIN" || user.role === "OWNER") && (
                        <Link href="/admin" onClick={() => setIsOpen(false)} className="flex min-h-11 items-center gap-3 px-3 font-medium text-[#9e1e30]">
                          {user.role === "OWNER" ? <CrownIcon className="h-4 w-4" aria-hidden="true" /> : <SettingsIcon className="h-4 w-4" aria-hidden="true" />}
                          {user.role === "OWNER" ? "Owner Studio" : "Admin Panel"}
                        </Link>
                      )}
                      <Link href="/dashboard" onClick={() => setIsOpen(false)} className="flex min-h-11 items-center gap-3 px-3 font-medium text-[#9e1e30]">
                        <DashboardIcon className="h-4 w-4" aria-hidden="true" /> My Dashboard
                        {user.styleStreak > 0 && <span className="inline-flex items-center gap-0.5 text-xs text-[#9e1e30]"><FlameIcon className="h-3.5 w-3.5" aria-hidden="true" />{user.styleStreak}</span>}
                      </Link>
                      <button type="button" onClick={async () => { setIsOpen(false); await logout(); router.push("/auth"); }} className="flex min-h-11 items-center gap-3 px-3 text-sm text-[#9e1e30]">
                        <LogoutIcon className="h-4 w-4" aria-hidden="true" /> Sign Out
                      </button>
                    </>
                  ) : (
                    <Link href="/auth" onClick={() => setIsOpen(false)} className="flex min-h-11 items-center gap-3 px-3 font-medium text-[#f3efe6]">
                      <SignInIcon className="h-4 w-4" aria-hidden="true" /> Sign In
                    </Link>
                  )}
                  <Link href="/book" onClick={() => setIsOpen(false)} className="mt-2 flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#b41429] px-5 py-3 text-center font-semibold text-[#fffdf8]">
                    <BookIcon className="h-4 w-4" aria-hidden="true" /> Book an Appointment
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Close menus on outside click */}
      {(userMenuOpen || notifOpen || isOpen) && (
        <div className="fixed inset-0 z-40" onClick={closeAll} aria-hidden="true" />
      )}
    </>
  );
}
