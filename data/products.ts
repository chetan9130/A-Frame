export interface ProductModel {
  id: string;
  name: string;
  price: string;
  rawPrice: number;
  badge: {
    text: string;
    color: "green" | "gold" | "blue" | "red" | "purple";
  };
  capacity: string;
  specs: string;
  features: string[];
  imageUrl: string;
  category: string;
  description: string;
}

export const FEATURED_MODELS: ProductModel[] = [
  {
    id: "bombshelter-plan-01",
    name: "Amish Built Cabins Modular Bunker — Plan 01",
    price: "$2,850,000",
    rawPrice: 2850000,
    badge: {
      text: "MODULAR BUNKER",
      color: "red",
    },
    capacity: "5,200 Sq Ft • 24-40 People",
    specs: "8 Bed / 4 Bath • 85' x 68' Multi-Module",
    features: [
      "Hardened Plate & Corrugated Structural Steel Hull",
      "Rated Occupancy: 24-40 People (5,200 Sq. Ft.)",
      "Swiss NBC Positive-Pressure Air Filtration + Manual Failover",
      "Gas-Tight Decontamination Airlock & Blast Doors",
    ],
    imageUrl: "/images/shelter-plans/plan-01-thumb.jpg",
    category: "Bomb Shelters",
    description:
      "Flagship 5,200 sq. ft. subterranean multi-module survival compound rated for 24-40 people with 30-foot inclined blast entranceway, decontamination mudroom, NBC air filtration room, and dedicated generator & battery bay.",
  },
  {
    id: "bombshelter-plan-02",
    name: "Amish Built Cabins Modular Bunker — Plan 02",
    price: "$1,450,000",
    rawPrice: 1450000,
    badge: {
      text: "MODULAR BUNKER",
      color: "red",
    },
    capacity: "2,652 Sq Ft • 16-45 People",
    specs: "6 Bed / 3 Bath • 112'-4\" x 56'-6\"",
    features: [
      "Hardened Plate & Corrugated Structural Steel Hull",
      "Rated Occupancy: 16-45 People (2,652 Sq. Ft.)",
      "Swiss NBC Positive-Pressure Air Filtration + Manual Failover",
      "Gas-Tight Decontamination Airlock & Blast Doors",
    ],
    imageUrl: "/images/shelter-plans/plan-02-thumb.jpg",
    category: "Bomb Shelters",
    description:
      "Dual-corridor dormitory, billiard lounge, and private master suite subterranean bunker engineered for 16-45 occupants.",
  },
  {
    id: "bombshelter-plan-03",
    name: "Amish Built Cabins Modular Bunker — Plan 03",
    price: "$2,200,000",
    rawPrice: 2200000,
    badge: {
      text: "MODULAR BUNKER",
      color: "red",
    },
    capacity: "4,060 Sq Ft • 20-30 People",
    specs: "6 Bed / 4 Bath • 118' x 52' Executive",
    features: [
      "Hardened Plate & Corrugated Structural Steel Hull",
      "Rated Occupancy: 20-30 People (4,060 Sq. Ft.)",
      "Swiss NBC Positive-Pressure Air Filtration + Manual Failover",
      "Secondary Concealed Emergency Escape Tunnel & Hatch",
    ],
    imageUrl: "/images/shelter-plans/plan-03-thumb.jpg",
    category: "Bomb Shelters",
    description:
      "Executive 4,060 sq. ft. luxury showroom, cinema bar, private master suite, and multi-bunk subterranean shelter.",
  },
  {
    id: "bombshelter-plan-04",
    name: "Amish Built Cabins Modular Bunker — Plan 04",
    price: "$750,000",
    rawPrice: 750000,
    badge: {
      text: "MODULAR BUNKER",
      color: "red",
    },
    capacity: "1,350 Sq Ft • 8-16 People",
    specs: "4 Bed / 2 Bath • 65'-0\" x 53'-0\"",
    features: [
      "Hardened Plate & Corrugated Structural Steel Hull",
      "Rated Occupancy: 8-16 People (1,350 Sq. Ft.)",
      "Swiss NBC Positive-Pressure Air Filtration + Manual Failover",
      "Dedicated Generator, LiFePO4 Battery & Fuel Bay",
    ],
    imageUrl: "/images/shelter-plans/plan-04-thumb.jpg",
    category: "Bomb Shelters",
    description:
      "L-Wing 4-bedroom hardened family shelter with decontamination airlock, NBC filtration bay, and dedicated generator pod.",
  },
  {
    id: "bombshelter-concrete-plan-01",
    name: "Amish Built Cabins Concrete Bunker 01 — Big Billionaire Series",
    price: "$1,850,000",
    rawPrice: 1850000,
    badge: {
      text: "CONCRETE BUNKER",
      color: "gold",
    },
    capacity: "2,379 Sq Ft • 30-40 People",
    specs: "6 Bed / 3 Bath • 221 m² Monolithic Concrete",
    features: [
      "Monolithic High-PSI Reinforced Concrete Citadel",
      "Rated Occupancy: 30-40 People (2,379 Sq. Ft.)",
      "Swiss NBC Positive-Pressure Air Filtration + Manual Failover",
      "Gas-Tight Decontamination Airlock & PT-2 Blast Doors",
    ],
    imageUrl: "/images/shelter-plans/concrete-01-thumb.jpg",
    category: "Bomb Shelters",
    description:
      "Monolithic reinforced concrete subterranean citadel engineered for 30-40 occupants with dedicated technical filtration bays and luxury living zones.",
  },
  {
    id: "bombshelter-concrete-plan-02",
    name: "Amish Built Cabins Concrete Bunker 02 — Big Billionaire Series",
    price: "$4,950,000",
    rawPrice: 4950000,
    badge: {
      text: "CONCRETE BUNKER",
      color: "gold",
    },
    capacity: "7,707 Sq Ft • 30-45 People",
    specs: "10 Bed / 6 Bath • 716 m² Monolithic Concrete",
    features: [
      "Monolithic High-PSI Reinforced Concrete Citadel",
      "Rated Occupancy: 30-45 People (7,707 Sq. Ft.)",
      "Swiss NBC Positive-Pressure Air Filtration + Manual Failover",
      "Secondary Concealed Emergency Escape Tunnel & Hatch",
    ],
    imageUrl: "/images/shelter-plans/concrete-02-thumb.jpg",
    category: "Bomb Shelters",
    description:
      "Mega-estate 7,707 sq. ft. monolithic concrete subterranean vault engineered for 30-45 occupants.",
  },
];
