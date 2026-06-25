type Stat = {
  label: string
  value: string
}

const stats: Stat[] = [
  { label: 'Questions answered', value: '0' },
  { label: 'Accuracy rate', value: '—' },
  { label: 'Avg. speed', value: '—' },
]

export default function StatsRow() {
  return (
    <div className="grid grid-cols-3 gap-3 mt-12">
      {stats.map((s) => (
        <div
          key={s.label}
          className="bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-xl p-4"
        >
          <p className="text-[10px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">
            {s.label}
          </p>
          <p className="text-2xl font-semibold text-gray-900 dark:text-white">
            {s.value}
          </p>
        </div>
      ))}
    </div>
  )
}