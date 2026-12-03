import { prisma } from "@/lib/prisma"
import { InventoryManager, type AdminProduct } from "@/components/admin/inventory-manager"

export const dynamic = "force-dynamic"

export default async function AdminInventory() {
  const products = (await prisma.product.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
  })) as unknown as AdminProduct[]

  return <InventoryManager initial={products} />
}