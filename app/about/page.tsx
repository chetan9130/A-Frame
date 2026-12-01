import Image from "next/image";
import { Home, SlidersHorizontal, BadgeDollarSign, Truck, Phone } from "lucide-react";
import { SubPageHeader } from "@/components/ui/SubPageHeader";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { Button } from "@/components/ui/Button";

export const metadata = {
  title: "About Amish Built Cabins | A Place to Call Your Own",
  description: "Discover Amish Built Cabins: explore modular homes, prefab designs, tiny homes, cabins, and house kits with helpful guidance at every step.",
};
const values = [
  { Icon: Home, title: "Homes for real life", copy: "From a first home to a guest house or a weekend retreat, explore spaces for the way you live." },
  { Icon: BadgeDollarSign, title: "A clearer starting point", copy: "Compare available models and listed pricing, then request an estimate for your project." },
  { Icon: SlidersHorizontal, title: "Room to make it yours", copy: "Explore layouts, finishes, and available options to find the right fit for your needs." },
  { Icon: Truck, title: "Plan the next steps", copy: "Talk through site preparation, delivery, and installation with the team before you move forward." },
];
export default function AboutPage() {
  return <>
    <SubPageHeader badge="About Amish Built Cabins" title="A place to live." highlight="A place to belong." description="We help you explore affordable homes with practical layouts, welcoming spaces, and options for every stage of life." breadcrumbs={[{ label: "About Us" }]} />
    <section className="py-12 sm:py-16 bg-white"><div className="site-container">
      <div className="grid lg:grid-cols-2 gap-10 items-center">
        <div><p className="catalog-eyebrow">Our purpose</p><h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#102d49]">Your next chapter starts with a home that fits.</h2>
          <p className="mt-5 text-slate-600 leading-relaxed">Finding a home means balancing your space, your lifestyle, and your budget. Amish Built Cabins brings modular homes, prefab designs, tiny homes, cabins, and house kits together so you can explore your options in one place.</p>
          <p className="mt-4 text-slate-600 leading-relaxed">Browse the catalog, compare floor plans, and tell us what matters to you. Our team can help you understand available options and plan the next steps for your project.</p>
          <div className="mt-6 flex flex-wrap gap-4"><Button asLink href="/quote">Request Consultation</Button><a href="tel:+18125954033" className="inline-flex items-center gap-2 text-[#102d49] font-semibold"><Phone size={18} />812-595-4033</a></div>
        </div>
        <div className="relative aspect-[4/3] rounded-xl overflow-hidden"><Image src="/images/affordable/prefab.webp" alt="Welcoming white family home with a landscaped front yard" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" /></div>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-14">{values.map(({ Icon, title, copy }) => <article key={title} className="rounded-xl border border-[#dce5ed] p-6 bg-[#f6f9fc]"><Icon className="text-[#996909] mb-4" size={30} /><h3 className="font-display font-semibold text-xl text-[#102d49]">{title}</h3><p className="text-sm text-slate-600 mt-2 leading-relaxed">{copy}</p></article>)}</div>
    </div></section><CtaBanner />
  </>;
}
