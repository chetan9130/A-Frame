import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CATALOG_CATEGORIES } from "@/config/catalog-category-map";

const categories = [
  ["a-frame-homes", "a-frames", "a-frame/a-frame.webp"],
  ["modular-homes", "modular-homes", "a-frame/modular.webp"],
  ["prefab-homes", "prefab-homes", "affordable/prefab.webp"],
  ["barndominiums", "barndominiums", "cat-steel-framed-homes.png"],
  ["house-kits", "budget-kits", "affordable/hero.webp"],
  ["sip-homes", "sip-homes", "affordable/prefab.webp"],
  ["steel-house-kits", "steel-kits", "cat-steel-framed-homes.png"],
  ["tiny-homes", "tiny-homes", "affordable/tiny.webp"],
  ["park-models", "park-models", "affordable/cabin-hero.webp"],
  ["cabins", "cabins", "a-frame/cabin.webp"],
  ["adus", "adus", "a-frame/adu.webp"],
  ["commercial-modular-buildings", "commercial", "a-frame/commercial.webp"],
  ["bomb-shelters", "bomb-shelters", "cat-bomb-shelters.png"],
];

export const homeTypes = categories.map(([key]) => CATALOG_CATEGORIES[key]);

export function ShopByCategory({ counts }: { counts: Record<string, number> }) {
  return <section className="bg-[#f7f5ef] py-10 sm:py-16">
    <div className="site-container">
      <SectionHeading title="Shop by" highlight="Home Type" linkHref="/models" linkLabel="View all models"
        subtitle="Explore A-frame retreats, modular family homes, and kits for your own build." />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {categories.map(([key, countKey, image]) => {
          const { href, label } = CATALOG_CATEGORIES[key];
          return <Link href={href} key={key} className="group overflow-hidden rounded-xl border border-stone-200 bg-white">
            <div className="relative h-28 sm:h-40 overflow-hidden">
              <Image src={`/images/${image}`} alt="" fill sizes="(min-width:1024px) 20vw, (min-width:768px) 33vw, 50vw" className="object-cover transition-transform group-hover:scale-105" />
            </div>
            <div className="flex items-center justify-between gap-2 p-3">
              <h3 className="font-semibold text-sm">{label}</h3>
              <span className="text-xs text-stone-600" aria-label={`${counts[countKey]} models`}>({counts[countKey]})</span>
            </div>
          </Link>;
        })}
      </div>
    </div>
  </section>;
}
