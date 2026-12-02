export interface ResourceItem {
  slug: string;
  title: string;
  category: string;
  fileType: string;
  fileSize: string;
  description: string;
}

export const RESOURCES: ResourceItem[] = [
  {
    slug: "site-preparation-handbook",
    title: "Site Preparation & Foundation Handbook",
    category: "Site Preparation",
    fileType: "PDF Guide",
    fileSize: "4.8 MB",
    description:
      "Complete homeowner guide to lot grading, gravel pads, concrete slabs, crawlspaces, and utility hookups for modular homes and Amish built cabins.",
  },
  {
    slug: "delivery-crane-checklist",
    title: "Nationwide Delivery & Crane Setting Checklist",
    category: "Delivery & Setup",
    fileType: "Technical Guide",
    fileSize: "3.9 MB",
    description:
      "Roadway clearance widths, turning radius requirements, crane staging zones, and day-of-delivery preparation for prefab homes and cabins.",
  },
  {
    slug: "energy-efficiency-standards",
    title: "Insulation, Framing & Energy Efficiency Guide",
    category: "Craftsmanship",
    fileType: "Specification Sheet",
    fileSize: "2.1 MB",
    description:
      "Overview of Amish Built Cabins structural framing standards, R-value insulation packages, metal roofing options, and four-season comfort.",
  },
  {
    slug: "permitting-zoning-guide",
    title: "Homeowner Guide to Local Permits & Zoning",
    category: "Permitting",
    fileType: "Planning Document",
    fileSize: "3.5 MB",
    description:
      "Step-by-step guidance on navigating county building departments, ADU zoning rules, and submitting engineered blueprints for approval.",
  },
];
