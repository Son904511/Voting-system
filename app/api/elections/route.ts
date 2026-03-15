import { NextRequest, NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"
import { ensureUserExists } from "@/lib/user"
import { z } from "zod"

// Validation schema for creating elections
const createElectionSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  startDate: z.string(),
  endDate: z.string(),
  candidates: z.array(z.object({
    name: z.string().min(1),
    description: z.string().optional(),
    party: z.string().optional(),
    manifesto: z.string().optional(),
  })).min(2, "At least 2 candidates required")
})

export async function GET() {
  try {
    const elections = await prisma.election.findMany({
      where: { isPublished: true },
      include: {
        candidates: { include: { _count: { select: { votes: true } } } },
        _count: { select: { votes: true } }
      },
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(elections)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch elections" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    // Auth check
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Make sure user exists and is admin
    const user = await ensureUserExists()
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    // Validate input
    const body = await request.json()
    const { title, description, startDate, endDate, candidates } =
      createElectionSchema.parse(body)

    // Create election and candidates
    const election = await prisma.election.create({
      data: {
        title,
        description,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        adminId: userId,
        candidates: { create: candidates }
      },
      include: { candidates: true }
    })

    return NextResponse.json(election, { status: 201 })
  } catch (error) {
    // Handle Zod validation error
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.issues },
        { status: 400 }
      )
    }
    return NextResponse.json({ error: "Failed to create election" }, { status: 500 })
  }
}
