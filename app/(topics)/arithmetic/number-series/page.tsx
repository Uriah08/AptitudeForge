'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Play, Hash, BarChart2, Clock } from 'lucide-react'

const SERIES_TYPES = [
  { id: 'arithmetic', label: 'Arithmetic', description: '+/− constant step' },
  { id: 'geometric', label: 'Geometric', description: '×/÷ constant ratio' },
  { id: 'alternating', label: 'Alternating', description: 'sign flips each term' },
  { id: 'fibonacci', label: 'Fibonacci-style', description: 'each = sum of prior two' },
  { id: 'square', label: 'Perfect squares', description: '1, 4, 9, 16, 25…' },
  { id: 'cube', label: 'Perfect cubes', description: '1, 8, 27, 64…' },
  { id: 'prime', label: 'Primes', description: '2, 3, 5, 7, 11…' },
]

const DIFFICULTIES = [
  { label: 'Easy', value: 'easy' },
  { label: 'Medium', value: 'medium' },
  { label: 'Hard', value: 'hard' },
]

export default function NumberSeriesConfig() {
  const router = useRouter()

  const [selectedTypes, setSelectedTypes] = useState<string[]>(['arithmetic', 'geometric'])
  const [questionCount, setQuestionCount] = useState(10)
  const [difficulty, setDifficulty] = useState('medium')
  const [timerEnabled, setTimerEnabled] = useState(false)
  const [timePerQuestion, setTimePerQuestion] = useState(30)

  function toggleType(id: string) {
    setSelectedTypes((prev) =>
      prev.includes(id)
        ? prev.length === 1 ? prev : prev.filter((s) => s !== id)
        : [...prev, id]
    )
  }

  function handleStart() {
    const params = new URLSearchParams({
      types: selectedTypes.join(','),
      count: questionCount.toString(),
      difficulty,
      timer: timerEnabled ? timePerQuestion.toString() : '0',
    })
    router.push(`/arithmetic/number-series/play?${params}`)
  }

  return (
    <div className="max-w-lg mx-auto py-10 px-2">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
          Number series
        </h1>
        <p className="text-sm text-gray-400 dark:text-gray-500">
          Spot the pattern. Fill in the missing number.
        </p>
      </div>

      <div className="space-y-4">

        {/* Series types */}
        <div className="bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl p-5">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-4">
            Series types
          </p>
          <div className="grid grid-cols-2 gap-2">
            {SERIES_TYPES.map((type) => {
              const active = selectedTypes.includes(type.id)
              return (
                <button
                  key={type.id}
                  onClick={() => toggleType(type.id)}
                  className={`flex flex-col items-start px-4 py-3 rounded-xl border text-left transition-all duration-150 ${
                    active
                      ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-500/30'
                      : 'bg-gray-50 dark:bg-white/3 border-gray-100 dark:border-white/5'
                  }`}
                >
                  <span className={`text-sm font-medium ${
                    active ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 dark:text-gray-600'
                  }`}>
                    {type.label}
                  </span>
                  <span className={`text-[10px] mt-0.5 ${
                    active ? 'text-blue-400 dark:text-blue-500' : 'text-gray-300 dark:text-gray-700'
                  }`}>
                    {type.description}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Difficulty */}
        <div className="bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 size={15} className="text-gray-400" />
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
              Difficulty
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.value}
                onClick={() => setDifficulty(d.value)}
                className={`py-2.5 rounded-xl border text-sm font-medium transition-all duration-150 ${
                  difficulty === d.value
                    ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-500/30 text-blue-600 dark:text-blue-400'
                    : 'bg-gray-50 dark:bg-white/3 border-gray-100 dark:border-white/5 text-gray-400 dark:text-gray-600'
                }`}
              >
                {d.label}
              </button>
            ))}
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
            max={30}
            step={5}
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="w-full accent-blue-500"
          />
          <div className="flex justify-between mt-1">
            <span className="text-[10px] text-gray-400">5</span>
            <span className="text-[10px] text-gray-400">30</span>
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
                min={10}
                max={90}
                step={5}
                value={timePerQuestion}
                onChange={(e) => setTimePerQuestion(Number(e.target.value))}
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between mt-1">
                <span className="text-[10px] text-gray-400">10s</span>
                <span className="text-[10px] text-gray-400">90s</span>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Start */}
      <button
        onClick={handleStart}
        disabled={selectedTypes.length === 0}
        className="mt-6 w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold py-3.5 rounded-xl transition-colors duration-150"
      >
        <Play size={15} fill="white" />
        Start drill
      </button>

    </div>
  )
}