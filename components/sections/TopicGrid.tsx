import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { topics, iconColorMap } from '@/constants/topics'

export default function TopicGrid() {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-400 dark:text-gray-500 mb-4">
        Topics
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {topics.map((topic) => {
          const Icon = topic.icon
          const iconClass = iconColorMap[topic.color]

          const card = (
            <div
              className={`group flex items-start gap-4 p-4 rounded-xl border transition-all duration-150 ${
                topic.available
                  ? 'bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 hover:border-blue-300 dark:hover:border-blue-500/50 hover:shadow-sm cursor-pointer'
                  : 'bg-white/60 dark:bg-white/2 border-gray-100 dark:border-white/5 opacity-50 cursor-not-allowed'
              }`}
            >
              <div className={`mt-0.5 p-2.5 rounded-lg ${iconClass}`}>
                <Icon size={17} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-gray-800 dark:text-white">
                    {topic.name}
                  </p>
                  {!topic.available ? (
                    <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-white/5 px-2 py-0.5 rounded-full shrink-0">
                      Soon
                    </span>
                  ) : (
                    <ArrowRight
                      size={14}
                      className="text-gray-300 dark:text-gray-600 group-hover:text-blue-400 transition-colors shrink-0"
                    />
                  )}
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 font-light">
                  {topic.desc}
                </p>
              </div>
            </div>
          )

          return topic.available ? (
            <Link href={`/practice/${topic.slug}`} key={topic.name} className="block">
              {card}
            </Link>
          ) : (
            <div key={topic.name}>{card}</div>
          )
        })}
      </div>
    </div>
  )
}