"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, Trash2, Calendar, CheckCircle, User2 } from "lucide-react"

// Create schema as before
const createElectionSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  candidates: z.array(z.object({
    name: z.string().min(1, "Candidate name is required"),
    description: z.string().optional(),
    party: z.string().optional(),
    manifesto: z.string().optional(),
  })).min(2, "At least 2 candidates are required"),
})

type CreateElectionData = z.infer<typeof createElectionSchema>

export function CreateElectionForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  const { register, control, handleSubmit, formState: { errors }, reset } = useForm<CreateElectionData>({
    resolver: zodResolver(createElectionSchema),
    defaultValues: {
      candidates: [
        { name: "", description: "", party: "", manifesto: "" },
        { name: "", description: "", party: "", manifesto: "" },
      ],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: "candidates" })

  const onSubmit = async (data: CreateElectionData) => {
    setIsSubmitting(true)
    setSuccess(false)
    try {
      const response = await fetch("/api/elections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (response.ok) {
        setSuccess(true)
        reset()
        router.refresh()
        setTimeout(() => setSuccess(false), 4000)
      } else {
        alert(result.error || "Failed to create election")
      }
    } catch {
      alert("Failed to create election. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="max-w-4xl mx-auto my-10 shadow-2xl rounded-xl border border-gray-100 bg-gradient-to-br from-white to-slate-50">
      <CardHeader>
        <div className="flex items-center gap-3">
          <Calendar className="h-6 w-6 text-blue-500" />
          <CardTitle className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Create New Election
          </CardTitle>
        </div>
        <CardDescription className="mt-2 text-gray-600">
          Set up a new election with candidates and voting period.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {success && (
          <Alert className="mb-6 animate-bounce-in shadow-lg rounded-lg" variant="default">
            <CheckCircle className="h-5 w-5 mr-2 text-green-500 animate-pulse" />
            <AlertDescription>
              Election created successfully! You can manage it in the Elections tab.
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-12">
          {/* Election Details Section */}
          <div className="p-6 rounded-lg border border-blue-100 shadow bg-white mb-4">
            <div className="flex items-center gap-2 mb-6">
              <Calendar className="h-5 w-5 text-blue-500" />
              <span className="text-xl font-semibold text-blue-800">
                Election Details
              </span>
            </div>
            <div className="space-y-6">
              <div>
                <Label htmlFor="title" className="font-semibold">
                  Election Title <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="title"
                  placeholder="e.g., Student Council Election 2025"
                  {...register("title")}
                  aria-invalid={errors.title ? "true" : "false"}
                  className="mt-2 focus:ring-2 focus:ring-blue-500"
                />
                {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
              </div>
              <div>
                <Label htmlFor="description" className="font-semibold">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Brief description of the election"
                  rows={3}
                  {...register("description")}
                  className="mt-2 min-h-[70px] focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="startDate" className="font-semibold">
                    Start Date & Time <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="startDate"
                    type="datetime-local"
                    {...register("startDate")}
                    aria-invalid={errors.startDate ? "true" : "false"}
                    className="mt-2 focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.startDate && <p className="text-xs text-red-500 mt-1">{errors.startDate.message}</p>}
                </div>
                <div>
                  <Label htmlFor="endDate" className="font-semibold">
                    End Date & Time <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="endDate"
                    type="datetime-local"
                    {...register("endDate")}
                    aria-invalid={errors.endDate ? "true" : "false"}
                    className="mt-2 focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.endDate && <p className="text-xs text-red-500 mt-1">{errors.endDate.message}</p>}
                </div>
              </div>
            </div>
          </div>
          <hr className="my-8 border-gray-200" />

          {/* Candidates Section */}
          <div className="p-6 rounded-lg border border-green-100 shadow bg-white">
            <div className="flex items-center gap-2 mb-6">
              <User2 className="h-5 w-5 text-green-500" />
              <span className="text-xl font-semibold text-green-800">
                Candidates
              </span>
            </div>
            <div className="flex justify-between items-center mb-6">
              <Label className="text-base font-semibold">Candidate List</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ name: "", description: "", party: "", manifesto: "" })}
                className="flex items-center gap-1"
              >
                <Plus className="h-4 w-4" />
                Add Candidate
              </Button>
            </div>
            {errors.candidates?.message && (
              <Alert variant="destructive" className="mb-4 shadow rounded-lg">
                <AlertDescription>{errors.candidates.message}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-6">
              {fields.map((field, index) => (
                <div key={field.id} className="bg-gray-50 rounded-xl border border-gray-200 p-6 shadow transition duration-200 hover:shadow-md">
                  <div className="flex justify-between items-center mb-5">
                    <h3 className="text-lg font-semibold text-gray-800">Candidate {index + 1}</h3>
                    {fields.length > 2 && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => remove(index)}
                        aria-label={`Remove candidate ${index + 1}`}
                        className="rounded-full"
                      >
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor={`candidates.${index}.name`} className="font-semibold">
                        Name <span className="text-red-600">*</span>
                      </Label>
                      <Input
                        id={`candidates.${index}.name`}
                        placeholder="Full name"
                        {...register(`candidates.${index}.name`)}
                        aria-invalid={errors.candidates?.[index]?.name ? "true" : "false"}
                        className="mt-2 focus:ring-2 focus:ring-green-500"
                      />
                      {errors.candidates?.[index]?.name && (
                        <p className="text-xs text-red-600 mt-1">{errors.candidates[index].name?.message}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor={`candidates.${index}.party`} className="font-semibold">
                        Party / Affiliation
                      </Label>
                      <Input
                        id={`candidates.${index}.party`}
                        placeholder="Party or organization"
                        {...register(`candidates.${index}.party`)}
                        className="mt-2 focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label htmlFor={`candidates.${index}.description`} className="font-semibold">Description</Label>
                      <Textarea
                        id={`candidates.${index}.description`}
                        placeholder="Brief candidate description"
                        {...register(`candidates.${index}.description`)}
                        className="mt-2 min-h-[70px] focus:ring-2 focus:ring-green-500"
                        rows={2}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label htmlFor={`candidates.${index}.manifesto`} className="font-semibold">Manifesto / Platform</Label>
                      <Textarea
                        id={`candidates.${index}.manifesto`}
                        placeholder="Key policies and promises"
                        {...register(`candidates.${index}.manifesto`)}
                        className="mt-2 min-h-[90px] focus:ring-2 focus:ring-green-500"
                        rows={3}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <Button
            type="submit"
            className="mt-8 w-full font-bold text-lg py-3 rounded-lg bg-black text-white hover:bg-blue-700 transition-transform"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Creating Election..." : "Create Election"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
