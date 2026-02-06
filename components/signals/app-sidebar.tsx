'use client'

import {
  LayoutDashboardIcon,
  MailIcon,
  InboxIcon,
  UsersIcon,
  BuildingIcon,
  SettingsIcon,
  BriefcaseIcon,
  TrendingUpIcon,
  MegaphoneIcon,
  SearchIcon,
  ChevronDownIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const mainNavItems = [
  { icon: LayoutDashboardIcon, label: 'Dashboard', href: '#' },
  { icon: MegaphoneIcon, label: 'Campaigns', href: '#' },
  { icon: InboxIcon, label: 'Inbox', href: '#' },
  { icon: SearchIcon, label: 'Lead Sourcing', href: '#' },
  { icon: BuildingIcon, label: 'Account Intelligence', href: '#' },
]

const adminItems = [
  { icon: LayoutDashboardIcon, label: 'Campaign Dashboard', href: '#' },
  { icon: MailIcon, label: 'Domain Management', href: '#' },
  { icon: TrendingUpIcon, label: 'Signals', href: '#', active: true },
  { icon: UsersIcon, label: 'User Management', href: '#' },
]

const bottomNavItems = [
  { icon: TrendingUpIcon, label: 'Signals', href: '#' },
  { icon: BuildingIcon, label: 'Agencies', href: '#' },
]

export function AppSidebar() {
  return (
    <aside className="flex h-full w-56 flex-col border-r border-border bg-card">
      {/* Logo */}
      <div className="flex h-14 items-center gap-2 border-b border-border px-4">
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary">
          <span className="text-xs font-bold text-primary-foreground">P</span>
        </div>
        <span className="font-semibold text-foreground">PROSPECTORY</span>
      </div>

      {/* Profile completion */}
      <div className="border-b border-border px-4 py-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-foreground font-medium">4/5</span>
          <div className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
            <div className="h-full w-4/5 rounded-full bg-primary" />
          </div>
        </div>
        <div className="mt-1 flex items-center gap-1 text-xs text-primary">
          <span>Complete your profile</span>
          <span className="text-muted-foreground">?</span>
        </div>
      </div>

      {/* Main navigation */}
      <nav className="flex-1 overflow-y-auto py-2">
        <ul className="space-y-0.5 px-2">
          {mainNavItems.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Super Admin section */}
        <div className="mt-4 px-2">
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground"
          >
            <SettingsIcon className="h-4 w-4" />
            <span>Super Admin</span>
            <ChevronDownIcon className="ml-auto h-4 w-4" />
          </button>
          <ul className="mt-1 space-y-0.5 pl-4">
            {adminItems.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                    item.active
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Scroll indicator */}
        <div className="mt-4 px-4">
          <div className="h-1 w-full rounded-full bg-muted">
            <div className="h-full w-1/3 rounded-full bg-primary/50" />
          </div>
        </div>

        {/* Bottom nav items */}
        <ul className="mt-4 space-y-0.5 px-2">
          {bottomNavItems.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}
