export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    id: "faq-1",
    question: "How much does an Amish Built Cabin or modular home cost?",
    answer:
      "Pricing varies by size, layout, and finish package. Compact tiny homes, ADUs, and cabins start around $35,000–$65,000, while full-size turnkey modular homes, prefab homes, and steel barndominiums range from $85,000 to $350,000+ depending on square footage, custom finishes, and site delivery.",
  },
  {
    id: "faq-2",
    question: "How long does building and delivery take?",
    answer:
      "Because our homes and cabins are crafted indoors in a climate-controlled facility, build timelines are far faster than traditional site-built construction. Most prefab cabins and tiny homes are completed in 6 to 10 weeks, and modular homes are set on your prepared foundation in just 1 to 3 days upon delivery.",
  },
  {
    id: "faq-3",
    question: "Do I need permits or a foundation before delivery?",
    answer:
      "Permit and foundation requirements depend on your county and municipality. Amish Built Cabins provides detailed floor plans, stamped engineering drawings, and guidance to help you work with your local building department and prepare a concrete slab, crawlspace, or basement foundation.",
  },
  {
    id: "faq-4",
    question: "Can I customize my cabin or modular home floor plan?",
    answer:
      "Yes. You can customize layouts, porch configurations, siding and roofing materials, kitchen cabinetry, flooring, off-grid solar packages, and energy-efficient upgrades—or upload your own floor plan sketch for a custom quote.",
  },
  {
    id: "faq-5",
    question: "Do you offer financing and nationwide delivery?",
    answer:
      "Yes. Amish Built Cabins delivers nationwide across the United States and partners with lending specialists offering fixed-rate construction loans, modular home mortgages, and personal financing options with flexible terms.",
  },
];
