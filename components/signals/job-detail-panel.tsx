'use client'

import {
  BuildingIcon,
  BriefcaseIcon,
  MapPinIcon,
  CalendarIcon,
  ExternalLinkIcon,
  StarIcon,
  TargetIcon,
  BadgeCheckIcon,
} from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import type { JobPosting } from '@/lib/types'

interface JobDetailPanelProps {
  job: JobPosting | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

function ScoreBar({ score, label }: { score: number; label: string }) {
  const getColor = () => {
    if (score >= 80) return 'bg-success'
    if (score >= 60) return 'bg-warning'
    return 'bg-muted-foreground'
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium text-foreground tabular-nums">{score}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn('h-full rounded-full transition-all', getColor())}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  )
}

export function JobDetailPanel({ job, open, onOpenChange }: JobDetailPanelProps) {
  if (!job) return null

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto bg-card">
        <SheetHeader className="space-y-4">
          <div className="space-y-1">
            <div className="flex items-start justify-between gap-2">
              <SheetTitle className="text-lg leading-tight text-foreground">{job.jobTitle}</SheetTitle>
              {job.accountMatch && (
                <Badge className="bg-amber-100 text-amber-800 border-0 shrink-0">
                  <StarIcon className="mr-1 h-3 w-3 fill-amber-500" />
                  Account Match
                </Badge>
              )}
            </div>
            <SheetDescription className="flex items-center gap-2 text-muted-foreground">
              <BuildingIcon className="h-4 w-4" />
              <span className={cn(job.accountMatch && 'text-primary font-medium')}>
                {job.companyName}
              </span>
            </SheetDescription>
          </div>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Job Details */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2 text-sm">
              <MapPinIcon className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">{job.location}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CalendarIcon className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">{formatDate(job.postedDate)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <BriefcaseIcon className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">{job.inferredJobCategory}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <BadgeCheckIcon className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">{job.inferredSeniority}</span>
            </div>
          </div>

          <Separator className="bg-border" />

          {/* Scores */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
              <TargetIcon className="h-4 w-4 text-muted-foreground" />
              Match Scores
            </h4>
            <div className="space-y-4">
              <ScoreBar score={job.keywordMatchScore} label="Keyword Match" />
              <ScoreBar score={job.confidenceScore} label="Confidence Score" />
            </div>
          </div>

          <Separator className="bg-border" />

          {/* Industry & Category */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-foreground">Classifications</h4>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="border-border text-muted-foreground">
                {job.inferredIndustry}
              </Badge>
              <Badge variant="outline" className="border-border text-muted-foreground">
                {job.inferredJobCategory}
              </Badge>
              <Badge variant="outline" className="border-border text-muted-foreground">
                {job.inferredSeniority}
              </Badge>
            </div>
          </div>

          {job.salary && (
            <>
              <Separator className="bg-border" />
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-foreground">Salary Range</h4>
                <p className="text-primary font-medium">{job.salary}</p>
              </div>
            </>
          )}

          {job.description && (
            <>
              <Separator className="bg-border" />
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-foreground">Description</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {job.description}
                </p>
              </div>
            </>
          )}

          {job.requirements && job.requirements.length > 0 && (
            <>
              <Separator className="bg-border" />
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-foreground">Requirements</h4>
                <ul className="space-y-1.5">
                  {job.requirements.map((req, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          <Separator className="bg-border" />

          {/* Actions */}
          <div className="flex gap-3">
            <Button className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90">
              <ExternalLinkIcon className="mr-2 h-4 w-4" />
              View Original
            </Button>
            <Button variant="outline" className="flex-1 border-border text-foreground hover:bg-muted bg-transparent">
              Add to Pipeline
            </Button>
          </div>

          {/* Source */}
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <span>Source:</span>
            <span className="font-medium">{job.source}</span>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
