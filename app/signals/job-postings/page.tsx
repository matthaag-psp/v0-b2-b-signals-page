'use client'

// Job Postings Signals Page - Production-ready with collapsible sections
import { useState, useMemo, useEffect, useCallback } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { formatDistanceToNow, subDays, isAfter, parseISO, format, isBefore } from 'date-fns'
import {
  ArrowUpDownIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  XIcon,
  ExternalLinkIcon,
  BuildingIcon,
  MapPinIcon,
  CalendarIcon,
  SearchIcon,
  FilterIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  PlusIcon,
  TrashIcon,
  UserIcon,
  MailIcon,
  SendIcon,
  BriefcaseIcon,
  GlobeIcon,
  UsersIcon,
  ListIcon,
  AlertTriangleIcon,
  TargetIcon,
  CheckCircleIcon,
  LinkIcon,
  CopyIcon,
  LinkedinIcon,
  MessageSquareIcon,
  PhoneIcon,
  SparklesIcon,
  BarChart3Icon,
  TableIcon,
  DownloadIcon,
} from 'lucide-react'

import { AppSidebar } from '@/components/signals/app-sidebar'
import { TopHeader } from '@/components/signals/top-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Tooltip as UITooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from '@/components/ui/resizable'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

// ============================================
// TYPE DEFINITIONS
// ============================================
type Seniority = 'Intern' | 'Junior' | 'Mid' | 'Senior' | 'Manager' | 'Director' | 'VP' | 'C-Suite'
type JobCategory = 'Sales' | 'Marketing' | 'Engineering' | 'Product' | 'Operations' | 'Finance' | 'HR' | 'Customer Success' | 'Security' | 'Data'

type Persona = {
  id: string
  name: string
  description: string
}

type PersonaMatch = {
  personaName: string
  confidence: number
}

type JobPosting = {
  id: string
  source: 'Adzuna'
  sourceUrl: string
  postedAt: string
  companyName: string
  companyDomain?: string
  companySize: CompanySize
  location: string
  jobTitle: string
  jobDescriptionSnippet: string
  inferredIndustry: string
  inferredIndustryConfidence: number
  inferredSeniority: Seniority
  inferredSeniorityConfidence: number
  inferredJobCategory: JobCategory
  inferredJobCategoryConfidence: number
  department: Department
  accountMatch: boolean
  matchedAccountName?: string
  keywordMatches: string[]
  keywordMatchScore: number
  matchedPersonas: PersonaMatch[]
  primaryPersona?: string
  primaryPersonaConfidence?: number
}

type Lead = {
  id: string
  name: string
  title: string
  seniority: Seniority
  email: string
  linkedIn?: string
}

type LeadPack = {
  id: string
  name: string
  count: number
}

type MessageChannel = 'email' | 'linkedin' | 'sms' | 'telesales'

type CompanySize = '1-10' | '11-50' | '51-200' | '201-500' | '501-1000' | '1001-5000' | '5001-10000' | '10000+'
type Department = 'Sales' | 'Marketing' | 'Engineering' | 'Product' | 'Operations' | 'Finance' | 'HR' | 'Customer Success' | 'IT' | 'Legal' | 'Executive'

type FilterField = 
  | 'inferredIndustry' 
  | 'companySize'
  | 'accountMatch' 
  | 'persona'
  | 'department'
  | 'location'

type FilterOperator = 
  | 'contains' 
  | 'does_not_contain' 
  | 'equals' 
  | 'is' 
  | 'is_not' 
  | 'in' 
  | 'is_true' 
  | 'is_false' 
  | 'gte' 
  | 'lte' 
  | 'between' 
  | 'last_7_days' 
  | 'last_30_days' 
  | 'last_90_days' 
  | 'before' 
  | 'after'

type FilterConjunction = 'AND' | 'OR'

type FilterRow = {
  id: string
  conjunction: FilterConjunction
  field: FilterField
  operator: FilterOperator
  value: string
  value2?: string
}

type ViewMode = 'table' | 'group-industry' | 'group-category' | 'group-seniority' | 'group-persona'

// ============================================
// MOCK PERSONAS
// ============================================
const mockPersonas: Persona[] = [
  { id: 'p1', name: 'VP of Sales', description: 'Senior sales leader' },
  { id: 'p2', name: 'Chief Revenue Officer', description: 'Executive overseeing revenue' },
  { id: 'p3', name: 'Sales Operations Manager', description: 'Sales process optimization' },
  { id: 'p4', name: 'Head of Business Development', description: 'New market expansion' },
  { id: 'p5', name: 'Revenue Operations Director', description: 'Revenue efficiency' },
  { id: 'p6', name: 'Enterprise Account Executive', description: 'Enterprise accounts' },
  { id: 'p7', name: 'Director of Customer Success', description: 'Customer retention' },
]

const PERSONAS_CONFIGURED = true

// ============================================
// FIELD METADATA
// ============================================
const fieldMetadata: Record<FilterField, { label: string; type: 'string' | 'enum' | 'boolean' | 'number' | 'date' }> = {
  inferredIndustry: { label: 'Industry', type: 'enum' },
  companySize: { label: 'Company Size', type: 'enum' },
  accountMatch: { label: 'Account', type: 'boolean' },
  persona: { label: 'Persona', type: 'enum' },
  department: { label: 'Department', type: 'enum' },
  location: { label: 'Location', type: 'string' },
}

const companySizes: CompanySize[] = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1001-5000', '5001-10000', '10000+']
const departments: Department[] = ['Sales', 'Marketing', 'Engineering', 'Product', 'Operations', 'Finance', 'HR', 'Customer Success', 'IT', 'Legal', 'Executive']

const operatorsByType: Record<string, { value: FilterOperator; label: string }[]> = {
  string: [
    { value: 'contains', label: 'contains' },
    { value: 'does_not_contain', label: 'does not contain' },
    { value: 'equals', label: 'equals' },
  ],
  enum: [
    { value: 'is', label: 'is' },
    { value: 'is_not', label: 'is not' },
    { value: 'in', label: 'in' },
  ],
  boolean: [
    { value: 'is_true', label: 'is true' },
    { value: 'is_false', label: 'is false' },
  ],
  number: [
    { value: 'gte', label: '>=' },
    { value: 'lte', label: '<=' },
    { value: 'between', label: 'between' },
  ],
  date: [
    { value: 'last_7_days', label: 'last 7 days' },
    { value: 'last_30_days', label: 'last 30 days' },
    { value: 'last_90_days', label: 'last 90 days' },
    { value: 'before', label: 'before' },
    { value: 'after', label: 'after' },
  ],
}

