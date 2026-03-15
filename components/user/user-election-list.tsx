"use client"

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, Users, Vote } from "lucide-react"

export function UserElectionsList({ elections }) {
  if (elections.length === 0) {
    return (
      <Card>
        <CardContent className="text-center text-muted-foreground">
          No active elections available
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {elections.map((election) => (
        <Card key={election.id} className="flex flex-col justify-between">
          <CardHeader>
            <CardTitle>{election.title}</CardTitle>
            {election.description && <CardDescription>{election.description}</CardDescription>}
          </CardHeader>
          <CardContent>
            <div className="flex justify-between text-sm text-muted-foreground mb-2">
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>{new Date(election.startDate).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4" />
                <span>{election._count.votes} votes</span>
              </div>
            </div>

            <ul className="mb-4 max-h-32 overflow-auto">
              {election.candidates.map(c => (
                <li key={c.id} className="flex justify-between py-1 border-b">
                  <span>{c.name}</span>
                  <Badge variant="outline">{c._count.votes}</Badge>
                </li>
              ))}
            </ul>

            <Link href={`/elections/${election.id}`}>
              <Button variant="default" className="w-full flex items-center justify-center gap-2">
                <Vote className="w-5 h-5" /> Vote Now
              </Button>
            </Link>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
