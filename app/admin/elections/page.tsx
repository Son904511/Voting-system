import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { ensureUserExists } from "@/lib/user"
import { ElectionManagement } from "@/components/admin/election-management"

export default async function AdminElectionsPage() {
  const { userId } = await auth()
  if (!userId) redirect("/sign-in")

  const user = await ensureUserExists()
  if (!user || user.role !== "ADMIN") redirect("/")

  const elections = await prisma.election.findMany({
    include: {
      candidates: { include: { _count: { select: { votes: true } } } },
      _count: { select: { votes: true } }
    },
    orderBy: { createdAt: "desc" }
  })

  return <ElectionManagement elections={elections} />
}
