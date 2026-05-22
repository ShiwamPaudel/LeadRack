import { clsx, type ClassValue } from "clsx";
import { format, isToday, isPast } from "date-fns";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function id(prefix = "id") {
  return `${prefix}_${crypto.randomUUID().replaceAll("-", "")}`;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function formatDate(date?: Date | null) {
  if (!date) return "Not set";
  return format(date, "MMM d, yyyy");
}

export function formatDateTime(date?: Date | null) {
  if (!date) return "Not set";
  return format(date, "MMM d, yyyy h:mm a");
}

export function followUpLabel(date?: Date | null) {
  if (!date) return "No next action";
  if (isToday(date)) return `Today, ${format(date, "h:mm a")}`;
  return formatDateTime(date);
}

export function isOverdue(date?: Date | null) {
  return Boolean(date && isPast(date) && !isToday(date));
}

export function currencylessPercent(value: number) {
  return `${Math.round(value)}%`;
}
