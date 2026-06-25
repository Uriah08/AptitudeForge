import Link from 'next/link'
import { Play } from 'lucide-react'
import HeroBadge from './HeroBadge'

export default function HeroSection() {
  return (
    <div>
      <HeroBadge />

      <h1 className="text-[42px] font-bold tracking-tight leading-[1.1] text-gray-900 dark:text-white mb-5">
        Practice smarter.<br />
        <span className="text-blue-500">Pass with confidence.</span>
      </h1>

      <p className="text-[15px] text-gray-500 dark:text-gray-400 leading-relaxed max-w-95 mb-10 font-light">
        Adaptive timed drills built for the BSP exam. Sharpen your speed, track accuracy, and zero in on your weak spots.
      </p>

      <div className="flex items-center gap-3">
        <Link
          href="/selection"
          className="inline-flex items-center gap-2.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-6 py-3 rounded-xl transition-colors duration-150 shadow-sm shadow-blue-200 dark:shadow-none"
        >
          <Play size={15} fill="white" />
          Start practicing
        </Link>
        <span className="text-xs text-gray-400 dark:text-gray-500">
          No account needed
        </span>
      </div>
    </div>
  )
}