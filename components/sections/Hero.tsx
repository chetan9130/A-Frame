import Image from "next/image";
import { ArrowRight, CalendarCheck } from "lucide-react";

export function Hero() {
  return (
    <section className="home-hero" aria-labelledby="home-title">
      <Image src="/images/affordable/cabin-hero.webp" alt="Timber cabin with a warmly lit porch at sunset" fill priority quality={85} sizes="(max-width: 639px) 1710px, (max-width: 1440px) 1440px, 100vw" className="home-hero-image" />
      <div className="home-hero-shade" />
      <div className="site-container relative z-10">
        <div className="home-hero-copy">
          <h1 id="home-title">Find your<br /><em>dream home</em></h1>
          <p className="home-hero-highlight"><span>At a price you can afford.</span></p>
          <p className="home-hero-description">Affordable prefab, modular, and family homes across the country — quality, comfort, and value for every stage of life.</p>
          <div className="home-hero-actions">
            <a href="#featured-models" className="home-action home-action-primary gold-finish">Explore Homes <ArrowRight size={19} /></a>
            <a href="#financing" className="home-action home-action-secondary"><CalendarCheck size={20} /> Request Consultation</a>
          </div>
        </div>
      </div>
    </section>
  );
}
