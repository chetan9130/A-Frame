import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SubPageHeader } from "@/components/ui/SubPageHeader";
import { planningGuides } from "@/data/planningGuides";

type Props = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(planningGuides).map((slug) => ({ slug }));
}

function getGuide(slug: string) {
  if (!Object.prototype.hasOwnProperty.call(planningGuides, slug)) notFound();
  return planningGuides[slug];
}

export function generateMetadata({ params }: Props): Metadata {
  const { title, description } = getGuide(params.slug);
  return { title, description };
}

export default function PlanningGuidePage({ params }: Props) {
  const guide = getGuide(params.slug);
  return (
    <>
      <SubPageHeader badge="Plans" title={guide.title} description={guide.description}
        breadcrumbs={[{ label: guide.title }]} />
      <article className="mx-auto max-w-3xl px-5 py-10 sm:py-14 text-[#202b22]">
        {guide.sections.map(({ heading, text }) => (
          <section key={heading} className="mb-7">
            <h2 className="font-display text-2xl font-bold">{heading}</h2>
            <p className="mt-2 leading-relaxed text-slate-700">{text}</p>
          </section>
        ))}
        <Link href={guide.next.href} className="font-bold underline underline-offset-4">
          {guide.next.label}
        </Link>
      </article>
    </>
  );
}
