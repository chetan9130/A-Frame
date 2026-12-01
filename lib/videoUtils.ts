export function formatVideoDate(dateStr?: string, publishedAt?: string): string {
  const raw = dateStr || publishedAt;
  if (!raw) return "Recent";
  if (/^[A-Za-z]{3}\s+\d{1,2},\s+\d{4}$/.test(raw.trim())) {
    return raw.trim();
  }
  const d = new Date(raw);
  if (!isNaN(d.getTime())) {
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
  return raw;
}

export function formatVideoViews(views?: string | number): string {
  if (!views) return "1.2K views";
  const str = String(views);
  if (str.toLowerCase().includes("view")) return str;
  return `${str} views`;
}

