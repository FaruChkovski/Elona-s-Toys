import { prisma } from "@/lib/prisma"
import { FlagsManager, type FlagRow } from "@/components/admin/flags-manager"

export const dynamic = "force-dynamic"

export default async function AdminFlags() {
  const flags = (await prisma.featureFlag.findMany({
    orderBy: { updatedAt: "desc" },
  })) as unknown as FlagRow[]

  return <FlagsManager initial={flags} />
}