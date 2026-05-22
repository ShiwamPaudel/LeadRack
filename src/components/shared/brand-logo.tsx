import Image from "next/image";
import Link from "next/link";
import { APP_ORGANIZATION_LOGO_URL, APP_ORGANIZATION_NAME } from "@/lib/constants/organization";
import { cn } from "@/lib/utils";

const logos = {
  asbhi: {
    light: APP_ORGANIZATION_LOGO_URL,
    dark: APP_ORGANIZATION_LOGO_URL,
    alt: APP_ORGANIZATION_NAME,
    width: 300,
    height: 100,
  },
  leadrack: {
    light: "/LeadRack - Logo.png",
    dark: "/LeadRack - Logo White.png",
    alt: "LeadRack",
    width: 1875,
    height: 500,
  },
};

export function BrandLogo({
  href,
  className,
  imageClassName,
  variant = "auto",
  brand = "asbhi",
  priority = false,
}: {
  href?: string;
  className?: string;
  imageClassName?: string;
  variant?: "auto" | "light" | "dark";
  brand?: keyof typeof logos;
  priority?: boolean;
}) {
  const logoSource = logos[brand];
  const logo = (
    <span className={cn("inline-flex items-center", brand === "asbhi" && "rounded-lg bg-white px-2 py-1 shadow-sm ring-1 ring-slate-200/70", className)}>
      {(variant === "auto" || variant === "light") && (
        <Image
          src={logoSource.light}
          alt={logoSource.alt}
          width={logoSource.width}
          height={logoSource.height}
          priority={priority}
          className={cn("h-10 w-auto object-contain", variant === "auto" && "dark:hidden", imageClassName)}
        />
      )}
      {(variant === "auto" || variant === "dark") && (
        <Image
          src={logoSource.dark}
          alt={logoSource.alt}
          width={logoSource.width}
          height={logoSource.height}
          priority={priority}
          className={cn("h-10 w-auto object-contain", variant === "auto" && "hidden dark:block", imageClassName)}
        />
      )}
    </span>
  );

  if (!href) return logo;
  return (
    <Link href={href} className="inline-flex items-center">
      {logo}
    </Link>
  );
}
