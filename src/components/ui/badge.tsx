import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({ className, style, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 rounded-full border border-transparent px-2.5 py-1 text-xs font-semibold", className)}
      style={style}
      {...props}
    />
  );
}
