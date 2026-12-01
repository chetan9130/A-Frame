import { Coins, Truck, PencilRuler, Leaf, ShieldCheck } from "lucide-react";

const benefits = [
  { Icon: Coins, title: "Affordable Pricing", description: "Quality homes within reach" },
  { Icon: Truck, title: "Nationwide Delivery", description: "From the builder to your site" },
  { Icon: PencilRuler, title: "Custom Layouts", description: "Find a plan that fits your life" },
  { Icon: Leaf, title: "Thoughtful Design", description: "Built for everyday comfort" },
  { Icon: ShieldCheck, title: "Expert Guidance", description: "Support at every step" },
];

export function TrustStrip() {
  return <section className="home-benefits" aria-label="The Amish Built Cabins difference"><div className="site-container home-benefits-grid">
    {benefits.map(({ Icon, title, description }) => <div className="home-benefit" key={title}><Icon size={33} strokeWidth={1.6} aria-hidden="true" /><div><h2>{title}</h2><p>{description}</p></div></div>)}
  </div></section>;
}
