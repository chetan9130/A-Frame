"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  FileText,
  Save,
  ArrowLeft,
  Search,
  Layers,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  Globe,
  Share2,
  Shield,
  Eye,
  EyeOff,
  Plus,
  Edit2,
  Calendar,
  AlertTriangle,
} from "lucide-react";
import ImageUpload from "@/components/admin/ImageUpload";
import { getPageUrl } from "@/lib/publicData";

export default function AdminEditPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = params?.id as string;
  const pageId = rawId ? decodeURIComponent(rawId) : "";

  const [page, setPage] = useState<any>(null);
  const [sections, setSections] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSectionsLoading, setIsSectionsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchSections = async (targetId: string) => {
    setIsSectionsLoading(true);
    try {
      const res = await fetch(`/api/admin/sections?pageId=${encodeURIComponent(targetId)}`, { cache: "no-store" });
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setSections(json.data);
      }
    } catch (e) {
      console.error("Error loading sections:", e);
    } finally {
      setIsSectionsLoading(false);
    }
  };

  const fetchPage = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/pages/${encodeURIComponent(pageId)}`, { cache: "no-store" });
      const json = await res.json();
      if (json.success && json.data) {
        setPage(json.data);
        await fetchSections(json.data.id || pageId);
      } else {
        setMessage({ type: "error", text: json.error?.message || "Page not found in database." });
      }
    } catch (e) {
      setMessage({ type: "error", text: "Error loading page details." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleSectionVisibility = async (sectionId: string, currentVal: boolean) => {
    try {
      const res = await fetch(`/api/admin/sections/${encodeURIComponent(sectionId)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggleVisibility", is_visible: !currentVal }),
      });
      const json = await res.json();
      if (json.success) {
        setSections((prev) =>
          prev.map((s) => (s.id === sectionId ? { ...s, is_visible: !currentVal, isVisible: !currentVal } : s))
        );
      }
    } catch (e) {
      console.error("Failed to toggle section visibility:", e);
    }
  };

  useEffect(() => {
    if (pageId) fetchPage();
  }, [pageId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);

    const cleanSlug = (page.slug || page.handle || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (!cleanSlug || cleanSlug === "undefined" || cleanSlug === "null") {
      setMessage({ type: "error", text: "Please provide a valid URL slug (e.g. 'about' or 'warranty-certifications')." });
      setIsSaving(false);
      return;
    }

    try {
      const res = await fetch(`/api/admin/pages/${encodeURIComponent(pageId)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...page,
          slug: cleanSlug,
        }),
      });
      const json = await res.json();

      if (json.success) {
        setPage(json.data);
        setMessage({ type: "success", text: "Page saved successfully to database!" });
        // If slug changed, update URL without reload if needed
        if (json.data.slug && json.data.id && json.data.id !== pageId) {
          router.replace(`/admin/pages/${encodeURIComponent(json.data.id)}`);
        }
      } else {
        setMessage({ type: "error", text: json.error?.message || "Failed to update page in database." });
      }
    } catch (e: any) {
      setMessage({ type: "error", text: e.message || "Network error while saving." });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-24 text-center text-gray-500 text-xs flex flex-col items-center gap-3">
        <Loader2 className="w-7 h-7 animate-spin text-[#996909]" />
        <span className="font-semibold text-sm text-[#10263c]">Loading page data from database...</span>
      </div>
    );
  }

  if (!page) {
    return (
      <div className="text-center py-20 bg-white rounded-2xl border border-[#dce5ed] p-8 max-w-lg mx-auto">
        <AlertTriangle className="w-10 h-10 text-[#996909] mx-auto mb-3" />
        <h2 className="text-lg font-serif font-bold text-[#10263c]">Page Not Found</h2>
        <p className="text-xs text-[#415a6b] mt-1">The requested page does not exist in the database.</p>
        <Link href="/admin/pages" className="text-xs font-bold text-[#996909] hover:underline mt-4 inline-block">
          ← Back to All Pages
        </Link>
      </div>
    );
  }

  const livePath = getPageUrl(page);
  const isSlugValid = livePath !== null;

  return (
    <form onSubmit={handleSave} className="space-y-6 animate-in fade-in pb-16">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#dce5ed] pb-5">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/pages"
            className="p-2.5 rounded-xl border border-[#cbd8e4] bg-white text-[#10263c] hover:bg-[#f3efe6] transition-all shadow-2xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-serif font-bold text-[#10263c] tracking-tight">
                Edit: {page.title}
              </h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  page.status === "PUBLISHED"
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : page.status === "DRAFT"
                    ? "bg-red-50 text-[#b91c1c] border border-red-200"
                    : "bg-gray-100 text-gray-700 border border-gray-200"
                }`}
              >
                {page.status || "PUBLISHED"}
              </span>
            </div>
            <p className="text-xs text-[#415a6b] font-mono mt-0.5">
              Route: {isSlugValid ? <strong className="text-[#10263c]">{livePath}</strong> : <span className="text-red-600 font-bold">Missing valid slug</span>}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {isSlugValid && (
            <a
              href={livePath!}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 text-[#b91c1c] hover:bg-red-100 text-xs font-bold transition-all shadow-2xs cursor-pointer"
              title="Open live page in a new browser tab"
            >
              <ExternalLink className="w-4 h-4" />
              <span>View Live Page</span>
            </a>
          )}
          <Link
            href={`/admin/sections?pageId=${page.id || pageId}`}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#cbd8e4] bg-white text-[#10263c] hover:bg-[#f3efe6] text-xs font-bold transition-all shadow-2xs"
          >
            <Layers className="w-4 h-4 text-[#996909]" />
            <span>Manage Sections ({page.sectionCount ?? page.sections?.length ?? 0})</span>
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#996909] hover:bg-[#795005] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition-all disabled:opacity-50 cursor-pointer"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl flex items-center gap-3 text-xs font-semibold animate-in slide-in-from-top-1 ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
              : "bg-red-50 text-red-900 border border-red-200"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left 2 Cols: Page Core Content & SEO */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Info */}
          <div className="bg-white p-6 rounded-[18px] border border-[#dce5ed] shadow-[0_12px_35px_rgba(16,38,60,0.04)] space-y-4">
            <h2 className="text-sm font-serif font-bold text-[#10263c] border-b border-[#dce5ed] pb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#996909]" />
              <span>Page Identification & Content</span>
            </h2>

            <div>
              <label className="block text-xs font-bold text-[#10263c] mb-1.5">Page Title *</label>
              <input
                type="text"
                required
                value={page.title || ""}
                onChange={(e) => setPage({ ...page, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd8e4] bg-[#f3efe6] text-xs text-[#10263c] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#996909]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#10263c] mb-1.5">URL Slug (Path) *</label>
              <div className="flex items-center rounded-xl border border-[#cbd8e4] bg-[#f3efe6] overflow-hidden focus-within:ring-2 focus-within:ring-[#996909] focus-within:bg-white">
                <span className="px-3 text-[#415a6b] font-mono text-xs border-r border-[#cbd8e4] bg-[#eef0f4] py-2.5">/</span>
                <input
                  type="text"
                  required
                  value={page.slug || ""}
                  onChange={(e) => setPage({ ...page, slug: e.target.value.toLowerCase().replace(/[^a-z0-9_-]+/g, "-") })}
                  className="w-full px-3 py-2.5 text-xs font-mono font-bold bg-transparent text-[#10263c] focus:outline-none"
                />
              </div>
              <p className="text-[10px] text-[#415a6b] mt-1 font-mono">
                Live URL: /{page.slug === "home" ? "" : (page.slug || "").replace(/[^a-z0-9_-]+/g, "-")}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#10263c] mb-1.5">Subtitle / Tagline</label>
              <input
                type="text"
                value={page.subtitle || ""}
                onChange={(e) => setPage({ ...page, subtitle: e.target.value })}
                placeholder="Brief summary displayed under the page hero heading"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd8e4] bg-[#f3efe6] text-xs text-[#10263c] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#996909]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#10263c] mb-1.5">Body Content (HTML / Narrative Text)</label>
              <textarea
                rows={8}
                value={page.content || ""}
                onChange={(e) => setPage({ ...page, content: e.target.value })}
                placeholder="Enter rich text, paragraphs, or editorial HTML content for this page..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd8e4] bg-[#f3efe6] text-xs font-mono text-[#10263c] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#996909]"
              />
            </div>
          </div>

          {/* Modular Page Sections */}
          <div className="bg-white p-6 rounded-[18px] border border-[#dce5ed] shadow-[0_12px_35px_rgba(16,38,60,0.04)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#dce5ed] pb-4">
              <div>
                <h2 className="text-sm font-serif font-bold text-[#10263c] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#996909]" />
                  <span>Modular Page Sections ({sections.length})</span>
                </h2>
                <p className="text-[11px] text-[#415a6b] mt-0.5">
                  Dynamic layout blocks rendered in sequence on <strong className="text-[#10263c] font-mono">{livePath || page.slug}</strong>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/sections?pageId=${page.id || pageId}&action=create`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#996909] hover:bg-[#795005] text-white text-xs font-bold transition-all shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Section</span>
                </Link>
                <Link
                  href={`/admin/sections?pageId=${page.id || pageId}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#cbd8e4] bg-white hover:bg-[#f3efe6] text-[#10263c] text-xs font-bold transition-all shadow-2xs"
                >
                  <Edit2 className="w-3.5 h-3.5 text-[#996909]" />
                  <span>Full Section Editor</span>
                </Link>
              </div>
            </div>

            {isSectionsLoading ? (
              <div className="py-8 text-center text-xs text-[#415a6b] flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#996909]" />
                <span>Loading modular sections from database...</span>
              </div>
            ) : sections.length === 0 ? (
              <div className="py-8 text-center bg-[#f7f5ef] rounded-xl border border-dashed border-[#cbd8e4] p-6 space-y-2">
                <Layers className="w-8 h-8 text-[#9ca3af] mx-auto" />
                <p className="text-xs font-bold text-[#10263c]">No sections configured for this page yet</p>
                <p className="text-[11px] text-[#415a6b]">
                  Create modular sections (Hero, Trust cards, FAQs, CTA) to build out this landing page.
                </p>
                <Link
                  href={`/admin/sections?pageId=${page.id || pageId}&action=create`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 mt-2 rounded-xl bg-[#996909] text-white text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create First Section</span>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#eef0f4] border border-[#dce5ed] rounded-xl overflow-hidden">
                {sections.map((section: any, idx: number) => {
                  const isVisible = section.isVisible !== false && section.is_visible !== false;
                  const secType = section.type || section.section_type || "BLOCK";
                  return (
                    <div
                      key={section.id || idx}
                      className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white hover:bg-[#fcfdfe] transition-colors"
                    >
                      <div className="flex items-start sm:items-center gap-3">
                        <span className="w-6 h-6 rounded-lg bg-gray-100 text-[#4b5563] text-[11px] font-mono font-bold flex items-center justify-center shrink-0">
                          {section.sort_order ?? section.display_order ?? idx + 1}
                        </span>

                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-red-50 text-[#b91c1c] border border-red-200">
                              {secType}
                            </span>
                            <h4 className="text-xs font-bold text-[#10263c]">
                              {section.title || "Untitled Section"}
                            </h4>
                          </div>
                          {section.subtitle && (
                            <p className="text-[11px] text-[#415a6b] line-clamp-1">
                              {section.subtitle}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleSectionVisibility(section.id, isVisible)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all cursor-pointer ${
                            isVisible
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                              : "bg-gray-100 text-gray-500 border border-gray-200 hover:bg-gray-200"
                          }`}
                          title={isVisible ? "Visible to public - click to hide" : "Hidden from public - click to show"}
                        >
                          {isVisible ? <Eye className="w-3 h-3 text-emerald-600" /> : <EyeOff className="w-3 h-3" />}
                          <span>{isVisible ? "Live" : "Hidden"}</span>
                        </button>

                        <Link
                          href={`/admin/sections?pageId=${page.id || pageId}&editSectionId=${section.id}`}
                          className="p-1.5 rounded-lg text-[#10263c] hover:bg-gray-100 border border-[#cbd8e4] transition-all"
                          title="Edit section in Section Manager"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Search Engine Optimization (SEO) */}
          <div className="bg-white p-6 rounded-[18px] border border-[#dce5ed] shadow-[0_12px_35px_rgba(16,38,60,0.04)] space-y-4">
            <div className="flex items-center gap-2 text-sm font-serif font-bold text-[#10263c] border-b border-[#dce5ed] pb-3">
              <Search className="w-4 h-4 text-[#996909]" />
              <span>Search Engine Optimization (SEO)</span>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-[#10263c]">SEO Meta Title</label>
                <span className={`text-[10px] font-mono ${(page.seoTitle?.length || 0) > 60 ? "text-[#996909] font-bold" : "text-[#415a6b]"}`}>
                  {page.seoTitle?.length || 0} / 60 chars
                </span>
              </div>
              <input
                type="text"
                value={page.seoTitle || ""}
                onChange={(e) => setPage({ ...page, seoTitle: e.target.value })}
                placeholder="e.g. Modern Steel Cabins | Amish Built Cabins"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd8e4] bg-[#f3efe6] text-xs text-[#10263c] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#996909]"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-[#10263c]">Meta Description</label>
                <span className={`text-[10px] font-mono ${(page.metaDescription?.length || 0) > 160 ? "text-[#996909] font-bold" : "text-[#415a6b]"}`}>
                  {page.metaDescription?.length || 0} / 160 chars
                </span>
              </div>
              <textarea
                rows={3}
                value={page.metaDescription || ""}
                onChange={(e) => setPage({ ...page, metaDescription: e.target.value })}
                placeholder="Concise, compelling description for search engine result snippets..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd8e4] bg-[#f3efe6] text-xs text-[#10263c] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#996909]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#10263c] mb-1.5">Canonical URL</label>
                <input
                  type="text"
                  value={page.canonicalUrl || ""}
                  onChange={(e) => setPage({ ...page, canonicalUrl: e.target.value })}
                  placeholder="https://amishbuiltcabins.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd8e4] bg-[#f3efe6] text-xs text-[#10263c] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#996909]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#10263c] mb-1.5">Robots / Indexing</label>
                <select
                  value={page.robots || "index, follow"}
                  onChange={(e) => setPage({ ...page, robots: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd8e4] bg-[#f3efe6] text-xs text-[#10263c] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#996909] cursor-pointer"
                >
                  <option value="index, follow">Index & Follow (Standard)</option>
                  <option value="noindex, follow">No Index, Follow links</option>
                  <option value="noindex, nofollow">No Index, No Follow (Private)</option>
                </select>
              </div>
            </div>
          </div>

          {/* OpenGraph & Social Sharing */}
          <div className="bg-white p-6 rounded-[18px] border border-[#dce5ed] shadow-[0_12px_35px_rgba(16,38,60,0.04)] space-y-4">
            <div className="flex items-center gap-2 text-sm font-serif font-bold text-[#10263c] border-b border-[#dce5ed] pb-3">
              <Share2 className="w-4 h-4 text-[#996909]" />
              <span>Social Media Previews (OpenGraph / Twitter)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#10263c] mb-1.5">OG Title</label>
                <input
                  type="text"
                  value={page.ogTitle || ""}
                  onChange={(e) => setPage({ ...page, ogTitle: e.target.value })}
                  placeholder="Fallback to SEO Title if empty"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd8e4] bg-[#f3efe6] text-xs text-[#10263c] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#996909]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#10263c] mb-1.5">OG Description</label>
                <input
                  type="text"
                  value={page.ogDescription || ""}
                  onChange={(e) => setPage({ ...page, ogDescription: e.target.value })}
                  placeholder="Fallback to Meta Description if empty"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd8e4] bg-[#f3efe6] text-xs text-[#10263c] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#996909]"
                />
              </div>
            </div>

            <ImageUpload
              label="OG Social Share Image (1200x630)"
              value={page.ogImage || ""}
              onChange={(url) => setPage({ ...page, ogImage: url })}
              folder="pages"
              aspectRatio="16/9"
              helperText="Image displayed when this page is shared on Facebook, Twitter, iMessage, and LinkedIn."
            />
          </div>
        </div>

        {/* Right 1 Col: Status & Controls */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-[18px] border border-[#dce5ed] shadow-[0_12px_35px_rgba(16,38,60,0.04)] space-y-4">
            <h3 className="text-sm font-serif font-bold text-[#10263c] border-b border-[#dce5ed] pb-3">
              Status & Publishing
            </h3>

            <div>
              <label className="block text-xs font-bold text-[#10263c] mb-1.5">Page Status</label>
              <select
                value={page.status || "PUBLISHED"}
                onChange={(e) => setPage({ ...page, status: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd8e4] bg-[#f3efe6] text-xs text-[#10263c] font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#996909] cursor-pointer"
              >
                <option value="PUBLISHED">Published (Live to Public)</option>
                <option value="DRAFT">Draft (Admin Only)</option>
                <option value="ARCHIVED">Archived (Unpublished)</option>
              </select>
            </div>

            <ImageUpload
              label="Featured Hero Banner"
              value={page.featuredImage || ""}
              onChange={(url) => setPage({ ...page, featuredImage: url })}
              folder="pages"
              aspectRatio="16/9"
              helperText="Main hero header background image."
            />

            <div>
              <label className="block text-xs font-bold text-[#10263c] mb-1.5">Hero Image Alt Text</label>
              <input
                type="text"
                value={page.imageAlt || ""}
                onChange={(e) => setPage({ ...page, imageAlt: e.target.value })}
                placeholder="Accessibility description for hero image"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#cbd8e4] bg-[#f3efe6] text-xs text-[#10263c] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#996909]"
              />
            </div>

            {/* Authoritative Database Timestamps */}
            <div className="pt-3 border-t border-[#dce5ed] text-[11px] text-[#415a6b] space-y-1.5 font-sans">
              <div className="flex justify-between">
                <span>Created:</span>
                <strong className="text-[#10263c]">
                  {(page.createdAt || page.created_at)
                    ? new Date(page.createdAt || page.created_at).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })
                    : "Not available"}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Updated:</span>
                <strong className="text-[#10263c]">
                  {(page.updatedAt || page.updated_at)
                    ? new Date(page.updatedAt || page.updated_at).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })
                    : "Not available"}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Published:</span>
                <strong className="text-[#10263c]">
                  {(page.publishedAt || page.published_at)
                    ? new Date(page.publishedAt || page.published_at).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })
                    : (page.status === "PUBLISHED" ? "Active" : "Unpublished")}
                </strong>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="w-full py-3 rounded-xl bg-[#996909] hover:bg-[#795005] text-white text-xs font-black uppercase tracking-wider shadow-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>Save Changes to Database</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
