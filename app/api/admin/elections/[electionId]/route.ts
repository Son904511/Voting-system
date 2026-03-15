import { NextRequest, NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"
import { ensureUserExists } from "@/lib/user"
import { z } from "zod"

const updateElectionSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  isActive: z.boolean().optional(),
  isPublished: z.boolean().optional(),
})

// GET /api/elections/:electionId - get single election with candidates & votes
export async function GET(
  request: NextRequest,
  { params }: { params: { electionId: string } }
) {
  try {
    const election = await prisma.election.findUnique({
      where: { id: params.electionId },
      include: {
        candidates: {
          include: {
            _count: { select: { votes: true } }
          }
        },
        _count: { select: { votes: true } }
      }
    })

    if (!election) {
      return NextResponse.json({ error: "Election not found" }, { status: 404 })
    }

    return NextResponse.json(election)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch election" }, { status: 500 })
  }
}

// PATCH /api/elections/:electionId - update election details (admin only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: { electionId: string } }
) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await ensureUserExists()
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const body = await request.json()
    const data = updateElectionSchema.parse(body)

    // Only allow admin of the election to update
    const election = await prisma.election.findUnique({
      where: { id: params.electionId },
    })

    if (!election) {
      return NextResponse.json({ error: "Election not found" }, { status: 404 })
    }

    if (election.adminId !== userId) {
      return NextResponse.json({ error: "Permission denied" }, { status: 403 })
    }

    // Update election
    const updatedElection = await prisma.election.update({
      where: { id: params.electionId },
      data: {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
      },
      include: {
        candidates: true,
        _count: { select: { votes: true } }
      }
    })

    return NextResponse.json(updatedElection)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid data", details: error.issues }, { status: 400 })
    }
    return NextResponse.json({ error: "Failed to update election" }, { status: 500 })
  }
}

// DELETE and other HTTP methods can be added similarly.
export async function DELETE(request: NextRequest, { params }: { params: { electionId: string } }) {
  const electionId = params.electionId
  // Authentication & authorization logic here
  // Delete election record from DB
  await prisma.election.delete({ where: { id: electionId } })
  return new Response(null, { status: 204 })
}

