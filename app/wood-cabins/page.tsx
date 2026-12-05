import { CategoryPageTemplate } from "@/components/templates/CategoryPageTemplate";
import { getBombShelterProductById } from "@/lib/productStore";

export const metadata = {
  title: "Wood Cabins (Rustic Series) | Amish Made Homes",
  description:
    "Explore authentic Old Order Amish wood cabins in our Rustic Series — handcrafted timber cabins built for lasting durability, multiple floor plan options, and nationwide delivery.",
};

const woodCabinKeyPoints = [
  {
    title: "Old Order Amish Craftsmanship",
    desc: "Handcrafted solid wood construction built with time-tested joinery and attention to detail.",
  },
  {
    title: "Rustic Series Floor Plans",
    desc: "Choose from Tiny Tim, Carrot Top, El Chapo Muchacho, and Big Bertha 1.0 & 2.0 layouts.",
  },
  {
    title: "Shell or Turnkey Options",
    desc: "Configure cabin shells, porches, lofts, insulation, and interior finishes to fit your budget.",
  },
  {
    title: "Nationwide Delivery",
    desc: "Delivered directly to your property with guidance on site preparation and setup.",
  },
];

// Product handles in the storefront's Rustic Series collection order.
const rusticCabinHandles = [
  "tiny-tim-cabin-old-order-amish-rustic-build",
  "carrot-top-cabin-old-order-amish-rustic-build",
  "el-chapo-muchacho-cabin-old-order-amish-rustic-build",
  "rustic-big-bertha-1-0-series-built-by-old-order-amish",
  "the-big-bertha-baby-cabin-old-order-amish-rustic-build",
];

export default async function WoodCabinsPage() {
  const cabins = await Promise.all(
    rusticCabinHandles.map((handle) => getBombShelterProductById(handle, true))
  );

  return (
    <CategoryPageTemplate
      title="Wood"
      highlight="Cabins"
      badge="Rustic Series"
      description={metadata.description}
      categoryKey="wood-cabins"
      breadcrumbs={[{ label: "Wood Cabins" }]}
      keyPoints={woodCabinKeyPoints}
      products={cabins.filter((cabin): cabin is NonNullable<typeof cabin> => cabin !== null)}
    />
  );
}
