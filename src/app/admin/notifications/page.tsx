import { prisma } from "@/lib/prisma"
import {
  NotificationsFeed,
  type NotificationRow,
} from "@/components/admin/notifications-feed"

export const dynamic = "force-dynamic"

export default async function AdminNotifications() {
  const notifications = (await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  })) as unknown as NotificationRow[]

  return <NotificationsFeed initial={notifications} />
}