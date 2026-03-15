export interface ElectionWithCounts {
  id: string
  title: string
  description?: string | null
  startDate: Date
  endDate: Date
  isActive: boolean
  isPublished: boolean
  candidates: CandidateWithCount[]
  _count: { votes: number }
}

export interface CandidateWithCount {
  id: string
  name: string
  description?: string | null
  party?: string | null
  imageUrl?: string | null
  _count: { votes: number }
}

export interface UserVote {
  candidateId: string
}
