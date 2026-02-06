'use client'

import React from "react"

import { UsersIcon, UserCheckIcon, UserIcon, UserXIcon, ClockIcon, TrendingUpIcon, TrendingDownIcon } from 'lucide-react'

interface StatCardProps {
  icon: React.ElementType
  iconColor: string
  label: string
  value: string | number
  change?: number
  changeLabel?: string
}

function StatCard({ icon: Icon, iconColor, label, value, change, changeLabel }: StatCardProps) {
  const isPositive = change && change > 0

  return (
    <div className="flex flex-col gap-1 border-r border-border px-6 py-4 last:border-r-0">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Icon className={`h-3.5 w-3.5 ${iconColor}`} />
        {label}
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-semibold text-foreground">{value}</span>
        {change !== undefined && (
          <span className={`flex items-center text-xs ${isPositive ? 'text-success' : 'text-destructive'}`}>
            {isPositive ? <TrendingUpIcon className="mr-0.5 h-3 w-3" /> : <TrendingDownIcon className="mr-0.5 h-3 w-3" />}
            {isPositive ? '+' : ''}{change}%
          </span>
        )}
      </div>
    </div>
  )
}

interface SignalsHeaderProps {
  totalJobs: number
  accountMatches: number
}

export function SignalsHeader({ totalJobs, accountMatches }: SignalsHeaderProps) {
  return (
    <div className="space-y-6 border-b border-border bg-card px-6 py-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Signals</h1>
        <div className="mt-3 flex items-center gap-6 text-sm">
          <button type="button" className="border-b-2 border-primary pb-2 font-medium text-foreground">
            Site Visitors
          </button>
          <button type="button" className="pb-2 text-muted-foreground hover:text-foreground">
            Social Media
          </button>
          <button type="button" className="pb-2 text-muted-foreground hover:text-foreground">
            Technology Matches
          </button>
          <button type="button" className="pb-2 text-muted-foreground hover:text-foreground">
            Technology Reviews
          </button>
          <button type="button" className="pb-2 font-medium text-primary">
            Job Postings & Changes
          </button>
          <button type="button" className="pb-2 text-muted-foreground hover:text-foreground">
            News
          </button>
        </div>
      </div>

      <div className="flex items-stretch rounded-lg border border-border bg-card">
        <StatCard
          icon={UsersIcon}
          iconColor="text-primary"
          label="Total Visitors"
          value={715}
          change={4106}
        />
        <StatCard
          icon={UserCheckIcon}
          iconColor="text-success"
          label="Identified Visitors"
          value={30}
          change={100}
        />
        <StatCard
          icon={UserIcon}
          iconColor="text-chart-5"
          label="Returning Visitors"
          value={114}
          change={100}
        />
        <StatCard
          icon={UserXIcon}
          iconColor="text-destructive"
          label="Bounced Visitors"
          value={412}
          change={5786}
        />
        <StatCard
          icon={ClockIcon}
          iconColor="text-primary"
          label="Average Session Duration (minutes)"
          value="6m 3s"
          change={-43}
        />
      </div>
    </div>
  )
}
