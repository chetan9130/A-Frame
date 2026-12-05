"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Home,
  Plus,
  Search,
  Edit2,
  Trash2,
  Loader2,
  Eye,
  EyeOff,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { getProductUrl } from "@/utils/productUrls";
import { useConfirm } from "@/context/ConfirmDialogContext";

function normalizeToCanonicalCategory(cat?: string | null): string {
  if (!cat) return "Bomb Shelters";

  const c = cat.toLowerCase().trim();
  if (c.includes("bomb") || c.includes("shelter") || c.includes("bunker")) return "Bomb Shelters";
  if (c.includes("furniture") || c.includes("cabinet") || c.includes("table") || c.includes("decor")) return "Furniture & Accessories";
  if (c.includes("barndo")) return "Barndominiums";
  if (c.includes("cabin")) return "Cabins";
  if (c.includes("tiny")) return "Tiny Homes";
  if (c.includes("park model")) return "Park Models";
  if (c.includes("house kit") || c.includes("home kit")) return "House Kits";
  if (c.includes("adu") || c.includes("granny")) return "ADUs & Granny Pods";
  if (c.includes("a-frame") || c.includes("aframe")) return "A-Frames";
  if (c.includes("commercial")) return "Commercial Modular Buildings";
  if (c.includes("prefab")) return "Prefab Homes";
  if (c.includes("modular")) return "Modular Homes";
  if (c.includes("residential")) return "Residential";
  return cat;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [publishFilter, setPublishFilter] = useState("ALL");
  const [fetchError, setFetchError] = useState("");

  const categories = [
    "Bomb Shelters",
    "Modular Homes",
    "Prefab Homes",
    "Barndominiums",
    "Cabins",
    "House Kits",
    "Tiny Homes",
    "Park Models",
    "ADUs & Granny Pods",
    "A-Frames",
    "Commercial Modular Buildings",
    "Residential",
    "Furniture & Accessories",
  ];

  const fetchProducts = async () => {
    setIsLoading(true);
    setFetchError("");
    try {
      const url = new URL("/api/admin/products", window.location.origin);
      if (search.trim()) url.searchParams.set("search", search.trim());
      if (categoryFilter !== "ALL") url.searchParams.set("category", categoryFilter);
      if (publishFilter !== "ALL") url.searchParams.set("isPublished", publishFilter === "PUBLISHED" ? "true" : "false");

      const res = await fetch(url.toString(), { cache: "no-store" });
      const json = await res.json();
      if (json.success) {
        setProducts(json.data || []);
      } else {
        setFetchError(json.error?.message || json.message || "Failed to load home models.");
      }
    } catch (e: any) {
      console.error("Error loading products:", e);
      setFetchError(e.message || "Network error loading home models.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSyncCatalog = async () => {
    setIsSyncing(true);
    setSyncMessage("");
    try {
      const res = await fetch("/api/admin/products/sync", { method: "POST" });
      const json = await res.json();
      if (json.success) {
        setSyncMessage(`Catalog synchronized! ${json.data?.totalStorefrontModels} live storefront models verified.`);
        await fetchProducts();
        setTimeout(() => setSyncMessage(""), 5000);
      } else {
        alert(json.error?.message || "Sync failed.");
      }
    } catch (e: any) {
      alert("Failed to sync catalog: " + e.message);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 250);
    return () => clearTimeout(timer);
  }, [search, categoryFilter, publishFilter]);

  const handleTogglePublish = async (id: string, current: boolean) => {
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !current }),
      });
      const json = await res.json();
      if (json.success) {
        await fetchProducts();
      } else {
        alert(json.error?.message || json.message || "Failed to update publish status.");
      }
    } catch (e) {
      alert("Failed to toggle publish status.");
    }
  };

  const confirm = useConfirm();

  const handleDelete = async (id: string, name: string) => {
    const ok = await confirm({
      title: "Delete Home Model?",
      message: `Are you sure you want to permanently delete "${name}"? This will remove all associated media, pricing, and specs.`,
      confirmText: "Delete Model",
      cancelText: "Keep Model",
      type: "danger",
      icon: "trash",
    });
    if (!ok) return;

    try {
      let res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok && res.status !== 404) {
        const altRes = await fetch(`/api/bombshelter/admin/products/${encodeURIComponent(id)}`, { method: "DELETE" });
        if (altRes.ok) res = altRes;
      }
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success !== false) {
        setProducts((prev) => prev.filter((p) => (p._id || p.id) !== id && (p as any).slug !== id && (p as any).handle !== id));
      } else {
        alert(json.error?.message || json.message || "Failed to delete product.");
      }
    } catch (e) {
      alert("Failed to delete product.");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#dce5ed] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#202b22] font-serif">
            Home Models & Catalog CMS
          </h1>
          <p className="text-xs sm:text-sm text-[#415a6b] mt-1 font-medium">
            Manage your catalog of precision steel modular homes, specifications, gallery renderings, and architectural series.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            onClick={handleSyncCatalog}
            disabled={isSyncing}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[#cbd8e4] bg-white hover:bg-[#f7f5ef] text-[#202b22] text-xs font-black uppercase tracking-wider shadow-xs transition-all cursor-pointer disabled:opacity-50"
            title="Synchronize all storefront models and catalog records"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin text-[#47634a]" : "text-[#415a6b]"}`} />
            <span>{isSyncing ? "Syncing..." : "Sync Storefront"}</span>
          </button>

          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#47634a] hover:bg-[#425c44] text-white text-xs font-black uppercase tracking-wider shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Model</span>
          </Link>
        </div>
      </div>

      {/* Sync Success Alert */}
      {syncMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between">
          <span>{syncMessage}</span>
          <button onClick={() => setSyncMessage("")} className="text-emerald-600 hover:text-emerald-900 font-mono text-sm ml-4">✕</button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-[20px] border border-[#dce5ed] shadow-[0_12px_35px_rgba(16,38,60,0.04)] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="relative w-full lg:w-96">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by model name, slug, or category..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#cbd8e4] bg-[#f7f5ef] text-xs text-[#202b22] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#47634a]"
          />
          <Search className="w-4 h-4 text-[#415a6b] absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#202b22] font-bold uppercase tracking-wider font-mono">Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-[#cbd8e4] bg-[#f7f5ef] text-xs text-[#202b22] font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#47634a]"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#202b22] font-bold uppercase tracking-wider font-mono">Status:</span>
            <select
              value={publishFilter}
              onChange={(e) => setPublishFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-[#cbd8e4] bg-[#f7f5ef] text-xs text-[#202b22] font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#47634a]"
            >
              <option value="ALL">All Statuses</option>
              <option value="PUBLISHED">Published Only</option>
              <option value="UNPUBLISHED">Hidden Only</option>
            </select>
          </div>

          <button
            onClick={fetchProducts}
            className="p-2.5 bg-white border border-[#cbd8e4] rounded-xl text-[#415a6b] hover:text-[#202b22] hover:bg-[#f7f5ef] transition-colors"
            title="Refresh models"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Count overview banner */}
      <div className="flex items-center justify-between text-xs text-[#415a6b] px-1 font-medium">
        <span>
          Showing <strong className="text-[#202b22]">{products.length}</strong> home models
        </span>
        {(search || categoryFilter !== "ALL" || publishFilter !== "ALL") && (
          <button
            onClick={() => {
              setSearch("");
              setCategoryFilter("ALL");
              setPublishFilter("ALL");
            }}
            className="text-[#47634a] font-bold hover:underline"
          >
            Clear Filters
          </button>
        )}
      </div>

      {fetchError && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs font-semibold">
          {fetchError}
        </div>
      )}

      {/* Products Table */}
      <div className="bg-white rounded-[20px] border border-[#dce5ed] shadow-[0_12px_35px_rgba(16,38,60,0.04)] overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center text-[#415a6b] text-xs flex flex-col items-center gap-2 font-medium">
            <Loader2 className="w-6 h-6 animate-spin text-[#47634a]" />
            <span>Loading product catalog...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="py-20 text-center text-[#415a6b] text-xs font-medium">
            No home models found matching your search.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs min-w-[800px]">
              <thead>
                <tr className="bg-[#f7f5ef] border-b border-[#dce5ed] text-[#415a6b] font-bold uppercase tracking-wider text-[10px] font-mono">
                  <th className="py-4 px-5">Model / Preview</th>
                  <th className="py-4 px-5">Category</th>
                  <th className="py-4 px-5">Starting Price</th>
                  <th className="py-4 px-5">Status</th>
                  <th className="py-4 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dce5ed]">
                {products.map((prod) => {
                  const prodId = prod._id || prod.id;
                  return (
                    <tr key={prodId} className="hover:bg-[#f7f5ef]/70 transition-colors">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3.5">
                          <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-[#f7f5ef] shrink-0 border border-[#dce5ed]">
                            <Image
                              src={prod.primaryImage || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80"}
                              alt={prod.name || prod.title}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <div className="font-bold text-[#202b22] text-sm font-sans line-clamp-1">{prod.name || prod.title}</div>
                            <div className="text-[11px] font-mono text-[#415a6b]">{getProductUrl(prod)}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <span className="px-2.5 py-1 rounded-lg bg-[#f7f5ef] text-[#202b22] border border-[#cbd8e4] font-bold text-[11px]">
                          {normalizeToCanonicalCategory(prod.category || prod.product_type)}
                        </span>
                      </td>
                      <td className="py-4 px-5 font-bold text-[#202b22] text-sm font-serif">
                        ${(prod.startingPrice || 89000).toLocaleString()}
                      </td>
                      <td className="py-4 px-5">
                        <button
                          onClick={() => handleTogglePublish(prodId, prod.isPublished)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-colors cursor-pointer ${
                            prod.isPublished
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                              : "bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200"
                          }`}
                        >
                          {prod.isPublished ? <Eye className="w-3 h-3 text-emerald-600" /> : <EyeOff className="w-3 h-3 text-gray-500" />}
                          <span>{prod.isPublished ? "Published" : "Hidden"}</span>
                        </button>
                      </td>
                      <td className="py-4 px-5 text-right space-x-2">
                        <Link
                          href={`/admin/products/${encodeURIComponent(prodId)}`}
                          className="p-2 rounded-xl text-[#202b22] hover:bg-white hover:border-[#cbd8e4] border border-transparent inline-block transition-all shadow-2xs"
                          title="Edit Model"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(prodId, prod.name || prod.title)}
                          className="p-2 rounded-xl text-[#415a6b] hover:text-[#47634a] hover:bg-red-50 border border-transparent hover:border-red-200 inline-block transition-all cursor-pointer"
                          title="Delete Model"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
