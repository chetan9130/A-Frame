import type { Metadata, Viewport } from "next";
import { unstable_noStore as noStore } from "next/cache";
import { Inter, Oswald, Permanent_Marker } from "next/font/google";
import "./globals.css";
import { BRAND_NAME, BRAND_DESCRIPTION, BRAND_LOGO, brandText } from "@/config/brand";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CustomerAuthProvider } from "@/context/CustomerAuthContext";
import { ConfirmDialogProvider } from "@/context/ConfirmDialogContext";
import { getBombShelterSettings } from "@/lib/settingsStore";
import { safeJsonLd } from "@/lib/sanitizeHtml";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const oswald = Oswald({
  subsets: ["latin"],
  variable: "--font-oswald",
  display: "swap",
});

const brush = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-brush",
  display: "swap",
  fallback: ["Permanent Marker", "Impact", "cursive", "sans-serif"],
  adjustFontFallback: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export async function generateMetadata(): Promise<Metadata> {
  noStore();
  const settings = await getBombShelterSettings();
  const title = settings.defaultSeoTitle && !/bomb|bunker|shelter/i.test(settings.defaultSeoTitle) ? brandText(settings.defaultSeoTitle) : `${BRAND_NAME} | Modular, Prefab & Tiny Homes`;
  const description = settings.defaultMetaDescription && !/bomb|bunker|blast/i.test(settings.defaultMetaDescription) ? brandText(settings.defaultMetaDescription) : BRAND_DESCRIPTION;
  const favicon = "/images/affordable/heritage-icon.png";

  return {
    metadataBase: new URL("https://bombshelters.com"),
    title,
    description,
    keywords: [
      "Amish Built Cabins",
      "modular homes",
      "prefab homes",
      "tiny homes",
      "house kits",
      "steel framed homes",
      "off-grid cabins",
      "home floor plans",
      "home financing",
    ],
    authors: [{ name: BRAND_NAME }],
    openGraph: {
      type: "website",
      locale: "en_US",
      url: "https://bombshelters.com",
      siteName: BRAND_NAME,
      title,
      description,
      images: [
        {
          url: "/images/affordable/cabin-hero.webp",
          width: 1200,
          height: 630,
          alt: "Timber cabin at sunset",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/affordable/cabin-hero.webp"],
    },
    robots: { index: true, follow: true },
    icons: {
      icon: [{ url: favicon }, { url: favicon, type: "image/png" }],
      shortcut: favicon,
      apple: favicon,
    },
  };
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://bombshelters.com/#organization",
      "name": "Amish Built Cabins",
      "url": "https://bombshelters.com",
      "logo": "https://bombshelters.com/bomb_logo.png",
      "description": "Explore affordable modular homes, prefab homes, cabins, house kits, and more.",
      "telephone": "+1-812-595-4033",
      "address": {
        "@type": "PostalAddress",
        "addressCountry": "US"
      }
    },
    {
      "@type": "Product",
      "name": "Standard Underground Bomb Shelter",
      "description": "Sub-surface corrugated steel NBC fallout shelter for 4-8 persons.",
      "brand": {
        "@type": "Brand",
        "name": "Amish Built Cabins"
      },
      "offers": {
        "@type": "Offer",
        "price": "49900",
        "priceCurrency": "USD",
        "availability": "https://schema.org/InStock",
        "url": "https://bombshelters.com/#featured-models"
      }
    }
  ]
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  noStore();
  const initialSettings = await getBombShelterSettings();
  const organization: any = jsonLd["@graph"][0];
  const structuredData = {
    ...jsonLd,
    "@graph": [
      {
        ...organization,
        name: BRAND_NAME,
        logo: new URL(BRAND_LOGO, "https://bombshelters.com").toString(),
        telephone: initialSettings.phone,
        address: { ...organization.address, streetAddress: initialSettings.address },
      },
    ],
  };

  return (
    <html lang="en" className={`${inter.variable} ${oswald.variable} ${brush.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-paper text-[#10263c] selection:bg-[#996909] selection:text-white w-full overflow-x-hidden">
        <CustomerAuthProvider>
          <ConfirmDialogProvider>
            <Header initialSettings={initialSettings} />
            <main className="flex-1 bg-paper w-full overflow-x-hidden">{children}</main>
            <Footer initialSettings={initialSettings} />
          </ConfirmDialogProvider>
        </CustomerAuthProvider>
      </body>
    </html>
  );
}
