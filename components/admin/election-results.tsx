"use client"

import { useEffect, useState } from "react"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Legend,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface CandidateResult {
  id: string
  name: string
  party: string | null
  _count: { votes: number }
}

interface ElectionResultsData {
  totalVotes: number
  votesByCandidate: CandidateResult[]
  winner: {
    name: string
    party: string | null
    votes: number
  } | null
}


export function ElectionResults({ electionId }: { electionId: string }) {
  const [results, setResults] = useState<ElectionResultsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchResults() {
      try {
        setLoading(true)
        setError(null)

        if (!electionId) {
          setError("Invalid election ID")
          setLoading(false)
          return
        }

        console.log("Fetching results for election:", electionId);

        const res = await fetch(`/api/admin/elections/${electionId}/results`)
        if (!res.ok) throw new Error("Failed to fetch")

        const data = await res.json()
        setResults(data)
      } catch (err) {
        setError("Failed to load results.")
      } finally {
        setLoading(false)
      }
    }
    fetchResults()
  }, [electionId])

  if (loading)
    return <p className="text-center py-10">Loading results...</p>
  if (error)
    return <p className="text-center py-10 text-red-600">{error}</p>
  if (!results)
    return null

  const chartData = results.votesByCandidate.map(c => ({
    name: c.name,
    votes: c._count.votes,
  }))

  return (
    <Card className="max-w-3xl mx-auto mt-6">
      <CardHeader className="border-b">
        <CardTitle className="text-lg font-semibold">Election Results</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between mb-4">
          <div>Total Votes Cast:</div>
          <Badge>{results.totalVotes}</Badge>
        </div>

        {results.winner ? (
          <div className="mb-6 p-4 rounded bg-green-100 text-green-800">
            <div><strong>Winner:</strong> {results.winner.name}</div>
            <div><strong>Party:</strong> {results.winner.party ?? "Independent"}</div>
            <div><strong>Votes:</strong> {results.winner.votes}</div>
          </div>
        ) : (      
          <div className="mb-6">No votes have been cast yet.</div>
        )}

        <div style={{ width: "100%", height: 300 }}>
          <ResponsiveContainer>
            <BarChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="votes" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
