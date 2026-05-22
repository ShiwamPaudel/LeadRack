"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function Tabs({ tabs }: { tabs: { value: string; label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = useState(tabs[0]?.value);
  return (
    <div>
      <div className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 dark:bg-slate-900">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActive(tab.value)}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition dark:text-slate-300",
              active === tab.value && "bg-white text-indigo-700 shadow-sm dark:bg-slate-800 dark:text-indigo-300",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="mt-4">{tabs.find((tab) => tab.value === active)?.content}</div>
    </div>
  );
}
