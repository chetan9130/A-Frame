export const memoryPages: Record<string, any>[] = [
  {
    id: "page-about",
    title: "About Amish Made Homes",
    slug: "about",
    handle: "about",
    subtitle: "American-Engineered Modular Homes, Prefab Cabins & Custom Floor Plans",
    content:
      "<p>Amish Made Homes designs, manufactures, and delivers thoughtfully engineered modular homes, prefab cabins, ADUs, and custom floor plans across all 50 states.</p>",
    body_html:
      "<p>Amish Made Homes designs, manufactures, and delivers thoughtfully engineered modular homes, prefab cabins, ADUs, and custom floor plans across all 50 states.</p>",
    status: "PUBLISHED",
    published: true,
    seoTitle: "About Amish Made Homes | Modern Modular Homes & Prefab Cabins",
    metaDescription:
      "Learn how Amish Made Homes designs and fabricates factory-direct modular homes, prefab cabins, and custom floor plans.",
    updated_at: new Date().toISOString(),
  },
];

export function getMemoryPages(): Record<string, any>[] {
  return memoryPages;
}

