import { NextRequest, NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const electionId = params.id

  // Get total votes cast
  const totalVotes = await prisma.vote.count({
    where: { electionId }
  })

  // Get votes grouped by candidate, join with candidate data
  const votesByCandidate = await prisma.candidate.findMany({
    where: { electionId },
    select: {
      id: true,
      name: true,
      party: true,
      _count: {
        select: { votes: true }
      }
    }
  })

  // Determine the winning party (candidate with max votes)
  let winningCandidate = null
  let maxVotes = -1
  for (const candidate of votesByCandidate) {
    if (candidate._count.votes > maxVotes) {
      maxVotes = candidate._count.votes
      winningCandidate = candidate
    }
  }

  return NextResponse.json({
    totalVotes,
    votesByCandidate,
    winner: winningCandidate ? { name: winningCandidate.name, party: winningCandidate.party, votes: maxVotes } : null,
  })
}
