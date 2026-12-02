"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Home,
  FolderOpen,
  Layers,
  ShoppingBag,
  UsersRound,
  Users,
  FileSpreadsheet,
  Calculator,
  TrendingUp,
  BarChart3,
  FileText,
  Bookmark,
  Star,
  HelpCircle,
  CornerDownRight,
  Globe,
  Image as ImageIcon,
  BookOpen,
  Video,
  Shield,
  KeyRound,
  Activity,
  LogOut,
  Menu,
  X,
  ExternalLink,
  ChevronRight,
  RotateCw,
  AlertTriangle,
  Clock,
  ShieldCheck,
  RefreshCw,
  Download,
} from "lucide-react";
import { ConfirmDialogProvider } from "@/context/ConfirmDialogContext";

interface AdminUser {
  id?: string;
  email: string;
  name: string;
  role: string;
}

const INACTIVITY_LIMIT_MS = 60 * 60 * 1000; // 60-Minute Session Limit

function getStoredLastActivity(): number {
  if (typeof window === "undefined") return Date.now();
  try {
    const stored = localStorage.getItem("bombshelter_admin_last_activity");
    const num = stored ? Number(stored) : NaN;
    if (!num || isNaN(num) || num > Date.now()) {
      const now = Date.now();
      localStorage.setItem("bombshelter_admin_last_activity", String(now));
      return now;
    }
    return num;
  } catch {
    return Date.now();
  }
}

