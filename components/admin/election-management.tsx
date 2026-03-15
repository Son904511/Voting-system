"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"
import { BarChart, Calendar, Users, UserPlus, Eye, Trash2 } from "lucide-react"
import { format } from "date-fns"

interface Candidate {
  id: string
  name: string
  description?: string
  party?: string
  _count: { votes: number }
}

interface Election {
  id: string
  title: string
  description?: string
  startDate: Date
  endDate: Date
  isActive: boolean
  isPublished: boolean
  candidates: Candidate[]
  _count: { votes: number }
}

interface ElectionManagementProps {
  elections: Election[]
}

export function ElectionManagement({ elections }: ElectionManagementProps) {
  const router = useRouter()
  const [updating, setUpdating] = useState<string>("")
  const [addingCandidate, setAddingCandidate] = useState<string>("")
  const [openDialog, setOpenDialog] = useState<string>("")
  const [candidateData, setCandidateData] = useState({
    name: "",
    description: "",
    party: "",
    manifesto: "",
  })

  const resetForm = () => {
    setCandidateData({ name: "", description: "", party: "", manifesto: "" })
  }

  async function handleToggle(
    electionId: string,
    field: "isActive" | "isPublished",
    value: boolean
  ) {
    setUpdating(electionId)
    try {
      const res = await fetch(`/api/elections/${electionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      })
      if (res.ok) router.refresh()
      else alert("Failed to update election")
    } catch {
      alert("Failed to update election")
    } finally {
      setUpdating("")
    }
  }

  async function handleDelete(electionId: string) {
    if (!confirm("Are you sure you want to delete this election?")) return
    setUpdating(electionId)
    try {
      const res = await fetch(`/api/admin/elections/${electionId}`, {
        method: "DELETE",
      })
      if (res.ok) {
        alert("Election deleted successfully")
        router.refresh()
      } else alert("Failed to delete election")
    } catch {
      alert("Error deleting election")
    } finally {
      setUpdating("")
    }
  }

  async function handleAddCandidate(electionId: string) {
    if (!candidateData.name.trim()) {
      alert("Candidate name is required")
      return
    }

    setAddingCandidate(electionId)
    try {
      const res = await fetch(`/api/admin/elections/${electionId}/candidates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(candidateData),
      })
      if (res.ok) {
        alert("Candidate added successfully!")
        resetForm()
        setOpenDialog("")
        router.refresh()
      } else {
        const error = await res.json()
        alert(error.error || "Failed to add candidate")
      }
    } catch {
      alert("Failed to add candidate")
    } finally {
      setAddingCandidate("")
    }
  }

  return (
    <div className="space-y-10 max-w-6xl mx-auto my-10">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Manage Elections
        </h2>
        <Badge variant="outline" className="text-lg py-2 px-4">
          {elections.length} Elections Total
        </Badge>
      </div>

      {elections.length === 0 ? (
        <Card className="shadow-lg rounded-xl border border-gray-200">
          <CardContent className="text-center py-16 text-muted-foreground">
            <BarChart className="h-14 w-14 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Elections Created</h3>
            <p>Create your first election using the form in the "Create Election" tab.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-8">
          {elections.map((election) => (
            <Card
              key={election.id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700"
            >
              <CardContent className="pt-8 px-8 pb-6">
                <div className="space-y-5">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 md:gap-0">
                    <div>
                      <h3 className="font-semibold text-2xl text-gray-900 dark:text-white">
                        {election.title}
                      </h3>
                      {election.description && (
                        <p className="text-gray-600 dark:text-gray-300 mt-1">{election.description}</p>
                      )}
                    </div>
                    <div className="flex gap-3 flex-wrap text-sm">
                      <Badge
                        variant={election.isPublished ? "default" : "secondary"}
                        className="px-3 py-1"
                      >
                        {election.isPublished ? "Published" : "Draft"}
                      </Badge>
                      <Badge
                        variant={election.isActive ? "default" : "destructive"}
                        className="px-3 py-1"
                      >
                        {election.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm text-gray-700 dark:text-gray-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      <div>
                        <p className="font-semibold">Duration</p>
                        <p>
                          {format(election.startDate, "MMM dd")} -{" "}
                          {format(election.endDate, "MMM dd, yyyy")}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      <div>
                        <p className="font-semibold">Participation</p>
                        <p>{election._count.votes} votes cast</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <UserPlus className="h-5 w-5" />
                      <div>
                        <p className="font-semibold">Candidates</p>
                        <p>{election.candidates.length} registered</p>
                      </div>
                    </div>
                  </div>

                  {election.candidates.length > 0 ? (
                    <div className="space-y-3">
                      <h4 className="font-semibold text-lg dark:text-white">Candidates:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {election.candidates.map((candidate) => (
                          <div
                            key={candidate.id}
                            className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 shadow-sm"
                          >
                            <div className="font-medium text-gray-900 dark:text-white">{candidate.name}</div>
                            {candidate.party && (
                              <div className="text-xs text-gray-600 dark:text-gray-300">{candidate.party}</div>
                            )}
                            <div className="mt-1 text-xs font-semibold text-blue-700 dark:text-blue-400">
                              {candidate._count.votes} votes
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 bg-yellow-50 border border-yellow-300 rounded-lg p-4">
                      <p className="text-sm text-yellow-700">
                        ⚠️ No candidates added yet. Add candidates to enable voting.
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-gray-300 dark:border-gray-600">
                    {/* Toggles */}
                    <div className="flex gap-8 flex-wrap">
                      <div className="flex items-center space-x-2">
                        <Switch
                          id={`published-${election.id}`}
                          checked={election.isPublished}
                          onCheckedChange={(checked) =>
                            handleToggle(election.id, "isPublished", checked)
                          }
                          disabled={updating === election.id}
                        />
                        <Label htmlFor={`published-${election.id}`}>Published</Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch
                          id={`active-${election.id}`}
                          checked={election.isActive}
                          onCheckedChange={(checked) =>
                            handleToggle(election.id, "isActive", checked)
                          }
                          disabled={updating === election.id}
                        />
                        <Label htmlFor={`active-${election.id}`}>Active</Label>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 flex-wrap">
                      {/* Add Candidate Dialog */}
                      <Dialog
                        open={openDialog === election.id}
                        onOpenChange={(open) => {
                          setOpenDialog(open ? election.id : "")
                          if (!open) resetForm()
                        }}
                      >
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" className="flex items-center gap-1 cursor-pointer">
                            <UserPlus className="h-4 w-4" />
                            Add Candidate
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle>Add Candidate</DialogTitle>
                            <DialogDescription>Add a new candidate to "{election.title}"</DialogDescription>
                          </DialogHeader>

                          <div className="space-y-4 mt-2">
                            <div>
                              <Label htmlFor="candidate-name">Name *</Label>
                              <input title="text"
                                type="text"
                                id="candidate-name"
                                className="w-full rounded-md border px-3 py-2"
                                value={candidateData.name}
                                onChange={(e) =>
                                  setCandidateData({ ...candidateData, name: e.target.value })
                                }
                              />
                            </div>

                            <div>
                              <Label htmlFor="candidate-party">Party</Label>
                              <input title="text"
                                type="text"
                                id="candidate-party"
                                className="w-full rounded-md border px-3 py-2"
                                value={candidateData.party}
                                onChange={(e) =>
                                  setCandidateData({ ...candidateData, party: e.target.value })
                                }
                              />
                            </div>

                            <div>
                              <Label htmlFor="candidate-description">Description</Label>
                              <textarea title="area"
                                id="candidate-description"
                                className="w-full rounded-md border px-3 py-2"
                                rows={3}
                                value={candidateData.description}
                                onChange={(e) =>
                                  setCandidateData({ ...candidateData, description: e.target.value })
                                }
                              />
                            </div>

                            <div>
                              <Label htmlFor="candidate-manifesto">Manifesto</Label>
                              <textarea title="area"
                                id="candidate-manifesto"
                                className="w-full rounded-md border px-3 py-2"
                                rows={4}
                                value={candidateData.manifesto}
                                onChange={(e) =>
                                  setCandidateData({ ...candidateData, manifesto: e.target.value })
                                }
                              />
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                              <Button
                                variant="secondary"
                                onClick={() => {
                                  resetForm()
                                  setOpenDialog("")
                                }}
                                disabled={addingCandidate === election.id}
                              >
                                Cancel
                              </Button>
                              <Button
                                onClick={() => handleAddCandidate(election.id)}
                                disabled={!candidateData.name.trim() || addingCandidate === election.id} 
                              >
                                {addingCandidate === election.id ? "Adding..." : "Add Candidate"}
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Button
                        variant="outline"
                        size="sm"
                        disabled={updating === election.id}
                        onClick={() => {
                          if (!election.isPublished) {
                            handleToggle(election.id, "isPublished", true)
                          }
                          router.push(`/admin/elections/${election.id}`)
                        }} className="cursor-pointer"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>

                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={updating === election.id}
                        onClick={() => handleDelete(election.id)}
                        className="cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
