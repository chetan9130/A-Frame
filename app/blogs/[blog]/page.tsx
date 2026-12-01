import { redirect } from "next/navigation";
import { getBombShelterBlogBySlug } from "@/lib/blogStore";

interface PageProps {
  params: { blog: string };
}

/**
 * Handles `/blogs/[blog]`:
 * 1. If `[blog]` matches an article slug directly (e.g. legacy 2-segment URL `/blogs/my-article-slug`),
 *    permanently redirects to the canonical 3-segment URL `/blogs/[category_slug]/[article_slug]`.
 * 2. Otherwise, redirects category index URLs (e.g. `/blogs/modular-cabins`) to `/blogs`.
 */
export default async function BlogCategoryRedirectPage({ params }: PageProps) {
  const { blog } = params;

  const directArticle = await getBombShelterBlogBySlug(blog, true);
  if (directArticle) {
    const catSlug = (
      directArticle.category_slug ||
      (directArticle.category || "building-guides").toLowerCase().replace(/[^a-z0-9]+/g, "-")
    ).replace(/^blogs-/, "");
    redirect(`/blogs/${catSlug}/${directArticle.slug || directArticle.handle}`);
  }

  redirect("/blogs");
}
