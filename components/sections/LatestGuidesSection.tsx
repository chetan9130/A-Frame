import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { BombShelterBlogPost } from "@/lib/blogStore";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function LatestGuidesSection({ articles }: { articles: BombShelterBlogPost[] }) {
  if (!articles || articles.length === 0) return null;

  const list = articles.slice(0, 4);

  return (
    <section className="bg-white text-[#10263c] py-10 sm:py-14 border-b border-[#dce5ed] w-full">
      <div className="site-container">
        <SectionHeading
          title="Latest Home"
          highlight="News & Guides"
          subtitle="Expert guides, pricing breakdowns, factory tours, and planning tips for your home build."
          linkLabel={`View All Articles (${articles.length})`}
          linkHref="/blogs"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {list.map((post) => {
            const blogHandle = post.blog_handle || post.category_slug || "news";
            const articleSlug = post.handle || post.slug || post.id;
            const thumb = post.image_url || post.featuredImage || post.image || "/images/affordable/hero.webp";
            return (
              <Link
                key={post.id}
                href={`/blogs/${blogHandle}/${articleSlug}`}
                className="flex flex-col rounded-xl overflow-hidden bg-white border border-[#dce5ed] shadow-sm hover:shadow-xl hover:border-[#996909]/60 transition-all group"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#edf5fa]">
                  <Image
                    src={thumb}
                    alt={post.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-[#795005] uppercase tracking-wider mb-1.5">
                      <span>{post.category || "Home Guide"}</span>
                      {post.readTime && (
                        <span className="inline-flex items-center gap-1 text-[#64748b] normal-case font-normal">
                          <Clock className="w-3 h-3" />
                          {post.readTime}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-[16px] leading-snug text-[#10263c] group-hover:text-[#996909] transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    {(post.summary || post.excerpt) && (
                      <p className="mt-2 text-xs text-[#4a5568] leading-relaxed line-clamp-3">
                        {post.summary || post.excerpt}
                      </p>
                    )}
                  </div>
                  <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-display font-semibold uppercase tracking-wider text-[#075b94] group-hover:text-[#996909]">
                    Read Guide <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
