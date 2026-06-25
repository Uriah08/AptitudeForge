'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Play, Clock, Hash, Shuffle, Plus, Minus, X, Divide } from 'lucide-react'

const OPERATIONS = [
  { label: 'Addition', symbol: '+', icon: Plus },
  { label: 'Subtraction', symbol: '-', icon: Minus },
  { label: 'Multiplication', symbol: '×', icon: X },
  { label: 'Division', symbol: '÷', icon: Divide },
]

export default function BasicOperationsConfig() {
  const router = useRouter()

  const [selectedOps, setSelectedOps] = useState<string[]>(['+', '-', '×', '÷'])
  const [questionCount, setQuestionCount] = useState(20)
  const [timerEnabled, setTimerEnabled] = useState(true)
  const [timePerQuestion, setTimePerQuestion] = useState(15)
  const [min, setMin] = useState(1)
  const [max, setMax] = useState(100)

  function toggleOp(symbol: string) {
    setSelectedOps((prev) =>
      prev.includes(symbol)
        ? prev.length === 1 ? prev : prev.filter((s) => s !== symbol)
        : [...prev, symbol]
    )
  }

  function handleStart() {
    const params = new URLSearchParams({
      ops: selectedOps.join(','),
      count: questionCount.toString(),
      timer: timerEnabled ? timePerQuestion.toString() : '0',
      min: min.toString(),
      max: max.toString(),
    })
    router.push(`/arithmetic/basic-operations/play?${params}`)
  }

  return (
    <div className="max-w-lg mx-auto py-10 px-2">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
          Basic operations
        </h1>
        <p className="text-sm text-gray-400 dark:text-gray-500">
          Configure your drill session before starting.
        </p>
      </div>

      <div className="space-y-4">

        {/* Operations */}
        <div className="bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl p-5">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-4">
            Operations
          </p>
          <div className="grid grid-cols-2 gap-2">
            {OPERATIONS.map((op) => {
              const Icon = op.icon
              const active = selectedOps.includes(op.symbol)
              return (
                <button
                  key={op.symbol}
                  onClick={() => toggleOp(op.symbol)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium transition-all duration-150 ${
                    active
                      ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-500/30 text-blue-600 dark:text-blue-400'
                      : 'bg-gray-50 dark:bg-white/3 border-gray-100 dark:border-white/5 text-gray-400 dark:text-gray-600'
                  }`}
                >
                  <Icon size={15} />
                  {op.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Number of questions */}
        <div className="bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Hash size={15} className="text-gray-400" />
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
                Questions
              </p>
            </div>
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              {questionCount}
            </span>
          </div>
          <input
            type="range"
            min={5}
            max={50}
            step={5}
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="w-full accent-blue-500"
          />
          <div className="flex justify-between mt-1">
            <span className="text-[10px] text-gray-400">5</span>
            <span className="text-[10px] text-gray-400">50</span>
          </div>
        </div>

        {/* Timer */}
        <div className="bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock size={15} className="text-gray-400" />
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
                Timer per question
              </p>
            </div>
            <button
              onClick={() => setTimerEnabled((v) => !v)}
              className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${
                timerEnabled ? 'bg-blue-500' : 'bg-gray-200 dark:bg-white/10'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${
                  timerEnabled ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {timerEnabled && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-400 dark:text-gray-500">Time limit</span>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {timePerQuestion}s
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={60}
                step={5}
                value={timePerQuestion}
                onChange={(e) => setTimePerQuestion(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between mt-1">
                <span className="text-[10px] text-gray-400">5s</span>
                <span className="text-[10px] text-gray-400">60s</span>
              </div>
            </div>
          )}
        </div>

        {/* Number range */}
        <div className="bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Shuffle size={15} className="text-gray-400" />
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
              Number range
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-gray-400 dark:text-gray-500 mb-1.5 block">
                Minimum
              </label>
              <input
                type="number"
                value={min}
                min={0}
                max={max - 1}
                onChange={(e) => setMin(Math.min(Number(e.target.value), max - 1))}
                className="w-full px-3 py-2 text-sm font-medium rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-gray-900 dark:text-white focus:outline-none focus:border-blue-300 dark:focus:border-blue-500/50 transition-colors"
              />
            </div>
            <div>
              <label className="text-[10px] text-gray-400 dark:text-gray-500 mb-1.5 block">
                Maximum
              </label>
              <input
                type="number"
                value={max}
                min={min + 1}
                onChange={(e) => setMax(Math.max(Number(e.target.value), min + 1))}
                className="w-full px-3 py-2 text-sm font-medium rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-gray-900 dark:text-white focus:outline-none focus:border-blue-300 dark:focus:border-blue-500/50 transition-colors"
              />
            </div>
          </div>
        </div>

      </div>

      {/* Start */}
      <button
        onClick={handleStart}
        disabled={selectedOps.length === 0}
        className="mt-6 w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold py-3.5 rounded-xl transition-colors duration-150"
      >
        <Play size={15} fill="white" />
        Start drill
      </button>

    </div>
  )
}