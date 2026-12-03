interface PlanningGuide {
  title: string;
  description: string;
  sections: { heading: string; text: string }[];
  next: { href: string; label: string };
}

export const planningGuides: Record<string, PlanningGuide> = {
  "site-preparation": {
    title: "Pre-delivery site preparation",
    description: "Use this checklist with your contractor before scheduling your cabin delivery.",
    sections: [
      { heading: "Mark the cabin footprint", text: "Choose a level, well-drained location and mark which way the entrance will face. Clear stumps and debris and leave at least three feet around the cabin for the setting crew." },
      { heading: "Walk the delivery route", text: "Check the entire route from the public road to the pad. Plan for 14 feet of clear width and height and wide turns. Send photos of gates, slopes and tight corners to the delivery team. Ask the utility provider to address overhead power lines." },
      { heading: "Confirm the foundation and permits", text: "Give your contractor the foundation specifications for your chosen model. Check local zoning, setbacks and permits before preparing the pad or pouring concrete." },
      { heading: "Prepare for hookup", text: "Arrange water, septic or sewer, and electrical connections with local trades. Confirm the access road is firm and dry and share the site contact’s number with the delivery crew." },
    ],
    next: { href: "/contact", label: "Discuss your delivery site" },
  },
  layaway: {
    title: "Cabin layaway",
    description: "Reserve a cabin package at its agreed price and pay toward it while you prepare your land.",
    sections: [
      { heading: "Choose a deposit and term", text: "A 10% deposit locks the package price for up to three years. The longer options are five years with 20% down, seven years with 30% down, or ten years with 50% down." },
      { heading: "Set your payment pace", text: "The program allows payments throughout the term without interest, a credit check or a fixed monthly installment. Ask for a written schedule showing the balance and the date it is due." },
      { heading: "If your plans change", text: "The program offers a deposit refund during the first 18 months with 30 days’ notice. Confirm the notice procedure and the terms for your chosen cabin before placing your deposit." },
      { heading: "Schedule delivery", text: "Give the team at least 45 days’ notice when you are ready to arrange delivery. Review the final payment date, site readiness and freight charges together." },
    ],
    next: { href: "/contact", label: "Ask about layaway" },
  },
  "service-areas": {
    title: "Areas we serve",
    description: "Delivery coverage depends on the building you choose and where you plan to set it.",
    sections: [
      { heading: "Modular cabins and homes", text: "Modular cabins and homes can be delivered and set throughout the contiguous 48 states. Give the team your ZIP code and model name so they can check the route and estimate freight." },
      { heading: "Budget house kits and steel kits", text: "Affordable house kits, steel homes and steel barndominium kits ship within the lower 48 states. Ask about installation crews when requesting a steel kit estimate." },
      { heading: "Wood-framed barndominium kits", text: "Stick-framed barndominium kits also ship to Canada and Australia. Installation crew availability varies by region. Include your province or state and postal code in your inquiry." },
    ],
    next: { href: "/quote", label: "Check delivery to your property" },
  },
  "cabin-buying-process": {
    title: "Cabin buying process",
    description: "Follow your cabin from floor plan selection through delivery.",
    sections: [
      { heading: "Choose a floor plan", text: "Compare layouts against your site, household size and budget. Once the model and price are agreed, the first 25% payment reserves your place in design." },
      { heading: "Select finishes and approve the build", text: "Choose siding, flooring, cabinetry, insulation and heating or cooling options. Review the final selections and contract. A second 25% payment starts construction." },
      { heading: "Prepare your property during construction", text: "Coordinate permits, the foundation and utility work with your local contractors. Ask for a build estimate specific to the model and confirm the delivery route before the cabin leaves the shop." },
      { heading: "Confirm delivery and meet the crew", text: "Customer care checks site readiness and arranges delivery. The remaining 50% and agreed delivery and installation charges are due before dispatch." },
    ],
    next: { href: "/wood-cabins", label: "Browse wood cabins" },
  },
  "prefab-cabin-faqs": {
    title: "Prefab cabin FAQs",
    description: "Answers to practical questions about your cabin, foundation and utility connections.",
    sections: [
      { heading: "Who prepares the land and foundation?", text: "The buyer arranges site clearing, grading and the foundation. Ask for the specifications for your model before hiring a local contractor." },
      { heading: "What comes inside a turnkey cabin?", text: "Turnkey modular cabins include installed plumbing fixtures, internal electrical wiring, insulation and finished flooring. Review the model specifications for the heating system, water heater, siding and interior finish choices." },
      { heading: "Who connects the cabin to utilities?", text: "Arrange for local trades to bring electrical service, water and sewer or septic to the cabin and complete the final connections after setting." },
      { heading: "How do I know the truck can reach my site?", text: "Measure the narrowest entrance, check overhead clearance and photograph tight turns. The delivery team can review these details against the dimensions of your selected cabin." },
    ],
    next: { href: "/plans/site-preparation", label: "Read the site preparation checklist" },
  },
};
