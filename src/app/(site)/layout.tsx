import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { MobileActionBar } from "@/components/MobileActionBar";
import { JsonLd } from "@/components/JsonLd";
import { organizationSchema, websiteSchema } from "@/lib/seo";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-theme grain min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-full focus:bg-coal focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>
      <JsonLd data={[organizationSchema(), websiteSchema()]} />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <WhatsAppFloat />
      <MobileActionBar />
    </div>
  );
}
