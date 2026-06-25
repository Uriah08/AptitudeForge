'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Calculator,
  BookOpen,
  Newspaper,
  BarChart2,
  ArrowLeft,
  ArrowRight,
  Lock,
} from 'lucide-react'

const exams = [
  {
    icon: Calculator,
    name: 'Arithmetic',
    desc: 'All math and numerical topics — basic operations, fractions, percentages, number series, and more.',
    slug: 'arithmetic',
    available: true,
    color: 'blue',
  },
  {
    icon: BookOpen,
    name: 'Grammar',
    desc: 'English usage, sentence correction, reading comprehension, and vocabulary.',
    slug: 'grammar',
    available: false,
    color: 'purple',
  },
  {
    icon: Newspaper,
    name: 'Current events',
    desc: 'Recent Philippine news, government, economy, and general knowledge.',
    slug: 'current-events',
    available: false,
    color: 'green',
  },
  {
    icon: BarChart2,
    name: 'Data analysis',
    desc: 'Charts, tables, logical reasoning, and data interpretation.',
    slug: 'data-analysis',
    available: false,
    color: 'orange',
  },
]

const colorMap: Record<string, { icon: string; border: string }> = {
  blue: {
    icon: 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
    border: 'hover:border-blue-300 dark:hover:border-blue-500/50',
  },
  purple: {
    icon: 'bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
    border: 'hover:border-purple-300 dark:hover:border-purple-500/50',
  },
  green: {
    icon: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
    border: 'hover:border-emerald-300 dark:hover:border-emerald-500/50',
  },
  orange: {
    icon: 'bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
    border: 'hover:border-orange-300 dark:hover:border-orange-500/50',
  },
}

export default function Selection() {
  const router = useRouter()

  return (
    <main className="min-h-screen bg-[#f9f9fb] dark:bg-[#0e0e11] transition-colors duration-300">
      <div className="max-w-2xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="flex items-center gap-3 mb-10">
          <button
            onClick={() => router.push('/')}
            className="p-2 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white leading-tight">
              What do you want to practice?
            </h1>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
              Each section has its own topics and drills
            </p>
          </div>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 gap-3">
          {exams.map((exam) => {
            const Icon = exam.icon
            const colors = colorMap[exam.color]

            const card = (
              <div
                className={`group flex items-center gap-5 p-5 rounded-2xl border bg-white dark:bg-white/5 transition-all duration-150 ${
                  exam.available
                    ? `border-gray-200 dark:border-white/10 ${colors.border} hover:shadow-sm cursor-pointer`
                    : 'border-gray-100 dark:border-white/5 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className={`p-3 rounded-xl shrink-0 ${colors.icon}`}>
                  <Icon size={22} />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                    {exam.name}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 leading-relaxed">
                    {exam.desc}
                  </p>
                </div>

                <div className="shrink-0">
                  {exam.available ? (
                    <ArrowRight
                      size={16}
                      className="text-gray-300 dark:text-gray-600 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors"
                    />
                  ) : (
                    <Lock size={14} className="text-gray-300 dark:text-gray-600" />
                  )}
                </div>
              </div>
            )

            return exam.available ? (
              <Link href={`/${exam.slug}`} key={exam.slug} className="block">
                {card}
              </Link>
            ) : (
              <div key={exam.name}>{card}</div>
            )
          })}
        </div>

        <p className="text-xs text-gray-400 dark:text-gray-600 mt-10 text-center">
          More sections coming soon.
        </p>
      </div>
    </main>
  )
}