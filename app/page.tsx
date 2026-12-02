import React from "react";
import { Hero } from "@/components/sections/Hero";
import { TrustStrip } from "@/components/sections/TrustStrip";
import { HomeSearchBar } from "@/components/sections/HomeSearchBar";
import { ShopByCategory } from "@/components/sections/ShopByCategory";
import { AffordableHousesSection } from "@/components/sections/AffordableHousesSection";
import { FeaturedModels } from "@/components/sections/FeaturedModels";
import { CuratedCollections } from "@/components/sections/CuratedCollections";
import { BudgetSection } from "@/components/sections/BudgetSection";
import { FindNearYouSection } from "@/components/sections/FindNearYouSection";
import { TrendingHomesSection } from "@/components/sections/TrendingHomesSection";
import { CustomizeAndFloorPlans } from "@/components/sections/CustomizeAndFloorPlans";
import { QuoteAndHowItWorks } from "@/components/sections/QuoteAndHowItWorks";
import { HomeFinancingCalculator } from "@/components/sections/HomeFinancingCalculator";
import { VideoToursSection } from "@/components/sections/VideoToursSection";
import { LatestGuidesSection } from "@/components/sections/LatestGuidesSection";
import { Testimonials } from "@/components/sections/Testimonials";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCtaBanner } from "@/components/sections/FinalCtaBanner";
import { getBombShelterProducts } from "@/lib/productStore";
import { getBombShelterFloorPlans } from "@/lib/floorPlansStore";
import { getBombShelterVideos } from "@/lib/videosStore";
import { getBombShelterBlogs } from "@/lib/blogStore";
import { partitionHomepageProducts } from "@/lib/homepageProducts";
import { triggerAutoSyncIfDue } from "@/lib/youtubeSync";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  triggerAutoSyncIfDue();

  const [rawProducts, floorPlans, videos, blogs] = await Promise.all([
    getBombShelterProducts(true).catch(() => []),
    getBombShelterFloorPlans(true).catch(() => []),
    getBombShelterVideos(5).catch(() => []),
    getBombShelterBlogs(true).catch(() => []),
  ]);

  const buckets = partitionHomepageProducts(rawProducts);

  return (
    <div className="w-full min-h-screen bg-[#ffffff] text-[#10263c]">
      {/* 1. Hero Section */}
      <Hero />

      {/* 2. Key Benefits / Trust Strip */}
      <TrustStrip />

      {/* 3. Find Your Perfect Home – Search & Filters */}
      <HomeSearchBar />

      {/* 4. Shop by Category (All 12 Categories) */}
      <ShopByCategory />

      {/* 5. Amish Built Cabins & Budget Homes Available Right Now */}
      <AffordableHousesSection
        models={buckets.affordableNow}
        totalAffordableCount={buckets.categoryCounts["budget-kits"] || buckets.affordableNow.length}
      />

      {/* 6. Homes Available Right Now (Tabbed Showcase) */}
      <FeaturedModels
        initialModels={buckets.allProducts}
        defaultModels={buckets.homesAvailableDefault}
      />

      {/* 7. Curated Collections: Budget House Kits + SIP Homes + Steel House Kits & Barndominiums */}
      <CuratedCollections
        budgetKits={buckets.budgetKits}
        sipHomes={buckets.sipHomes}
        steelBarndos={buckets.steelBarndos}
      />

      {/* 8. Find a Home in Your Budget */}
      <BudgetSection budgetCounts={buckets.budgetCounts} />

      {/* 9. Find Homes Near You (All 50 States) */}
      <FindNearYouSection />

      {/* 10. Trending Homes */}
      <TrendingHomesSection models={buckets.trendingHomes} />

      {/* 11. Customize Your Dream Home + Floor Plans & House Plans */}
      <CustomizeAndFloorPlans floorPlans={floorPlans} />

      {/* 12. Get Your Custom Quote + How It Works */}
      <QuoteAndHowItWorks />

      {/* 13. Financing Your Home (Interactive Calculator) */}
      <HomeFinancingCalculator />

      {/* 14. Watch Our Home Tours (Synced YouTube Channel) */}
      <VideoToursSection videos={videos} totalCount={videos.length} />

      {/* 15. Latest News & Guides */}
      <LatestGuidesSection articles={blogs} />

      {/* 16. Real Customers / Testimonials */}
      <Testimonials />

      {/* 17. Frequently Asked Questions */}
      <FaqSection />

      {/* 18. Final Quote CTA */}
      <FinalCtaBanner />
    </div>
  );
}