// ============================================
// MOCK DATA
// ============================================
const mockJobPostings: JobPosting[] = [
  {
    id: '1',
    source: 'Adzuna',
    sourceUrl: 'https://adzuna.com/job/1',
    postedAt: subDays(new Date(), 1).toISOString(),
    companyName: 'Stripe',
    companyDomain: 'stripe.com',
    companySize: '1001-5000',
    location: 'San Francisco, CA',
    jobTitle: 'Senior Account Executive',
    jobDescriptionSnippet: 'Join our enterprise sales team to drive revenue growth with Fortune 500 companies.',
    inferredIndustry: 'Financial Technology',
    inferredIndustryConfidence: 0.95,
    inferredSeniority: 'Senior',
    inferredSeniorityConfidence: 0.92,
    inferredJobCategory: 'Sales',
    inferredJobCategoryConfidence: 0.98,
    department: 'Sales',
    accountMatch: true,
    matchedAccountName: 'Stripe Inc.',
    keywordMatches: ['enterprise sales', 'account executive', 'Fortune 500'],
    keywordMatchScore: 87,
    matchedPersonas: [
      { personaName: 'Enterprise Account Executive', confidence: 0.95 },
      { personaName: 'VP of Sales', confidence: 0.42 },
    ],
    primaryPersona: 'Enterprise Account Executive',
    primaryPersonaConfidence: 0.95,
  },
  {
    id: '2',
    source: 'Adzuna',
    sourceUrl: 'https://adzuna.com/job/2',
    postedAt: subDays(new Date(), 2).toISOString(),
    companyName: 'Salesforce',
    companyDomain: 'salesforce.com',
    companySize: '10000+',
    location: 'New York, NY',
    jobTitle: 'VP of Sales',
    jobDescriptionSnippet: 'Lead our North America enterprise sales organization and drive revenue growth.',
    inferredIndustry: 'Enterprise Software',
    inferredIndustryConfidence: 0.91,
    inferredSeniority: 'VP',
    inferredSeniorityConfidence: 0.97,
    inferredJobCategory: 'Sales',
    inferredJobCategoryConfidence: 0.96,
    department: 'Sales',
    accountMatch: true,
    matchedAccountName: 'Salesforce',
    keywordMatches: ['sales leadership', 'enterprise', 'revenue growth'],
    keywordMatchScore: 92,
    matchedPersonas: [
      { personaName: 'VP of Sales', confidence: 0.98 },
      { personaName: 'Chief Revenue Officer', confidence: 0.65 },
    ],
    primaryPersona: 'VP of Sales',
    primaryPersonaConfidence: 0.98,
  },
  {
    id: '3',
    source: 'Adzuna',
    sourceUrl: 'https://adzuna.com/job/3',
    postedAt: subDays(new Date(), 3).toISOString(),
    companyName: 'Datadog',
    companyDomain: 'datadoghq.com',
    companySize: '5001-10000',
    location: 'Boston, MA',
    jobTitle: 'Staff Software Engineer',
    jobDescriptionSnippet: 'Build scalable infrastructure for our observability platform.',
    inferredIndustry: 'Cloud Infrastructure',
    inferredIndustryConfidence: 0.88,
    inferredSeniority: 'Senior',
    inferredSeniorityConfidence: 0.85,
    inferredJobCategory: 'Engineering',
    inferredJobCategoryConfidence: 0.99,
    department: 'Engineering',
    accountMatch: true,
    matchedAccountName: 'Datadog Inc.',
    keywordMatches: ['infrastructure', 'distributed systems'],
    keywordMatchScore: 78,
    matchedPersonas: [],
    primaryPersona: undefined,
    primaryPersonaConfidence: undefined,
  },
  {
    id: '4',
    source: 'Adzuna',
    sourceUrl: 'https://adzuna.com/job/4',
    postedAt: subDays(new Date(), 4).toISOString(),
    companyName: 'HubSpot',
    companyDomain: 'hubspot.com',
    companySize: '5001-10000',
    location: 'Cambridge, MA',
    jobTitle: 'Director of Revenue Operations',
    jobDescriptionSnippet: 'Lead our revenue operations team to align sales, marketing, and customer success.',
    inferredIndustry: 'Marketing Technology',
    inferredIndustryConfidence: 0.89,
    inferredSeniority: 'Director',
    inferredSeniorityConfidence: 0.94,
    inferredJobCategory: 'Operations',
    inferredJobCategoryConfidence: 0.91,
    department: 'Operations',
    accountMatch: false,
    keywordMatches: ['revenue operations', 'sales operations'],
    keywordMatchScore: 89,
    matchedPersonas: [
      { personaName: 'Revenue Operations Director', confidence: 0.96 },
      { personaName: 'Sales Operations Manager', confidence: 0.58 },
    ],
    primaryPersona: 'Revenue Operations Director',
    primaryPersonaConfidence: 0.96,
  },
  {
    id: '5',
    source: 'Adzuna',
    sourceUrl: 'https://adzuna.com/job/5',
    postedAt: subDays(new Date(), 5).toISOString(),
    companyName: 'Snowflake',
    companyDomain: 'snowflake.com',
    companySize: '5001-10000',
    location: 'Bellevue, WA',
    jobTitle: 'Director of Customer Success',
    jobDescriptionSnippet: 'Lead our enterprise customer success team. Drive retention and expansion.',
    inferredIndustry: 'Data Analytics',
    inferredIndustryConfidence: 0.93,
    inferredSeniority: 'Director',
    inferredSeniorityConfidence: 0.96,
    inferredJobCategory: 'Customer Success',
    inferredJobCategoryConfidence: 0.97,
    department: 'Customer Success',
    accountMatch: true,
    matchedAccountName: 'Snowflake Computing',
    keywordMatches: ['customer success', 'enterprise', 'retention'],
    keywordMatchScore: 89,
    matchedPersonas: [
      { personaName: 'Director of Customer Success', confidence: 0.97 },
    ],
    primaryPersona: 'Director of Customer Success',
    primaryPersonaConfidence: 0.97,
  },
  {
    id: '6',
    source: 'Adzuna',
    sourceUrl: 'https://adzuna.com/job/6',
    postedAt: subDays(new Date(), 6).toISOString(),
    companyName: 'Cloudflare',
    companyDomain: 'cloudflare.com',
    companySize: '1001-5000',
    location: 'Austin, TX',
    jobTitle: 'Security Engineer',
    jobDescriptionSnippet: 'Protect our global network infrastructure.',
    inferredIndustry: 'Cybersecurity',
    inferredIndustryConfidence: 0.94,
    inferredSeniority: 'Mid',
    inferredSeniorityConfidence: 0.79,
    inferredJobCategory: 'Security',
    inferredJobCategoryConfidence: 0.98,
    department: 'IT',
    accountMatch: false,
    keywordMatches: ['security', 'penetration testing'],
    keywordMatchScore: 72,
    matchedPersonas: [],
    primaryPersona: undefined,
    primaryPersonaConfidence: undefined,
  },
  {
    id: '7',
    source: 'Adzuna',
    sourceUrl: 'https://adzuna.com/job/7',
    postedAt: subDays(new Date(), 7).toISOString(),
    companyName: 'Twilio',
    companyDomain: 'twilio.com',
    companySize: '5001-10000',
    location: 'Denver, CO',
    jobTitle: 'Sales Operations Manager',
    jobDescriptionSnippet: 'Optimize our sales processes and CRM workflows.',
    inferredIndustry: 'Communications Platform',
    inferredIndustryConfidence: 0.86,
    inferredSeniority: 'Manager',
    inferredSeniorityConfidence: 0.91,
    inferredJobCategory: 'Operations',
    inferredJobCategoryConfidence: 0.93,
    department: 'Sales',
    accountMatch: true,
    matchedAccountName: 'Twilio Inc.',
    keywordMatches: ['sales operations', 'CRM', 'sales analytics'],
    keywordMatchScore: 91,
    matchedPersonas: [
      { personaName: 'Sales Operations Manager', confidence: 0.94 },
      { personaName: 'Revenue Operations Director', confidence: 0.45 },
    ],
    primaryPersona: 'Sales Operations Manager',
    primaryPersonaConfidence: 0.94,
  },
  {
    id: '8',
    source: 'Adzuna',
    sourceUrl: 'https://adzuna.com/job/8',
    postedAt: subDays(new Date(), 8).toISOString(),
    companyName: 'Okta',
    companyDomain: 'okta.com',
    companySize: '5001-10000',
    location: 'San Francisco, CA',
    jobTitle: 'Chief Revenue Officer',
    jobDescriptionSnippet: 'Lead our global revenue organization.',
    inferredIndustry: 'Identity Management',
    inferredIndustryConfidence: 0.91,
    inferredSeniority: 'C-Suite',
    inferredSeniorityConfidence: 0.99,
    inferredJobCategory: 'Sales',
    inferredJobCategoryConfidence: 0.87,
    department: 'Executive',
    accountMatch: true,
    matchedAccountName: 'Okta',
    keywordMatches: ['CRO', 'revenue', 'sales leadership'],
    keywordMatchScore: 95,
    matchedPersonas: [
      { personaName: 'Chief Revenue Officer', confidence: 0.99 },
      { personaName: 'VP of Sales', confidence: 0.72 },
    ],
    primaryPersona: 'Chief Revenue Officer',
    primaryPersonaConfidence: 0.99,
  },
  {
    id: '9',
    source: 'Adzuna',
    sourceUrl: 'https://adzuna.com/job/9',
    postedAt: subDays(new Date(), 10).toISOString(),
    companyName: 'MongoDB',
    companyDomain: 'mongodb.com',
    companySize: '1001-5000',
    location: 'New York, NY',
    jobTitle: 'Finance Manager',
    jobDescriptionSnippet: 'Manage FP&A processes and support strategic decision-making.',
    inferredIndustry: 'Database Technology',
    inferredIndustryConfidence: 0.87,
    inferredSeniority: 'Manager',
    inferredSeniorityConfidence: 0.91,
    inferredJobCategory: 'Finance',
    inferredJobCategoryConfidence: 0.96,
    department: 'Finance',
    accountMatch: false,
    keywordMatches: ['FP&A', 'financial analysis'],
    keywordMatchScore: 65,
    matchedPersonas: [],
    primaryPersona: undefined,
    primaryPersonaConfidence: undefined,
  },
  {
    id: '10',
    source: 'Adzuna',
    sourceUrl: 'https://adzuna.com/job/10',
    postedAt: subDays(new Date(), 12).toISOString(),
    companyName: 'Atlassian',
    companyDomain: 'atlassian.com',
    companySize: '10000+',
    location: 'Sydney, Australia',
    jobTitle: 'Head of Business Development',
    jobDescriptionSnippet: 'Lead strategic partnerships and new market expansion initiatives.',
    inferredIndustry: 'Collaboration Software',
    inferredIndustryConfidence: 0.9,
    inferredSeniority: 'Director',
    inferredSeniorityConfidence: 0.88,
    inferredJobCategory: 'Sales',
    inferredJobCategoryConfidence: 0.85,
    department: 'Sales',
    accountMatch: false,
    keywordMatches: ['business development', 'partnerships'],
    keywordMatchScore: 88,
    matchedPersonas: [
      { personaName: 'Head of Business Development', confidence: 0.96 },
      { personaName: 'VP of Sales', confidence: 0.41 },
    ],
    primaryPersona: 'Head of Business Development',
    primaryPersonaConfidence: 0.96,
  },
  {
    id: '11',
    source: 'Adzuna',
    sourceUrl: 'https://adzuna.com/job/11',
    postedAt: subDays(new Date(), 14).toISOString(),
    companyName: 'Splunk',
    companyDomain: 'splunk.com',
    companySize: '5001-10000',
    location: 'San Jose, CA',
    jobTitle: 'Enterprise Account Executive',
    jobDescriptionSnippet: 'Sell Splunk solutions to Fortune 1000 enterprises.',
    inferredIndustry: 'Data Analytics',
    inferredIndustryConfidence: 0.85,
    inferredSeniority: 'Senior',
    inferredSeniorityConfidence: 0.88,
    inferredJobCategory: 'Sales',
    inferredJobCategoryConfidence: 0.97,
    department: 'Sales',
    accountMatch: true,
    matchedAccountName: 'Splunk Inc.',
    keywordMatches: ['enterprise sales', 'account executive'],
    keywordMatchScore: 90,
    matchedPersonas: [
      { personaName: 'Enterprise Account Executive', confidence: 0.97 },
    ],
    primaryPersona: 'Enterprise Account Executive',
    primaryPersonaConfidence: 0.97,
  },
  {
    id: '12',
    source: 'Adzuna',
    sourceUrl: 'https://adzuna.com/job/12',
    postedAt: subDays(new Date(), 15).toISOString(),
    companyName: 'Zoom',
    companyDomain: 'zoom.us',
    companySize: '5001-10000',
    location: 'San Jose, CA',
    jobTitle: 'Junior Software Developer',
    jobDescriptionSnippet: 'Join our video infrastructure team.',
    inferredIndustry: 'Video Communications',
    inferredIndustryConfidence: 0.96,
    inferredSeniority: 'Junior',
    inferredSeniorityConfidence: 0.95,
    inferredJobCategory: 'Engineering',
    inferredJobCategoryConfidence: 0.98,
    department: 'Engineering',
    accountMatch: false,
    keywordMatches: ['video', 'infrastructure'],
    keywordMatchScore: 55,
    matchedPersonas: [],
    primaryPersona: undefined,
    primaryPersonaConfidence: undefined,
  },
  {
    id: '13',
    source: 'Adzuna',
    sourceUrl: 'https://adzuna.com/job/13',
    postedAt: subDays(new Date(), 2).toISOString(),
    companyName: 'Gong',
    companyDomain: 'gong.io',
    companySize: '1001-5000',
    location: 'San Francisco, CA',
    jobTitle: 'VP of Revenue Operations',
    jobDescriptionSnippet: 'Lead our global revenue operations strategy.',
    inferredIndustry: 'Revenue Intelligence',
    inferredIndustryConfidence: 0.92,
    inferredSeniority: 'VP',
    inferredSeniorityConfidence: 0.96,
    inferredJobCategory: 'Operations',
    inferredJobCategoryConfidence: 0.89,
    department: 'Operations',
    accountMatch: true,
    matchedAccountName: 'Gong.io',
    keywordMatches: ['revenue operations', 'sales operations', 'RevOps'],
    keywordMatchScore: 94,
    matchedPersonas: [
      { personaName: 'Revenue Operations Director', confidence: 0.92 },
      { personaName: 'VP of Sales', confidence: 0.55 },
    ],
    primaryPersona: 'Revenue Operations Director',
    primaryPersonaConfidence: 0.92,
  },
  {
    id: '14',
    source: 'Adzuna',
    sourceUrl: 'https://adzuna.com/job/14',
    postedAt: subDays(new Date(), 3).toISOString(),
    companyName: 'Outreach',
    companyDomain: 'outreach.io',
    companySize: '501-1000',
    location: 'Seattle, WA',
    jobTitle: 'Senior Sales Engineer',
    jobDescriptionSnippet: 'Technical sales support for enterprise deals.',
    inferredIndustry: 'Sales Engagement',
    inferredIndustryConfidence: 0.88,
    inferredSeniority: 'Senior',
    inferredSeniorityConfidence: 0.89,
    inferredJobCategory: 'Sales',
    inferredJobCategoryConfidence: 0.84,
    department: 'Sales',
    accountMatch: true,
    matchedAccountName: 'Outreach.io',
    keywordMatches: ['sales engineer', 'technical sales'],
    keywordMatchScore: 82,
    matchedPersonas: [
      { personaName: 'Enterprise Account Executive', confidence: 0.65 },
    ],
    primaryPersona: 'Enterprise Account Executive',
    primaryPersonaConfidence: 0.65,
  },
  {
    id: '15',
    source: 'Adzuna',
    sourceUrl: 'https://adzuna.com/job/15',
    postedAt: subDays(new Date(), 5).toISOString(),
    companyName: 'Figma',
    companyDomain: 'figma.com',
    companySize: '501-1000',
    location: 'San Francisco, CA',
    jobTitle: 'Product Manager',
    jobDescriptionSnippet: 'Define product strategy for our enterprise collaboration features.',
    inferredIndustry: 'Design Tools',
    inferredIndustryConfidence: 0.94,
    inferredSeniority: 'Mid',
    inferredSeniorityConfidence: 0.82,
    inferredJobCategory: 'Product',
    inferredJobCategoryConfidence: 0.95,
    department: 'Product',
    accountMatch: false,
    keywordMatches: ['product management', 'enterprise'],
    keywordMatchScore: 70,
    matchedPersonas: [],
    primaryPersona: undefined,
    primaryPersonaConfidence: undefined,
  },
]

