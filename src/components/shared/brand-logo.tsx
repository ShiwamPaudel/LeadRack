import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

const lightLogo = "/LeadRack - Logo.png";
const darkLogo = "/LeadRack - Logo White.png";

export function BrandLogo({
  href,
  className,
  imageClassName,
  variant = "auto",
  priority = false,
}: {
  href?: string;
  className?: string;
  imageClassName?: string;
  variant?: "auto" | "light" | "dark";
  priority?: boolean;
}) {
  const logo = (
    <span className={cn("inline-flex items-center", className)}>
      {(variant === "auto" || variant === "light") && (
        <Image
          src={lightLogo}
          alt="LeadRack"
          width={1875}
          height={500}
          priority={priority}
          className={cn("h-10 w-auto object-contain", variant === "auto" && "dark:hidden", imageClassName)}
        />
      )}
      {(variant === "auto" || variant === "dark") && (
        <Image
          src={darkLogo}
          alt="LeadRack"
          width={1875}
          height={500}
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
