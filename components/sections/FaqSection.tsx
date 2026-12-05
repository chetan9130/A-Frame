import React from "react";
import Image from "next/image";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { FAQS } from "@/data/faqs";
import { getBombShelterFaqs } from "@/lib/faqsStore";
import { brandText } from "@/config/brand";

const LEGACY_BUNKER_FAQ_RE = /bomb\s*shelter|bunker|overpressure|\bnbc\b|fallout|blast|ballistic|subterranean/i;

export async function FaqSection() {
  let faqsToDisplay = FAQS;
  try {
    const dynamicFaqs = await getBombShelterFaqs(true);
    const cleanFaqs = (dynamicFaqs || [])
      .filter((f) => !LEGACY_BUNKER_FAQ_RE.test(`${f.question || ""} ${f.answer || ""}`))
      .map((f) => ({
        ...f,
        question: brandText(f.question || ""),
        answer: brandText(f.answer || ""),
      }));
    if (cleanFaqs.length > 0) {
      faqsToDisplay = cleanFaqs;
    }
  } catch (err) {
    console.warn("FaqSection fallback:", err);
  }

  return (
    <section id="faq" className="bg-paper text-[#202b22] py-10 sm:py-14 lg:py-16 overflow-hidden w-full">
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Heading + Accordion */}
          <div className="lg:col-span-7">
            <h2 className="font-serif font-bold text-[28px] sm:text-[34px] lg:text-[40px] leading-none tracking-tight">
              Frequently Asked <span className="text-[#47634a]">Questions</span>
            </h2>
            <p className="mt-2 mb-6 text-sm text-[#4a5568]">
              Find helpful answers about our models, customization, and delivery.
            </p>
            <Accordion items={faqsToDisplay} />
          </div>

          <div className="lg:col-span-5 relative min-h-[380px] rounded-xl overflow-hidden bg-[#253d2b]">
            <Image src="/images/affordable/adu.webp" alt="A bright, welcoming guest home surrounded by a garden" fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#091e33] via-[#091e33]/65 to-transparent" />
            <div className="relative flex h-full flex-col justify-end items-start p-8 pt-36">
              <h3 className="font-display font-bold text-3xl text-white leading-tight">Your next chapter.<br /><span className="text-amber-300">Your new home.</span></h3>
              <p className="mt-3 text-sm text-white max-w-xs">Let's find the right space for your life, your plans, and your budget.</p>
              <Button asLink href="/quote" size="md" showArrow className="mt-5">Start Your Project</Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
