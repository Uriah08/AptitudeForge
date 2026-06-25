// src/constants/topics.ts
import { Calculator, BookOpen, Newspaper, BarChart2 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type Topic = {
  icon: LucideIcon
  name: string
  desc: string
  available: boolean
  slug?: string
  color: string
}

export const topics: Topic[] = [
  {
    icon: Calculator,
    name: 'Arithmetic',
    desc: 'Speed drills on basic math operations',
    available: true,
    slug: 'arithmetic',
    color: 'blue',
  },
  {
    icon: BookOpen,
    name: 'Grammar',
    desc: 'English usage and sentence structure',
    available: false,
    color: 'purple',
  },
  {
    icon: Newspaper,
    name: 'Current events',
    desc: 'Recent news and Philippine affairs',
    available: false,
    color: 'green',
  },
  {
    icon: BarChart2,
    name: 'Data analysis',
    desc: 'Charts, tables, and interpretation',
    available: false,
    color: 'orange',
  },
]

export const iconColorMap: Record<string, string> = {
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  purple: 'bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
  green: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
  orange: 'bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
}