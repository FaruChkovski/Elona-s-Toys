import { prisma } from "@/lib/prisma"
import { OrdersManager, type AdminOrder } from "@/components/admin/orders-manager"

export const dynamic = "force-dynamic"

export default async function AdminOrders() {
  const orders = (await prisma.order.findMany({
    where: { deletedAt: null },
    include: {
      items: true,
      user: { select: { id: true, email: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  })) as unknown as AdminOrder[]

  return <OrdersManager initial={orders} />
}