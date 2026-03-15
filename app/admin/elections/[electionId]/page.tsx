import { auth } from "@clerk/nextjs/server"
import { redirect, notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { ensureUserExists } from "@/lib/user"
import { AdminElectionDetails } from "@/components/admin/admin-election-details"
import { ElectionResults } from "@/components/admin/election-results"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

interface Props {
  params: {
    electionId: string
  }
}

export default async function ElectionPage({ params }: Props) {
  const { electionId } = params
  console.log(electionId);

  const { userId } = await auth()
  if (!userId) {
    redirect("/sign-in")
  }

  const user = await ensureUserExists()
  if (!user || user.role !== "ADMIN") {
    redirect("/")
  }

  // Fetch single election with proper candidate votes count aggregation
  const election = await prisma.election.findUnique({
    where: { id: electionId },
    include: {
      candidates: {
        include: { _count: { select: { votes: true } } },
      },
      _count: { select: { votes: true } },
    },
  })
  console.log(election)

  if (!election) {
    notFound()
  }

  const now = new Date()
  const electionEnded = new Date(election.endDate) < now

  return (
    <div className="max-w-7xl mx-auto py-10 px-4">
      <div className={electionEnded ? "max-w-xl mx-auto" : "grid grid-cols-1 md:grid-cols-2 gap-10"}>
        {!electionEnded && (
          <Card className="shadow">
            <CardHeader>
              <CardTitle className="text-2xl font-semibold">{election.title}</CardTitle>
              <p className="text-muted-foreground mt-1">{election.description}</p>
            </CardHeader>
            <CardContent>
              <AdminElectionDetails election={election} isLocked={electionEnded} />
            </CardContent>
          </Card>
        )}
        <Card className="shadow">
          <CardHeader>
            <CardTitle className="text-2xl font-semibold">Election Results</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Pass electionId unique and valid to ElectionResults */}
            <ElectionResults key={election.id} electionId={election.id} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
