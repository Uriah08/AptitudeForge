'use client'

import { useState, useEffect, useCallback, useRef, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Check, X, ArrowRight, RotateCcw, Trophy } from 'lucide-react'

type SeriesQuestion = {
  sequence: (number | null)[]
  answer: number
  missingIndex: number
  hint: string
}

type Result = {
  sequence: string
  correct: boolean
  userAnswer: string
  correctAnswer: number
  time: number
}

// --- Generators ---

function getPrimes(n: number): number[] {
  const primes: number[] = []
  let candidate = 2
  while (primes.length < n) {
    const isPrime = primes.every((p) => candidate % p !== 0)
    if (isPrime) primes.push(candidate)
    candidate++
  }
  return primes
}

function generateArithmetic(difficulty: string): SeriesQuestion {
  const stepRange = difficulty === 'easy' ? [2, 10] : difficulty === 'medium' ? [3, 20] : [5, 50]
  const startRange = difficulty === 'easy' ? [1, 20] : difficulty === 'medium' ? [1, 50] : [1, 100]
  const step = Math.floor(Math.random() * (stepRange[1] - stepRange[0] + 1)) + stepRange[0]
  const negative = difficulty !== 'easy' && Math.random() > 0.5
  const start = Math.floor(Math.random() * (startRange[1] - startRange[0] + 1)) + startRange[0]
  const length = difficulty === 'hard' ? 7 : 6
  const raw = Array.from({ length }, (_, i) => start + (negative ? -1 : 1) * step * i)
  const missingIndex = Math.floor(Math.random() * (length - 2)) + 1
  const sequence: (number | null)[] = raw.map((n, i) => (i === missingIndex ? null : n))
  return {
    sequence,
    answer: raw[missingIndex],
    missingIndex,
    hint: `${negative ? '−' : '+'}${step} each step`,
  }
}

function generateGeometric(difficulty: string): SeriesQuestion {
  const ratioOptions = difficulty === 'easy' ? [2, 3] : difficulty === 'medium' ? [2, 3, 4] : [2, 3, 4, 5]
  const ratio = ratioOptions[Math.floor(Math.random() * ratioOptions.length)]
  const divide = difficulty !== 'easy' && Math.random() > 0.6
  const start = divide
    ? ratio ** 5 * (Math.floor(Math.random() * 3) + 1)
    : Math.floor(Math.random() * 5) + 1
  const length = 6
  const raw = Array.from({ length }, (_, i) =>
    divide ? Math.round(start / ratio ** i) : start * ratio ** i
  )
  const missingIndex = Math.floor(Math.random() * (length - 2)) + 1
  const sequence: (number | null)[] = raw.map((n, i) => (i === missingIndex ? null : n))
  return {
    sequence,
    answer: raw[missingIndex],
    missingIndex,
    hint: divide ? `÷${ratio} each step` : `×${ratio} each step`,
  }
}

function generateFibonacci(difficulty: string): SeriesQuestion {
  const a = difficulty === 'easy' ? 1 : Math.floor(Math.random() * 5) + 1
  const b = difficulty === 'easy' ? 1 : Math.floor(Math.random() * 5) + 1
  const length = difficulty === 'hard' ? 8 : 7
  const raw: number[] = [a, b]
  for (let i = 2; i < length; i++) raw.push(raw[i - 1] + raw[i - 2])
  const missingIndex = Math.floor(Math.random() * (length - 2)) + 2
  const sequence: (number | null)[] = raw.map((n, i) => (i === missingIndex ? null : n))
  return {
    sequence,
    answer: raw[missingIndex],
    missingIndex,
    hint: 'each = sum of two before it',
  }
}

function generateSquare(difficulty: string): SeriesQuestion {
  const offset = difficulty === 'easy' ? 0 : difficulty === 'medium' ? Math.floor(Math.random() * 3) : Math.floor(Math.random() * 5)
  const start = Math.floor(Math.random() * 5) + 1
  const length = 6
  const raw = Array.from({ length }, (_, i) => (start + i) ** 2 + offset)
  const missingIndex = Math.floor(Math.random() * (length - 2)) + 1
  const sequence: (number | null)[] = raw.map((n, i) => (i === missingIndex ? null : n))
  return {
    sequence,
    answer: raw[missingIndex],
    missingIndex,
    hint: offset ? `n² + ${offset}` : 'perfect squares',
  }
}

