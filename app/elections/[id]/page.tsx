"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { useUser } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"

export default function ElectionPage() {
  const { id } = useParams()
  const { user } = useUser()

  const [election, setElection] = useState(null)
  const [loading, setLoading] = useState(true)
  const [hasVoted, setHasVoted] = useState(false)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!id || !user) return

    async function fetchData() {
      setLoading(true)
      setError(null)
      try {
        const electionRes = await fetch(`/api/elections/${id}`)
        if (!electionRes.ok) throw new Error("Failed to fetch election")
        const electionData = await electionRes.json()
        setElection(electionData)

        const voteRes = await fetch(`/api/votes/${id}/user/${user.id}`)
        setHasVoted(voteRes.status === 200)
      } catch (err) {
        setError("Failed to load election data")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [id, user])

  async function handleVote(candidateId) {
    if (submitting) return

    setSubmitting(true)
    try {
      const res = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ electionId: id, candidateId }),
      })
      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || "Vote submission failed")
      }

      alert("Vote submitted! Thank you for voting.")
      setHasVoted(true)
    } catch (e) {
      alert(e.message || "Failed to submit vote, please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <p>Loading election details...</p>
  if (error) return <p className="text-red-600">{error}</p>
  if (!election) return <p>Election not found.</p>

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold">{election.title}</h1>
      {election.description && <p>{election.description}</p>}

      {hasVoted ? (
        <p className="text-green-600 font-semibold">You have already voted in this election.</p>
      ) : (
        <div className="space-y-4">
          {election.candidates.map((candidate) => (
            <div
              key={candidate.id}
              className="border rounded p-4 flex justify-between items-center"
            >
              <div>
                <h3 className="text-lg font-semibold">{candidate.name}</h3>
                {candidate.party && <p className="text-sm text-muted-foreground">{candidate.party}</p>}
                {candidate.description && <p>{candidate.description}</p>}
              </div>
              <Button
                onClick={() => handleVote(candidate.id)}
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Vote"}
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
