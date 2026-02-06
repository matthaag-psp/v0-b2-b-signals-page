'use client'

import { SearchIcon, SparklesIcon, SlidersHorizontalIcon, DownloadIcon, ChevronDownIcon } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import type { FilterState } from '@/lib/types'

interface SignalsFiltersProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
}

export function SignalsFilters({ filters, onFiltersChange }: SignalsFiltersProps) {
  return (
    <div className="border-b border-border bg-card px-6 py-4">
      {/* Chart section placeholder */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-medium text-foreground">Visitor Analytics Chart</h3>
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          Show Chart
          <ChevronDownIcon className="ml-1 h-4 w-4" />
        </Button>
      </div>

      {/* Filters row */}
      <div className="flex items-center justify-between">
        <div className="relative w-64">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search visitors..."
            value={filters.search}
            onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
            className="pl-9 bg-background border-border"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="border-primary text-primary hover:bg-primary/10 bg-transparent">
            <SparklesIcon className="mr-1.5 h-3.5 w-3.5" />
            Ask AI
          </Button>
          <Button variant="outline" size="sm" className="text-muted-foreground bg-transparent">
            <SlidersHorizontalIcon className="mr-1.5 h-3.5 w-3.5" />
            Filters
          </Button>
          <Button variant="outline" size="sm" className="text-muted-foreground bg-transparent">
            <DownloadIcon className="mr-1.5 h-3.5 w-3.5" />
            Export to CSV
          </Button>
        </div>
      </div>
    </div>
  )
}
