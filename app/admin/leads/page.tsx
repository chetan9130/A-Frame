"use client";

import { useState, useEffect } from "react";
import { currentBrandName } from "@/config/brand";
import {
  Users,
  Search,
  Filter,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
  Shield,
  RefreshCw,
  Eye,
  Download,
  X,
  UserCheck,
  Send,
  Plus,
  ExternalLink,
  Home
} from "lucide-react";
import * as XLSX from "xlsx";
import { useConfirm } from "@/context/ConfirmDialogContext";

interface CatalogLookupItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  price?: number;
  imageUrl: string;
  href: string;
}

function findMatchedCatalogItem(lead: any, catalog: CatalogLookupItem[]): CatalogLookupItem | null {
  if (!lead || !catalog.length) return null;
  const projectType = String(lead.project_type || "").trim();
  const details = String(lead.enquiry_details || lead.enquiryDetails || lead.message || "").trim();
  const combined = `${projectType} ${details}`.toLowerCase();
  if (!combined.trim()) return null;

  // 1. Direct slug match inside parentheses, e.g. "(the-ridgeview)"
  const parenMatches = [...combined.matchAll(/\(([a-z0-9-]+)\)/g)].map((m) => m[1]);
  for (const slugCandidate of parenMatches) {
    const exact = catalog.find(
      (item) => item.slug.toLowerCase() === slugCandidate || item.id.toLowerCase() === slugCandidate
    );
    if (exact) return exact;
  }

  // 2. Clean project_type (strip trailing "Quotation" / "Quote" / "Inquiry")
  const cleanedProject = projectType
    .replace(/\b(quotation|quote|inquiry|order request|request)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

  if (cleanedProject.length >= 4) {
    const byProject = catalog
      .filter((item) => {
        const t = item.title.toLowerCase();
        return t === cleanedProject || t.includes(cleanedProject) || cleanedProject.includes(t);
      })
      .sort((a, b) => b.title.length - a.title.length);
    if (byProject.length > 0) return byProject[0];
  }

  // 3. Longest title match inside combined inquiry text
  const byDetails = catalog
    .filter((item) => item.title.length >= 5 && combined.includes(item.title.toLowerCase()))
    .sort((a, b) => b.title.length - a.title.length);
  if (byDetails.length > 0) return byDetails[0];

  return null;
}

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sourceFilter, setSourceFilter] = useState("ALL");
  const confirm = useConfirm();

  // Selected Lead Drawer
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [catalogLookup, setCatalogLookup] = useState<CatalogLookupItem[]>([]);
  const [newNote, setNewNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [assignee, setAssignee] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [drawerStatusMessage, setDrawerStatusMessage] = useState<string | null>(null);

  const STATUSES = ["NEW", "CONTACTED", "QUALIFIED", "QUOTE_SENT", "FOLLOW_UP", "WON", "LOST"];
  const SOURCE_OPTIONS = [
    { value: "ALL", label: "All Sources" },
    { value: "WEBSITE_CHAT", label: "Website Chat / AI Assistant (WEBSITE_CHAT)" },
    { value: "CONTACT_FORM", label: "Contact Form (CONTACT_FORM)" },
    { value: "QUOTE_WIZARD", label: "Instant Quote Wizard (QUOTE_WIZARD)" },
    { value: "FLOOR_PLAN_UPLOAD", label: "Floor Plan Upload (FLOOR_PLAN_UPLOAD)" },
    { value: "NEWSLETTER", label: "Newsletter Signup (NEWSLETTER)" },
    { value: "WEBSITE", label: "General Website (WEBSITE)" },
    { value: "ADMIN_MANUAL", label: "Manual Intake (ADMIN_MANUAL)" },
  ];

  const fetchLeads = async () => {
    setIsLoading(true);
    try {
      const url = new URL("/api/admin/leads", window.location.origin);
      if (search.trim()) url.searchParams.set("search", search.trim());
      if (statusFilter !== "ALL") url.searchParams.set("status", statusFilter);
      if (sourceFilter !== "ALL") url.searchParams.set("source", sourceFilter);

      const res = await fetch(url.toString());
      const json = await res.json();
      if (json.success) {
        setLeads(json.data || []);
      }
    } catch (e) {
      console.error("Error loading leads:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [statusFilter, sourceFilter]);

  useEffect(() => {
    Promise.all([
      fetch("/api/bombshelter/products").then((r) => r.json()).catch(() => ({ data: [] })),
      fetch("/api/bombshelter/floor-plans").then((r) => r.json()).catch(() => ({ data: [] })),
    ]).then(([productsJson, plansJson]) => {
      const items: CatalogLookupItem[] = [];
      if (productsJson?.success && Array.isArray(productsJson.data)) {
        for (const p of productsJson.data) {
          const slug = p.slug || p.id || "";
          const title = p.name || p.title || "";
          if (!slug || !title) continue;
          items.push({
            id: String(p.id || slug),
            slug: String(slug),
            title: String(title),
            category: String(p.category || "Home Model"),
            price: Number(p.rawPrice || p.startingPrice || 0) || undefined,
            imageUrl: p.imageUrl || p.primaryImage || p.primaryImageUrl || p.image || (Array.isArray(p.images) ? p.images[0] : "") || "/images/affordable/cabin-hero.webp",
            href: `/models/${slug}`,
          });
        }
      }
      if (plansJson?.success && Array.isArray(plansJson.data)) {
        for (const plan of plansJson.data) {
          const slug = plan.slug || plan.id || "";
          const title = plan.title || plan.name || "";
          if (!slug || !title) continue;
          items.push({
            id: String(plan.id || slug),
            slug: String(slug),
            title: String(title),
            category: String(plan.category || "Floor Plan"),
            price: Number(plan.sale_price ?? plan.salePrice ?? plan.price ?? 0) || undefined,
            imageUrl: plan.preview_image || plan.imageUrl || plan.previewImage || "/images/affordable/cabin-hero.webp",
            href: `/floor-plans/${slug}`,
          });
        }
      }
      setCatalogLookup(items);
    });
  }, []);

  const handleExportLeads = () => {
    try {
      const rows = leads.map((lead) => ({
        "Lead ID": lead.id || lead._id || "",
        Name: lead.name || "",
        Email: lead.email || "",
        Phone: lead.phone || "",
        Location: lead.location || "",
        ZIP: lead.zip || "",
        "Inquiry Details": lead.enquiry_details || lead.enquiryDetails || lead.message || "",
        "Intake Source": currentBrandName(lead.source || "Amish Made Homes"),
        Status: lead.status || "NEW",
        "Date Received": lead.created_at || lead.createdAt || "",
        Notes: lead.notes || "",
        "Assigned To": lead.assigned_to || lead.assignedTo || "",
        "Follow-up Date": lead.follow_up_date || lead.followUpDate || "",
      }));
      const worksheet = XLSX.utils.json_to_sheet(rows);
      worksheet["!cols"] = [
        { wch: 28 },
        { wch: 24 },
        { wch: 32 },
        { wch: 18 },
        { wch: 28 },
        { wch: 12 },
        { wch: 60 },
        { wch: 28 },
        { wch: 18 },
        { wch: 24 },
        { wch: 40 },
        { wch: 24 },
        { wch: 20 },
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Lead Inquiries");
      XLSX.writeFile(workbook, `Lead_Inquiries_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (error) {
      console.error("Failed to export lead inquiries:", error);
      alert("Failed to export lead inquiries.");
    }
  };

  const openLeadDrawer = (lead: any) => {
    setSelectedLead(lead);
    setAssignee(lead.assigned_to || lead.assignedTo || "");
    setFollowUpDate(lead.follow_up_date || lead.followUpDate || "");
    setNewNote("");
    setDrawerStatusMessage(null);
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (json.success) {
        setLeads((prev) =>
          prev.map((l) => ((l.id === id || l._id === id) ? { ...l, status: newStatus } : l))
        );
        if (selectedLead && (selectedLead.id === id || selectedLead._id === id)) {
          setSelectedLead((prev: any) => ({ ...prev, status: newStatus }));
        }
      }
    } catch (e) {
      alert("Failed to update status.");
    }
  };

  const handleSaveLeadDetails = async () => {
    if (!selectedLead) return;
    const leadId = selectedLead.id || selectedLead._id;
    setSavingNote(true);

    try {
      let updatedHistory = Array.isArray(selectedLead.lead_history)
        ? [...selectedLead.lead_history]
        : [];

      if (newNote.trim()) {
        updatedHistory.push({
          id: Date.now().toString(),
          text: newNote.trim(),
          author: "Admin Agent",
          created_at: new Date().toISOString(),
        });
      }

      const res = await fetch(`/api/admin/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignedTo: assignee,
          followUpDate: followUpDate || null,
          leadHistory: updatedHistory,
          notes: newNote.trim() ? `${selectedLead.notes ? selectedLead.notes + " | " : ""}${newNote.trim()}` : selectedLead.notes,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setSelectedLead((prev: any) => ({
          ...prev,
          assigned_to: assignee,
          follow_up_date: followUpDate,
          lead_history: updatedHistory,
        }));
        setLeads((prev) =>
          prev.map((l) =>
            l.id === leadId || l._id === leadId
              ? { ...l, assigned_to: assignee, follow_up_date: followUpDate, lead_history: updatedHistory }
              : l
          )
        );
        setNewNote("");
        setDrawerStatusMessage("Lead notes & CRM parameters saved.");
        setTimeout(() => setDrawerStatusMessage(null), 3000);
      }
    } catch (e) {
      alert("Failed to save lead updates.");
    } finally {
      setSavingNote(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    const ok = await confirm({
      title: "Delete Lead Inquiry?",
      message: `Are you sure you want to delete the lead from "${name}"? This inquiry and its chat history will be removed.`,
      confirmText: "Delete Lead",
      cancelText: "Keep Lead",
      type: "danger",
      icon: "trash",
    });
    if (!ok) return;

    try {
      let res = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok && res.status !== 404) {
        const altRes = await fetch(`/api/bombshelter/admin/leads/${encodeURIComponent(id)}`, { method: "DELETE" });
        if (altRes.ok) res = altRes;
      }
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success !== false) {
        setLeads((prev) => prev.filter((l) => l.id !== id && l._id !== id));
        if (selectedLead && (selectedLead.id === id || selectedLead._id === id)) {
          setSelectedLead(null);
        }
      } else {
        alert(json.error?.message || json.message || "Failed to delete lead.");
      }
    } catch (e) {
      alert("Failed to delete lead.");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#dce5ed] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#10263c] font-serif">
            Lead Inquiries & Customer Intake
          </h1>
          <p className="text-xs sm:text-sm text-[#415a6b] mt-1 font-medium">
            Review incoming architectural consultation requests, Instant Quote interactions, and customer inquiries.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleExportLeads}
            disabled={isLoading || leads.length === 0}
            className="px-4 py-2.5 bg-[#10263c] hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-2 cursor-pointer shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-[#996909]" />
            <span>Export Excel</span>
          </button>
          <button
            type="button"
            onClick={fetchLeads}
            className="px-4 py-2.5 bg-white hover:bg-[#f7f5ef] text-[#10263c] border border-[#cbd8e4] rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-2 cursor-pointer shadow-2xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-[#996909]" : ""}`} />
            <span>Refresh Leads</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-[20px] border border-[#dce5ed] shadow-[0_12px_35px_rgba(16,38,60,0.04)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchLeads();
          }}
          className="relative w-full sm:w-80"
        >
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leads by name, email, phone..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#cbd8e4] bg-[#f7f5ef] text-xs text-[#10263c] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#996909]"
          />
          <Search className="w-4 h-4 text-[#415a6b] absolute left-3.5 top-1/2 -translate-y-1/2" />
        </form>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#10263c] font-bold uppercase tracking-wider font-mono">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-[#cbd8e4] bg-[#f7f5ef] text-xs text-[#10263c] font-bold focus:bg-white focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#10263c] font-bold uppercase tracking-wider font-mono">Source:</span>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-[#cbd8e4] bg-[#f7f5ef] text-xs text-[#10263c] font-bold focus:bg-white focus:outline-none cursor-pointer"
            >
              {SOURCE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Count and Filter Reset Banner */}
      <div className="flex items-center justify-between text-xs text-[#415a6b] px-1 font-medium">
        <span>
          Showing <strong className="text-[#10263c]">{leads.length}</strong> lead {leads.length === 1 ? "inquiry" : "inquiries"}
        </span>
        {(search || statusFilter !== "ALL" || sourceFilter !== "ALL") && (
          <button
            onClick={() => {
              setSearch("");
              setStatusFilter("ALL");
              setSourceFilter("ALL");
            }}
            className="text-[#996909] font-bold hover:underline cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-[20px] border border-[#dce5ed] shadow-[0_12px_35px_rgba(16,38,60,0.04)] overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center text-[#415a6b] text-xs flex flex-col items-center gap-2 font-medium">
            <Loader2 className="w-6 h-6 animate-spin text-[#996909]" />
            <span>Loading leads...</span>
          </div>
        ) : leads.length === 0 ? (
          <div className="py-20 text-center text-[#415a6b] text-xs font-medium">
            No customer inquiries found matching your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs min-w-[800px]">
              <thead>
                <tr className="bg-[#f7f5ef] border-b border-[#dce5ed] text-[#415a6b] font-bold uppercase tracking-wider text-[10px] font-mono">
                  <th className="py-4 px-5">Prospect Contact</th>
                  <th className="py-4 px-5">Location / ZIP</th>
                  <th className="py-4 px-5">Inquiry Details</th>
                  <th className="py-4 px-5">Intake Source</th>
                  <th className="py-4 px-5">Status</th>
                  <th className="py-4 px-5">Date Received</th>
                  <th className="py-4 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dce5ed]">
                {leads.map((lead) => {
                  const leadId = lead.id || lead._id;
                  const enquiryDetails = lead.enquiry_details || lead.enquiryDetails || lead.message || "";
                  const createdAt = lead.created_at || lead.createdAt;

                  return (
                    <tr key={leadId} className="hover:bg-[#f7f5ef]/70 transition-colors">
                      <td className="py-4 px-5">
                        <div className="font-bold text-[#10263c] text-sm font-sans">{lead.name}</div>
                        {lead.email && (
                          <div className="text-[11px] text-[#415a6b] flex items-center gap-1.5 mt-0.5">
                            <Mail className="w-3 h-3 text-[#415a6b]" />
                            <a href={`mailto:${lead.email}`} className="hover:text-[#996909] hover:underline">
                              {lead.email}
                            </a>
                          </div>
                        )}
                        {lead.phone && (
                          <div className="text-[11px] text-[#415a6b] flex items-center gap-1.5 mt-0.5">
                            <Phone className="w-3 h-3 text-[#415a6b]" />
                            <a href={`tel:${lead.phone}`} className="hover:text-[#996909] hover:underline">
                              {lead.phone}
                            </a>
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-5 text-[#10263c] font-medium">
                        {lead.location || (lead.zip ? `ZIP: ${lead.zip}` : "Not specified")}
                      </td>
                      <td className="py-4 px-5 text-[#10263c] max-w-xs">
                        {enquiryDetails && (
                          <div className="italic text-[#10263c] line-clamp-2 font-serif">
                            &ldquo;{enquiryDetails}&rdquo;
                          </div>
                        )}
                        {lead.notes && (
                          <div className="text-[10px] text-[#415a6b] mt-1 font-mono">Note: {lead.notes}</div>
                        )}
                      </td>
                      <td className="py-4 px-5 whitespace-nowrap">
                        <span className="inline-flex items-center whitespace-nowrap px-2.5 py-1 rounded-md bg-[#f7f5ef] border border-[#cbd8e4] text-[#10263c] font-mono text-[10px] font-bold">
                          {currentBrandName(lead.source || "Amish Made Homes")}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <select
                          value={lead.status || "NEW"}
                          onChange={(e) => handleStatusChange(leadId, e.target.value)}
                          className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase border cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#996909] ${
                            lead.status === "NEW"
                              ? "bg-red-50 text-red-800 border-red-200"
                              : lead.status === "WON"
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : lead.status === "LOST"
                              ? "bg-gray-100 text-gray-600 border-gray-300"
                              : "bg-red-50 text-[#b91c1c] border-red-200"
                          }`}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-4 px-5 text-[#415a6b] text-[11px] whitespace-nowrap font-medium">
                        {createdAt
                          ? new Date(createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "N/A"}
                      </td>
                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openLeadDrawer(lead)}
                            className="p-2 rounded-xl text-[#415a6b] hover:text-[#10263c] hover:bg-[#f7f5ef] border border-transparent hover:border-[#cbd8e4] transition-colors cursor-pointer"
                            title="Inspect Lead & Manage CRM"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(leadId, lead.name)}
                            className="p-2 rounded-xl text-[#415a6b] hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors cursor-pointer"
                            title="Delete Lead"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Lead CRM Detail Drawer */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-[24px] border border-[#dce5ed] shadow-2xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-6">
            <div className="flex items-start justify-between border-b border-[#dce5ed] pb-4">
              <div>
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#996909] flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4" />
                  <span>Lead Profile & CRM Workspace</span>
                </div>
                <h2 className="text-xl font-bold text-[#10263c] font-serif mt-1">
                  {selectedLead.name || "Customer Lead"}
                </h2>
              </div>
              <button
                onClick={() => setSelectedLead(null)}
                className="p-2 rounded-full hover:bg-slate-100 text-[#415a6b] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {drawerStatusMessage && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{drawerStatusMessage}</span>
              </div>
            )}

            {/* Contact Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#f7f5ef] p-4 rounded-2xl border border-[#dce5ed] text-xs">
              <div>
                <span className="text-[#415a6b] block font-mono text-[10px] uppercase">Email Address</span>
                <a
                  href={`mailto:${selectedLead.email}`}
                  className="font-bold text-[#10263c] hover:text-[#996909] hover:underline"
                >
                  {selectedLead.email || "Not Provided"}
                </a>
              </div>
              <div>
                <span className="text-[#415a6b] block font-mono text-[10px] uppercase">Phone Number</span>
                <a
                  href={`tel:${selectedLead.phone}`}
                  className="font-bold text-[#10263c] hover:text-[#996909] hover:underline"
                >
                  {selectedLead.phone || "Not Provided"}
                </a>
              </div>
              <div>
                <span className="text-[#415a6b] block font-mono text-[10px] uppercase">Location / ZIP Code</span>
                <span className="font-bold text-[#10263c]">
                  {selectedLead.location || selectedLead.zip || "Not Provided"}
                </span>
              </div>
              <div>
                <span className="text-[#415a6b] block font-mono text-[10px] uppercase">Intake Source</span>
                <span className="font-mono font-bold text-[#10263c]">{currentBrandName(selectedLead.source || "Amish Made Homes")}</span>
              </div>
              {selectedLead.project_type && (
                <div>
                  <span className="text-[#415a6b] block font-mono text-[10px] uppercase">Project Type</span>
                  <span className="font-bold text-[#10263c]">{selectedLead.project_type}</span>
                </div>
              )}
              {selectedLead.approximate_size && (
                <div>
                  <span className="text-[#415a6b] block font-mono text-[10px] uppercase">Estimated Size</span>
                  <span className="font-bold text-[#10263c]">{selectedLead.approximate_size}</span>
                </div>
              )}
              {selectedLead.budget && (
                <div>
                  <span className="text-[#415a6b] block font-mono text-[10px] uppercase">Target Budget</span>
                  <span className="font-bold text-emerald-800">{selectedLead.budget}</span>
                </div>
              )}
              {selectedLead.timeline && (
                <div>
                  <span className="text-[#415a6b] block font-mono text-[10px] uppercase">Construction Timeline</span>
                  <span className="font-bold text-[#10263c]">{selectedLead.timeline}</span>
                </div>
              )}
            </div>

            {/* Matched Product / Model Preview */}
            {(() => {
              const matchedProduct = findMatchedCatalogItem(selectedLead, catalogLookup);
              if (!matchedProduct) return null;
              return (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-[#10263c] uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <Home className="w-3.5 h-3.5 text-[#996909]" />
                    <span>Requested Product / Model</span>
                  </h3>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-3.5 rounded-2xl bg-white border border-[#dce5ed] shadow-xs">
                    <div className="w-full sm:w-32 h-24 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 shrink-0">
                      <img
                        src={matchedProduct.imageUrl}
                        alt={matchedProduct.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (!img.dataset.fallbackApplied) {
                            img.dataset.fallbackApplied = "1";
                            img.src = "/images/affordable/cabin-hero.webp";
                          }
                        }}
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-[#10263c]/10 text-[#10263c] text-[10px] font-mono font-bold uppercase tracking-wider">
                        {matchedProduct.category}
                      </span>
                      <div className="font-display font-bold text-sm text-[#10263c] leading-snug">
                        {matchedProduct.title}
                      </div>
                      <div className="flex items-center gap-3 pt-0.5 text-xs">
                        {matchedProduct.price ? (
                          <span className="font-bold text-emerald-800">
                            ${matchedProduct.price.toLocaleString("en-US")}
                          </span>
                        ) : null}
                        <a
                          href={matchedProduct.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#996909] hover:underline"
                        >
                          <span>View Product</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Customer Message / Inquiry */}
            {(selectedLead.enquiry_details || selectedLead.enquiryDetails || selectedLead.message) && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-[#10263c] uppercase tracking-wider font-mono">
                  Submitted Inquiry Details
                </h3>
                <div className="p-4 rounded-xl bg-red-50/50 border border-red-200/60 text-xs text-[#10263c] leading-relaxed font-serif italic">
                  &ldquo;{selectedLead.enquiry_details || selectedLead.enquiryDetails || selectedLead.message}&rdquo;
                </div>
              </div>
            )}

            {/* Lead CRM Controls (Assignee & Follow-Up Date) */}
            <div className="p-4 rounded-2xl border border-[#dce5ed] bg-white space-y-3">
              <h3 className="text-xs font-bold text-[#10263c] uppercase tracking-wider font-mono">
                Sales Assignment & Next Follow-Up
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[#415a6b] font-mono text-[10px] uppercase mb-1">
                    Assigned Agent / Rep
                  </label>
                  <input
                    type="text"
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                    placeholder="e.g. Sales Team / John Doe"
                    className="w-full px-3 py-2 rounded-xl border border-[#cbd8e4] bg-[#f7f5ef] text-xs text-[#10263c] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#996909]"
                  />
                </div>
                <div>
                  <label className="block text-[#415a6b] font-mono text-[10px] uppercase mb-1">
                    Follow-Up Date Target
                  </label>
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#cbd8e4] bg-[#f7f5ef] text-xs text-[#10263c] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#996909]"
                  />
                </div>
              </div>
            </div>

            {/* Activity / Notes History Thread */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-[#10263c] uppercase tracking-wider font-mono flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-[#996909]" />
                <span>Internal Notes & Interaction History</span>
              </h3>

              {Array.isArray(selectedLead.lead_history) && selectedLead.lead_history.length > 0 ? (
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {selectedLead.lead_history.map((h: any, idx: number) => (
                    <div key={idx} className="p-3 bg-[#f7f5ef] rounded-xl border border-[#dce5ed] text-xs">
                      <div className="flex items-center justify-between text-[10px] text-[#415a6b] font-mono mb-1">
                        <span className="font-bold text-[#10263c]">{h.author || "Admin"}</span>
                        <span>{new Date(h.created_at).toLocaleString()}</span>
                      </div>
                      <p className="text-[#10263c] font-sans">{h.text}</p>
                    </div>
                  ))}
                </div>
              ) : selectedLead.notes ? (
                <div className="p-3 bg-[#f7f5ef] rounded-xl border border-[#dce5ed] text-xs text-[#10263c]">
                  <span className="text-[10px] text-[#415a6b] block font-mono">Existing Note:</span>
                  {selectedLead.notes}
                </div>
              ) : (
                <div className="text-[11px] text-[#415a6b] italic">
                  No internal notes recorded for this lead yet.
                </div>
              )}

              {/* Add Note Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Add interaction note (e.g. Called customer, requested CAD floor plan)..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#cbd8e4] bg-[#f7f5ef] text-xs text-[#10263c] font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#996909]"
                />
                <button
                  onClick={handleSaveLeadDetails}
                  disabled={savingNote}
                  className="px-4 py-2.5 bg-[#10263c] hover:bg-black text-white text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  {savingNote && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <Send className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
              </div>
            </div>

            {/* Modal Bottom Action Bar */}
            <div className="pt-4 border-t border-[#dce5ed] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#415a6b] font-bold uppercase font-mono">Status:</span>
                <select
                  value={selectedLead.status || "NEW"}
                  onChange={(e) =>
                    handleStatusChange(selectedLead.id || selectedLead._id, e.target.value)
                  }
                  className="px-3 py-1.5 rounded-xl text-xs font-bold uppercase border bg-white cursor-pointer"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => setSelectedLead(null)}
                className="px-5 py-2.5 bg-[#10263c] hover:bg-black text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
