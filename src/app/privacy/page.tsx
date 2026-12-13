import type { Metadata } from "next";
import Link from "next/link";
import PublicPageChrome from "@/components/layout/PublicPageChrome";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Read how Uptown Hair uses and protects information for accounts, bookings, salon services, and inquiries.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return <PublicPageChrome><main className="page-shell max-w-3xl pb-20 pt-14 sm:pb-24 sm:pt-16"><div className="rounded-lg border border-[#ded5c8] bg-white px-6 py-10 text-[#2c2823] sm:px-10 sm:py-12">
    <h1 className="mb-3 font-display text-4xl font-bold text-white sm:text-5xl">Privacy Policy</h1>
    <p className="mb-10 text-sm text-[#a8a29e]">Uptown Hair · Birtamode, Nepal · Updated 24 October 2026</p>

    <h2 className="mb-2 mt-8 font-display text-2xl font-semibold text-white">Who is responsible</h2>
    <p className="text-[#a8a29e]">This website is operated for Uptown Hair at Ratan Complex, Bhadrapur Bus Stand, Birtamode, Jhapa, Nepal. Contact us by phone at <a className="inline-flex min-h-11 items-center text-[#ff5263] underline" href="tel:+9779801234567">+977 980-1234567</a> or through the <Link className="inline-flex min-h-11 items-center text-[#ff5263] underline" href="/contact">contact page</Link> to ask about your information.</p>

    <h2 className="mb-2 mt-8 font-display text-2xl font-semibold text-white">Information we handle</h2>
    <p className="text-[#a8a29e]">Depending on the features you use, we handle your name, phone number, email address, password hash, profile image, account and referral identifiers, appointment and queue details, service preferences, feedback, loyalty activity, notifications, and the hair and style preferences you choose to save. You can upload or remove your profile image from your customer profile. Uploaded images are resized to JPEG before they are saved. Contact messages include the name, phone, optional email, and message you submit.</p>
    <p className="mt-3 text-[#a8a29e]">The style discovery photo preview is processed in your browser and is not uploaded by that feature. A Barber Brief can save a reference image URL that you provide; the app does not upload that image itself.</p>

    <h2 className="mb-2 mt-8 font-display text-2xl font-semibold text-white">Why we use it</h2>
    <p className="text-[#a8a29e]">We use account details to sign you in; contact and booking details to answer requests and arrange salon visits; saved hair preferences and feedback to support consultations; and loyalty and notification records to provide related salon features. We use security and rate-limit data to protect the service.</p>

    <h2 className="mb-2 mt-8 font-display text-2xl font-semibold text-white">Cookies and service providers</h2>
    <p className="text-[#a8a29e]">Sign-in uses an HttpOnly session cookie; Google sign-in may also use NextAuth session and OAuth cookies. These cookies support authentication and are not readable by page JavaScript. Optional Google Analytics loads only after you allow analytics in the cookie notice; choosing essential-only keeps it disabled. If you arrive with campaign tags such as UTM parameters, those tags are kept in session storage for the current browser tab and sent to Google Analytics only after consent. Google receives account information when you choose Google sign-in. Contact messages are sent through Resend when contact delivery is configured. For the breached-password check, the server sends only a short SHA-1 hash prefix to Have I Been Pwned; it does not send the password or full hash. Some salon photos are delivered by Unsplash.</p>

    <h2 className="mb-2 mt-8 font-display text-2xl font-semibold text-white">Storage and retention</h2>
    <p className="text-[#a8a29e]">App account and salon records, including uploaded profile images, are stored in the application’s JSON data store. The current app does not automatically expire or delete those records on a schedule. You can remove your profile image in your account; contact the salon to request deletion of other account records. Keep this in mind when deciding what to put in free-text fields. Contact messages are sent to the salon by the configured email provider and are not added to the app’s JSON database. Website hosting and email providers may keep operational logs under their own policies.</p>

    <h2 className="mb-2 mt-8 font-display text-2xl font-semibold text-white">Your requests and security</h2>
    <p className="text-[#a8a29e]">You can contact the salon to ask for access to, correction of, or deletion of account information. We will review requests and applicable record-keeping needs. Passwords are stored as hashes, not as the password text you enter. No internet-connected service can promise absolute security; please avoid putting highly sensitive information in profile notes or messages.</p>

    <p className="mt-10 text-sm text-[#a8a29e]">See also our <Link className="inline-flex min-h-11 items-center text-[#ff5263] underline" href="/data-declaration">Data Declaration</Link> and <Link className="inline-flex min-h-11 items-center text-[#ff5263] underline" href="/terms">Terms of Use</Link>.</p>
  </div></main></PublicPageChrome>;
}

