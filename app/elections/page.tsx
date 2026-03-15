import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { ensureUserExists } from "@/lib/user"
import { UserElectionsList } from "@/components/user/user-election-list"
// import { UserElectionsList } from "@/components/user/user-elections-list"

export default async function ElectionsPage() {
  const { userId } = await auth()
  if (!userId) redirect("/sign-in")

  const user = await ensureUserExists()
  
  if (!user || user.role !== "VOTER") {
    redirect("/")
  }

  const elections = await prisma.election.findMany({
    where: { isPublished: true, isActive: true },
    include: {
      candidates: { include: { _count: { select: { votes: true } } } },
      _count: { select: { votes: true } }
    },
    orderBy: { createdAt: "desc" },
  })

  return <UserElectionsList elections={elections} />
}
