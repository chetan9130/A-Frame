export interface TestimonialItem {
  id: string;
  name: string;
  roleOrContext: string;
  location: string;
  quote: string;
  rating: number;
  avatarUrl: string;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "test-1",
    name: "Michael R.",
    roleOrContext: "Homeowner",
    location: "Newnan, Texas",
    quote:
      "The craftsmanship on our Amish Built Cabin exceeded every expectation. From selecting the floor plan to nationwide delivery and crane placement, the team made the entire process smooth and stress-free.",
    rating: 5,
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "test-2",
    name: "Jennifer L.",
    roleOrContext: "Family Homestead",
    location: "Colorado",
    quote:
      "We chose a custom modular cabin for our mountain property. The team communicated clearly through every step of site prep and delivery, and the timber finish and insulation quality are outstanding.",
    rating: 5,
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "test-3",
    name: "David K.",
    roleOrContext: "Property Owner",
    location: "Florida",
    quote:
      "Amish Built Cabins handled everything from layout customization to transport and setup. Transparent factory-direct pricing, genuine American craftsmanship, and straightforward financing with no hidden fees.",
    rating: 5,
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
  },
];
