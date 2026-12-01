export const memoryPages: Record<string, any>[] = [
  {
    id: "page-about",
    title: "About Amish Built Cabins",
    slug: "about",
    handle: "about",
    subtitle: "American-Engineered Modular Homes, Prefab Cabins & Custom Floor Plans",
    content:
      "<p>Amish Built Cabins designs, manufactures, and delivers thoughtfully engineered modular homes, prefab cabins, ADUs, and custom floor plans across all 50 states.</p>",
    body_html:
      "<p>Amish Built Cabins designs, manufactures, and delivers thoughtfully engineered modular homes, prefab cabins, ADUs, and custom floor plans across all 50 states.</p>",
    status: "PUBLISHED",
    published: true,
    seoTitle: "About Amish Built Cabins | Modern Modular Homes & Prefab Cabins",
    metaDescription:
      "Learn how Amish Built Cabins designs and fabricates factory-direct modular homes, prefab cabins, and custom floor plans.",
    updated_at: new Date().toISOString(),
  },
];

export function getMemoryPages(): Record<string, any>[] {
  return memoryPages;
}

