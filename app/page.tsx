import { AFrameHero } from "@/components/sections/AFrameHero";
import { HomeSearchBar } from "@/components/sections/HomeSearchBar";
import { ShopByCategory } from "@/components/sections/ShopByCategory";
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
  const [products, plans, videos, articles] = await Promise.all([
    getBombShelterProducts(true).catch(() => []),
    getBombShelterFloorPlans(true).catch(() => []),
    getBombShelterVideos(5).catch(() => []),
    getBombShelterBlogs(true).catch(() => []),
  ]);
  const catalog = partitionHomepageProducts(products);
  return (
    <div className="af-market">
      <AFrameHero />
      <HomeSearchBar />
      <ShopByCategory counts={catalog.categoryCounts} />
      <FeaturedModels initialModels={catalog.residentialProducts} defaultModels={catalog.homesAvailableDefault} />
      <CuratedCollections budgetKits={catalog.budgetKits} sipHomes={catalog.sipHomes} steelBarndos={catalog.steelBarndos} />
      <BudgetSection budgetCounts={catalog.budgetCounts} />
      <FindNearYouSection />
      <TrendingHomesSection models={catalog.trendingHomes} />
      <CustomizeAndFloorPlans floorPlans={plans} />
      <QuoteAndHowItWorks />
      <HomeFinancingCalculator />
      <VideoToursSection videos={videos} />
      <LatestGuidesSection articles={articles} />
      <FinalCtaBanner />
    </div>
  );
}