// Mock leads for accounts
const mockLeads: Record<string, Lead[]> = {
  'Stripe Inc.': [
    { id: 'l1', name: 'Patrick Collison', title: 'CEO', seniority: 'C-Suite', email: 'patrick@stripe.com', linkedIn: 'https://linkedin.com/in/patrickcollison' },
    { id: 'l2', name: 'John Smith', title: 'VP of Sales', seniority: 'VP', email: 'john@stripe.com' },
  ],
  'Salesforce': [
    { id: 'l3', name: 'Marc Benioff', title: 'CEO', seniority: 'C-Suite', email: 'marc@salesforce.com', linkedIn: 'https://linkedin.com/in/marcbenioff' },
    { id: 'l4', name: 'Sarah Chen', title: 'Regional VP of Sales', seniority: 'VP', email: 'sarah.c@salesforce.com' },
  ],
  'Datadog Inc.': [
    { id: 'l5', name: 'Olivier Pomel', title: 'CEO', seniority: 'C-Suite', email: 'olivier@datadoghq.com' },
    { id: 'l6', name: 'Alex Smith', title: 'Director of Engineering', seniority: 'Director', email: 'alex@datadoghq.com' },
  ],
  'Snowflake Computing': [
    { id: 'l7', name: 'Frank Slootman', title: 'CEO', seniority: 'C-Suite', email: 'frank@snowflake.com' },
    { id: 'l8', name: 'Jennifer Li', title: 'Director of Customer Success', seniority: 'Director', email: 'jennifer@snowflake.com' },
  ],
  'Twilio Inc.': [
    { id: 'l9', name: 'Jeff Lawson', title: 'CEO', seniority: 'C-Suite', email: 'jeff@twilio.com' },
    { id: 'l10', name: 'Mike Reynolds', title: 'Sales Operations Manager', seniority: 'Manager', email: 'mike@twilio.com' },
  ],
  'Okta': [
    { id: 'l11', name: 'Todd McKinnon', title: 'CEO', seniority: 'C-Suite', email: 'todd@okta.com' },
    { id: 'l12', name: 'Lisa Wong', title: 'Chief Revenue Officer', seniority: 'C-Suite', email: 'lisa@okta.com' },
  ],
  'Splunk Inc.': [
    { id: 'l13', name: 'Gary Steele', title: 'CEO', seniority: 'C-Suite', email: 'gary@splunk.com' },
    { id: 'l14', name: 'Tom Anderson', title: 'Enterprise Account Executive', seniority: 'Senior', email: 'tom@splunk.com' },
  ],
  'Gong.io': [
    { id: 'l15', name: 'Amit Bendov', title: 'CEO', seniority: 'C-Suite', email: 'amit@gong.io' },
    { id: 'l16', name: 'Rachel Kim', title: 'VP of Revenue Operations', seniority: 'VP', email: 'rachel@gong.io' },
  ],
  'Outreach.io': [
    { id: 'l17', name: 'Manny Medina', title: 'CEO', seniority: 'C-Suite', email: 'manny@outreach.io' },
    { id: 'l18', name: 'David Park', title: 'Senior Sales Engineer', seniority: 'Senior', email: 'david@outreach.io' },
  ],
}

// Mock lead packs
const mockLeadPacks: LeadPack[] = [
  { id: 'lp1', name: 'Q1 Enterprise Targets', count: 45 },
  { id: 'lp2', name: 'West Coast Accounts', count: 28 },
  { id: 'lp3', name: 'Sales Leaders', count: 67 },
]

// Chart colors
const CHART_COLORS = ['#7c3aed', '#a78bfa', '#c4b5fd', '#ddd6fe', '#ede9fe', '#f5f3ff']

// ============================================
// HELPER FUNCTIONS
// ============================================
const getSeniorityColor = (seniority: Seniority): string => {
  const colors: Record<Seniority, string> = {
    'Intern': 'bg-slate-100 text-slate-700',
    'Junior': 'bg-blue-100 text-blue-700',
    'Mid': 'bg-green-100 text-green-700',
    'Senior': 'bg-amber-100 text-amber-700',
    'Manager': 'bg-orange-100 text-orange-700',
    'Director': 'bg-purple-100 text-purple-700',
    'VP': 'bg-pink-100 text-pink-700',
    'C-Suite': 'bg-red-100 text-red-700',
  }
  return colors[seniority] || 'bg-gray-100 text-gray-700'
}

const getCategoryColor = (category: JobCategory): string => {
  const colors: Record<JobCategory, string> = {
    'Sales': 'bg-emerald-100 text-emerald-700',
    'Marketing': 'bg-pink-100 text-pink-700',
    'Engineering': 'bg-blue-100 text-blue-700',
    'Product': 'bg-violet-100 text-violet-700',
    'Operations': 'bg-amber-100 text-amber-700',
    'Finance': 'bg-slate-100 text-slate-700',
    'HR': 'bg-rose-100 text-rose-700',
    'Customer Success': 'bg-teal-100 text-teal-700',
    'Security': 'bg-red-100 text-red-700',
    'Data': 'bg-cyan-100 text-cyan-700',
  }
  return colors[category] || 'bg-gray-100 text-gray-700'
}

