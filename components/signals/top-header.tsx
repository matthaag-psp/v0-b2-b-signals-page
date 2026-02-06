'use client'

import { CalendarIcon, BellIcon, ChevronDownIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function TopHeader() {
  return (
    <header className="flex h-14 items-center justify-end gap-4 border-b border-border bg-card px-6">
      <Button variant="ghost" size="sm" className="text-muted-foreground">
        <CalendarIcon className="mr-2 h-4 w-4" />
        Last 90 days
        <ChevronDownIcon className="ml-2 h-4 w-4" />
      </Button>
      <div className="relative">
        <BellIcon className="h-5 w-5 text-muted-foreground" />
        <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-medium text-destructive-foreground">
          9
        </span>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-800 text-xs font-medium">
          MH
        </div>
        <span className="text-sm text-foreground">Matt Haag</span>
        <ChevronDownIcon className="h-4 w-4 text-muted-foreground" />
      </div>
    </header>
  )
}
