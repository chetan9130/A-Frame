/**
 * Normalises a phone number into a tel: href of the form tel:+1XXXXXXXXXX (digits only).
 * 10-digit numbers get a +1 prefix; 11-digit numbers starting with 1 become +1...;
 * other lengths keep their digits with a leading "+".
 */
export function toTelHref(phone?: string | null): string {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "tel:";
  if (digits.length === 10) return `tel:+1${digits}`;
  return `tel:+${digits}`;
}
