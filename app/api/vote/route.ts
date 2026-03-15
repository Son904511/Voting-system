import { NextRequest, NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const voteSchema = z.object({
  electionId: z.string(),
  candidateId: z.string(),
})

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await request.json()
    const { electionId, candidateId } = voteSchema.parse(body)

    const election = await prisma.election.findUnique({ where: { id: electionId } })

    if (!election || !election.isActive || !election.isPublished) {
      return NextResponse.json({ error: "Election inactive or not found" }, { status: 400 })
    }

    const existingVote = await prisma.vote.findUnique({
      where: { userId_electionId: { userId, electionId } },
    })

    if (existingVote) {
      return NextResponse.json({ error: "Already voted" }, { status: 400 })
    }

    await prisma.vote.create({ data: { userId, electionId, candidateId } })

    return NextResponse.json({ message: "Vote recorded" }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Failed to cast vote" }, { status: 500 })
  }
}
