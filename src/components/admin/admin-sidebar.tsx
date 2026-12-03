"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Flag,
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  type LucideIcon,
} from "lucide-react"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface NavItem {
  href: string
  label: string
  icon: LucideIcon
}

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/inventory", label: "Inventory", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/flags", label: "Feature Flags", icon: Flag },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
]

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin"
  return pathname === href || pathname.startsWith(`${href}/`)
}

function SidebarNav({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  return (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = isActivePath(pathname, item.href)
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors motion-reduce:transition-none",
              collapsed && "justify-center px-0",
              active
                ? "bg-[var(--purple-primary)]/15 font-semibold text-[var(--purple-soft)]"
                : "text-[var(--ink-muted)] hover:bg-[var(--bg-tint)] hover:text-[var(--ink)]",
            )}
          >
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </Link>
        )
      })}
    </nav>
  )
}

function BrandHeader({ collapsed }: { collapsed: boolean }) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 border-b border-[var(--border)] pb-4",
        collapsed && "justify-center",
      )}
    >
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--purple-primary)] text-lg text-white"
        aria-hidden="true"
      >
        🧸
      </span>
      {!collapsed && (
        <div className="min-w-0">
          <p className="truncate font-fredoka text-sm font-bold text-[var(--ink)]">
            Elona&apos;s Toys
          </p>
          <p className="truncate text-xs text-[var(--ink-muted)]">Admin</p>
        </div>
      )}
    </div>
  )
}

export function AdminSidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      {/* Mobile top bar */}
      <div className="flex items-center gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 sm:hidden">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Open navigation menu"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="size-5" aria-hidden="true" />
        </Button>
        <span className="font-fredoka text-base font-bold text-[var(--purple-soft)]">
          Admin
        </span>
      </div>

      {/* Mobile drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-64 sm:max-w-xs">
          <SheetTitle className="sr-only">Admin navigation</SheetTitle>
          <div className="flex h-full flex-col gap-4">
            <BrandHeader collapsed={false} />
            <SidebarNav collapsed={false} onNavigate={() => setMobileOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col gap-4 border-r border-[var(--border)] bg-[var(--surface)] p-3 transition-[width] duration-200 motion-reduce:transition-none sm:flex",
          collapsed ? "w-16" : "w-64",
        )}
      >
        <BrandHeader collapsed={collapsed} />
        <SidebarNav collapsed={collapsed} />
        <Button
          variant="ghost"
          size="icon"
          className="mt-auto"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => setCollapsed((v) => !v)}
        >
          {collapsed ? (
            <PanelLeftOpen className="size-5" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="size-5" aria-hidden="true" />
          )}
        </Button>
      </aside>
    </>
  )
}