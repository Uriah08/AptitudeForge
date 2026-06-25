/* eslint-disable react-hooks/static-components */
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
  ListOrdered,
  RefreshCcw,
  SplitSquareHorizontal,
  BarChart2,
  Layers,
  Repeat,
  ArrowRightLeft,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Menu,
} from 'lucide-react'
import { useSidebar } from '@/contexts/SidebarContext'

// --- Types ---

type SubItem = {
  icon: React.ElementType
  label: string
  slug: string
}

type TopicItem = {
  icon: React.ElementType
  name: string
  slug: string
  subItems: SubItem[]
}

type TopicGroup = {
  group: string
  items: TopicItem[]
}

// --- Topic tree with per-topic sub-items ---

const topics: TopicGroup[] = [
  {
    group: 'Fundamentals',
    items: [
      {
        icon: Calculator,
        name: 'Basic operations',
        slug: 'basic-operations',
        subItems: [
          { icon: BookOpen,  label: 'Lessons',     slug: 'lessons'     },
          { icon: Lightbulb, label: 'Examples',    slug: 'examples'    },
          { icon: Dumbbell,  label: 'Practice',    slug: 'practice'    },
          { icon: FileText,  label: 'Cheat sheet', slug: 'cheat-sheet' },
        ],
      },
      {
        icon: Hash,
        name: 'Number series',
        slug: 'number-series',
        subItems: [
          { icon: BookOpen,    label: 'Lessons',       slug: 'lessons'       },
          { icon: ListOrdered, label: 'Patterns',      slug: 'patterns'      },
          { icon: Dumbbell,    label: 'Practice',      slug: 'practice'      },
          { icon: RefreshCcw,  label: 'Missing terms', slug: 'missing-terms' },
        ],
      },
    ],
  },
  {
    group: 'Fractions & Decimals',
    items: [
      {
        icon: PieChart,
        name: 'Fractions',
        slug: 'fractions',
        subItems: [
          { icon: BookOpen,              label: 'Lessons',       slug: 'lessons'     },
          { icon: SplitSquareHorizontal, label: 'Simplifying',   slug: 'simplifying' },
          { icon: ArrowRightLeft,        label: 'Comparing',     slug: 'comparing'   },
          { icon: Dumbbell,              label: 'Practice',      slug: 'practice'    },
          { icon: FileText,              label: 'Formula sheet', slug: 'formulas'    },
        ],
      },
      {
        icon: Sigma,
        name: 'Decimals',
        slug: 'decimals',
        subItems: [
          { icon: BookOpen,    label: 'Lessons',      slug: 'lessons'      },
          { icon: Repeat,      label: 'Rounding',     slug: 'rounding'     },
          { icon: Layers,      label: 'Place values', slug: 'place-values' },
          { icon: Dumbbell,    label: 'Practice',     slug: 'practice'     },
          { icon: FlaskConical,label: 'Cheat sheet',  slug: 'cheat-sheet'  },
        ],
      },
    ],
  },
  {
    group: 'Applied Math',
    items: [
      {
        icon: Percent,
        name: 'Percentages',
        slug: 'percentages',
        subItems: [
          { icon: BookOpen,  label: 'Lessons',       slug: 'lessons'       },
          { icon: Lightbulb, label: 'Examples',      slug: 'examples'      },
          { icon: BarChart2, label: 'Word problems', slug: 'word-problems' },
          { icon: Dumbbell,  label: 'Practice',      slug: 'practice'      },
          { icon: FileText,  label: 'Formula sheet', slug: 'formulas'      },
        ],
      },
      {
        icon: TrendingUp,
        name: 'Ratio & proportion',
        slug: 'ratio-proportion',
        subItems: [
          { icon: BookOpen,       label: 'Lessons',       slug: 'lessons'       },
          { icon: ArrowRightLeft, label: 'Direct ratio',  slug: 'direct-ratio'  },
          { icon: Repeat,         label: 'Inverse ratio', slug: 'inverse-ratio' },
          { icon: Dumbbell,       label: 'Practice',      slug: 'practice'      },
          { icon: FlaskConical,   label: 'Cheat sheet',   slug: 'cheat-sheet'   },
        ],
      },
    ],
  },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [openSlug, setOpenSlug] = useState<string | null>(null)
  const { sidebarState, setSidebarState } = useSidebar()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [hoveredItem, setHoveredItem] = useState<{
    item: TopicItem
    top: number
  } | null>(null)

  function toggleAccordion(e: React.MouseEvent, slug: string) {
    e.preventDefault()
    e.stopPropagation()
    if (sidebarState === 'slim') return
    setOpenSlug((prev) => (prev === slug ? null : slug))
  }

  function cycleState() {
    setSidebarState((prev) => {
      if (prev === 'full') return 'slim'
      if (prev === 'slim') return 'hidden'
      return 'full'
    })
  }

  const isFull   = sidebarState === 'full'
  const isSlim   = sidebarState === 'slim'
  const isHidden = sidebarState === 'hidden'

  function SidebarContent({ mobile = false }: { mobile?: boolean }) {
    return (
      <>
        {/* Top */}
        <div className={`border-b border-gray-100 dark:border-white/10 ${isFull || mobile ? 'px-4 py-5' : 'px-2 py-4'}`}>
          <div className={`flex items-center ${isFull || mobile ? 'justify-between mb-4' : 'justify-center mb-3'}`}>
            {(isFull || mobile) && (
              <button
                onClick={() => router.push('/selection')}
                className="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
              >
                <ArrowLeft size={13} />
                Back
              </button>
            )}
            {!mobile && (
              <button
                onClick={cycleState}
                title={isFull ? 'Collapse sidebar' : isSlim ? 'Hide sidebar' : 'Show sidebar'}
                className="p-1 rounded-lg text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
              >
                {isFull ? <PanelLeftClose size={14} /> : <PanelLeftOpen size={14} />}
              </button>
            )}
            {mobile && (
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1 rounded-lg text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors ml-auto"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Brand */}
          <div className={`flex items-center ${isFull || mobile ? 'gap-2.5' : 'justify-center'}`}>
            <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 shrink-0">
              <Calculator size={16} className="text-blue-600 dark:text-blue-400" />
            </div>
            {(isFull || mobile) && (
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">Arithmetic</p>
                <p className="text-[10px] text-gray-400 dark:text-gray-500">Math & numericals</p>
              </div>
            )}
          </div>
        </div>

        {/* Nav */}
        <nav className={`flex-1 overflow-y-auto py-4 space-y-5 ${isFull || mobile ? 'px-3' : 'px-2'}`}>
          {topics.map((group) => (
            <div key={group.group}>
              {(isFull || mobile) && (
                <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-600 px-2 mb-1.5">
                  {group.group}
                </p>
              )}
              {isSlim && !mobile && <div className="border-t border-gray-100 dark:border-white/10 mb-2" />}

              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const href = `/arithmetic/${item.slug}`
                  const isTopicActive = pathname.startsWith(href)
                  const isOpen = openSlug === item.slug

                  return (
                    <div
                      key={item.slug}
                      className="relative"
                      onMouseEnter={(e) => {
                        if (!isSlim || mobile) return
                        const rect = e.currentTarget.getBoundingClientRect()
                        setHoveredItem({ item, top: rect.top })
                      }}
                      onMouseLeave={(e) => {
                        if (!isSlim || mobile) return
                        // Suppress close if moving into the flyout
                        const related = e.relatedTarget as Element | null
                        if (related?.closest?.('[data-flyout]')) return
                        setHoveredItem(null)
                      }}
                    >
                      {/* Topic row */}
                      <div
                        title={isSlim && !mobile ? item.name : undefined}
                        className={`group flex items-center rounded-lg cursor-pointer transition-colors duration-100 ${
                          isSlim && !mobile ? 'justify-center px-0 py-2' : 'gap-3 px-2 py-2'
                        } ${
                          isTopicActive
                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                            : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
                        }`}
                        onClick={() => router.push(href)}
                      >
                        <Icon size={15} className="shrink-0" />

                        {(isFull || mobile) && (
                          <>
                            <span className={`flex-1 text-xs ${isTopicActive ? 'font-medium' : ''}`}>
                              {item.name}
                            </span>
                            <button
                              onClick={(e) => toggleAccordion(e, item.slug)}
                              className="p-0.5 rounded hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                              aria-label={isOpen ? 'Collapse' : 'Expand'}
                            >
                              <ChevronRight
                                size={12}
                                className={`shrink-0 transition-transform duration-200 ${
                                  isOpen
                                    ? 'rotate-90 text-blue-400 dark:text-blue-500'
                                    : 'text-gray-300 dark:text-gray-600'
                                }`}
                              />
                            </button>
                          </>
                        )}
                      </div>

                      {/* Accordion — only in full / mobile */}
                      {(isFull || mobile) && (
                        <div
                          className={`overflow-hidden transition-all duration-200 ease-in-out ${
                            isOpen ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'
                          }`}
                        >
                          <div className="ml-3 mt-0.5 mb-1 pl-4 border-l border-gray-100 dark:border-white/10 space-y-0.5">
                            {item.subItems.map((sub) => {
                              const subHref = `${href}/${sub.slug}`
                              const subActive = pathname === subHref
                              const SubIcon = sub.icon
                              return (
                                <Link
                                  key={sub.slug}
                                  href={subHref}
                                  onClick={() => mobile && setMobileOpen(false)}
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
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Slim flyout — rendered outside item divs to prevent mouseLeave flicker */}
        {isSlim && !mobile && hoveredItem && (
          <div
            data-flyout
            className="fixed left-14 z-9999 w-48"
            style={{ top: hoveredItem.top }}
            onMouseEnter={() => setHoveredItem(hoveredItem)}
            onMouseLeave={() => setHoveredItem(null)}
          >
            <div className="absolute -left-2 top-0 h-full w-2" />

            <div className="ml-1.5 rounded-r-xl rounded-b-xl bg-white dark:bg-[#111113] border border-gray-200/80 dark:border-white/8 shadow-xl shadow-black/10 dark:shadow-black/40 overflow-hidden">
              {/* Header */}
              <div className="flex items-center gap-2 px-3 py-2.5 border-b border-gray-100 dark:border-white/6">
                <div className="shrink-0 text-blue-500 dark:text-blue-400">
                  <hoveredItem.item.icon size={13} />
                </div>
                <span className="text-[11px] font-semibold tracking-wide text-gray-900 dark:text-white">
                  {hoveredItem.item.name}
                </span>
              </div>

              {/* Items */}
              <div className="p-1">
                {hoveredItem.item.subItems.map((sub) => {
                  const SubIcon = sub.icon
                  const subHref = `/arithmetic/${hoveredItem.item.slug}/${sub.slug}`
                  const isActive = pathname === subHref
                  return (
                    <Link
                      key={sub.slug}
                      href={subHref}
                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] transition-colors duration-100 ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium'
                          : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      <SubIcon size={11} className="shrink-0 opacity-70" />
                      {sub.label}
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* Bottom stats — only in full / mobile */}
        {(isFull || mobile) && (
          <div className="px-4 py-4 border-t border-gray-100 dark:border-white/10">
            <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-3">
              <p className="text-[10px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">
                Session stats
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[{ label: 'Correct', value: '0' }, { label: 'Accuracy', value: '—' }].map((s) => (
                  <div key={s.label}>
                    <p className="text-base font-semibold text-gray-900 dark:text-white">{s.value}</p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Slim bottom — show icon for stats */}
        {isSlim && !mobile && (
          <div className="px-2 py-4 border-t border-gray-100 dark:border-white/10 flex justify-center">
            <div title="Session stats" className="p-2 rounded-lg text-gray-400 dark:text-gray-500">
              <BarChart2 size={15} />
            </div>
          </div>
        )}
      </>
    )
  }

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-white dark:bg-white/10 border border-gray-100 dark:border-white/10 text-gray-500 dark:text-gray-400 shadow-sm"
        aria-label="Open menu"
      >
        <Menu size={16} />
      </button>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`md:hidden fixed top-0 left-0 z-50 h-screen w-64 bg-white dark:bg-[#0e0e11] border-r border-gray-100 dark:border-white/10 flex flex-col transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent mobile />
      </aside>

      {/* Desktop sidebar */}
      <aside
        className={`hidden md:flex flex-col fixed top-0 left-0 h-screen border-r border-gray-100 dark:border-white/10 bg-white dark:bg-white/3 transition-all duration-300 ease-in-out z-30 ${
          isHidden ? '-translate-x-full opacity-0 pointer-events-none'
          : isSlim  ? 'w-14'
          :            'w-60'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Restore button — visible only when desktop sidebar is hidden */}
      {isHidden && (
        <button
          onClick={() => setSidebarState('full')}
          title="Show sidebar"
          className="hidden md:flex fixed top-4 left-4 z-40 p-2 rounded-lg bg-white dark:bg-white/10 border border-gray-100 dark:border-white/10 text-gray-500 dark:text-gray-400 shadow-sm hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <PanelLeftOpen size={15} />
        </button>
      )}
    </>
  )
}