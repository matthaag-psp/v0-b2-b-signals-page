'use client'

import { ArrowUpDownIcon, ArrowUpIcon, ArrowDownIcon, MoreHorizontalIcon, StarIcon } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import type { JobPosting, SortField, SortDirection } from '@/lib/types'

interface JobPostingsTableProps {
  jobs: JobPosting[]
  sortField: SortField
  sortDirection: SortDirection
  onSort: (field: SortField) => void
  onRowClick: (job: JobPosting) => void
}

function SortIcon({ field, currentField, direction }: { field: SortField; currentField: SortField; direction: SortDirection }) {
  if (field !== currentField) {
    return <ArrowUpDownIcon className="ml-1 h-3 w-3 opacity-40" />
  }
  return direction === 'asc' 
    ? <ArrowUpIcon className="ml-1 h-3 w-3" />
    : <ArrowDownIcon className="ml-1 h-3 w-3" />
}

// Generate consistent avatar colors based on name
function getAvatarColors(name: string) {
  const colors = [
    { bg: 'bg-violet-100', text: 'text-violet-700' },
    { bg: 'bg-amber-100', text: 'text-amber-700' },
    { bg: 'bg-emerald-100', text: 'text-emerald-700' },
    { bg: 'bg-blue-100', text: 'text-blue-700' },
    { bg: 'bg-rose-100', text: 'text-rose-700' },
    { bg: 'bg-cyan-100', text: 'text-cyan-700' },
    { bg: 'bg-orange-100', text: 'text-orange-700' },
    { bg: 'bg-pink-100', text: 'text-pink-700' },
  ]
  const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length
  return colors[index]
}

function getInitials(name: string) {
  const parts = name.split(' ')
  if (parts.length >= 2) {
    return parts[0][0] + parts[1][0]
  }
  return name.substring(0, 2).toUpperCase()
}

function formatDateTime(dateString: string) {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { 
    month: '2-digit', 
    day: '2-digit', 
    year: 'numeric',
  }) + ', ' + date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })
}

export function JobPostingsTable({ jobs, sortField, sortDirection, onSort, onRowClick }: JobPostingsTableProps) {
  const sortableHeader = (field: SortField, label: string) => (
    <button
      type="button"
      onClick={() => onSort(field)}
      className="flex items-center text-muted-foreground hover:text-foreground transition-colors"
    >
      {label}
      <SortIcon field={field} currentField={sortField} direction={sortDirection} />
    </button>
  )

  return (
    <div className="relative flex-1 overflow-auto bg-card">
      <Table>
        <TableHeader className="sticky top-0 z-10 bg-card border-b border-border">
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-12">
              <Checkbox className="border-border" />
            </TableHead>
            <TableHead className="w-[220px] text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Name
              <SortIcon field={'postedDate' as SortField} currentField={sortField} direction={sortDirection} />
            </TableHead>
            <TableHead className="w-[280px] text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Title
              <SortIcon field={'inferredSeniority' as SortField} currentField={sortField} direction={sortDirection} />
            </TableHead>
            <TableHead className="w-[180px] text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Company Name
              <SortIcon field={'inferredIndustry' as SortField} currentField={sortField} direction={sortDirection} />
            </TableHead>
            <TableHead className="w-[160px] text-xs font-medium uppercase tracking-wider">
              {sortableHeader('postedDate', 'Last Visit')}
            </TableHead>
            <TableHead className="w-[100px] text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Page Views
              <SortIcon field={'keywordMatchScore' as SortField} currentField={sortField} direction={sortDirection} />
            </TableHead>
            <TableHead className="w-[100px] text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Time on Site
              <SortIcon field={'keywordMatchScore' as SortField} currentField={sortField} direction={sortDirection} />
            </TableHead>
            <TableHead className="w-[80px] text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Action
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {jobs.map((job, index) => {
            const avatarColors = getAvatarColors(job.companyName)
            const initials = getInitials(job.companyName)
            // Simulate different data for the Prospectory-style view
            const pageViews = Math.floor(Math.random() * 17) + 1
            const timeOnSite = index % 3 === 0 ? `${Math.floor(Math.random() * 35)}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}` : '0:00'

            return (
              <TableRow
                key={job.id}
                onClick={() => onRowClick(job)}
                className="cursor-pointer border-b border-border hover:bg-muted/50"
              >
                <TableCell>
                  <Checkbox className="border-border" />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium',
                      avatarColors.bg,
                      avatarColors.text
                    )}>
                      {initials}
                    </div>
                    <span className="font-medium text-foreground">{job.companyName.split(' ')[0]} {job.companyName.split(' ')[1] || ''}</span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{job.jobTitle}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <span className="text-muted-foreground">{job.companyName}</span>
                    {job.accountMatch && (
                      <StarIcon className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-primary">{formatDateTime(job.postedDate)}</TableCell>
                <TableCell className={cn(
                  'text-center',
                  pageViews === 0 ? 'text-primary' : 'text-muted-foreground'
                )}>
                  {pageViews}
                </TableCell>
                <TableCell className="text-muted-foreground">{timeOnSite}</TableCell>
                <TableCell>
                  <button
                    type="button"
                    className="text-muted-foreground hover:text-foreground"
                    onClick={(e) => {
                      e.stopPropagation()
                    }}
                  >
                    <MoreHorizontalIcon className="h-4 w-4" />
                  </button>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
