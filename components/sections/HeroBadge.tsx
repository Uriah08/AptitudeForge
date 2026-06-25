import { Landmark } from 'lucide-react'

export default function HeroBadge() {
  return (
    <div className="inline-flex items-center gap-2 text-[11px] font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 px-3 py-1.5 rounded-full mb-8">
      <Landmark size={11} />
      Bangko Sentral ng Pilipinas · Pre-Employment Exam
    </div>
  )
}