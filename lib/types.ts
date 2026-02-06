export interface JobPosting {
  id: string
  companyName: string
  jobTitle: string
  inferredIndustry: string
  inferredJobCategory: string
  inferredSeniority: 'Entry' | 'Mid' | 'Senior' | 'Executive'
  location: string
  postedDate: string
  accountMatch: boolean
  keywordMatchScore: number
  confidenceScore: number
  source: string
  description?: string
  requirements?: string[]
  salary?: string
  url?: string
}

export type SortField = 'postedDate' | 'inferredSeniority' | 'inferredIndustry' | 'accountMatch' | 'keywordMatchScore'
export type SortDirection = 'asc' | 'desc'

export interface FilterState {
  search: string
  industry: string
  jobCategory: string
  seniority: string
}
