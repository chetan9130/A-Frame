import Image from "next/image";
import { Breadcrumbs, BreadcrumbItem } from "@/components/ui/Breadcrumbs";

interface SubPageHeaderProps {
  badge?: string;
  title: string;
  highlight?: string;
  description: string;
  breadcrumbs: BreadcrumbItem[];
}

export function SubPageHeader({ badge, title, highlight, description, breadcrumbs }: SubPageHeaderProps) {
  return (
    <section className="catalog-page-heading">
      <div className="catalog-heading-photo" aria-hidden="true">
        <Image src="/images/affordable/hero.webp" alt="" fill sizes="(max-width: 767px) 100vw, 45vw" className="object-cover" />
      </div>
      <div className="site-container relative z-10">
        <Breadcrumbs items={breadcrumbs} />
        <div className="catalog-heading-copy">
          {badge && <p className="catalog-eyebrow">{badge}</p>}
          <h1>{title} {highlight && <span>{highlight}</span>}</h1>
          <p className="catalog-heading-description">{description}</p>
        </div>
      </div>
    </section>
  );
}
