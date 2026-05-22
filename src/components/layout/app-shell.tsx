"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  BarChart3,
  Bell,
  ChevronLeft,
  DatabaseZap,
  Gauge,
  KanbanSquare,
  LogOut,
  Menu,
  Search,
  Settings,
  SlidersHorizontal,
  Users,
  UserRoundCheck,
  X,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { UserAvatar } from "@/components/shared/user-avatar";
import { BrandLogo } from "@/components/shared/brand-logo";
import type { SessionUser } from "@/types";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/app/dashboard", label: "Dashboard", icon: Gauge },
  { href: "/app/leads", label: "Leads", icon: UserRoundCheck },
  { href: "/app/pipeline", label: "Pipeline", icon: KanbanSquare },
  { href: "/app/follow-ups", label: "Follow-ups", icon: Bell },
  { href: "/app/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/app/team", label: "Team", icon: Users },
  { href: "/app/sources", label: "Sources", icon: SlidersHorizontal },
  { href: "/app/settings", label: "Settings", icon: Settings },
];

export function AppShell({ user, unreadCount, children, logoutAction }: { user: SessionUser; unreadCount: number; children: React.ReactNode; logoutAction: () => Promise<void> }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-white">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className={cn("transition-all duration-300", collapsed ? "lg:pl-24" : "lg:pl-72")}>
        <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)}>
              <Menu className="h-5 w-5" />
            </Button>
            <div className="hidden h-10 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 md:flex">
              <Search className="h-4 w-4" />
              Search leads, phone numbers, sources...
              <span className="ml-auto rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-xs dark:border-slate-700 dark:bg-slate-950">/</span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Link href="/app/import-export">
                <Button variant="outline" size="sm" className="hidden sm:inline-flex">
                  <DatabaseZap className="h-4 w-4" />
                  Import/export
                </Button>
              </Link>
              <ThemeToggle />
              <Link href="/app/follow-ups" className="relative">
                <Button variant="ghost" size="icon" aria-label="Notifications">
                  <Bell className="h-4 w-4" />
                </Button>
                {unreadCount ? <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-950" /> : null}
              </Link>
              <div className="hidden items-center gap-3 rounded-xl border border-slate-200 px-2 py-1 dark:border-slate-800 sm:flex">
                <UserAvatar name={user.name} url={user.avatarUrl} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <p className="text-xs capitalize text-slate-500">{user.role}</p>
                </div>
              </div>
              <form action={logoutAction}>
                <Button variant="ghost" size="icon" aria-label="Log out">
                  <LogOut className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </div>
        </header>
        <motion.main key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }} className="px-4 py-6 sm:px-6">
          {children}
        </motion.main>
      </div>
    </div>
  );
}

function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }: { collapsed: boolean; setCollapsed: (value: boolean) => void; mobileOpen: boolean; setMobileOpen: (value: boolean) => void }) {
  const pathname = usePathname();
  const content = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 px-5">
        <Link href="/app/dashboard" className="flex min-w-0 items-center">
          {collapsed ? <BrandLogo imageClassName="h-8 max-w-12 object-left object-contain" /> : <BrandLogo imageClassName="h-10" />}
        </Link>
        <Button variant="ghost" size="icon" className="ml-auto lg:hidden" onClick={() => setMobileOpen(false)}>
          <X className="h-5 w-5" />
        </Button>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {nav.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}>
              <motion.div
                whileHover={{ x: 3 }}
                className={cn(
                  "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition dark:text-slate-300",
                  active && "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-200",
                )}
              >
                {active && <motion.span layoutId="active-sidebar" className="absolute left-0 h-7 w-1 rounded-r-full bg-indigo-600" />}
                <Icon className="h-5 w-5 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </motion.div>
            </Link>
          );
        })}
      </nav>
      <div className="hidden p-3 lg:block">
        <Button variant="ghost" className="w-full justify-start" onClick={() => setCollapsed(!collapsed)}>
          <ChevronLeft className={cn("h-4 w-4 transition", collapsed && "rotate-180")} />
          {!collapsed && "Collapse"}
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <aside className={cn("fixed inset-y-0 left-0 z-40 hidden border-r border-slate-200 bg-white transition-all duration-300 dark:border-slate-800 dark:bg-slate-950 lg:block", collapsed ? "w-24" : "w-72")}>{content}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-slate-950/40" onClick={() => setMobileOpen(false)} aria-label="Close menu" />
          <aside className="relative h-full w-80 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">{content}</aside>
        </div>
      )}
    </>
  );
}
