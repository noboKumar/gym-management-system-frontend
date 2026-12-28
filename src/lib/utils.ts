import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export type AppLocale = "en" | "bn";

const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"] as const;

const BENGALI_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
] as const;

const ENGLISH_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function toBengaliDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => BENGALI_DIGITS[Number(digit)] ?? digit);
}

/**
 * Formats Bangladeshi Taka (৳) consistently in English or Bangla.
 * Examples:
 * - en: ৳1,500
 * - bn: ৳১,৫০০
 */
export function formatBDT(amount: number, locale: AppLocale = "en"): string {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Math.abs(rounded));
  const sign = rounded < 0 ? "-" : "";
  const raw = `${sign}৳${formatted}`;
  return locale === "bn" ? toBengaliDigits(raw) : raw;
}

/** Backwards-compatible currency helper defaulting to BDT. */
export function formatCurrency(
  amount: number,
  _currency?: string,
  locale: AppLocale = "en"
): string {
  return formatBDT(amount, locale);
}

export function formatNumber(value: number, locale: AppLocale = "en"): string {
  const formatted = new Intl.NumberFormat("en-IN").format(value);
  return locale === "bn" ? toBengaliDigits(formatted) : formatted;
}

/**
 * Deterministic date formatter (UTC) safe for Next.js Cache Components.
 * - en: 28 December 2026
 * - bn: ২৮ ডিসেম্বর ২০২৬
 */
export function formatDate(dateString: string, locale: AppLocale = "en"): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;

  const day = date.getUTCDate();
  const monthIndex = date.getUTCMonth();
  const year = date.getUTCFullYear();

  if (locale === "bn") {
    return `${toBengaliDigits(day)} ${BENGALI_MONTHS[monthIndex]} ${toBengaliDigits(year)}`;
  }

  return `${day} ${ENGLISH_MONTHS[monthIndex]} ${year}`;
}

export function formatDateTime(isoDate: string, locale: AppLocale = "en"): string {
  const formatted = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(isoDate));
  return locale === "bn" ? toBengaliDigits(formatted) : formatted;
}

/**
 * Validates Bangladeshi mobile numbers in both local (01XXXXXXXXX)
 * and international (+8801XXXXXXXXX / 8801XXXXXXXXX) formats.
 */
export function isValidBDPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s-]/g, "");
  return /^(?:\+?88)?01[3-9]\d{8}$/.test(cleaned);
}

/** Normalizes a valid BD mobile number to 01XXXXXXXXX format for display & search. */
export function normalizeBDPhone(phone: string): string {
  const cleaned = phone.replace(/[\s-]/g, "");
  if (cleaned.startsWith("+8801")) return cleaned.slice(3);
  if (cleaned.startsWith("8801")) return cleaned.slice(2);
  return cleaned;
}

export function formatRelativeTime(
  isoDate: string,
  referenceTime: number
): string {
  const diffMs = referenceTime - new Date(isoDate).getTime();
  const diffMinutes = Math.round(diffMs / 60_000);

  if (diffMinutes < 1) return "Just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.round(diffHours / 24);
  return `${diffDays}d ago`;
}
