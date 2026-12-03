import { CategoryPageTemplate } from "@/components/templates/CategoryPageTemplate";
import { getBombShelterProductById } from "@/lib/productStore";

export const metadata = {
  title: "Wood Cabins | Amish Built Cabins",
  description: "Explore Old Order Amish wood cabins in the Rustic Series.",
};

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
      products={cabins.filter((cabin): cabin is NonNullable<typeof cabin> => cabin !== null)}
    />
  );
}
