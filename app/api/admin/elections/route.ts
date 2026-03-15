import { NextRequest, NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"
import { ensureUserExists } from "@/lib/user"
import { z } from "zod"

// Zod schema for election creation validation
const createElectionSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  startDate: z.string(),
  endDate: z.string(),
  candidates: z.array(
    z.object({
      name: z.string().min(1),
      description: z.string().optional(),
      party: z.string().optional(),
      manifesto: z.string().optional(),
    })
  ).min(2, "At least 2 candidates required"),
})

// GET: Fetch all published elections with candidates and votes count
export async function GET() {
  try {
    const elections = await prisma.election.findMany({
      where: { isPublished: true },
      include: {
        candidates: { include: { _count: { select: { votes: true } } } },
        _count: { select: { votes: true } },
      },
      orderBy: { createdAt: "desc" },
    })
    return NextResponse.json(elections)
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch elections" },
      { status: 500 }
    )
  }
}

// POST: Create a new election with candidates
export async function POST(request: NextRequest) {
  try {
    // Check user authentication
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Verify admin role
    const user = await ensureUserExists()
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    // Parse and validate request body
    const body = await request.json()
    const { title, description, startDate, endDate, candidates } =
      createElectionSchema.parse(body)

    // Create election with nested candidates (Prisma automatically sets electionId)
    const election = await prisma.election.create({
      data: {
        title,
        description,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        adminId: userId,
        candidates: { create: candidates },
      },
      include: { candidates: true },
    })

    return NextResponse.json(election, { status: 201 })
  } catch (error) {
    // Handle Zod validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.issues },
        { status: 400 }
      )
    }

    console.error("Failed to create election:", error)
    return NextResponse.json({ error: "Failed to create election" }, { status: 500 })
  }
}


// GET: Fetch election results by election ID with proper filtering
export async function GET_RESULTS(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const electionId = params.id

    // Total votes cast for this election
    const totalVotes = await prisma.vote.count({
      where: { electionId }
    })

    // Candidates and their votes strictly filtered by electionId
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

    // Determine the winner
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
  } catch (error) {
    console.error("Failed to fetch results:", error)
    return NextResponse.json({ error: "Failed to fetch results" }, { status: 500 })
  }
}
