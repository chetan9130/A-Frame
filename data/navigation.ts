export interface NavItem {
  label: string;
  href?: string; // omitted for items that only toggle a dropdown
  hasDropdown?: boolean;
  children?: { label: string; href: string }[];
  badge?: string;
}

export interface MoreMenuOption {
  label: string;
  href: string;
  desc: string;
  iconName: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Modular Homes", href: "/modular-homes" },
  { label: "Prefab Homes", href: "/prefab-homes" },
  { label: "Barndominiums", href: "/barndominiums" },
  { label: "Budget House Kits", href: "/house-kits" },
  { label: "SIP Homes", href: "/sip-homes" },
  { label: "Steel House Kits", href: "/steel-house-kits" },
  { label: "Tiny Homes", href: "/tiny-homes" },
  { label: "Park Models", href: "/park-models" },
  { label: "Wood Cabins", href: "/wood-cabins" },
  { label: "Cabins", href: "/cabins" },
  { label: "ADUs & Granny Pods", href: "/adus" },
  { label: "A-Frames", href: "/a-frame-homes" },
  { label: "Commercial", href: "/commercial-modular-buildings" },
  { label: "Bomb Shelters", href: "/bomb-shelters" },
  {
    label: "Plans",
    hasDropdown: true,
    children: [
      { label: "FAQs (Start Here)", href: "/faqs" },
      { label: "Site Prep (Important)", href: "/plans/site-preparation" },
      { label: "Layaway", href: "/plans/layaway" },
      { label: "Areas We Serve", href: "/plans/service-areas" },
      { label: "Cabin Buying Process", href: "/plans/cabin-buying-process" },
      { label: "Reviews", href: "/plans/reviews" },
      { label: "Prefab Cabin FAQs (Please Read)", href: "/plans/prefab-cabin-faqs" },
    ],
  },
  { label: "More", hasDropdown: true },
];

export const MORE_BUYER_GUIDES: MoreMenuOption[] = [
  {
    label: "Delivery & Crane Setting",
    href: "/delivery",
    desc: "Nationwide freight, cranes & site prep",
    iconName: "Truck",
  },
  {
    label: "Frequently Asked Questions",
    href: "/faqs",
    desc: "Clear answers to top buyer questions",
    iconName: "HelpCircle",
  },
  {
    label: "Pricing & Packages",
    href: "/pricing",
    desc: "Turnkey cost tiers & square foot rates",
    iconName: "DollarSign",
  },
  {
    label: "Financing & Mortgages",
    href: "/financing",
    desc: "Fixed-rate loans & construction lines",
    iconName: "CreditCard",
  },
  {
    label: "How It Works",
    href: "/how-it-works",
    desc: "Simple factory build to on-site delivery steps",
    iconName: "Compass",
  },
  {
    label: "Blogs & Articles",
    href: "/blogs",
    desc: "Browse the latest articles and guides",
    iconName: "BookOpen",
  },
  {
    label: "Curated Collections",
    href: "/collections",
    desc: "Browse curated homes, cabins & floor plans",
    iconName: "FolderOpen",
  },
];

export const MORE_SERVICES_RESOURCES: MoreMenuOption[] = [
  {
    label: "Floor Plan Store",
    href: "/floor-plans",
    desc: "Browse & download construction blueprints",
    iconName: "Layers",
  },
  {
    label: "Upload Floor Plan",
    href: "/upload-floor-plan",
    desc: "Submit sketch or CAD for a custom quote",
    iconName: "FileText",
  },
  {
    label: "Factory Video Tours",
    href: "/videos",
    desc: "Watch indoor precision build walk-throughs",
    iconName: "Play",
  },
  {
    label: "About Amish Built Cabins",
    href: "/about",
    desc: "Our history, building standards & warranty",
    iconName: "Info",
  },
  {
    label: "Modular Cabins",
    href: "/modular-cabins",
    desc: "Factory-built precision timber & steel cabins",
    iconName: "Home",
  },
  {
    label: "Modular Storage & Garages",
    href: "/modular-storage",
    desc: "Durable prefab storage buildings & workshops",
    iconName: "Shield",
  },
  {
    label: "Homes Under $100k",
    href: "/modular-homes-under-100k",
    desc: "Budget-friendly cabins, tiny homes & modulars",
    iconName: "DollarSign",
  },
  {
    label: "Contact & Consultations",
    href: "/contact",
    desc: "Speak with an Amish Built Cabins specialist",
    iconName: "PhoneCall",
  },
];

export const TRUST_BADGES_TOP = [
  "Nationwide Delivery",
  "Custom Solutions",
  "Expert Support",
  "Made in USA",
];

export const TRUST_STRIP_ITEMS = [
  {
    icon: "ShieldCheck",
    title: "American-Made Craftsmanship",
    desc: "Built with quality domestic lumber and structural materials",
  },
  {
    icon: "Building2",
    title: "Vetted Amish Builders",
    desc: "Trusted factory builders known for precision and durability",
  },
  {
    icon: "Truck",
    title: "Nationwide Delivery & Setup",
    desc: "Direct-to-site freight and experienced setting crews",
  },
  {
    icon: "Wrench",
    title: "Custom Builds & Designs",
    desc: "Tailored to your property, layout, and family needs",
  },
  {
    icon: "BadgeDollarSign",
    title: "Financing Available",
    desc: "Multiple lending partners with competitive fixed-rate plans",
  },
  {
    icon: "Headset",
    title: "Expert Support & Consultation",
    desc: "Dedicated home specialists guiding you from quote to keys",
  },
];

export const WHY_CHOOSE_ITEMS = [
  {
    title: "Compare Models",
    desc: "Side-by-side floor plans, specifications, and transparent pricing.",
    icon: "Scale",
  },
  {
    title: "Direct Pricing",
    desc: "Factory-direct pricing with zero unnecessary middleman markup.",
    icon: "CircleDollarSign",
  },
  {
    title: "Custom Options",
    desc: "Custom porches, interior finishes, metal roofs, and off-grid upgrades.",
    icon: "Sliders",
  },
  {
    title: "Financing Help",
    desc: "Fast pre-approvals and terms structured to match your monthly budget.",
    icon: "CreditCard",
  },
  {
    title: "Expert Guidance",
    desc: "One-on-one consultation with our Amish Built Cabins home advisors.",
    icon: "Compass",
  },
  {
    title: "Nationwide Network",
    desc: "Experienced delivery and setup partners serving homeowners across all 50 states.",
    icon: "MapPin",
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: 1,
    title: "Browse Models",
    desc: "Explore modular homes, Amish built cabins, tiny homes, barndominiums, and house kits.",
  },
  {
    step: 2,
    title: "Customize Your Build",
    desc: "Select dimensions, floor plan layouts, exterior siding, roofing, and interior finish packages.",
  },
  {
    step: 3,
    title: "Get a Quote",
    desc: "Receive an itemized, transparent estimate including plans, factory build, and delivery.",
  },
  {
    step: 4,
    title: "Delivery & Setup",
    desc: "Our nationwide transport and crane partners deliver and set your home directly onto your property.",
  },
];

export const TRUSTED_MANUFACTURERS = [
  "Amish Heritage Builders",
  "Heartland Modular",
  "Timber Creek Cabins",
  "Prairie Ridge Homes",
  "Oakwood Craft Structures",
  "Summit Prefab Homes",
];
