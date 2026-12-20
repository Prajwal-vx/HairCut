import Navbar from "@/components/layout/Navbar";
import MobileBookBar from "@/components/layout/MobileBookBar";
import Footer from "@/components/layout/Footer";

/**
 * Shared public-site chrome. Pages that only render body content (policies,
 * 404, error) still get the same navigation and footer as every other page,
 * so users never land on a screen with no way back.
 */
export default function PublicPageChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <MobileBookBar />
      {children}
      <Footer />
    </>
  );
}