function getAdminPageTitle(pathname: string): string {
  if (!pathname || pathname === "/admin") return "Admin Dashboard | Amish Built Cabins";
  if (pathname === "/admin/login") return "Admin Sign In | Amish Built Cabins";
  if (pathname === "/admin/products") return "Home Models Catalog | Admin Dashboard";
  if (pathname === "/admin/products/new") return "New Home Model | Admin Dashboard";
  if (pathname.startsWith("/admin/products/")) return "Edit Home Model | Admin Dashboard";
  if (pathname === "/admin/collections") return "Collections Management | Admin Dashboard";
  if (pathname.startsWith("/admin/collections/")) return "Edit Collection | Admin Dashboard";
  if (pathname === "/admin/floor-plans") return "Floor Plans & Blueprints | Admin Dashboard";
  if (pathname === "/admin/floor-plans/new") return "New Blueprint Kit | Admin Dashboard";
  if (pathname.startsWith("/admin/floor-plans/")) return "Edit Blueprint Kit | Admin Dashboard";
  if (pathname === "/admin/orders") return "Floor Kit Orders | Admin Dashboard";
  if (pathname === "/admin/customers") return "Client CRM Directory | Admin Dashboard";
  if (pathname.startsWith("/admin/customers/")) return "Client Profile | Admin Dashboard";
  if (pathname === "/admin/leads") return "Customer Inquiries & Leads | Admin Dashboard";
  if (pathname === "/admin/quotations") return "Quote Wizard Pipeline | Admin Dashboard";
  if (pathname === "/admin/pricing") return "Pricing Rules Engine | Admin Dashboard";
  if (pathname === "/admin/analytics") return "Traffic & Pipeline Analytics | Admin Dashboard";
  if (pathname === "/admin/reports") return "Defense Reports & Throughput | Admin Dashboard";
  if (pathname === "/admin/pages") return "CMS Content Pages | Admin Dashboard";
  if (pathname.startsWith("/admin/pages/")) return "Edit CMS Page | Admin Dashboard";
  if (pathname === "/admin/sections") return "Homepage Section Blocks | Admin Dashboard";
  if (pathname === "/admin/reviews") return "Testimonials & Blast Ratings | Admin Dashboard";
  if (pathname === "/admin/faqs") return "FAQ Knowledge Base | Admin Dashboard";
  if (pathname === "/admin/redirects") return "301/302 Redirect Manager | Admin Dashboard";
  if (pathname === "/admin/settings") return "Global Store Settings | Admin Dashboard";
  if (pathname === "/admin/settings/header") return "Header Settings | Admin Dashboard";
  if (pathname === "/admin/settings/footer") return "Footer Settings | Admin Dashboard";
  if (pathname === "/admin/settings/navigation") return "Navigation Menus | Admin Dashboard";
  if (pathname === "/admin/media") return "Media Assets Library | Admin Dashboard";
  if (pathname === "/admin/blogs") return "Survival Guides & Articles | Admin Dashboard";
  if (pathname === "/admin/blogs/new") return "New Technical Article | Admin Dashboard";
  if (pathname.startsWith("/admin/blogs/")) return "Edit Technical Article | Admin Dashboard";
  if (pathname === "/admin/videos") return "Video Gallery & Tours | Admin Dashboard";
  if (pathname === "/admin/shopify") return "Store & Shopify Sync | Admin Dashboard";
  if (pathname === "/admin/users") return "Clearance Users & Roles | Admin Dashboard";
  if (pathname === "/admin/security") return "Security & DEFCON Lockout | Admin Dashboard";
  if (pathname === "/admin/logs") return "Activity Audit Logs | Admin Dashboard";
  return "Amish Built Cabins Admin";
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastActivity, setLastActivity] = useState<number>(Date.now());
  const [secondsRemaining, setSecondsRemaining] = useState<number>(3600);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  const isLoginPage = pathname === "/admin/login";

  // Dynamic Browser Document Title
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.title = getAdminPageTitle(pathname);
    }
  }, [pathname]);

  // Logout Handler with full client purge
  const performLogout = useCallback(
    async (reason: "session_expired" | "unauthorized" | "manual" = "manual") => {
      if (isLoggingOut) return;
      setIsLoggingOut(true);
      try {
        if (typeof window !== "undefined") {
          localStorage.removeItem("bombshelter_admin_last_activity");
          localStorage.setItem("bombshelter_admin_logout_signal", String(Date.now()));
        }
        await fetch("/api/bombshelter/admin/auth/logout", { method: "POST" });
      } catch {}
      setUser(null);
      const targetUrl =
        reason === "manual"
          ? "/admin/login?reason=manual"
          : `/admin/login?redirect=${encodeURIComponent(pathname || "/admin")}&reason=${reason}`;

      if (typeof window !== "undefined") {
        window.location.href = targetUrl;
      } else {
        router.push(targetUrl);
      }
    },
    [isLoggingOut, pathname, router]
  );

  // Extend / Refresh Session
  const extendSession = useCallback(async () => {
    const now = Date.now();
    setLastActivity(now);
    setSecondsRemaining(Math.floor(INACTIVITY_LIMIT_MS / 1000));
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem("bombshelter_admin_last_activity", String(now));
      }
      const res = await fetch("/api/bombshelter/admin/auth/refresh", { method: "POST", cache: "no-store" });
      if (res.status === 401) {
        performLogout("unauthorized");
      }
    } catch {}
  }, [performLogout]);

  // Keep the signed server cookie alive while an authenticated admin is active.
  useEffect(() => {
    if (isLoginPage) return;
    const refresh = window.setInterval(() => {
      const last = getStoredLastActivity();
      if (Date.now() - last < 10 * 60 * 1000) {
        fetch("/api/bombshelter/admin/auth/refresh", { method: "POST", cache: "no-store" })
          .then((res) => { if (res.status === 401) performLogout("unauthorized"); })
          .catch(() => {});
      }
    }, 5 * 60 * 1000);
    return () => window.clearInterval(refresh);
  }, [isLoginPage, performLogout]);

  // Check initial authentication
  useEffect(() => {
    if (isLoginPage) {
      setLoading(false);
      return;
    }

    async function checkAuth() {
      try {
        const res = await fetch("/api/bombshelter/admin/auth/me", { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.user) {
            setUser(json.user);
            setLoading(false);
            return;
          }
        }
      } catch {}

      // Never render the admin shell without a valid server session.
      await performLogout("unauthorized");
    }

    checkAuth();
  }, [isLoginPage, performLogout]);

  // Activity event listener for sliding session
  useEffect(() => {
    if (isLoginPage || typeof window === "undefined") return;

    let lastRecord = Date.now();
    const handleActivity = () => {
      const now = Date.now();
      if (now - lastRecord > 3000) {
        lastRecord = now;
        setLastActivity(now);
        try {
          localStorage.setItem("bombshelter_admin_last_activity", String(now));
        } catch {}
      }
    };

    window.addEventListener("mousemove", handleActivity, { passive: true });
    window.addEventListener("mousedown", handleActivity, { passive: true });
    window.addEventListener("keydown", handleActivity, { passive: true });
    window.addEventListener("scroll", handleActivity, { passive: true });
    window.addEventListener("touchstart", handleActivity, { passive: true });

    return () => {
      window.removeEventListener("mousemove", handleActivity);
      window.removeEventListener("mousedown", handleActivity);
      window.removeEventListener("keydown", handleActivity);
      window.removeEventListener("scroll", handleActivity);
      window.removeEventListener("touchstart", handleActivity);
    };
  }, [isLoginPage]);

  // Inactivity countdown
  useEffect(() => {
    if (isLoginPage) return;

    const countdown = setInterval(() => {
      const last = getStoredLastActivity();
      const elapsed = Date.now() - last;
      const remaining = Math.max(0, Math.floor((INACTIVITY_LIMIT_MS - elapsed) / 1000));
      setSecondsRemaining(remaining);

      if (remaining <= 0) {
        clearInterval(countdown);
        performLogout("session_expired");
      }
    }, 1000);

    return () => clearInterval(countdown);
  }, [isLoginPage, performLogout]);

  // Dynamic Breadcrumbs
  const breadcrumbs = useMemo(() => {
    if (!pathname || pathname === "/admin") {
      return [{ label: "Dashboard", href: "/admin" }];
    }
    const parts = pathname.split("/").filter(Boolean);
    const crumbs = [{ label: "Admin", href: "/admin" }];

    const routeMap: Record<string, string> = {
      products: "Shelter Models",
      "floor-plans": "Floor Plans & Blueprints",
      collections: "Collections",
      orders: "Floor Kit Orders",
      customers: "Customer CRM",
      leads: "Inbound Leads",
      quotations: "Quotations",
      pricing: "Pricing Rules Engine",
      analytics: "Sales & Analytics",
      reports: "Reports & Financials",
      pages: "Pages",
      sections: "Page Sections",
      reviews: "Reviews & Testimonials",
      faqs: "FAQs",
      redirects: "301 Redirects",
      settings: "Global Settings",
      header: "Header Bar",
      footer: "Footer Config",
      navigation: "Navigation Menu",
      media: "Media Library",
      blogs: "Survival Guides",
      videos: "Video Tours",
      shopify: "Shopify Sync",
      users: "User Roles",
      security: "Security & Lockout",
      logs: "Activity Logs",
      new: "New Entry",
    };

    let accumulatedPath = "";
    parts.forEach((part, index) => {
      accumulatedPath += `/${part}`;
      if (index === 0) return;
      const label =
        routeMap[part] ||
        (part.length > 20 ? "Detail View" : part.charAt(0).toUpperCase() + part.slice(1));
      crumbs.push({ label, href: accumulatedPath });
    });

    return crumbs;
  }, [pathname]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f5ef] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-[#996909] border-t-transparent rounded-full animate-spin" />
          <p className="text-[#415a6b] font-mono text-xs tracking-wider uppercase font-bold">
            Verifying Clearance Credentials...
          </p>
        </div>
      </div>
    );
  }

  // Navigation Groups matching BombShelter structure in Black - White - Red theme
  const navSections = [
    {
      group: "Overview",
      items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }],
    },
    {
      group: "Home Models & Blueprints",
      items: [
        { label: "Home Models", href: "/admin/products", icon: Home },
        { label: "Collections & Series", href: "/admin/collections", icon: FolderOpen },
        { label: "Floor Plan Kits", href: "/admin/floor-plans", icon: Download },
      ],
    },
    {
      group: "Transactions & Pipeline",
      items: [
        { label: "Floor Kit Orders", href: "/admin/orders", icon: ShoppingBag },
        { label: "Customer CRM", href: "/admin/customers", icon: UsersRound },
        { label: "Inbound Leads", href: "/admin/leads", icon: Users },
        { label: "Quote Wizard Pipeline", href: "/admin/quotations", icon: FileSpreadsheet },
        { label: "Pricing Rules Engine", href: "/admin/pricing", icon: TrendingUp },
      ],
    },
    {
      group: "Analytics & Intelligence",
      items: [
        { label: "Pipeline Analytics", href: "/admin/analytics", icon: TrendingUp },
        { label: "Financial Reports", href: "/admin/reports", icon: BarChart3 },
      ],
    },
    {
      group: "Website CMS & Pages",
      items: [
        { label: "Page Manager", href: "/admin/pages", icon: FileText },
        { label: "Section Blocks", href: "/admin/sections", icon: Bookmark },
        { label: "Reviews & Testimonials", href: "/admin/reviews", icon: Star },
        { label: "FAQs Manager", href: "/admin/faqs", icon: HelpCircle },
        { label: "301 Redirects", href: "/admin/redirects", icon: CornerDownRight },
        { label: "Global Settings", href: "/admin/settings", icon: Globe },
      ],
    },
    {
      group: "Media & Integrations",
      items: [
        { label: "Media Library", href: "/admin/media", icon: ImageIcon },
        { label: "Blogs & Articles", href: "/admin/blogs", icon: BookOpen },
        { label: "YouTube Auto-Sync", href: "/admin/videos", icon: Video },
        { label: "Shopify Migration", href: "/admin/shopify", icon: RefreshCw },
      ],
    },
    {
      group: "Security & Administration",
      items: [
        { label: "Admin Users & Roles", href: "/admin/users", icon: Shield },
        { label: "Security & 2FA Settings", href: "/admin/security", icon: KeyRound },
        { label: "Activity Logs & Audits", href: "/admin/logs", icon: Activity },
      ],
    },
  ].map((section) => {
    const role = (user?.role || "").toUpperCase();
    if (role === "SUPER_ADMIN" || role === "BOMBSHELTERS_ADMIN") return section;
    const salesLinks = new Set(["/admin", "/admin/orders", "/admin/customers", "/admin/leads", "/admin/quotations", "/admin/pricing", "/admin/analytics", "/admin/reports"]);
    const contentLinks = new Set(["/admin", "/admin/products", "/admin/collections", "/admin/floor-plans", "/admin/pages", "/admin/sections", "/admin/reviews", "/admin/faqs", "/admin/redirects", "/admin/settings", "/admin/media", "/admin/blogs", "/admin/videos"]);
    const allowed = role === "SALES" ? salesLinks : contentLinks;
    return { ...section, items: section.items.filter((item) => allowed.has(item.href)) };
  }).filter((section) => section.items.length > 0);

  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const isExpiringSoon = secondsRemaining <= 180 && secondsRemaining > 0;

  return (
    <div className="fixed inset-0 w-screen h-screen bg-[#f7f5ef] flex flex-col text-[#10263c] font-sans selection:bg-[#996909] selection:text-white overflow-hidden z-10 antialiased">
      {/* Imminent Expiration Warning Banner (Amish Built Cabins Gold & Navy) */}
      {isExpiringSoon && (
        <div className="bg-[#996909] text-white px-4 py-2 text-xs font-black flex items-center justify-between shadow-md shrink-0 z-50 animate-pulse">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#ffd56d]" />
            <span>
              Session Expiring in {minutes}m {seconds < 10 ? `0${seconds}` : seconds}s due to inactivity. You will be automatically logged out.
            </span>
          </div>
          <button
            onClick={extendSession}
            className="px-3 py-1 bg-[#102d49] text-white hover:bg-[#0b223a] rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
          >
            <RotateCw className="w-3.5 h-3.5 text-[#ffd56d]" />
            <span>Keep Working (Extend)</span>
          </button>
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        {/* Mobile Sidebar Backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-[#0b223a]/70 lg:hidden backdrop-blur-xs transition-opacity duration-300"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar Navigation (Storefront Deep Navy #102d49 / #0b223a + Gold #f4c653) */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#102d49] text-white flex flex-col transition-transform duration-300 ease-in-out border-r border-[#a17b39]/25 lg:static lg:h-full lg:shrink-0 ${
            sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full lg:translate-x-0"
          }`}
        >
          {/* Brand Header */}
          <div className="h-20 flex items-center justify-between px-6 border-b border-[#a17b39]/25 bg-[#0b223a] shrink-0">
            <Link href="/admin" className="flex items-center gap-3 group">
              <div className="bg-white px-3 py-1.5 rounded-xl border border-[#f0c25d]/40 shadow-xs group-hover:scale-102 transition-transform">
                <Image
                  src="/images/affordable/amish-built-cabins.webp"
                  alt="Amish Built Cabins Admin"
                  width={160}
                  height={36}
                  className="h-7 sm:h-8 w-auto object-contain"
                  priority
                  unoptimized
                />
              </div>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Sections */}
          <div className="flex-1 overflow-y-auto py-6 px-4 space-y-7 scrollbar-thin scrollbar-thumb-white/10">
            {navSections.map((group) => (
              <div key={group.group} className="space-y-1.5">
                <div className="px-3 text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-[#f4c653]">
                  {group.group}
                </div>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      item.href === "/admin"
                        ? pathname === "/admin"
                        : pathname.startsWith(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={`group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                          isActive
                            ? "gold-finish font-extrabold shadow-md"
                            : "text-white/80 hover:text-white hover:bg-white/8"
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                            isActive ? "text-[#10263c]" : "text-white/55 group-hover:text-[#f4c653]"
                          }`}
                        />
                        <span className="flex-1 truncate">{item.label}</span>
                        {isActive && (
                          <ChevronRight className="w-3.5 h-3.5 text-[#10263c] opacity-90 shrink-0" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Footer Admin User Card */}
          <div className="p-4 border-t border-[#a17b39]/25 bg-[#0b223a] shrink-0">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-3 min-w-0 pr-2">
                <div className="w-8 h-8 rounded-xl gold-finish flex items-center justify-center font-black text-xs shrink-0 shadow-xs font-mono">
                  {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-white truncate font-sans">
                    {user?.name || "Administrator"}
                  </div>
                  <div className="text-[10px] text-white/60 truncate flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse shrink-0" />
                    <span className="uppercase tracking-wider font-semibold text-emerald-300/90 font-mono">
                      {!user?.role || user.role === "BOMBSHELTERS_ADMIN" ? "SUPER_ADMIN" : user.role}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => performLogout("manual")}
                title="Sign Out of Admin"
                className="p-2 rounded-xl text-white/60 hover:text-red-300 hover:bg-red-500/15 transition-colors cursor-pointer shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Viewport (Storefront Warm Cream #f7f5ef & White Cards) */}
        <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden bg-[#f7f5ef]">
          {/* Top Fixed App Header (White with Soft Navy Border) */}
          <header className="h-20 bg-white border-b border-[#dce5ed] shrink-0 flex items-center justify-between px-4 sm:px-6 lg:px-8 shadow-[0_2px_16px_rgba(16,38,60,0.04)] z-20">
            <div className="flex items-center gap-4 min-w-0">
              {/* Mobile Hamburger */}
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl text-[#10263c] hover:bg-[#f7f5ef] border border-[#dce5ed] transition-colors"
                aria-label="Open sidebar menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Dynamic Breadcrumbs */}
              <nav className="flex items-center gap-1.5 text-xs font-medium text-[#415a6b] truncate">
                {breadcrumbs.map((crumb, idx) => {
                  const isLast = idx === breadcrumbs.length - 1;
                  return (
                    <div key={crumb.href} className="flex items-center gap-1.5 truncate">
                      {idx > 0 && <span className="text-[#cbd8e4]">/</span>}
                      {isLast ? (
                        <span className="font-bold text-[#10263c] truncate font-sans">
                          {crumb.label}
                        </span>
                      ) : (
                        <Link
                          href={crumb.href}
                          className="hover:text-[#996909] transition-colors truncate"
                        >
                          {crumb.label}
                        </Link>
                      )}
                    </div>
                  );
                })}
              </nav>
            </div>

            {/* Right Action Bar */}
            <div className="flex items-center gap-3 shrink-0">
              {/* Dynamic Session Countdown Pill */}
              <button
                onClick={extendSession}
                title="Click to refresh and extend active session"
                className={`hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11px] font-mono font-bold transition-all cursor-pointer ${
                  secondsRemaining < 300
                    ? "bg-red-50 text-red-700 border-red-200 animate-pulse"
                    : "bg-[#fdf8ec] hover:bg-[#f9efcf] text-[#795005] border-[#e7d4a5]"
                }`}
              >
                <Clock
                  className={`w-3.5 h-3.5 ${
                    secondsRemaining < 300 ? "text-red-600" : "text-[#996909]"
                  }`}
                />
                <span>
                  {minutes}m {seconds < 10 ? `0${seconds}` : seconds}s Session
                </span>
                <RotateCw className="w-3 h-3 text-[#996909]/80 hover:rotate-180 transition-transform" />
              </button>

              {/* View Live Store */}
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#102d49] hover:bg-[#0b223a] text-white text-xs font-bold transition-all shadow-sm hover:shadow-md"
              >
                <span>View Live Website</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#f4c653]" />
              </Link>
            </div>
          </header>

          {/* Page Content Viewport */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <ConfirmDialogProvider>
              <div className="max-w-7xl mx-auto w-full pb-16">{children}</div>
            </ConfirmDialogProvider>
          </main>
        </div>
      </div>
    </div>
  );
}
