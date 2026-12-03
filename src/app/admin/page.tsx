import Link from "next/link"
import {
  Package,
  ShoppingCart,
  Users,
  Flag,
  Bell,
  Triangle,
  TrendingUp,
  CircleDollarSign,
  ArrowRight,
  Sparkles,
  type LucideIcon,
} from "lucide-react"
import { prisma } from "@/lib/prisma"
import { BlurFade } from "@/components/motion-presets/BlurFade"
import { SpringCard } from "@/components/motion-presets/SpringCard"

export const dynamic = "force-dynamic"

type Stock = "In Stock" | "Low Stock" | "Out of Stock"

interface ProductRow {
  id: string
  name: string
  quantity: number
  reorderThreshold: number
  isSpecial: boolean
}

const ORDER_STATUS_META: { key: string; label: string; color: string }[] = [
  { key: "pending", label: "Pending", color: "var(--gold)" },
  { key: "paid", label: "Paid", color: "var(--purple-primary)" },
  { key: "shipped", label: "Shipped", color: "var(--berry-accent)" },
  { key: "delivered", label: "Delivered", color: "var(--success)" },
  { key: "cancelled", label: "Cancelled", color: "var(--sale-red)" },
]

function stockOf(p: ProductRow): Stock {
  if (p.quantity <= 0) return "Out of Stock"
  if (p.quantity <= p.reorderThreshold) return "Low Stock"
  return "In Stock"
}

function pct(n: number, d: number): number {
  return d > 0 ? Math.round((n / d) * 100) : 0
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  accent,
}: {
  icon: LucideIcon
  label: string
  value: string | number
  hint: string
  accent: string
}) {
  return (
    <SpringCard className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-lg">
      <div className="flex items-center justify-between">
        <span
          className="flex size-10 items-center justify-center rounded-xl"
          style={{ backgroundColor: `color-mix(in srgb, ${accent} 18%, transparent)`, color: accent }}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 font-fredoka text-3xl font-bold text-[var(--ink)]">{value}</p>
      <p className="text-sm font-medium text-[var(--ink)]">{label}</p>
      <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{hint}</p>
    </SpringCard>
  )
}

function QuickAction({
  href,
  icon: Icon,
  label,
  description,
  stat,
}: {
  href: string
  icon: LucideIcon
  label: string
  description: string
  stat: string
}) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--purple-primary)] motion-reduce:transition-none"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-tint)] text-[var(--purple-soft)]">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="font-medium text-[var(--ink)]">{label}</span>
          <ArrowRight
            className="size-4 shrink-0 text-[var(--ink-muted)] transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </span>
        <span className="mt-0.5 block text-xs text-[var(--ink-muted)]">{description}</span>
        <span className="mt-2 inline-block rounded-full bg-[var(--bg-tint)] px-2 py-0.5 text-xs font-semibold text-[var(--purple-soft)]">
          {stat}
        </span>
      </span>
    </Link>
  )
}

