"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, House, Layers3, Truck, Clock3 } from "lucide-react";

const slides = [
  { image: "hero", alt: "Illuminated glass-front A-frame in a mountain pine forest" },
  { image: "a-frame", alt: "Timber and glass A-frame nestled among the trees" },
  { image: "modular", alt: "Modern single-story modular home" },
];

export function AFrameHero() {
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  return <><section className="af-hero" aria-label="A-frame homes">
    <Image src={`/images/a-frame/${slide.image}.webp`} alt={slide.alt} fill sizes="(max-width: 600px) 1480px, 100vw" priority className="af-hero-photo"/>
    <div className="af-hero-content">
      <p className="af-award">A Frames · American-made homes</p>
      <h1>A-Frame Homes<br/>for Modern Living</h1>
      <p className="af-intro">Explore A-frame cabins, modular homes, and floor plans for your land, lifestyle, and budget.</p>
      <div className="af-actions">
        <Link href="/quote" className="af-btn af-sage">Get a Free Quote <ArrowRight/></Link>
        <Link href="/models" className="af-btn af-outline">Browse Models</Link>
        <Link href="/videos" className="af-btn af-outline">Watch Home Tours</Link>
      </div>
    </div>
    <div className="af-dots" aria-label="Choose a home photograph">{slides.map((item, i) => <button key={item.image} aria-label={item.alt} aria-pressed={i === index} onClick={() => setIndex(i)}/>)}</div>
  </section>
    <div className="af-trust af-market-benefits">
      <span><Clock3/>Factory-built homes</span><span><Layers3/>Flexible floor plans</span>
      <span><House/>Energy-efficient designs</span><span><Truck/>Nationwide delivery</span>
    </div></>;
}
