export const memoryPages: Record<string, any>[] = [
  {
    id: "page-about",
    title: "About A Frames",
    slug: "about",
    handle: "about",
    subtitle: "American-Engineered Modular Homes, Prefab Cabins & Custom Floor Plans",
    content:
      "<p>A Frames designs, manufactures, and delivers thoughtfully engineered modular homes, prefab cabins, ADUs, and custom floor plans across all 50 states.</p>",
    body_html:
      "<p>A Frames designs, manufactures, and delivers thoughtfully engineered modular homes, prefab cabins, ADUs, and custom floor plans across all 50 states.</p>",
    status: "PUBLISHED",
    published: true,
    seoTitle: "About A Frames | Modern Modular Homes & Prefab Cabins",
    metaDescription:
      "Learn how A Frames designs and fabricates factory-direct modular homes, prefab cabins, and custom floor plans.",
    updated_at: new Date().toISOString(),
  },
];

export function getMemoryPages(): Record<string, any>[] {
  return memoryPages;
}