function generateCube(difficulty: string): SeriesQuestion {
  const start = difficulty === 'easy' ? 1 : Math.floor(Math.random() * 3) + 1
  const length = 5
  const raw = Array.from({ length }, (_, i) => (start + i) ** 3)
  const missingIndex = Math.floor(Math.random() * (length - 2)) + 1
  const sequence: (number | null)[] = raw.map((n, i) => (i === missingIndex ? null : n))
  return {
    sequence,
    answer: raw[missingIndex],
    missingIndex,
    hint: 'perfect cubes',
  }
}

function generatePrime(difficulty: string): SeriesQuestion {
  const totalPrimes = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 20 : 30
  const allPrimes = getPrimes(totalPrimes)
  const startIdx = Math.floor(Math.random() * (allPrimes.length - 6))
  const raw = allPrimes.slice(startIdx, startIdx + 6)
  const missingIndex = Math.floor(Math.random() * (raw.length - 2)) + 1
  const sequence: (number | null)[] = raw.map((n, i) => (i === missingIndex ? null : n))
  return {
    sequence,
    answer: raw[missingIndex],
    missingIndex,
    hint: 'prime numbers',
  }
}

function generateAlternating(difficulty: string): SeriesQuestion {
  const ratioOptions = difficulty === 'easy' ? [2, 3] : difficulty === 'medium' ? [2, 3, 4] : [2, 3, 4, 5]
  const ratio = ratioOptions[Math.floor(Math.random() * ratioOptions.length)]
  const start = Math.floor(Math.random() * 10) + 1
  const length = difficulty === 'hard' ? 7 : 6
  const raw = Array.from({ length }, (_, i) => (i % 2 === 0 ? 1 : -1) * start * ratio ** i)
  const missingIndex = Math.floor(Math.random() * (length - 2)) + 1
  const sequence: (number | null)[] = raw.map((n, i) => (i === missingIndex ? null : n))
  return {
    sequence,
    answer: raw[missingIndex],
    missingIndex,
    hint: `alternating signs, ×${ratio} each step`,
  }
}

const GENERATORS: Record<string, (d: string) => SeriesQuestion> = {
  arithmetic: generateArithmetic,
  geometric: generateGeometric,
  alternating: generateAlternating,
  fibonacci: generateFibonacci,
  square: generateSquare,
  cube: generateCube,
  prime: generatePrime,
}

function generateQuestion(types: string[], difficulty: string): SeriesQuestion {
  const type = types[Math.floor(Math.random() * types.length)]
  return GENERATORS[type]?.(difficulty) ?? generateArithmetic(difficulty)
}

