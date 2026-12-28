import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { APP_CONFIG } from "./constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(
  amount: number,
  currency: string = APP_CONFIG.defaultCurrency
): string {
  return new Intl.NumberFormat(APP_CONFIG.defaultLocale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat(APP_CONFIG.defaultLocale).format(value);
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat(APP_CONFIG.defaultLocale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(dateString));
}

export function formatDateTime(isoDate: string): string {
  return new Intl.DateTimeFormat(APP_CONFIG.defaultLocale, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(isoDate));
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
