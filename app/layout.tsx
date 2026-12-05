import type { Metadata, Viewport } from "next";
import { unstable_noStore as noStore } from "next/cache";
import "./globals.css";
import "./a-frame.css";
import { BRAND_NAME, BRAND_DESCRIPTION, BRAND_LOGO, brandText } from "@/config/brand";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CustomerAuthProvider } from "@/context/CustomerAuthContext";
import { ConfirmDialogProvider } from "@/context/ConfirmDialogContext";
import { getBombShelterSettings } from "@/lib/settingsStore";
import { safeJsonLd } from "@/lib/sanitizeHtml";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export async function generateMetadata(): Promise<Metadata> {
  noStore();
  const settings = await getBombShelterSettings();
  const configuredTitle = settings.defaultSeoTitle && !/bomb|bunker|shelter/i.test(settings.defaultSeoTitle) ? brandText(settings.defaultSeoTitle) : `${BRAND_NAME} | Modular, Prefab & Tiny Homes`;
  const title = configuredTitle.includes(BRAND_NAME) ? configuredTitle : BRAND_NAME + " | " + configuredTitle;
  const description = settings.defaultMetaDescription && !/bomb|bunker|blast/i.test(settings.defaultMetaDescription) ? brandText(settings.defaultMetaDescription) : BRAND_DESCRIPTION;
  const favicon = "/favicon.png";

  return {
    metadataBase: new URL("https://aframes.com"),
    title,
    description,
    keywords: [
      "A Frame",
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
      url: "https://aframes.com",
      siteName: BRAND_NAME,
      title,
      description,
      images: [
        {
          url: "/images/a-frame/hero.webp",
          width: 2060,
          height: 763,
          alt: "A Frame mountain home at dusk",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/a-frame/hero.webp"],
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
      "@id": "https://aframes.com/#organization",
      "name": "A Frame",
      "url": "https://aframes.com",
      "logo": "https://aframes.com/images/a-frame/wordmark.svg",
      "description": "Explore A-frame homes, modular homes, cabins, ADUs, and house kits delivered nationwide.",
      "telephone": "+1-812-595-4033",
      "address": {
        "@type": "PostalAddress",
        "addressCountry": "US"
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
        logo: new URL(BRAND_LOGO, "https://aframes.com").toString(),
        telephone: initialSettings.phone,
        address: { ...organization.address, streetAddress: initialSettings.address },
      },
    ],
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-paper text-[#202b22] selection:bg-[#47634a] selection:text-white w-full overflow-x-hidden">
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
