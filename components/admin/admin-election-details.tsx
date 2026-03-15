"use client"

import { useState, useEffect } from "react"
import { ElectionWithCounts } from "@/types/election"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { format } from "date-fns"

interface AdminElectionDetailsProps {
  election: ElectionWithCounts
  isLocked?: boolean  // New prop to control editability
}

export function AdminElectionDetails({ election, isLocked = false }: AdminElectionDetailsProps) {
  const [title, setTitle] = useState(election.title)
  const [description, setDescription] = useState(election.description || "")
  const [startDate, setStartDate] = useState(format(new Date(election.startDate), "yyyy-MM-dd'T'HH:mm"))
  const [endDate, setEndDate] = useState(format(new Date(election.endDate), "yyyy-MM-dd'T'HH:mm"))
  const [isActive, setIsActive] = useState(election.isActive)
  const [isPublished, setIsPublished] = useState(election.isPublished)
  const [loading, setLoading] = useState(false)

  // Disable inputs and button if isLocked changes
  useEffect(() => {
    if (isLocked) {
      // Optionally reset to initial values or keep existing
      setTitle(election.title)
      setDescription(election.description || "")
      setStartDate(format(new Date(election.startDate), "yyyy-MM-dd'T'HH:mm"))
      setEndDate(format(new Date(election.endDate), "yyyy-MM-dd'T'HH:mm"))
      setIsActive(election.isActive)
      setIsPublished(election.isPublished)
    }
  }, [isLocked, election])

  const handleUpdate = async () => {
    if (isLocked) return

    setLoading(true)
    try {
      const response = await fetch(`/api/elections/${election.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          startDate,
          endDate,
          isActive,
          isPublished,
        }),
      })

      if (!response.ok) {
        alert("Failed to update election.")
      } else {
        alert("Election updated successfully!")
      }
    } catch (error) {
      alert("Failed to update election.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="space-y-6 max-w-3xl" onSubmit={e => e.preventDefault()}>
      <div>
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          disabled={isLocked}
        />
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          rows={3}
          value={description}
          onChange={e => setDescription(e.target.value)}
          disabled={isLocked}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="startDate">Start Date & Time</Label>
          <Input
            id="startDate"
            type="datetime-local"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
            disabled={isLocked}
          />
        </div>
        <div>
          <Label htmlFor="endDate">End Date & Time</Label>
          <Input
            id="endDate"
            type="datetime-local"
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
            disabled={isLocked}
          />
        </div>
      </div>

      <div className="flex items-center space-x-6">
        <div className="flex items-center space-x-2">
          <Switch checked={isActive} onCheckedChange={setIsActive} id="active" disabled={isLocked} />
          <Label htmlFor="active">Active</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Switch checked={isPublished} onCheckedChange={setIsPublished} id="published" disabled={isLocked} />
          <Label htmlFor="published">Published</Label>
        </div>
      </div>

      <Button onClick={handleUpdate} type="button" disabled={loading || isLocked}>
        {loading ? "Updating..." : "Update Election"}
      </Button>

      {isLocked && (
        <p className="text-red-600 mt-4 font-semibold">
          This election is closed or results are announced; editing is locked.
        </p>
      )}
    </form>
  )
}
