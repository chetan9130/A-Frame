import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Clock,
  Calendar,
  ChevronRight,
  BookOpen,
  Play,
  BedDouble,
  Bath,
  Maximize,
  Sparkles,
  Award,
  Hammer,
  CheckCircle2,
  Home,
  MessageSquare,
  Download,
  FileText,
  Quote,
} from "lucide-react";
import { getBombShelterBlogs, getBombShelterBlogBySlug } from "@/lib/blogStore";
import RichHtmlContent from "@/components/RichHtmlContent";
import BlogTableOfContents from "@/components/BlogTableOfContents";
import ArticleReadingBar from "@/components/ArticleReadingBar";
import {
  stripHtml,
  truncateText,
  formatEditorialTitle,
  extractArticleSpecs,
  cleanBlogHtml,
  extractHeadingsWithIds,
} from "@/utils/text";
import { safeJsonLd } from "@/lib/sanitizeHtml";

export const dynamic = "force-dynamic";

interface PageProps {
  params: { blog: string; article: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { blog, article: slug } = params;
  const article = await getBombShelterBlogBySlug(slug, true);

  if (!article) {
    return { title: "Article Not Found | Amish Built Cabins" };
  }

  const cleanTitle = formatEditorialTitle(article.seoTitle || article.title);
  const cleanDesc = truncateText(article.metaDescription || article.excerpt || article.summary, 160);
  const catSlug = (article.category_slug || blog || "modular-homes-prefab-homes").replace(/^blogs-/, "");
  const imgSrc = article.image || article.image_url || article.featuredImage || "/images/hero-bunker.png";

  return {
    title: `${cleanTitle} | Amish Built Cabins`,
    description: cleanDesc,
    alternates: {
      canonical: `/blogs/${catSlug}/${article.slug || article.handle}`,
    },
    openGraph: {
      title: cleanTitle,
      description: cleanDesc,
      type: "article",
      url: `/blogs/${catSlug}/${article.slug || article.handle}`,
      images: imgSrc ? [{ url: imgSrc, alt: cleanTitle }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: cleanTitle,
      description: cleanDesc,
      images: imgSrc ? [imgSrc] : undefined,
    },
  };
}

function getYoutubeEmbedUrl(url?: string, htmlContent?: string): string | null {
  const source = url || htmlContent || "";
  if (!source) return null;

  const embedMatch = source.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
  if (embedMatch && embedMatch[1]) {
    return `https://www.youtube.com/embed/${embedMatch[1]}`;
  }

  const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = (url || "").match(regExp);
  if (match && match[2].length === 11) {
    return `https://www.youtube.com/embed/${match[2]}`;
  }

  return null;
}

export default async function BlogDetailPage({ params }: PageProps) {
  const { blog, article: slug } = params;
  const article = await getBombShelterBlogBySlug(slug, true);

  if (!article) {
    notFound();
  }

  const allBlogs = await getBombShelterBlogs(true);
  const relatedArticles = allBlogs
    .filter((a) => (a.slug || a.handle) !== (article.slug || article.handle))
    .slice(0, 4);

  const rawHtml = Array.isArray(article.content)
    ? article.content.join("\n")
    : String(article.body_html || article.content || "");

  const videoEmbed = getYoutubeEmbedUrl(article.embeddedVideoUrl, rawHtml);
  const cleanedHtml = cleanBlogHtml(rawHtml, Boolean(videoEmbed));
  const { htmlWithIds, headings: extractedHeadings } = extractHeadingsWithIds(cleanedHtml);

  const displayTitle = formatEditorialTitle(article.title);
  const formattedBlogName = formatEditorialTitle(article.category || blog.replace(/-/g, " "));
  const extractedSpecs = extractArticleSpecs(article.title, rawHtml);

  const specs = {
    price: article.price || article.startingPrice || extractedSpecs.price,
    sqft: article.sqft || extractedSpecs.sqft,
    bedrooms: article.bedrooms
      ? /^\d+$/.test(String(article.bedrooms).trim())
        ? `${article.bedrooms} Bedrooms`
        : String(article.bedrooms)
      : extractedSpecs.bedrooms,
    bathrooms: article.bathrooms
      ? /^\d+(\.\d+)?$/.test(String(article.bathrooms).trim())
        ? `${article.bathrooms} Bathrooms`
        : String(article.bathrooms)
      : extractedSpecs.bathrooms,
    loft:
      article.hasLoft !== undefined && article.hasLoft !== ""
        ? article.hasLoft === true || String(article.hasLoft).toLowerCase() === "yes" || String(article.hasLoft).toLowerCase() === "included"
          ? "Included (+ Loft)"
          : String(article.hasLoft)
        : extractedSpecs.loft,
    quality: article.qualityBadge || extractedSpecs.quality,
    builtType: article.buildType || extractedSpecs.builtType,
    style: article.buildingStyle || extractedSpecs.style,
  };

  const hasExplicitModelSpecs = Boolean(
    article.sqft ||
      article.bedrooms ||
      article.bathrooms ||
      article.price ||
      article.startingPrice ||
      (extractedSpecs.sqft && extractedSpecs.bedrooms) ||
      /\bcabin\s+tour\b|\bfloor\s+plan\b|\bmodular\s+cabin\b/i.test(article.title)
  );

  const customFeatures =
    Array.isArray(article.customFeatures) && article.customFeatures.length > 0
      ? article.customFeatures.filter((f) => f && (f.title || f.label || f.desc || f.value))
      : [];

  const tocItems = [...extractedHeadings];
  if (videoEmbed && !tocItems.some((h) => h.text.toLowerCase().includes("video"))) {
    tocItems.unshift({ id: "video-tour", text: "Full Video Walkthrough & Tour", level: 2 });
  }
  if (customFeatures.length > 0) {
    tocItems.push({ id: "key-features", text: "Key Structural Features & Highlights", level: 2 });
  }
  tocItems.push({ id: "pricing-customization", text: "Custom Quotes & Floor Plan Options", level: 2 });

  const heroImageSrc =
    article.heroBackground || article.image || article.image_url || article.featuredImage || "/images/hero-bunker.png";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: displayTitle,
    description: truncateText(article.excerpt || article.summary, 160),
    image: heroImageSrc ? [heroImageSrc] : [],
    datePublished: article.published_at || article.created_at || new Date().toISOString(),
    dateModified: article.published_at || article.created_at || new Date().toISOString(),
    author: {
      "@type": "Organization",
      name: article.author || "Amish Built Cabins Engineering Team",
    },
    publisher: {
      "@type": "Organization",
      name: "Amish Built Cabins",
    },
  };

  return (
    <div className="min-h-screen bg-[#f5f6f8] pb-20">
      <ArticleReadingBar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      {/* ===================================================================== */}
      {/* SECTION 1: FULL-WIDTH CINEMATIC HERO WITH INTEGRATED BREADCRUMB & META */}
      {/* ===================================================================== */}
      <section className="relative w-full min-h-[460px] lg:min-h-[520px] flex flex-col justify-between overflow-hidden bg-[#091e33]">
        {/* Full-bleed background image */}
        <img
          src={heroImageSrc}
          alt={displayTitle}
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
        />
        {/* Multi-layer architectural dark vignette for crisp text legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#091e33]/95 via-[#091e33]/80 to-[#091e33]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#091e33] via-[#091e33]/35 to-[#091e33]/60" />

        {/* Top Breadcrumb Bar Inside Hero */}
        <div className="relative z-10 wrap pt-6 pb-4">
          <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-xs font-bold text-white/75">
            <Link href="/" className="hover:text-[#996909] transition-colors flex items-center gap-1">
              <Home className="w-3.5 h-3.5 text-[#996909]" /> Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-white/40" />
            <Link href="/blogs" className="hover:text-[#996909] transition-colors">
              Blogs
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-white/40" />
            <Link href="/blogs" className="hover:text-[#996909] transition-colors text-white/90">
              {formattedBlogName}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-white/40" />
            <span className="text-[#996909] truncate max-w-[260px] sm:max-w-md">
              {displayTitle}
            </span>
          </nav>
        </div>

        {/* Center Hero Title & Subtitle */}
        <div className="relative z-10 wrap my-auto py-8 lg:py-12">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 mb-4">
              <span className="bg-[#996909] text-[#10263c] font-black text-[11px] px-3.5 py-1.5 rounded-full uppercase tracking-wider shadow-md">
                {article.category || formattedBlogName}
              </span>
            </div>

            <h1 className="font-sans text-2xl sm:text-4xl lg:text-[42px] font-black text-white leading-[1.15] tracking-tight mb-4 drop-shadow-sm">
              {displayTitle}
            </h1>

            <p className="text-white/85 text-sm sm:text-base lg:text-[17px] font-medium leading-relaxed max-w-3xl">
              {truncateText(
                stripHtml(article.excerpt || article.summary) ||
                  "Explore full architectural specifications, factory engineering highlights, and turnkey pricing options for this modular build.",
                210
              )}
            </p>
          </div>
        </div>

        {/* Bottom 4-Icon Meta Bar Inside Hero */}
        <div className="relative z-10 border-t border-white/15 bg-black/40 backdrop-blur-md">
          <div className="wrap py-3.5 flex flex-wrap items-center gap-x-7 gap-y-2 text-xs font-bold text-white/85">
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#996909]" />
              <span className="text-white/60 font-semibold">Updated:</span> {article.date || "Recent"}
            </span>
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#996909]" />
              <span className="text-white/60 font-semibold">Reading Time:</span> {article.readTime || "5 min read"}
            </span>
            <span className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#996909]" />
              <span className="text-white/60 font-semibold">Category:</span> {article.category || formattedBlogName}
            </span>
            <span className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#996909]" />
              <span className="text-white/60 font-semibold">Comments:</span> 0
            </span>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 2: STICKY HORIZONTAL QUICK SPEC RIBBON BAR (CABIN/MODEL POSTS) */}
      {/* ===================================================================== */}
      {hasExplicitModelSpecs && (
        <div className="sticky top-0 z-30 bg-white border-b border-[#e5e7eb] shadow-[0_4px_20px_rgba(16,24,40,0.06)]">
          <div className="wrap py-3 flex flex-wrap items-center justify-between gap-4">
            {/* Spec Items */}
            <div className="flex items-center flex-wrap gap-x-6 gap-y-2">
              {specs.sqft && (
                <>
                  <div className="flex items-center gap-2 text-xs sm:text-[13px] font-extrabold text-[#10263c]">
                    <Maximize className="w-4 h-4 text-[#795005] shrink-0" />
                    <span>{specs.sqft}</span>
                  </div>
                  <div className="hidden sm:block h-4 w-px bg-gray-200" />
                </>
              )}

              {specs.bedrooms && (
                <>
                  <div className="flex items-center gap-2 text-xs sm:text-[13px] font-extrabold text-[#10263c]">
                    <BedDouble className="w-4 h-4 text-[#795005] shrink-0" />
                    <span>{specs.bedrooms}</span>
                  </div>
                  <div className="hidden sm:block h-4 w-px bg-gray-200" />
                </>
              )}

              {specs.bathrooms && (
                <>
                  <div className="flex items-center gap-2 text-xs sm:text-[13px] font-extrabold text-[#10263c]">
                    <Bath className="w-4 h-4 text-[#795005] shrink-0" />
                    <span>{specs.bathrooms}</span>
                  </div>
                  <div className="hidden sm:block h-4 w-px bg-gray-200" />
                </>
              )}

              <div className="hidden md:flex items-center gap-2 text-xs sm:text-[13px] font-extrabold text-[#10263c]">
                <Sparkles className="w-4 h-4 text-[#795005] shrink-0" />
                <span>{specs.loft}</span>
              </div>

              <div className="hidden lg:block h-4 w-px bg-gray-200" />

              <div className="hidden lg:flex items-center gap-2 text-xs sm:text-[13px] font-extrabold text-[#10263c]">
                <Award className="w-4 h-4 text-[#795005] shrink-0" />
                <span>{specs.quality}</span>
              </div>

              <div className="hidden xl:block h-4 w-px bg-gray-200" />

              <div className="hidden xl:flex items-center gap-2 text-xs sm:text-[13px] font-extrabold text-[#10263c]">
                <Hammer className="w-4 h-4 text-[#795005] shrink-0" />
                <span>{specs.builtType}</span>
              </div>
            </div>

            {/* Right CTA Button */}
            <Link
              href="/quote"
              className="ml-auto bg-[#795005] hover:bg-[#78550d] text-white font-black text-xs sm:text-[13px] px-5 py-2.5 rounded-xl shadow-sm transition-all inline-flex items-center gap-1.5 shrink-0"
            >
              Request a Quote <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SECTION 3: MAIN 2-COLUMN EDITORIAL LAYOUT (LEFT 66% / RIGHT 34%)      */}
      {/* ===================================================================== */}
      <div className="wrap pt-8 lg:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ================================================================= */}
          {/* LEFT COLUMN: ARTICLE BODY, VIDEO WALKTHROUGH & EDITORIAL CONTENT  */}
          {/* ================================================================= */}
          <div className="lg:col-span-8 space-y-8">
            <article className="bg-white rounded-[22px] border border-[#e7e9ee] p-6 sm:p-10 shadow-[0_8px_30px_rgba(16,24,40,0.04)]">
              {/* Auto-Generated Collapsible Table of Contents */}
              <BlogTableOfContents items={tocItems} />

              {/* Optional Custom Introduction Section */}
              {article.introduction && article.introduction.trim() && (
                <div
                  id="introduction"
                  className="mb-9 pb-7 border-b border-[#e7e9ee] bg-[#fbfbf9] p-5 sm:p-6 rounded-2xl border-l-4 border-l-[#996909]"
                >
                  <p className="text-[16px] sm:text-[17px] text-[#1f2937] font-semibold leading-[1.8]">
                    {article.introduction}
                  </p>
                </div>
              )}

              {/* Featured Video Tour Section (Only rendered when a real YouTube video exists) */}
              {videoEmbed && (
                <div id="video-tour" className="mb-10 pb-8 border-b border-[#e7e9ee] scroll-mt-24">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-lg bg-[#795005] text-white flex items-center justify-center shadow-sm">
                        <Play className="w-4 h-4 fill-current" />
                      </span>
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#795005] block">
                          Featured Video Walkthrough
                        </span>
                        <h2 className="font-sans text-lg sm:text-xl font-black text-[#10263c]">
                          Watch the Full Cabin &amp; Modular Home Tour
                        </h2>
                      </div>
                    </div>
                  </div>

                  <div className="relative aspect-video rounded-2xl overflow-hidden shadow-lg border border-[#e7e9ee] bg-[#091e33]">
                    <iframe
                      src={videoEmbed}
                      title={displayTitle}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}

              {/* Optional Editorial Pull Quote */}
              {article.pullQuote && article.pullQuote.trim() && (
                <blockquote className="my-8 p-6 sm:p-8 rounded-2xl bg-[#fdfbf7] border border-[#fef3c7] border-l-4 border-l-[#996909] relative">
                  <Quote className="w-8 h-8 text-[#996909]/30 absolute top-4 right-5" />
                  <p className="font-sans text-lg sm:text-xl font-black text-[#10263c] italic leading-relaxed mb-3">
                    &ldquo;{article.pullQuote}&rdquo;
                  </p>
                  {article.pullQuoteAuthor && (
                    <footer className="text-xs font-extrabold uppercase tracking-wider text-[#78550d]">
                      — {article.pullQuoteAuthor}
                    </footer>
                  )}
                </blockquote>
              )}

              {/* Optional Key Features Grid (Only when explicitly populated in Admin) */}
              {customFeatures.length > 0 && (
                <div id="key-features" className="mb-10 pb-8 border-b border-[#e7e9ee] scroll-mt-24">
                  <h2 className="font-sans text-xl sm:text-2xl font-black text-[#10263c] mb-5 flex items-center gap-2.5">
                    <span className="w-1.5 h-6 bg-[#996909] rounded-full inline-block" />
                    Key Features &amp; Architectural Highlights
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {customFeatures.map((feat, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#f9fafb] border border-[#e7e9ee] hover:border-[#996909] hover:bg-white transition-all"
                      >
                        <div className="w-8 h-8 rounded-lg bg-[#996909]/20 border border-[#996909]/40 flex items-center justify-center shrink-0 mt-0.5">
                          <CheckCircle2 className="w-4 h-4 text-[#78550d]" />
                        </div>
                        <div>
                          <h3 className="text-[14px] font-black text-[#10263c] mb-0.5">
                            {feat.title || feat.label}
                          </h3>
                          <p className="text-xs text-[#6b7280] font-medium leading-relaxed">
                            {feat.desc || feat.value}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Cleaned Main Article Body (Duplicate H1s and duplicate iframes removed, H2/H3 IDs injected) */}
              <div id="article-body" className="scroll-mt-24">
                <RichHtmlContent content={htmlWithIds || cleanedHtml} />
              </div>

              {/* In-Article Bottom Conversion Callout */}
              <div
                id="pricing-customization"
                className="mt-10 pt-8 border-t border-[#e7e9ee] scroll-mt-24"
              >
                <div className="rounded-2xl bg-gradient-to-br from-[#10263c] via-[#181a20] to-[#22252d] text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-lg">
                  <div className="max-w-xl">
                    <span className="inline-block bg-[#996909] text-[#10263c] font-black text-[10px] uppercase tracking-widest px-3 py-1 rounded-md mb-2.5">
                      Custom Factory Engineering
                    </span>
                    <h3 className="font-sans text-xl sm:text-2xl font-black text-white mb-2">
                      Ready to Price or Customize This Plan?
                    </h3>
                    <p className="text-white/75 text-xs sm:text-sm leading-relaxed">
                      Get direct factory pricing, state-stamped engineering blueprints, and custom floor plan modifications tailored to your land.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 w-full md:w-auto shrink-0">
                    <Link
                      href="/quote"
                      className="bg-[#795005] hover:bg-[#78550d] text-white font-black text-xs uppercase tracking-wider px-6 py-3.5 rounded-xl text-center transition-all shadow-md"
                    >
                      Request Custom Build Quote
                    </Link>
                    <Link
                      href="/floor-plans"
                      className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-xl text-center transition-all"
                    >
                      Browse Similar Floor Plans
                    </Link>
                  </div>
                </div>
              </div>

              {/* Tags Footer */}
              {article.tags && article.tags.length > 0 && (
                <div className="mt-8 pt-6 border-t border-[#e7e9ee] flex items-center flex-wrap gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-[#6b7280] mr-1">
                    Article Tags:
                  </span>
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs font-bold bg-[#f6f7f9] text-[#4b5563] px-3 py-1 rounded-lg border border-[#e7e9ee]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </article>
          </div>

          {/* ================================================================= */}
          {/* RIGHT STICKY SIDEBAR: QUOTE CARD, KEY SPECS TABLE & RELATED       */}
          {/* ================================================================= */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
            {/* CARD 1: GET A PERSONALIZED QUOTE */}
            <div className="bg-white rounded-[20px] border border-[#e7e9ee] p-6 shadow-[0_10px_30px_rgba(16,24,40,0.06)]">
              <h3 className="font-sans text-xl font-black text-[#10263c] mb-1.5">
                Get a Personalized Quote
              </h3>
              <p className="text-xs text-[#6b7280] font-medium leading-relaxed mb-5">
                Interested in this modular build? Request a custom quote or download our full floor plan catalog.
              </p>

              <div className="space-y-3">
                <Link
                  href="/quote"
                  className="w-full bg-[#795005] hover:bg-[#78550d] text-white font-black text-sm py-3.5 px-5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4" /> Request a Quote
                </Link>
                <Link
                  href="/floor-plans"
                  className="w-full bg-[#f8f9fa] hover:bg-[#eef0f4] text-[#10263c] border border-[#d5d9e0] font-extrabold text-sm py-3.5 px-5 rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4 text-[#795005]" /> Download Brochure
                </Link>
              </div>
            </div>

            {/* CARD 2: KEY SPECS TABLE (ONLY FOR CABIN / FLOOR PLAN ARTICLES) */}
            {hasExplicitModelSpecs && (
              <div className="bg-white rounded-[20px] border border-[#e7e9ee] p-6 shadow-[0_10px_30px_rgba(16,24,40,0.05)]">
                <h3 className="font-sans text-lg font-black text-[#10263c] pb-3 mb-3 border-b border-[#e7e9ee]">
                  Key Specs
                </h3>
                <div className="divide-y divide-[#f1f3f7] text-xs">
                  {specs.price && (
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#6b7280]">Starting Price:</span>
                      <span className="font-black text-[#795005] text-sm">{specs.price}</span>
                    </div>
                  )}
                  {specs.sqft && (
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#6b7280]">Square Footage:</span>
                      <span className="font-extrabold text-[#10263c]">{specs.sqft}</span>
                    </div>
                  )}
                  {specs.bedrooms && (
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#6b7280]">Bedrooms:</span>
                      <span className="font-extrabold text-[#10263c]">{specs.bedrooms}</span>
                    </div>
                  )}
                  {specs.bathrooms && (
                    <div className="py-2.5 flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#6b7280]">Bathrooms:</span>
                      <span className="font-extrabold text-[#10263c]">{specs.bathrooms}</span>
                    </div>
                  )}
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#6b7280]">Loft Space:</span>
                    <span className="font-extrabold text-[#10263c]">{specs.loft}</span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#6b7280]">Style:</span>
                    <span className="font-extrabold text-[#10263c]">{specs.style}</span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#6b7280]">Build Type:</span>
                    <span className="font-extrabold text-[#10263c]">{specs.builtType}</span>
                  </div>
                </div>
              </div>
            )}

            {/* CARD 3: RELATED ARTICLES */}
            <div className="bg-white rounded-[20px] border border-[#e7e9ee] p-6 shadow-[0_10px_30px_rgba(16,24,40,0.05)]">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#e7e9ee]">
                <h3 className="font-sans text-lg font-black text-[#10263c]">
                  Related Articles
                </h3>
                <Link
                  href="/blogs"
                  className="text-[11px] font-extrabold text-[#795005] hover:underline"
                >
                  View All
                </Link>
              </div>

              <div className="space-y-4">
                {relatedArticles.map((rel) => {
                  const relCatSlug = (
                    rel.category_slug ||
                    (rel.category || "building-guides").toLowerCase().replace(/[^a-z0-9]+/g, "-")
                  ).replace(/^blogs-/, "");
                  const relSlug = rel.slug || rel.handle;
                  const relImg = rel.image || rel.image_url || rel.featuredImage || "/images/hero-bunker.png";
                  return (
                    <Link
                      key={rel.id}
                      href={`/blogs/${relCatSlug}/${relSlug}`}
                      className="group flex items-center gap-3.5 p-2 -mx-2 rounded-xl hover:bg-[#f8f9fa] transition-colors"
                    >
                      <div className="w-16 h-14 rounded-lg overflow-hidden bg-gray-100 shrink-0 border border-[#e7e9ee]">
                        <img
                          src={relImg}
                          alt={rel.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-extrabold text-[#10263c] group-hover:text-[#795005] transition-colors line-clamp-2 leading-snug">
                          {formatEditorialTitle(rel.title)}
                        </h4>
                        <span className="text-[10px] font-bold text-[#6b7280] mt-1 block">
                          {rel.date || "Recent"} • {rel.readTime || "5 min read"}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#795005] shrink-0" />
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* CARD 4: BOTTOM CALLOUT CARD */}
            <div className="relative rounded-[20px] overflow-hidden bg-[#10263c] text-white p-6 shadow-xl border border-white/10">
              <div className="relative z-10">
                <span className="inline-block bg-[#996909] text-[#10263c] font-black text-[10px] uppercase tracking-wider px-2.5 py-1 rounded mb-3">
                  Custom Builds Available
                </span>
                <h3 className="font-sans text-xl font-black text-white mb-2 leading-snug">
                  Planning Your Dream Cabin?
                </h3>
                <p className="text-white/75 text-xs leading-relaxed mb-5">
                  Explore customizable modular floor plans, turnkey delivery timelines, and financing options with our building specialists.
                </p>
                <Link
                  href="/contact"
                  className="w-full bg-[#996909] hover:bg-[#e5a706] text-[#10263c] font-black text-xs uppercase tracking-wider py-3.5 px-4 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md"
                >
                  Speak with Our Experts <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