// ============================================
// MAIN COMPONENT
// ============================================
export default function JobPostingsPage() {
  // State
  const [sorting, setSorting] = useState<SortingState>([{ id: 'postedAt', desc: true }])
  const [globalFilter, setGlobalFilter] = useState('')
  const [filterRows, setFilterRows] = useState<FilterRow[]>([])
  const [appliedFilters, setAppliedFilters] = useState<FilterRow[]>([])
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('table')
  const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null)
  const [sidebarTab, setSidebarTab] = useState<'details' | 'account'>('details')
  const [expandedGroups, setExpandedGroups] = useState<string[]>([])
  
  // Section collapse state
  const [isKPIOpen, setIsKPIOpen] = useState(true)
  const [isChartsOpen, setIsChartsOpen] = useState(true)
  const [analyticsDateRange, setAnalyticsDateRange] = useState<'7' | '30' | '60' | '90' | 'all'>('90')
  const [isTableOpen, setIsTableOpen] = useState(true)
  
  // Dialog states
  const [isLeadPackDialogOpen, setIsLeadPackDialogOpen] = useState(false)
  const [isAIMessageDialogOpen, setIsAIMessageDialogOpen] = useState(false)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [messageJobContext, setMessageJobContext] = useState<JobPosting | null>(null)
  const [selectedLeadPack, setSelectedLeadPack] = useState('')
  const [isCreatingNewPack, setIsCreatingNewPack] = useState(false)
  const [newPackName, setNewPackName] = useState('')
  const [selectedChannel, setSelectedChannel] = useState<MessageChannel>('email')
  const [aiMessageContent, setAIMessageContent] = useState('')

  // Derived data
  const industries = useMemo(() => [...new Set(mockJobPostings.map(j => j.inferredIndustry))], [])
  const seniorities: Seniority[] = ['Intern', 'Junior', 'Mid', 'Senior', 'Manager', 'Director', 'VP', 'C-Suite']
  const categories: JobCategory[] = ['Sales', 'Marketing', 'Engineering', 'Product', 'Operations', 'Finance', 'HR', 'Customer Success', 'Security', 'Data']

  // Filter logic
  const filteredData = useMemo(() => {
    let data = [...mockJobPostings]
    
    // Apply global search
    if (globalFilter) {
      const search = globalFilter.toLowerCase()
      data = data.filter(job => 
        job.companyName.toLowerCase().includes(search) ||
        job.jobTitle.toLowerCase().includes(search)
      )
    }
    
    // Apply filter builder rules
    if (appliedFilters.length > 0) {
      data = data.filter(job => {
        let result = true
        
        for (let i = 0; i < appliedFilters.length; i++) {
          const filter = appliedFilters[i]
          let matches = false
          
          switch (filter.field) {
case 'location':
  const stringValue = String(job[filter.field]).toLowerCase()
  if (filter.operator === 'contains') matches = stringValue.includes(filter.value.toLowerCase())
  else if (filter.operator === 'does_not_contain') matches = !stringValue.includes(filter.value.toLowerCase())
  else if (filter.operator === 'equals') matches = stringValue === filter.value.toLowerCase()
  break
  case 'inferredIndustry':
  case 'companySize':
  case 'department':
  if (filter.operator === 'is') matches = job[filter.field] === filter.value
  else if (filter.operator === 'is_not') matches = job[filter.field] !== filter.value
  else if (filter.operator === 'in') matches = filter.value.split(',').map(v => v.trim()).includes(String(job[filter.field]))
              break
            case 'persona':
              if (filter.operator === 'is') matches = job.primaryPersona === filter.value
              else if (filter.operator === 'is_not') matches = job.primaryPersona !== filter.value
              else if (filter.operator === 'in') matches = filter.value.split(',').map(v => v.trim()).includes(job.primaryPersona || '')
              break
            case 'personaConfidence':
              const personaConf = job.primaryPersonaConfidence ?? 0
              if (filter.operator === 'gte') matches = personaConf >= Number(filter.value) / 100
              else if (filter.operator === 'lte') matches = personaConf <= Number(filter.value) / 100
              else if (filter.operator === 'between') matches = personaConf >= Number(filter.value) / 100 && personaConf <= Number(filter.value2 || 100) / 100
              break
            case 'accountMatch':
              if (filter.operator === 'is_true') matches = job.accountMatch
              else if (filter.operator === 'is_false') matches = !job.accountMatch
              break
            case 'postedAt':
              const postDate = parseISO(job.postedAt)
              if (filter.operator === 'last_7_days') matches = isAfter(postDate, subDays(new Date(), 7))
              else if (filter.operator === 'last_30_days') matches = isAfter(postDate, subDays(new Date(), 30))
              else if (filter.operator === 'last_90_days') matches = isAfter(postDate, subDays(new Date(), 90))
              else if (filter.operator === 'before') matches = isBefore(postDate, parseISO(filter.value))
              else if (filter.operator === 'after') matches = isAfter(postDate, parseISO(filter.value))
              break
            case 'keywordMatchScore':
              if (filter.operator === 'gte') matches = job.keywordMatchScore >= Number(filter.value)
              else if (filter.operator === 'lte') matches = job.keywordMatchScore <= Number(filter.value)
              else if (filter.operator === 'between') matches = job.keywordMatchScore >= Number(filter.value) && job.keywordMatchScore <= Number(filter.value2 || 100)
              break
          }
          
          if (i === 0) {
            result = matches
          } else {
            if (filter.conjunction === 'AND') result = result && matches
            else result = result || matches
          }
        }
        
        return result
      })
    }
    
    return data
  }, [globalFilter, appliedFilters])

// Analytics date-filtered data
  const analyticsData = useMemo(() => {
  if (analyticsDateRange === 'all') return filteredData
  const days = parseInt(analyticsDateRange)
  const cutoff = subDays(new Date(), days)
  return filteredData.filter(j => isAfter(parseISO(j.postedAt), cutoff))
  }, [filteredData, analyticsDateRange])

  // KPIs
  const kpis = useMemo(() => {
  const total = analyticsData.length
  const newLast7Days = analyticsData.filter(j => isAfter(parseISO(j.postedAt), subDays(new Date(), 7))).length
  const personaMatched = analyticsData.filter(j => j.matchedPersonas.length > 0).length
  return { total, newLast7Days, personaMatched }
  }, [analyticsData])

// Chart data
  const industryChartData = useMemo(() => {
  const counts: Record<string, number> = {}
  analyticsData.forEach(job => {
      counts[job.inferredIndustry] = (counts[job.inferredIndustry] || 0) + 1
    })
    const total = analyticsData.length
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value, percent: total > 0 ? Math.round((value / total) * 100) : 0 }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)
  }, [analyticsData])

  const personaChartData = useMemo(() => {
    if (!PERSONAS_CONFIGURED) return []
    const counts: Record<string, number> = {}
    analyticsData.forEach(job => {
      if (job.primaryPersona) {
        counts[job.primaryPersona] = (counts[job.primaryPersona] || 0) + 1
      }
    })
    const total = analyticsData.filter(j => j.primaryPersona).length
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value, percent: total > 0 ? Math.round((value / total) * 100) : 0 }))
      .sort((a, b) => b.value - a.value)
  }, [analyticsData])

  const topAccountsData = useMemo(() => {
    const counts: Record<string, number> = {}
    analyticsData.filter(j => j.accountMatch && j.matchedAccountName).forEach(job => {
      counts[job.matchedAccountName!] = (counts[job.matchedAccountName!] || 0) + 1
    })
    const total = analyticsData.filter(j => j.accountMatch).length
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value, percent: total > 0 ? Math.round((value / total) * 100) : 0 }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5)
  }, [analyticsData])

  // Grouped data
  const groupedData = useMemo(() => {
    if (viewMode === 'table') return []
    
    const groups: Record<string, JobPosting[]> = {}
    
    filteredData.forEach(job => {
      let key = ''
      if (viewMode === 'group-industry') key = job.inferredIndustry
      else if (viewMode === 'group-category') key = job.inferredJobCategory
      else if (viewMode === 'group-seniority') key = job.inferredSeniority
      else if (viewMode === 'group-persona') key = job.primaryPersona || 'No Persona Match'
      
      if (!groups[key]) groups[key] = []
      groups[key].push(job)
    })
    
    return Object.entries(groups)
      .map(([name, jobs]) => ({
name,
  jobs,
  count: jobs.length,
  }))
      .sort((a, b) => b.count - a.count)
  }, [filteredData, viewMode])

  // Selected job leads
  const selectedJobLeads = useMemo(() => {
    if (!selectedJob?.accountMatch || !selectedJob.matchedAccountName) return []
    return mockLeads[selectedJob.matchedAccountName] || []
  }, [selectedJob])

  // Table columns
  const columns = useMemo<ColumnDef<JobPosting>[]>(() => [
    {
      id: 'company',
      accessorKey: 'companyName',
header: ({ column }) => (
  <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')} className="h-8 px-2 bg-transparent font-semibold">
  COMPANY
  {column.getIsSorted() === 'asc' ? <ArrowUpIcon className="ml-1 h-3 w-3" /> :
  column.getIsSorted() === 'desc' ? <ArrowDownIcon className="ml-1 h-3 w-3" /> :
  <ArrowUpDownIcon className="ml-1 h-3 w-3 opacity-50" />}
  </Button>
  ),
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {row.original.accountMatch && (
            <CheckCircleIcon className="h-4 w-4 text-primary shrink-0" />
          )}
          <span className="font-medium">{row.original.companyName}</span>
        </div>
      ),
    },
{
  id: 'jobTitle',
  accessorKey: 'jobTitle',
  header: ({ column }) => (
  <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')} className="h-8 px-2 bg-transparent font-semibold">
  JOB TITLE
  {column.getIsSorted() === 'asc' ? <ArrowUpIcon className="ml-1 h-3 w-3" /> :
  column.getIsSorted() === 'desc' ? <ArrowDownIcon className="ml-1 h-3 w-3" /> :
  <ArrowUpDownIcon className="ml-1 h-3 w-3 opacity-50" />}
  </Button>
  ),
  cell: ({ row }) => (
  <span className="max-w-[200px] truncate block">{row.original.jobTitle}</span>
  ),
  },
{
  id: 'industry',
  accessorKey: 'inferredIndustry',
  header: ({ column }) => (
  <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')} className="h-8 px-2 bg-transparent font-semibold">
  INDUSTRY
  {column.getIsSorted() === 'asc' ? <ArrowUpIcon className="ml-1 h-3 w-3" /> :
  column.getIsSorted() === 'desc' ? <ArrowDownIcon className="ml-1 h-3 w-3" /> :
  <ArrowUpDownIcon className="ml-1 h-3 w-3 opacity-50" />}
  </Button>
  ),
  cell: ({ row }) => (
  <span className="text-muted-foreground text-sm">{row.original.inferredIndustry}</span>
  ),
  },
{
  id: 'seniority',
  accessorKey: 'inferredSeniority',
  header: ({ column }) => (
  <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')} className="h-8 px-2 bg-transparent font-semibold">
  SENIORITY
  {column.getIsSorted() === 'asc' ? <ArrowUpIcon className="ml-1 h-3 w-3" /> :
  column.getIsSorted() === 'desc' ? <ArrowDownIcon className="ml-1 h-3 w-3" /> :
  <ArrowUpDownIcon className="ml-1 h-3 w-3 opacity-50" />}
  </Button>
  ),
  cell: ({ row }) => (
  <Badge variant="secondary" className={cn('text-xs', getSeniorityColor(row.original.inferredSeniority))}>
  {row.original.inferredSeniority}
  </Badge>
  ),
  },
{
  id: 'department',
  accessorKey: 'department',
  header: ({ column }) => (
  <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')} className="h-8 px-2 bg-transparent font-semibold">
  DEPARTMENT
  {column.getIsSorted() === 'asc' ? <ArrowUpIcon className="ml-1 h-3 w-3" /> :
  column.getIsSorted() === 'desc' ? <ArrowDownIcon className="ml-1 h-3 w-3" /> :
  <ArrowUpDownIcon className="ml-1 h-3 w-3 opacity-50" />}
  </Button>
  ),
  cell: ({ row }) => (
  <Badge variant="secondary" className={cn('text-xs', getCategoryColor(row.original.department))}>
  {row.original.department}
  </Badge>
  ),
  },
{
  id: 'persona',
  accessorKey: 'primaryPersona',
  header: ({ column }) => (
  <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')} className="h-8 px-2 bg-transparent font-semibold">
  PERSONA
  {column.getIsSorted() === 'asc' ? <ArrowUpIcon className="ml-1 h-3 w-3" /> :
  column.getIsSorted() === 'desc' ? <ArrowDownIcon className="ml-1 h-3 w-3" /> :
  <ArrowUpDownIcon className="ml-1 h-3 w-3 opacity-50" />}
  </Button>
  ),
  cell: ({ row }) => {
        const job = row.original
        if (!PERSONAS_CONFIGURED || !job.primaryPersona) {
          return <span className="text-muted-foreground text-sm">—</span>
        }
        return (
          <TooltipProvider>
            <UITooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1">
                  <Badge variant="outline" className="text-xs bg-primary/5 border-primary/30 text-primary">
                    {job.primaryPersona.split(' ').slice(0, 2).join(' ')}
                  </Badge>
                  {job.matchedPersonas.length > 1 && (
                    <span className="text-xs text-muted-foreground">+{job.matchedPersonas.length - 1}</span>
                  )}
                </div>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <div className="space-y-1">
                  {job.matchedPersonas.map(p => (
                    <div key={p.personaName} className="flex items-center justify-between gap-4">
                      <span className="text-sm">{p.personaName}</span>
                      <span className="text-xs text-muted-foreground">{Math.round(p.confidence * 100)}%</span>
                    </div>
                  ))}
                </div>
              </TooltipContent>
            </UITooltip>
          </TooltipProvider>
        )
      },
    },
{
  id: 'location',
  accessorKey: 'location',
  header: ({ column }) => (
  <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')} className="h-8 px-2 bg-transparent font-semibold">
  LOCATION
  {column.getIsSorted() === 'asc' ? <ArrowUpIcon className="ml-1 h-3 w-3" /> :
  column.getIsSorted() === 'desc' ? <ArrowDownIcon className="ml-1 h-3 w-3" /> :
  <ArrowUpDownIcon className="ml-1 h-3 w-3 opacity-50" />}
  </Button>
  ),
  cell: ({ row }) => (
  <span className="text-muted-foreground text-sm max-w-[120px] truncate block">{row.original.location}</span>
  ),
  },
    {
      id: 'postedAt',
      accessorKey: 'postedAt',
      header: ({ column }) => (
<Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')} className="h-8 px-2 bg-transparent font-semibold">
  POSTED
  {column.getIsSorted() === 'asc' ? <ArrowUpIcon className="ml-1 h-3 w-3" /> :
  column.getIsSorted() === 'desc' ? <ArrowDownIcon className="ml-1 h-3 w-3" /> :
  <ArrowUpDownIcon className="ml-1 h-3 w-3 opacity-50" />}
  </Button>
  ),
  cell: ({ row }) => (
  <span className="text-muted-foreground text-sm">{format(parseISO(row.original.postedAt), 'MM/dd/yyyy')}</span>
  ),
  },
  ], [])

  // Table instance
  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  })

  // Filter handlers
