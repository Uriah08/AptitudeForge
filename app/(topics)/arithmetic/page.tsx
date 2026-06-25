import { Calculator } from 'lucide-react'

export default function ArithmeticPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 mb-4">
        <Calculator size={28} className="text-blue-500" />
      </div>
      <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-2">
        Pick a topic to start
      </h2>
      <p className="text-sm text-gray-400 dark:text-gray-500 max-w-xs leading-relaxed">
        Choose any topic from the sidebar to begin your drill session.
      </p>
    </div>
  )
}