function PlayContent() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const types = (searchParams.get('types') ?? 'arithmetic').split(',')
  const count = parseInt(searchParams.get('count') ?? '10')
  const difficulty = searchParams.get('difficulty') ?? 'medium'
  const timerLimit = parseInt(searchParams.get('timer') ?? '0')

  const [questions] = useState<SeriesQuestion[]>(() =>
    Array.from({ length: count }, () => generateQuestion(types, difficulty))
  )

  const [index, setIndex] = useState(0)
  const [input, setInput] = useState('')
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [results, setResults] = useState<Result[]>([])
  const [done, setDone] = useState(false)
  const [timeLeft, setTimeLeft] = useState(timerLimit)
  // eslint-disable-next-line react-hooks/purity
  const [questionStart, setQuestionStart] = useState(Date.now())
  const inputRef = useRef<HTMLInputElement>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const current = questions[index]

  const next = useCallback((skipped?: boolean) => {
    const elapsed = parseFloat(((Date.now() - questionStart) / 1000).toFixed(1))
    const userAns = skipped ? '' : input
    const correct = !skipped && parseFloat(userAns) === current.answer

    const result: Result = {
      sequence: current.sequence
        .map((n, i) => (i === current.missingIndex ? `[${current.answer}]` : n))
        .join(', '),
      correct,
      userAnswer: skipped ? '—' : userAns,
      correctAnswer: current.answer,
      time: elapsed,
    }

    setResults((prev) => [...prev, result])
    setFeedback(skipped ? 'wrong' : correct ? 'correct' : 'wrong')

    setTimeout(() => {
      if (index + 1 >= count) {
        setDone(true)
      } else {
        setIndex((i) => i + 1)
        setInput('')
        setFeedback(null)
        setShowHint(false)
        setTimeLeft(timerLimit)
        setQuestionStart(Date.now())
        inputRef.current?.focus()
      }
    }, 800)
  }, [input, current, index, count, questionStart, timerLimit])

  useEffect(() => {
    if (!timerLimit || done || feedback) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (timeLeft <= 0) { next(true); return }
    timerRef.current = setTimeout(() => setTimeLeft((t) => t - 1), 1000)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [timeLeft, timerLimit, done, feedback, next])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTimeLeft(timerLimit)
    setQuestionStart(Date.now())
    inputRef.current?.focus()
  }, [index, timerLimit])

  function handleSubmit() {
    if (!input.trim() || feedback) return
    next()
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleSubmit()
  }

  const correctCount = results.filter((r) => r.correct).length
  const accuracy = results.length > 0 ? Math.round((correctCount / results.length) * 100) : 0
  const avgTime = results.length > 0
    ? (results.reduce((s, r) => s + r.time, 0) / results.length).toFixed(1)
    : '—'

  if (done) {
    return (
      <div className="max-w-lg mx-auto py-10 px-2">
        <div className="text-center mb-8">
          <div className="inline-flex p-4 rounded-2xl bg-yellow-50 dark:bg-yellow-900/20 mb-4">
            <Trophy size={28} className="text-yellow-500" />
          </div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
            Session complete
          </h1>
          <p className="text-sm text-gray-400 dark:text-gray-500">
            Here&apos;s how you did
          </p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Correct', value: `${correctCount}/${count}` },
            { label: 'Accuracy', value: `${accuracy}%` },
            { label: 'Avg. time', value: `${avgTime}s` },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl p-4 text-center"
            >
              <p className="text-xl font-semibold text-gray-900 dark:text-white">{s.value}</p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5 uppercase tracking-widest">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Review */}
        <div className="bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl overflow-hidden mb-6">
          <div className="px-5 py-3 border-b border-gray-100 dark:border-white/10">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
              Review
            </p>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-white/5 max-h-72 overflow-y-auto">
            {results.map((r, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                    r.correct
                      ? 'bg-emerald-50 dark:bg-emerald-900/20'
                      : 'bg-red-50 dark:bg-red-900/20'
                  }`}>
                    {r.correct
                      ? <Check size={11} className="text-emerald-500" />
                      : <X size={11} className="text-red-400" />
                    }
                  </div>
                  <span className="text-xs font-mono text-gray-700 dark:text-gray-300 truncate">
                    {r.sequence}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs shrink-0 ml-2">
                  <span className={r.correct ? 'text-emerald-500' : 'text-red-400'}>
                    {r.userAnswer}
                  </span>
                  <span className="text-gray-300 dark:text-gray-600">{r.time}s</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => router.back()}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-gray-200 dark:border-white/10 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
          >
            <RotateCcw size={14} />
            Reconfigure
          </button>
          <button
            onClick={() => window.location.reload()}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold transition-colors"
          >
            <ArrowRight size={14} />
            Play again
          </button>
        </div>
      </div>
    )
  }

  const progress = (index / count) * 100

  return (
    <div className="max-w-lg mx-auto py-10 px-2">

      {/* Progress */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-400 dark:text-gray-500">
          {index + 1} / {count}
        </span>
        {timerLimit > 0 && (
          <span className={`text-xs font-semibold tabular-nums ${
            timeLeft <= 5 ? 'text-red-400' : 'text-gray-400 dark:text-gray-500'
          }`}>
            {timeLeft}s
          </span>
        )}
      </div>

      <div className="w-full h-1 bg-gray-100 dark:bg-white/10 rounded-full mb-1">
        <div
          className="h-1 bg-blue-500 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {timerLimit > 0 && (
        <div className="w-full h-0.5 bg-gray-100 dark:bg-white/10 rounded-full mb-8">
          <div
            className={`h-0.5 rounded-full transition-all duration-1000 ${
              timeLeft <= 5 ? 'bg-red-400' : timeLeft <= 10 ? 'bg-yellow-400' : 'bg-blue-500'
            }`}
            style={{ width: `${timerLimit ? (timeLeft / timerLimit) * 100 : 100}%` }}
          />
        </div>
      )}

      {!timerLimit && <div className="mb-8" />}

      {/* Sequence card */}
      <div className={`bg-white dark:bg-white/5 border rounded-2xl p-8 mb-4 transition-colors duration-150 ${
        feedback === 'correct'
          ? 'border-emerald-200 dark:border-emerald-500/30'
          : feedback === 'wrong'
          ? 'border-red-200 dark:border-red-500/30'
          : 'border-gray-100 dark:border-white/10'
      }`}>
        {/* Sequence */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
          {current.sequence.map((n, i) => (
            <div key={i} className="flex items-center gap-2">
              {i > 0 && (
                <span className="text-gray-300 dark:text-gray-600 text-lg select-none">,</span>
              )}
              {n === null ? (
                <span className={`inline-flex items-center justify-center w-12 h-10 rounded-lg border-2 text-lg font-semibold transition-colors ${
                  feedback === 'correct'
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400'
                    : feedback === 'wrong'
                    ? 'border-red-400 bg-red-50 dark:bg-red-900/20 text-red-500'
                    : 'border-blue-300 dark:border-blue-500/50 bg-blue-50 dark:bg-blue-900/20 text-blue-500'
                }`}>
                  {feedback ? current.answer : '?'}
                </span>
              ) : (
                <span className="text-2xl font-semibold text-gray-900 dark:text-white tabular-nums">
                  {n}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Feedback */}
        {feedback && (
          <div className={`mt-4 text-sm font-medium text-center ${
            feedback === 'correct' ? 'text-emerald-500' : 'text-red-400'
          }`}>
            {feedback === 'correct' ? '✓ Correct!' : `✗ Answer: ${current.answer}`}
          </div>
        )}

        {/* Hint */}
        {!feedback && (
          <div className="mt-5 text-center">
            {showHint ? (
              <p className="text-xs text-blue-400 dark:text-blue-500 bg-blue-50 dark:bg-blue-900/20 rounded-lg px-3 py-1.5 inline-block">
                Hint: {current.hint}
              </p>
            ) : (
              <button
                onClick={() => setShowHint(true)}
                className="text-xs text-gray-300 dark:text-gray-600 hover:text-gray-400 dark:hover:text-gray-500 transition-colors"
              >
                Show hint
              </button>
            )}
          </div>
        )}
      </div>

      {/* Input */}
      <input
        ref={inputRef}
        type="number"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={!!feedback}
        placeholder="Missing number..."
        className="w-full px-4 py-4 text-center text-lg font-semibold rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white placeholder:text-gray-300 dark:placeholder:text-gray-600 focus:outline-none focus:border-blue-300 dark:focus:border-blue-500/50 transition-colors disabled:opacity-50 mb-3"
      />

      <button
        onClick={handleSubmit}
        disabled={!input.trim() || !!feedback}
        className="w-full py-3.5 rounded-xl bg-blue-500 hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
      >
        Submit
      </button>

      {/* Mini stats */}
      <div className="flex justify-center gap-6 mt-6">
        <div className="text-center">
          <p className="text-base font-semibold text-gray-900 dark:text-white">
            {results.filter((r) => r.correct).length}
          </p>
          <p className="text-[10px] text-gray-400 uppercase tracking-widest">Correct</p>
        </div>
        <div className="text-center">
          <p className="text-base font-semibold text-gray-900 dark:text-white">
            {results.filter((r) => !r.correct).length}
          </p>
          <p className="text-[10px] text-gray-400 uppercase tracking-widest">Wrong</p>
        </div>
        <div className="text-center">
          <p className="text-base font-semibold text-gray-900 dark:text-white">
            {results.length > 0
              ? Math.round((results.filter((r) => r.correct).length / results.length) * 100)
              : 0}%
          </p>
          <p className="text-[10px] text-gray-400 uppercase tracking-widest">Accuracy</p>
        </div>
      </div>
    </div>
  )
}

export default function NumberSeriesPlay() {
  return (
    <Suspense>
      <PlayContent />
    </Suspense>
  )
}