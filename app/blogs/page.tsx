import React from "react";
import { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { getBombShelterBlogs } from "@/lib/blogStore";
import BlogsCatalog from "@/components/BlogsCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Blogs, Building Guides & Cabin Tours | Amish Built Cabins",
  description:
    "Explore our complete library of 189+ modular home construction guides, Amish cabin walkthroughs, cost breakdowns, and building articles.",
};

export default async function BlogsIndexPage() {
  const articles = await getBombShelterBlogs(true);

  return (
    <div className="min-h-screen bg-[#f6f7f9] pt-8 pb-16">
      <div className="wrap">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 bg-[#996909]/20 text-[#78550d] font-extrabold text-[11px] uppercase tracking-wider px-3.5 py-1.5 rounded-full mb-3 border border-[#996909]/40">
            <BookOpen className="w-3.5 h-3.5" /> Official Resource Center
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-[#10263c] tracking-tight">
            All Blogs &amp; Construction Guides
          </h1>
          <p className="text-[#6b7280] text-sm font-medium mt-2 max-w-2xl">
            Browse our complete archive of {articles.length}+ modular home guides, factory cabin tours, cost comparisons, and financing resources.
          </p>
        </div>

        <BlogsCatalog initialArticles={articles} />
      </div>
    </div>
  );
}
