import Image from "next/image";
import { initials } from "@/lib/utils";

export function UserAvatar({ name, url, size = "md" }: { name?: string | null; url?: string | null; size?: "sm" | "md" | "lg" }) {
  const classes = size === "sm" ? "h-8 w-8 text-xs" : size === "lg" ? "h-12 w-12 text-base" : "h-10 w-10 text-sm";
  if (url) return <Image src={url} alt={name || "User"} width={48} height={48} className={`${classes} rounded-full object-cover`} />;
  return <div className={`${classes} flex shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200`}>{initials(name || "User")}</div>;
}
