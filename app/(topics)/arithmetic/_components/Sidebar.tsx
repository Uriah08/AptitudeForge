'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  Calculator,
  Hash,
  Percent,
  PieChart,
  TrendingUp,
  Sigma,
  ArrowLeft,
  ChevronRight,
  BookOpen,
  FlaskConical,
  FileText,
  Lightbulb,
  Dumbbell,
} from 'lucide-react'

// --- Sub-items per topic ---

type SubItem = {
  icon: React.ElementType
  label: string
  slug: string // appended to the topic href
}

const SUB_ITEMS: SubItem[] = [
  { icon: BookOpen,     label: 'Lessons',       slug: 'lessons'       },
  { icon: Lightbulb,   label: 'Examples',       slug: 'examples'      },
  { icon: FileText,    label: 'Formula sheet',  slug: 'formulas'      },
  { icon: Dumbbell,    label: 'Practice',       slug: 'practice'      },
  { icon: FlaskConical,label: 'Cheat sheet',    slug: 'cheat-sheet'   },
]

// --- Topic tree ---

const topics = [
  {
    group: 'Fundamentals',
    items: [
      { icon: Calculator, name: 'Basic operations', slug: 'basic-operations' },
      { icon: Hash,       name: 'Number series',    slug: 'number-series'    },
    ],
  },
  {
    group: 'Fractions & Decimals',
    items: [
      { icon: PieChart, name: 'Fractions', slug: 'fractions' },
      { icon: Sigma,    name: 'Decimals',  slug: 'decimals'  },
    ],
  },
  {
    group: 'Applied Math',
    items: [
      { icon: Percent,    name: 'Percentages',       slug: 'percentages'      },
      { icon: TrendingUp, name: 'Ratio & proportion', slug: 'ratio-proportion' },
    ],
  },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [openSlug, setOpenSlug] = useState<string | null>(null)

  function toggle(slug: string) {
    setOpenSlug((prev) => (prev === slug ? null : slug))
  }

  return (
    <aside className="w-60 shrink-0 border-r border-gray-100 dark:border-white/10 bg-white dark:bg-white/3 flex flex-col h-screen fixed top-0 left-0">

      {/* Top */}
      <div className="px-4 py-5 border-b border-gray-100 dark:border-white/10">
        <button
          onClick={() => router.push('/selection')}
          className="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors mb-4"
        >
          <ArrowLeft size={13} />
          Back to sections
        </button>

        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30">
            <Calculator size={16} className="text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">Arithmetic</p>
            <p className="text-[10px] text-gray-400 dark:text-gray-500">Math & numericals</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
        {topics.map((group) => (
          <div key={group.group}>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-600 px-2 mb-1.5">
              {group.group}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                const href = `/arithmetic/${item.slug}`
                const isTopicActive = pathname.startsWith(href)
                const isOpen = openSlug === item.slug

                return (
                  <div key={item.slug}>
                    {/* Topic row */}
                    <div
                      className={`group flex items-center gap-3 px-2 py-2 rounded-lg cursor-pointer transition-colors duration-100 ${
                        isTopicActive
                          ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                          : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
                      }`}
                      onClick={() => toggle(item.slug)}
                    >
                      <Icon size={15} className="shrink-0" />
                      <span className={`flex-1 text-xs ${isTopicActive ? 'font-medium' : ''}`}>
                        {item.name}
                      </span>
                      <ChevronRight
                        size={12}
                        className={`shrink-0 transition-transform duration-200 ${
                          isOpen
                            ? 'rotate-90 text-blue-400 dark:text-blue-500'
                            : 'text-gray-300 dark:text-gray-600'
                        }`}
                      />
                    </div>

                    {/* Accordion sub-items */}
                    <div
                      className={`overflow-hidden transition-all duration-200 ease-in-out ${
                        isOpen ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'
                      }`}
                    >
                      <div className="ml-3 mt-0.5 mb-1 pl-4 border-l border-gray-100 dark:border-white/10 space-y-0.5">
                        {SUB_ITEMS.map((sub) => {
                          const subHref = `${href}/${sub.slug}`
                          const subActive = pathname === subHref
                          const SubIcon = sub.icon

                          return (
                            <Link
                              key={sub.slug}
                              href={subHref}
                              className={`flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-xs transition-colors duration-100 ${
                                subActive
                                  ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium'
                                  : 'text-gray-400 dark:text-gray-500 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-gray-700 dark:hover:text-gray-300'
                              }`}
                            >
                              <SubIcon size={12} className="shrink-0" />
                              {sub.label}
                            </Link>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-4 py-4 border-t border-gray-100 dark:border-white/10">
        <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-3">
          <p className="text-[10px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">
            Session stats
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Correct', value: '0' },
              { label: 'Accuracy', value: '—' },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-base font-semibold text-gray-900 dark:text-white">{s.value}</p>
                <p className="text-[10px] text-gray-400 dark:text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  )
}