export default async function AdminOverview() {
  const [products, orders, users, unreadNotifications] = await Promise.all([
    prisma.product.findMany({
      where: { deletedAt: null },
      select: { id: true, name: true, quantity: true, reorderThreshold: true, isSpecial: true },
    }),
    prisma.order.findMany({
      where: { deletedAt: null },
      select: { status: true, total: true },
    }),
    prisma.user.findMany({
      where: { deletedAt: null },
      select: { role: true },
    }),
    prisma.notification.count({ where: { readAt: null } }),
  ])

  const totalProducts = products.length
  const specialCount = products.filter((p) => p.isSpecial).length

  const stockCounts: Record<Stock, number> = { "In Stock": 0, "Low Stock": 0, "Out of Stock": 0 }
  for (const p of products) stockCounts[stockOf(p)] += 1
  const attention = products
    .filter((p) => stockOf(p) !== "In Stock")
    .sort((a, b) => a.quantity - b.quantity)
    .slice(0, 5)

  const totalOrders = orders.length
  const pendingOrders = orders.filter((o) => o.status === "pending").length
  const revenue = orders.reduce((sum, o) => sum + o.total, 0)
  const statusCounts = ORDER_STATUS_META.map((meta) => ({
    ...meta,
    count: orders.filter((o) => o.status === meta.key).length,
  }))
  const maxStatus = Math.max(1, ...statusCounts.map((s) => s.count))

  const totalUsers = users.length
  const adminUsers = users.filter((u) => u.role === "ADMIN").length

  const inStockPct = pct(stockCounts["In Stock"], totalProducts)
  const lowPct = pct(stockCounts["Low Stock"], totalProducts)
  const donutGradient = `conic-gradient(var(--success) 0 ${inStockPct}%, var(--gold) ${inStockPct}% ${
    inStockPct + lowPct
  }%, var(--sale-red) ${inStockPct + lowPct}% 100%)`

  return (
    <div className="grid gap-8">
      <BlurFade>
        <header className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Sparkles className="size-5 text-[var(--purple-soft)]" aria-hidden="true" />
            <h1 className="font-fredoka text-2xl font-bold text-[var(--ink)]">
              Dashboard overview
            </h1>
          </div>
          <p className="text-sm text-[var(--ink-muted)]">
            A live snapshot of your store&apos;s products, orders, and team.
          </p>
        </header>
      </BlurFade>

      {/* At a glance */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Package}
          label="Products"
          value={totalProducts}
          hint={`${specialCount} featured offers`}
          accent="var(--purple-primary)"
        />
        <StatCard
          icon={Triangle}
          label="Need attention"
          value={stockCounts["Low Stock"] + stockCounts["Out of Stock"]}
          hint={`${stockCounts["Out of Stock"]} out of stock`}
          accent="var(--sale-red)"
        />
        <StatCard
          icon={ShoppingCart}
          label="Orders"
          value={totalOrders}
          hint={`${pendingOrders} awaiting action`}
          accent="var(--berry-accent)"
        />
        <StatCard
          icon={CircleDollarSign}
          label="Revenue"
          value={`$${revenue.toLocaleString()}`}
          hint="across all orders"
          accent="var(--success)"
        />
      </section>

      {/* Analytics */}
      <section className="grid gap-4 lg:grid-cols-3">
        <BlurFade className="lg:col-span-2">
          <div className="h-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="mb-4 flex items-center gap-2">
              <TrendingUp className="size-5 text-[var(--purple-soft)]" aria-hidden="true" />
              <h2 className="font-fredoka text-lg font-semibold text-[var(--ink)]">
                Orders by status
              </h2>
            </div>
            <ul className="grid gap-3">
              {statusCounts.map((s) => (
                <li key={s.key} className="grid gap-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-[var(--ink)]">
                      <span
                        className="inline-block size-2.5 rounded-full"
                        style={{ backgroundColor: s.color }}
                        aria-hidden="true"
                      />
                      {s.label}
                    </span>
                    <span className="text-[var(--ink-muted)]">
                      {s.count} · {pct(s.count, totalOrders)}%
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-tint)]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(s.count / maxStatus) * 100}%`,
                        backgroundColor: s.color,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </BlurFade>

        <BlurFade>
          <div className="h-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="mb-4 flex items-center gap-2">
              <Package className="size-5 text-[var(--purple-soft)]" aria-hidden="true" />
              <h2 className="font-fredoka text-lg font-semibold text-[var(--ink)]">
                Inventory health
              </h2>
            </div>
            <div className="flex items-center gap-5">
              <div
                className="relative flex size-28 shrink-0 items-center justify-center rounded-full"
                style={{ background: donutGradient }}
                role="img"
                aria-label={`Inventory: ${stockCounts["In Stock"]} in stock, ${stockCounts["Low Stock"]} low, ${stockCounts["Out of Stock"]} out of stock`}
              >
                <div className="flex size-16 flex-col items-center justify-center rounded-full bg-[var(--surface)]">
                  <span className="font-fredoka text-xl font-bold text-[var(--ink)]">
                    {totalProducts}
                  </span>
                  <span className="text-[10px] text-[var(--ink-muted)]">total</span>
                </div>
              </div>
              <ul className="grid flex-1 gap-2 text-sm">
                {(
                  [
                    { label: "In Stock", count: stockCounts["In Stock"], color: "var(--success)" },
                    { label: "Low Stock", count: stockCounts["Low Stock"], color: "var(--gold)" },
                    { label: "Out of Stock", count: stockCounts["Out of Stock"], color: "var(--sale-red)" },
                  ] as const
                ).map((row) => (
                  <li key={row.label} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-[var(--ink)]">
                      <span
                        className="inline-block size-2.5 rounded-full"
                        style={{ backgroundColor: row.color }}
                        aria-hidden="true"
                      />
                      {row.label}
                    </span>
                    <span className="text-[var(--ink-muted)]">{row.count}</span>
                  </li>
                ))}
              </ul>
            </div>

            {attention.length > 0 && (
              <div className="mt-5 border-t border-[var(--border)] pt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                  Needs restocking
                </p>
                <ul className="grid gap-1.5 text-sm">
                  {attention.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-2">
                      <span className="truncate text-[var(--ink)]">{p.name}</span>
                      <span
                        className="shrink-0 font-semibold"
                        style={{ color: stockOf(p) === "Out of Stock" ? "var(--sale-red)" : "var(--gold)" }}
                      >
                        {p.quantity} left
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </BlurFade>
      </section>

      {/* Manage */}
      <section className="grid gap-4">
        <BlurFade>
          <h2 className="font-fredoka text-lg font-semibold text-[var(--ink)]">Manage</h2>
        </BlurFade>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <QuickAction
            href="/admin/inventory"
            icon={Package}
            label="Inventory"
            description="Create and edit products and stock levels."
            stat={`${totalProducts} products`}
          />
          <QuickAction
            href="/admin/orders"
            icon={ShoppingCart}
            label="Orders"
            description="Progress and manage customer orders."
            stat={`${pendingOrders} pending`}
          />
          <QuickAction
            href="/admin/users"
            icon={Users}
            label="Users"
            description="Manage accounts and admin roles."
            stat={`${totalUsers} users · ${adminUsers} admins`}
          />
          <QuickAction
            href="/admin/flags"
            icon={Flag}
            label="Feature Flags"
            description="Toggle features with no redeploy."
            stat="Live toggles"
          />
          <QuickAction
            href="/admin/notifications"
            icon={Bell}
            label="Notifications"
            description="Live feed of stock and settings alerts."
            stat={`${unreadNotifications} unread`}
          />
        </div>
      </section>
    </div>
  )
}