const addFilterRow = useCallback(() => {
  const newFilter: FilterRow = {
  id: crypto.randomUUID(),
  conjunction: 'AND',
  field: 'inferredIndustry',
  operator: 'is',
  value: '',
  }
  setFilterRows(prev => [...prev, newFilter])
  }, [])

  const removeFilterRow = useCallback((id: string) => {
    setFilterRows(prev => prev.filter(f => f.id !== id))
  }, [])

  const updateFilterRow = useCallback((id: string, updates: Partial<FilterRow>) => {
    setFilterRows(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f))
  }, [])

  const applyFilters = useCallback(() => {
    setAppliedFilters([...filterRows])
    setIsFilterOpen(false)
  }, [filterRows])

  const clearFilters = useCallback(() => {
    setFilterRows([])
    setAppliedFilters([])
  }, [])

  const removeAppliedFilter = useCallback((id: string) => {
    setAppliedFilters(prev => prev.filter(f => f.id !== id))
    setFilterRows(prev => prev.filter(f => f.id !== id))
  }, [])

  // Chart click handler
  const handleChartClick = useCallback((field: FilterField, value: string) => {
    const newFilter: FilterRow = {
      id: crypto.randomUUID(),
      conjunction: 'AND',
      field,
      operator: 'is',
      value,
    }
    setFilterRows([newFilter])
    setAppliedFilters([newFilter])
    setViewMode('table')
  }, [])

  // Message generation
  const generateMessage = useCallback((channel: MessageChannel, lead: Lead, job: JobPosting) => {
    const companyName = job.companyName
    const jobTitle = job.jobTitle
    const leadFirstName = lead.name.split(' ')[0]
    
    switch (channel) {
      case 'email':
        setAIMessageContent(`Subject: Congrats on the ${jobTitle} opening at ${companyName}

Hi ${leadFirstName},

I noticed ${companyName} is hiring for a ${jobTitle} role - exciting times! As you scale the team, I wanted to reach out because we've helped similar companies in the ${job.inferredIndustry} space streamline their processes.

Would you be open to a brief 15-minute call this week to explore if there's a fit?

Best regards`)
        break
      case 'linkedin':
        setAIMessageContent(`Hi ${leadFirstName},

I came across the ${jobTitle} opening at ${companyName} and thought of reaching out. As a ${lead.title}, you're likely focused on driving revenue growth.

I'd love to share how we've helped companies in the ${job.inferredIndustry} space achieve their goals. Would you be open to connecting?`)
        break
      case 'sms':
        setAIMessageContent(`Hi ${leadFirstName}, this is [Your Name] from [Company]. Saw ${companyName} is growing the team. Quick question - are you evaluating any new tools to support the expansion? Reply STOP to opt out.`)
        break
      case 'telesales':
        setAIMessageContent(`CALL SCRIPT FOR: ${lead.name}
Company: ${companyName}
Title: ${lead.title}

OPENER:
"Hi ${leadFirstName}, this is [Your Name] from [Company]. I'm reaching out because I noticed ${companyName} is hiring for a ${jobTitle} position. Do you have a moment?"

DISCOVERY QUESTIONS:
1. "What's driving the decision to expand the team right now?"
2. "How are you currently handling [relevant pain point]?"
3. "What would success look like for you in the next 6-12 months?"

VALUE PROPOSITION:
"We've helped companies like ${companyName} in the ${job.inferredIndustry} space achieve [specific result]."

CLOSE:
"Based on what you've shared, it sounds like there might be a fit. Would you be open to a 30-minute demo next week?"

OBJECTION HANDLING:
- "Not the right time" → "I completely understand. When would be a better time to revisit this conversation?"
- "Already have a solution" → "That's great! How is it working for you?"`)
        break
    }
  }, [])

  const openAIMessageDialog = useCallback((lead: Lead, job: JobPosting) => {
    setSelectedLead(lead)
    setMessageJobContext(job)
    setSelectedChannel('email')
    generateMessage('email', lead, job)
    setIsAIMessageDialogOpen(true)
  }, [generateMessage])

  const handleChannelChange = useCallback((channel: MessageChannel) => {
    setSelectedChannel(channel)
    if (selectedLead && messageJobContext) {
      generateMessage(channel, selectedLead, messageJobContext)
    }
  }, [selectedLead, messageJobContext, generateMessage])

  const handleAddToLeadPack = useCallback(() => {
    setIsLeadPackDialogOpen(false)
    setIsCreatingNewPack(false)
    setNewPackName('')
    setSelectedLeadPack('')
  }, [])

  const handleSendAIMessage = useCallback(() => {
    setIsAIMessageDialogOpen(false)
  }, [])

  const handleCopyMessage = useCallback(() => {
    navigator.clipboard.writeText(aiMessageContent)
  }, [aiMessageContent])

  // Group click handler
  const handleGroupClick = useCallback((groupName: string, field: FilterField) => {
    const newFilter: FilterRow = {
      id: crypto.randomUUID(),
      conjunction: 'AND',
      field,
      operator: 'is',
      value: groupName,
    }
    setFilterRows([newFilter])
    setAppliedFilters([newFilter])
    setViewMode('table')
  }, [])

  // CSV export handler
  const exportCSV = useCallback(() => {
    const headers = [
      'Company',
      'Job Title',
      'Industry',
      'Seniority',
      'Category',
      'Location',
      'Posted Date',
      'Score',
      'Account Match',
      'Primary Persona',
      'Source URL'
    ]
    
    const rows = filteredData.map(job => [
      job.companyName,
      job.jobTitle,
      job.inferredIndustry,
      job.inferredSeniority,
      job.inferredJobCategory,
      job.location,
      format(parseISO(job.postedAt), 'yyyy-MM-dd'),
      job.keywordMatchScore,
      job.accountMatch ? 'Yes' : 'No',
      job.primaryPersona || '',
      job.sourceUrl
    ])
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `job-postings-${format(new Date(), 'yyyy-MM-dd')}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [filteredData])



  // Render field value input
  const renderValueInput = useCallback((filter: FilterRow) => {
    const fieldType = fieldMetadata[filter.field].type
    
    if (filter.operator === 'is_true' || filter.operator === 'is_false') {
      return null
    }
    
    if (filter.operator.startsWith('last_')) {
      return null
    }
    
    if (fieldType === 'enum') {
      let options: string[] = []
if (filter.field === 'inferredIndustry') options = industries
  if (filter.field === 'companySize') options = companySizes
  if (filter.field === 'persona') options = mockPersonas.map(p => p.name)
  if (filter.field === 'department') options = departments
      
      return (
        <Select value={filter.value} onValueChange={(v) => updateFilterRow(filter.id, { value: v })}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Select..." />
          </SelectTrigger>
          <SelectContent>
            {options.map(opt => (
              <SelectItem key={opt} value={opt}>{opt}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )
    }
    
    if (fieldType === 'date' && (filter.operator === 'before' || filter.operator === 'after')) {
      return (
        <Input
          type="date"
          value={filter.value}
          onChange={(e) => updateFilterRow(filter.id, { value: e.target.value })}
          className="w-36"
        />
      )
    }
    
    if (fieldType === 'number') {
      return (
        <div className="flex items-center gap-2">
          <Input
            type="number"
            value={filter.value}
            onChange={(e) => updateFilterRow(filter.id, { value: e.target.value })}
            placeholder="0"
            className="w-20"
          />
          {filter.operator === 'between' && (
            <>
              <span className="text-sm text-muted-foreground">and</span>
              <Input
                type="number"
                value={filter.value2 || ''}
                onChange={(e) => updateFilterRow(filter.id, { value2: e.target.value })}
                placeholder="100"
                className="w-20"
              />
            </>
          )}
        </div>
      )
    }
    
    return (
      <Input
        value={filter.value}
        onChange={(e) => updateFilterRow(filter.id, { value: e.target.value })}
        placeholder="Enter value..."
        className="w-40"
      />
    )
  }, [industries, categories, seniorities, updateFilterRow])

  // Custom chart tooltip component
  const ChartTooltipContent = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; payload: { percent: number; name: string } }>; label?: string }) => {
    if (active && payload && payload.length) {
      const data = payload[0]
      return (
        <div className="bg-popover border rounded-lg shadow-lg p-2 text-sm">
          <p className="font-medium">{data.payload.name || label}</p>
          <p className="text-muted-foreground">{data.value} postings ({data.payload.percent}%)</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="flex h-screen bg-background">
      <AppSidebar />
      
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader />
        
        {/* Main scrollable content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-balance">Job Postings & Changes</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Track hiring signals and identify sales opportunities
                </p>
</div>
  </div>

            {/* Persona empty state banner */}
            {!PERSONAS_CONFIGURED && (
              <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 flex items-center gap-3">
                <AlertTriangleIcon className="h-5 w-5 text-amber-600 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-amber-800">No personas configured in onboarding</p>
                  <p className="text-sm text-amber-700">Persona insights are unavailable. Configure personas in settings to enable matching.</p>
                </div>
              </div>
            )}

            {/* Collapsible KPI Cards Section */}
            <Collapsible open={isKPIOpen} onOpenChange={setIsKPIOpen}>
              <Card>
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors py-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        {isKPIOpen ? <ChevronDownIcon className="h-4 w-4" /> : <ChevronRightIcon className="h-4 w-4" />}
                        Key Metrics
                      </CardTitle>
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="pt-0">
                    <div className="grid grid-cols-4 gap-4">
                      <div className="p-4 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-2 text-muted-foreground mb-1">
                          <BriefcaseIcon className="h-4 w-4" />
                          <span className="text-xs">Total Active Postings</span>
                        </div>
                        <div className="text-2xl font-semibold">{kpis.total}</div>
                      </div>
                      <div className="p-4 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-2 text-muted-foreground mb-1">
                          <CalendarIcon className="h-4 w-4" />
                          <span className="text-xs">New in Last 7 Days</span>
                        </div>
                        <div className="text-2xl font-semibold text-green-600">{kpis.newLast7Days}</div>
                      </div>

                      <div className="p-4 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-2 text-muted-foreground mb-1">
                          <TargetIcon className="h-4 w-4" />
                          <span className="text-xs">Persona-Matched</span>
                        </div>
                        <div className="text-2xl font-semibold text-primary">
                          {PERSONAS_CONFIGURED ? kpis.personaMatched : '—'}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>

            {/* Collapsible Charts Section */}
            <Collapsible open={isChartsOpen} onOpenChange={setIsChartsOpen}>
              <Card>
                <CardHeader className="py-3">
                  <div className="flex items-center justify-between">
                    <CollapsibleTrigger asChild>
                      <button className="flex items-center gap-2 text-sm font-medium cursor-pointer hover:text-foreground/80 transition-colors">
                        {isChartsOpen ? <ChevronDownIcon className="h-4 w-4" /> : <ChevronRightIcon className="h-4 w-4" />}
                        <BarChart3Icon className="h-4 w-4" />
                        Analytics
                      </button>
                    </CollapsibleTrigger>
                    <Select value={analyticsDateRange} onValueChange={(v) => setAnalyticsDateRange(v as typeof analyticsDateRange)}>
                      <SelectTrigger className="w-[160px] h-8 text-xs">
                        <CalendarIcon className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">Last 7 days</SelectItem>
                        <SelectItem value="30">Last 30 days</SelectItem>
                        <SelectItem value="60">Last 60 days</SelectItem>
                        <SelectItem value="90">Last 90 days</SelectItem>
                        <SelectItem value="all">All time</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>
                <CollapsibleContent>
                  <CardContent className="pt-0">
                    <div className="grid grid-cols-3 gap-4">
                      {/* Postings by Industry Chart */}
                      <div className="p-4 rounded-lg border">
                        <h3 className="text-sm font-medium mb-3">Postings by Industry</h3>
                        <div className="h-[200px] w-full">
                          {filteredData.length === 0 ? (
                            <div className="h-full flex items-center justify-center text-muted-foreground">
                              <p className="text-sm">No data for current filters</p>
                            </div>
                          ) : (
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={industryChartData} layout="vertical" margin={{ left: 0, right: 10, top: 5, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} domain={[0, 'auto']} />
                                <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={100} />
                                <Tooltip content={<ChartTooltipContent />} />
                                <Bar 
                                  dataKey="value" 
                                  fill="#7c3aed" 
                                  radius={[0, 4, 4, 0]} 
                                  cursor="pointer"
                                  onClick={(data) => handleChartClick('inferredIndustry', data.name)}
                                />
                              </BarChart>
                            </ResponsiveContainer>
                          )}
                        </div>
                      </div>
                      
                      {/* Postings by Persona Chart */}
                      {PERSONAS_CONFIGURED && (
                        <div className="p-4 rounded-lg border">
                          <h3 className="text-sm font-medium mb-3">Postings by Persona</h3>
                          <div className="h-[200px] w-full">
                            {personaChartData.length === 0 ? (
                              <div className="h-full flex items-center justify-center text-muted-foreground">
                                <p className="text-sm">No data for current filters</p>
                              </div>
                            ) : (
                              <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={personaChartData} layout="vertical" margin={{ left: 0, right: 10, top: 5, bottom: 5 }}>
                                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                  <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} domain={[0, 'auto']} />
                                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={100} />
                                  <Tooltip content={<ChartTooltipContent />} />
                                  <Bar dataKey="value" cursor="pointer" onClick={(data) => handleChartClick('persona', data.name)}>
                                    {personaChartData.map((_, index) => (
                                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                    ))}
                                  </Bar>
                                </BarChart>
                              </ResponsiveContainer>
                            )}
                          </div>
                        </div>
                      )}
                      
                      {/* Top Accounts Hiring Chart */}
                      <div className="p-4 rounded-lg border">
                        <h3 className="text-sm font-medium mb-3">Top Accounts Hiring</h3>
                        <div className="h-[200px] w-full">
                          {topAccountsData.length === 0 ? (
                            <div className="h-full flex items-center justify-center text-muted-foreground">
                              <p className="text-sm">No data for current filters</p>
                            </div>
                          ) : (
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={topAccountsData} layout="vertical" margin={{ left: 0, right: 10, top: 5, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} domain={[0, 'auto']} />
                                <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={100} />
                                <Tooltip content={<ChartTooltipContent />} />
                                <Bar dataKey="value" fill="#a78bfa" radius={[0, 4, 4, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>

            {/* Collapsible Table Section */}
            <Collapsible open={isTableOpen} onOpenChange={setIsTableOpen}>
              <Card>
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors py-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        {isTableOpen ? <ChevronDownIcon className="h-4 w-4" /> : <ChevronRightIcon className="h-4 w-4" />}
                        <TableIcon className="h-4 w-4" />
                        Job Postings ({filteredData.length})
                      </CardTitle>
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="pt-0">
                    {/* Toolbar */}
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <div className="flex items-center gap-2">
                        {/* Search */}
                        <div className="relative">
                          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="Search company or job title..."
                            value={globalFilter}
                            onChange={(e) => setGlobalFilter(e.target.value)}
                            className="pl-9 w-64"
                          />
                        </div>

                        {/* Filter Builder */}
                        <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                          <PopoverTrigger asChild>
                            <Button variant="outline" className={cn(appliedFilters.length > 0 && 'border-primary text-primary')}>
                              <FilterIcon className="h-4 w-4 mr-2" />
                              Filters
                              {appliedFilters.length > 0 && (
                                <Badge variant="secondary" className="ml-2 h-5 px-1.5">
                                  {appliedFilters.length}
                                </Badge>
                              )}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-[600px] p-4" align="start">
                            <div className="space-y-4">
                              <div className="flex items-center justify-between">
                                <h4 className="font-medium">Filter Builder</h4>
                                <Button variant="ghost" size="sm" onClick={clearFilters} className="bg-transparent">
                                  Clear All
                                </Button>
                              </div>
                              
                              {filterRows.length === 0 ? (
                                <div className="text-center py-6 text-muted-foreground">
                                  <FilterIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                  <p className="text-sm">No filters added</p>
                                  <p className="text-xs">Click &quot;Add Filter&quot; to get started</p>
                                </div>
                              ) : (
                                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                                  {filterRows.map((filter, index) => (
                                    <div key={filter.id} className="flex items-center gap-2 p-2 rounded-lg bg-muted/50">
                                      {index === 0 ? (
                                        <span className="w-16 text-sm text-muted-foreground">Where</span>
                                      ) : (
                                        <Select value={filter.conjunction} onValueChange={(v) => updateFilterRow(filter.id, { conjunction: v as FilterConjunction })}>
                                          <SelectTrigger className="w-16">
                                            <SelectValue />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="AND">AND</SelectItem>
                                            <SelectItem value="OR">OR</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      )}
                                      
                                      <Select 
                                        value={filter.field} 
                                        onValueChange={(v) => {
                                          const newField = v as FilterField
                                          const newType = fieldMetadata[newField].type
                                          const newOp = operatorsByType[newType][0].value
                                          updateFilterRow(filter.id, { field: newField, operator: newOp, value: '', value2: undefined })
                                        }}
                                      >
                                        <SelectTrigger className="w-40">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {Object.entries(fieldMetadata).map(([key, meta]) => (
                                            <SelectItem key={key} value={key}>{meta.label}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                      
                                      <Select value={filter.operator} onValueChange={(v) => updateFilterRow(filter.id, { operator: v as FilterOperator })}>
                                        <SelectTrigger className="w-32">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {operatorsByType[fieldMetadata[filter.field].type].map(op => (
                                            <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                      
                                      {renderValueInput(filter)}
                                      
                                      <Button variant="ghost" size="icon" onClick={() => removeFilterRow(filter.id)} className="shrink-0 bg-transparent">
                                        <TrashIcon className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  ))}
                                </div>
                              )}
                              
                              <div className="flex items-center justify-between pt-2 border-t">
                                <Button variant="ghost" size="sm" onClick={addFilterRow} className="bg-transparent">
                                  <PlusIcon className="h-4 w-4 mr-1" />
                                  Add Filter
                                </Button>
                                <Button size="sm" onClick={applyFilters}>
                                  Apply Filters
                                </Button>
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>

                      {/* View Mode Toggle */}
                      <div className="flex items-center gap-1 p-1 bg-muted rounded-lg">
                        <Button
                          variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                          size="sm"
                          onClick={() => setViewMode('table')}
                          className={cn(viewMode !== 'table' && 'bg-transparent')}
                        >
                          <ListIcon className="h-4 w-4 mr-1" />
                          Table
                        </Button>
                        <Button
                          variant={viewMode === 'group-industry' ? 'secondary' : 'ghost'}
                          size="sm"
                          onClick={() => setViewMode('group-industry')}
                          className={cn(viewMode !== 'group-industry' && 'bg-transparent')}
                        >
                          By Industry
                        </Button>
                        <Button
                          variant={viewMode === 'group-category' ? 'secondary' : 'ghost'}
                          size="sm"
                          onClick={() => setViewMode('group-category')}
                          className={cn(viewMode !== 'group-category' && 'bg-transparent')}
                        >
                          By Role
                        </Button>
                        <Button
                          variant={viewMode === 'group-seniority' ? 'secondary' : 'ghost'}
                          size="sm"
                          onClick={() => setViewMode('group-seniority')}
                          className={cn(viewMode !== 'group-seniority' && 'bg-transparent')}
                        >
                          By Seniority
                        </Button>
                        {PERSONAS_CONFIGURED && (
                          <Button
                            variant={viewMode === 'group-persona' ? 'secondary' : 'ghost'}
                            size="sm"
                            onClick={() => setViewMode('group-persona')}
                            className={cn(viewMode !== 'group-persona' && 'bg-transparent')}
                          >
                            By Persona
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Active Filter Chips */}
                    {appliedFilters.length > 0 && (
                      <div className="flex items-center gap-2 flex-wrap mb-4">
                        <span className="text-sm text-muted-foreground">Active filters:</span>
                        {appliedFilters.map(filter => (
                          <Badge key={filter.id} variant="secondary" className="gap-1 pr-1">
                            {fieldMetadata[filter.field].label} {filter.operator.replace('_', ' ')} {filter.value}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-4 w-4 ml-1 hover:bg-muted bg-transparent"
                              onClick={() => removeAppliedFilter(filter.id)}
                            >
                              <XIcon className="h-3 w-3" />
                            </Button>
                          </Badge>
                        ))}
                        <Button variant="link" size="sm" onClick={clearFilters} className="text-xs h-6">
                          Clear all
                        </Button>
                      </div>
                    )}

                    {/* Table / Grouped View and Details Panel */}
                    <div className="flex min-h-[500px] rounded-lg border">
                      {/* Main Content Panel */}
                      <div className={cn("flex-1 min-w-0 transition-all duration-200", selectedJob ? "border-r" : "")}>
                        <div className="h-full flex flex-col">
                          {viewMode === 'table' ? (
                            <>
                              <div className="flex-1 overflow-auto">
                                <Table>
                                  <TableHeader className="sticky top-0 bg-background z-10">
                                    {table.getHeaderGroups().map(headerGroup => (
                                      <TableRow key={headerGroup.id}>
                                        {headerGroup.headers.map(header => (
                                          <TableHead key={header.id} className="whitespace-nowrap">
                                            {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                          </TableHead>
                                        ))}
                                      </TableRow>
                                    ))}
                                  </TableHeader>
                                  <TableBody>
                                    {table.getRowModel().rows.length === 0 ? (
                                      <TableRow>
                                        <TableCell colSpan={columns.length} className="h-32 text-center">
                                          <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                            <BriefcaseIcon className="h-8 w-8 opacity-50" />
                                            <p>No job postings found</p>
                                            <p className="text-sm">Try adjusting your filters</p>
                                          </div>
                                        </TableCell>
                                      </TableRow>
                                    ) : (
                                      table.getRowModel().rows.map(row => (
                                        <TableRow
                                          key={row.id}
                                          className={cn(
                                            'cursor-pointer transition-colors',
                                            selectedJob?.id === row.original.id && 'bg-muted/50',
                                            row.original.accountMatch && 'bg-primary/5'
                                          )}
                                          onClick={() => {
                                            setSelectedJob(row.original)
                                            setSidebarTab('details')
                                          }}
                                        >
                                          {row.getVisibleCells().map(cell => (
                                            <TableCell key={cell.id} className="py-3">
                                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </TableCell>
                                          ))}
                                        </TableRow>
                                      ))
                                    )}
                                  </TableBody>
                                </Table>
                              </div>

                              {/* Pagination */}
                              <div className="flex items-center justify-between p-4 border-t bg-background">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <span>Rows per page:</span>
                                  <Select
                                    value={String(table.getState().pagination.pageSize)}
                                    onValueChange={(v) => table.setPageSize(Number(v))}
                                  >
                                    <SelectTrigger className="w-16 h-8">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="10">10</SelectItem>
                                      <SelectItem value="25">25</SelectItem>
                                      <SelectItem value="50">50</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm text-muted-foreground">
                                    Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
                                  </span>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => table.previousPage()}
                                    disabled={!table.getCanPreviousPage()}
                                  >
                                    Previous
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => table.nextPage()}
                                    disabled={!table.getCanNextPage()}
                                  >
                                    Next
                                  </Button>
                                </div>
                              </div>
                            </>
                          ) : (
                            <ScrollArea className="h-full">
                              <div className="p-4 space-y-2">
                                {groupedData.length === 0 ? (
                                  <div className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
                                    <BriefcaseIcon className="h-8 w-8 opacity-50" />
                                    <p>No groups found</p>
                                  </div>
                                ) : (
                                  groupedData.map(group => (
                                    <Collapsible
                                      key={group.name}
                                      open={expandedGroups.includes(group.name)}
                                      onOpenChange={(open) => {
                                        setExpandedGroups(open 
                                          ? [...expandedGroups, group.name]
                                          : expandedGroups.filter(g => g !== group.name)
                                        )
                                      }}
                                    >
                                      <CollapsibleTrigger asChild>
                                        <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted cursor-pointer transition-colors">
                                          <div className="flex items-center gap-3">
                                            {expandedGroups.includes(group.name) ? (
                                              <ChevronDownIcon className="h-4 w-4" />
                                            ) : (
                                              <ChevronRightIcon className="h-4 w-4" />
                                            )}
                                            <span className="font-medium">{group.name}</span>
                                          </div>
<div className="flex items-center gap-4 text-sm">
  <span className="text-muted-foreground">{group.count} postings</span>
  </div>
                                        </div>
                                      </CollapsibleTrigger>
                                      <CollapsibleContent>
                                        <div className="ml-7 mt-2 space-y-1">
                                          {group.jobs.slice(0, 5).map(job => (
                                            <div
                                              key={job.id}
                                              className={cn(
                                                'p-3 rounded-lg border cursor-pointer transition-colors hover:bg-muted/50',
                                                selectedJob?.id === job.id && 'bg-muted/50 border-primary'
                                              )}
                                              onClick={() => {
                                                setSelectedJob(job)
                                                setSidebarTab('details')
                                              }}
                                            >
                                              <div className="flex items-center justify-between">
                                                <div>
                                                  <p className="font-medium">{job.jobTitle}</p>
                                                  <p className="text-sm text-muted-foreground">{job.companyName}</p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                  {job.accountMatch && (
                                                    <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/30">
                                                      Matched
                                                    </Badge>
                                                  )}
                                                  <span className="text-sm text-muted-foreground">{job.keywordMatchScore}</span>
                                                </div>
                                              </div>
                                            </div>
                                          ))}
                                          {group.jobs.length > 5 && (
                                            <Button
                                              variant="ghost"
                                              size="sm"
                                              className="w-full text-muted-foreground bg-transparent"
                                              onClick={(e) => {
                                                e.stopPropagation()
                                                if (group.name !== 'No Persona Match') {
                                                  handleGroupClick(
                                                    group.name,
                                                    viewMode === 'group-industry' ? 'inferredIndustry' :
                                                    viewMode === 'group-category' ? 'inferredJobCategory' :
                                                    viewMode === 'group-seniority' ? 'inferredSeniority' :
                                                    'persona'
                                                  )
                                                }
                                              }}
                                            >
                                              View all {group.jobs.length} postings
                                            </Button>
                                          )}
                                        </div>
                                      </CollapsibleContent>
                                    </Collapsible>
                                  ))
                                )}
                              </div>
                            </ScrollArea>
                          )}
</div>
                      </div>
                      
                      {selectedJob && (
                        <>
                          {/* Details Panel */}
                          <div className="w-[400px] shrink-0 flex flex-col border-l">
                            <Tabs value={sidebarTab} onValueChange={(v) => setSidebarTab(v as 'details' | 'account')} className="h-full flex flex-col">
                              <div className="shrink-0 border-b px-4 flex items-center justify-between">
                                <TabsList className="h-12 justify-start bg-transparent p-0">
                                  <TabsTrigger value="details" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">
                                    Job Details
                                  </TabsTrigger>
                                  <TabsTrigger
                                    value="account"
                                    disabled={!selectedJob.accountMatch}
                                    className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
                                  >
                                    Account
                                  </TabsTrigger>
                                </TabsList>
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSelectedJob(null)}>
                                  <XIcon className="h-4 w-4" />
                                </Button>
                              </div>

                              <TabsContent value="details" className="flex-1 m-0 overflow-auto">
                                <div className="p-4 space-y-6">
                                  {/* Header */}
                                  <div>
                                    <h2 className="text-lg font-semibold text-balance">{selectedJob.jobTitle}</h2>
                                    <div className="flex items-center gap-2 mt-1 text-muted-foreground">
                                      <BuildingIcon className="h-4 w-4 shrink-0" />
                                      <span>{selectedJob.companyName}</span>
                                      {selectedJob.companyDomain && (
                                        <>
                                          <span>·</span>
                                          <GlobeIcon className="h-4 w-4 shrink-0" />
                                          <span>{selectedJob.companyDomain}</span>
                                        </>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2 mt-1 text-muted-foreground">
                                      <MapPinIcon className="h-4 w-4 shrink-0" />
                                      <span>{selectedJob.location}</span>
                                    </div>
                                  </div>

                                  {/* Badges */}
                                  <div className="flex flex-wrap gap-2">
                                    <Badge variant="secondary" className={getSeniorityColor(selectedJob.inferredSeniority)}>
                                      {selectedJob.inferredSeniority}
                                    </Badge>
                                    <Badge variant="secondary" className={getCategoryColor(selectedJob.inferredJobCategory)}>
                                      {selectedJob.inferredJobCategory}
                                    </Badge>
                                    <Badge variant="outline">{selectedJob.inferredIndustry}</Badge>
                                    {selectedJob.accountMatch && (
                                      <Badge className="bg-primary/10 text-primary border-primary/30">
                                        <CheckCircleIcon className="h-3 w-3 mr-1" />
                                        Account Matched
                                      </Badge>
                                    )}
                                  </div>

                                  {/* Personas Section */}
                                  {PERSONAS_CONFIGURED && (
                                    <div className="space-y-3">
                                      <h3 className="text-sm font-medium flex items-center gap-2">
                                        <TargetIcon className="h-4 w-4 text-primary" />
                                        Personas
                                      </h3>
                                      {selectedJob.matchedPersonas.length > 0 ? (
                                        <div className="space-y-2">
                                          {selectedJob.primaryPersona && (
                                            <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                                              <span className="text-sm font-medium">Primary: {selectedJob.primaryPersona}</span>
                                            </div>
                                          )}
                                          {selectedJob.matchedPersonas.filter(p => p.personaName !== selectedJob.primaryPersona).length > 0 && (
                                            <div className="space-y-1">
                                              <p className="text-xs text-muted-foreground">Also matches:</p>
                                              <div className="flex flex-wrap gap-1">
                                                {selectedJob.matchedPersonas
                                                  .filter(p => p.personaName !== selectedJob.primaryPersona)
                                                  .map(persona => (
                                                    <Badge key={persona.personaName} variant="outline" className="text-xs">
                                                      {persona.personaName}
                                                    </Badge>
                                                  ))}
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      ) : (
                                        <div className="p-3 rounded-lg bg-muted/50 text-center">
                                          <p className="text-sm text-muted-foreground">No matching personas found</p>
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  

                                  {/* Description */}
                                  <div className="space-y-2">
                                    <h3 className="text-sm font-medium">Description</h3>
                                    <p className="text-sm text-muted-foreground leading-relaxed">
                                      {selectedJob.jobDescriptionSnippet}
                                    </p>
                                  </div>

                                  {/* Source Link */}
                                  <div>
                                    <Button variant="outline" size="sm" asChild>
                                      <a href={selectedJob.sourceUrl} target="_blank" rel="noopener noreferrer">
                                        <ExternalLinkIcon className="h-4 w-4 mr-2" />
                                        View on {selectedJob.source}
                                      </a>
                                    </Button>
                                  </div>
                                </div>
                              </TabsContent>

                              <TabsContent value="account" className="flex-1 m-0 overflow-auto">
                                {selectedJob.accountMatch ? (
                                  <div className="p-4 space-y-6">
                                    {/* Account Header */}
                                    <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                                      <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                          <BuildingIcon className="h-5 w-5 text-primary" />
                                        </div>
                                        <div>
                                          <p className="font-medium">{selectedJob.matchedAccountName}</p>
                                          <p className="text-sm text-muted-foreground">{selectedJob.companyDomain}</p>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Leads */}
                                    <div className="space-y-3">
                                      <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-medium flex items-center gap-2">
                                          <UsersIcon className="h-4 w-4" />
                                          Associated Leads
                                        </h3>
                                        <span className="text-xs text-muted-foreground">{selectedJobLeads.length} contacts</span>
                                      </div>
                                      
                                      {selectedJobLeads.length > 0 ? (
                                        <div className="space-y-2">
                                          {selectedJobLeads.map(lead => {
                                            const isPersonaMatch = selectedJob.matchedPersonas.some(p => 
                                              lead.title.toLowerCase().includes(p.personaName.toLowerCase().split(' ')[0])
                                            )
                                            return (
                                              <div key={lead.id} className={cn(
                                                'p-3 rounded-lg border transition-colors',
                                                isPersonaMatch && 'bg-amber-50 border-amber-200'
                                              )}>
                                                <div className="flex items-start justify-between gap-2">
                                                  <div className="flex items-center gap-3">
                                                    <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center shrink-0">
                                                      <UserIcon className="h-4 w-4 text-muted-foreground" />
                                                    </div>
                                                    <div className="min-w-0">
                                                      <div className="flex items-center gap-2">
                                                        <p className="font-medium truncate">{lead.name}</p>
                                                        {isPersonaMatch && (
                                                          <Badge variant="outline" className="text-xs bg-amber-100 text-amber-800 border-amber-300 shrink-0">
                                                            Persona Match
                                                          </Badge>
                                                        )}
                                                      </div>
                                                      <p className="text-sm text-muted-foreground truncate">{lead.title}</p>
                                                    </div>
                                                  </div>
                                                </div>
                                                <div className="flex items-center gap-2 mt-3 ml-12">
                                                  <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => {
                                                      setSelectedLead(lead)
                                                      setIsLeadPackDialogOpen(true)
                                                    }}
                                                  >
                                                    <PlusIcon className="h-3 w-3 mr-1" />
                                                    Lead Pack
                                                  </Button>
                                                  <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => openAIMessageDialog(lead, selectedJob)}
                                                  >
                                                    <SparklesIcon className="h-3 w-3 mr-1" />
                                                    AI Message
                                                  </Button>
                                                </div>
                                              </div>
                                            )
                                          })}
                                        </div>
                                      ) : (
                                        <div className="p-6 text-center text-muted-foreground rounded-lg border border-dashed">
                                          <UsersIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                          <p className="text-sm">No leads found for this account</p>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex items-center justify-center h-full text-muted-foreground">
                                    <p>Account data not available</p>
                                  </div>
                                )}
                              </TabsContent>
                            </Tabs>
                          </div>
                        </>
                      )}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          </div>
        </main>
      </div>

      {/* Add to Lead Pack Dialog */}
      <Dialog open={isLeadPackDialogOpen} onOpenChange={setIsLeadPackDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add to Lead Pack</DialogTitle>
            <DialogDescription>
              Add {selectedLead?.name} to an existing lead pack or create a new one.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {isCreatingNewPack ? (
              <div className="space-y-2">
                <Label htmlFor="newPackName">New Lead Pack Name</Label>
                <Input
                  id="newPackName"
                  value={newPackName}
                  onChange={(e) => setNewPackName(e.target.value)}
                  placeholder="Enter lead pack name..."
                />
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => setIsCreatingNewPack(false)}
                  className="px-0"
                >
                  Back to existing packs
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="leadPack">Select Lead Pack</Label>
                <Select value={selectedLeadPack} onValueChange={setSelectedLeadPack}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a lead pack..." />
                  </SelectTrigger>
                  <SelectContent>
                    {mockLeadPacks.map(pack => (
                      <SelectItem key={pack.id} value={pack.id}>
                        {pack.name} ({pack.count} leads)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => setIsCreatingNewPack(true)}
                  className="px-0"
                >
                  <PlusIcon className="h-3 w-3 mr-1" />
                  Create New Lead Pack
                </Button>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsLeadPackDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddToLeadPack} disabled={!isCreatingNewPack && !selectedLeadPack}>
              {isCreatingNewPack ? 'Create & Add' : 'Add to Pack'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AI Message Dialog */}
      <Dialog open={isAIMessageDialogOpen} onOpenChange={setIsAIMessageDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>AI-Generated Message</DialogTitle>
            <DialogDescription>
              Personalized outreach for {selectedLead?.name} at {messageJobContext?.companyName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Channel Selector */}
            <div className="space-y-2">
              <Label>Channel</Label>
              <div className="flex gap-2">
                <Button
                  variant={selectedChannel === 'email' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleChannelChange('email')}
                >
                  <MailIcon className="h-4 w-4 mr-1" />
                  Email
                </Button>
                <Button
                  variant={selectedChannel === 'linkedin' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleChannelChange('linkedin')}
                >
                  <LinkedinIcon className="h-4 w-4 mr-1" />
                  LinkedIn
                </Button>
                <Button
                  variant={selectedChannel === 'sms' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleChannelChange('sms')}
                >
                  <MessageSquareIcon className="h-4 w-4 mr-1" />
                  SMS
                </Button>
                <Button
                  variant={selectedChannel === 'telesales' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleChannelChange('telesales')}
                >
                  <PhoneIcon className="h-4 w-4 mr-1" />
                  Telesales
                </Button>
              </div>
            </div>

            {/* Message Content */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="messageContent">Message</Label>
                <Button variant="ghost" size="sm" onClick={handleCopyMessage} className="bg-transparent">
                  <CopyIcon className="h-4 w-4 mr-1" />
                  Copy
                </Button>
              </div>
              <Textarea
                id="messageContent"
                value={aiMessageContent}
                onChange={(e) => setAIMessageContent(e.target.value)}
                rows={selectedChannel === 'telesales' ? 16 : 8}
                className="font-mono text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAIMessageDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSendAIMessage}>
              <SendIcon className="h-4 w-4 mr-2" />
              {selectedChannel === 'email' ? 'Send Email' :
               selectedChannel === 'linkedin' ? 'Send Message' :
               selectedChannel === 'sms' ? 'Send SMS' :
               'Copy Script'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
