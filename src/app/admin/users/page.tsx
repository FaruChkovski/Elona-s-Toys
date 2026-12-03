import { prisma } from "@/lib/prisma"
import { UsersManager, type AdminUser } from "@/components/admin/users-manager"

export const dynamic = "force-dynamic"

export default async function AdminUsers() {
  const users = (await prisma.user.findMany({
    where: { deletedAt: null },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  })) as unknown as AdminUser[]

  return <UsersManager initial={users} />
}