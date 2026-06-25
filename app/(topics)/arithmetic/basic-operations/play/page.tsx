'use client'

import { useState, useEffect, useCallback, useRef, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Check, X, ArrowRight, RotateCcw, Trophy } from 'lucide-react'

type Question = {
  a: number
  b: number
  op: string
  answer: number
  display: string
}

type Result = {
  question: string
  correct: boolean
  userAnswer: string
  correctAnswer: number
  time: number
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}

function generateQuestion(ops: string[], min: number, max: number): Question {
  const op = ops[Math.floor(Math.random() * ops.length)]
  let a = Math.floor(Math.random() * (max - min + 1)) + min
  let b = Math.floor(Math.random() * (max - min + 1)) + min
  let answer: number

  if (op === '÷') {
    answer = Math.floor(Math.random() * (max - min + 1)) + min
    b = Math.floor(Math.random() * 19) + 1
    a = answer * b
  } else if (op === '-') {
    if (a < b) [a, b] = [b, a]
    answer = a - b
  } else if (op === '×') {
    b = Math.floor(Math.random() * 19) + 1
    answer = a * b
  } else {
    answer = a + b
  }

  return { a, b, op, answer, display: `${a} ${op} ${b}` }
}

function PlayContent() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const ops = (searchParams.get('ops') ?? '+').split(',')
  const count = parseInt(searchParams.get('count') ?? '20')
  const timerLimit = parseInt(searchParams.get('timer') ?? '0')
  const min = parseInt(searchParams.get('min') ?? '1')
  const max = parseInt(searchParams.get('max') ?? '100')

  const [questions] = useState<Question[]>(() =>
    Array.from({ length: count }, () => generateQuestion(ops, min, max))
  )

  const [index, setIndex] = useState(0)
  const [input, setInput] = useState('')
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [results, setResults] = useState<Result[]>([])
  const [done, setDone] = useState(false)
  const [timeLeft, setTimeLeft] = useState(timerLimit)
  // eslint-disable-next-line react-hooks/purity
  const [questionStart, setQuestionStart] = useState(Date.now())
  const inputRef = useRef<HTMLInputElement>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const current = questions[index]

  const next = useCallback((forced?: boolean, forcedInput?: string) => {
    const elapsed = parseFloat(((Date.now() - questionStart) / 1000).toFixed(1))
    const userAns = forcedInput ?? input
    const correct = parseFloat(userAns) === current.answer

    const result: Result = {
      question: current.display,
      correct: forced ? false : correct,
      userAnswer: forced ? '—' : userAns,
      correctAnswer: current.answer,
      time: elapsed,
    }

    const newResults = [...results, result]
    setResults(newResults)
    setFeedback(forced ? 'wrong' : correct ? 'correct' : 'wrong')

    setTimeout(() => {
      if (index + 1 >= count) {
        setDone(true)
      } else {
        setIndex((i) => i + 1)
        setInput('')
        setFeedback(null)
        setTimeLeft(timerLimit)
        setQuestionStart(Date.now())
        inputRef.current?.focus()
      }
    }, 800)
  }, [input, current, results, index, count, questionStart, timerLimit])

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

  // Results screen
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
                <div className="flex items-center gap-3">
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
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                    {r.question} = {r.correctAnswer}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs">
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

  // Play screen
  const progress = (index / count) * 100
  const timerPct = timerLimit ? (timeLeft / timerLimit) * 100 : 100
  const timerColor = timeLeft <= 5 ? 'bg-red-400' : timeLeft <= 10 ? 'bg-yellow-400' : 'bg-blue-500'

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
            className={`h-0.5 rounded-full transition-all duration-1000 ${timerColor}`}
            style={{ width: `${timerPct}%` }}
          />
        </div>
      )}

      {!timerLimit && <div className="mb-8" />}

      {/* Question */}
      <div className={`bg-white dark:bg-white/5 border rounded-2xl p-8 mb-4 text-center transition-colors duration-150 ${
        feedback === 'correct'
          ? 'border-emerald-200 dark:border-emerald-500/30'
          : feedback === 'wrong'
          ? 'border-red-200 dark:border-red-500/30'
          : 'border-gray-100 dark:border-white/10'
      }`}>
        <p className="text-4xl font-semibold text-gray-900 dark:text-white tracking-tight">
          {current.display} = ?
        </p>

        {feedback && (
          <div className={`mt-4 text-sm font-medium ${
            feedback === 'correct' ? 'text-emerald-500' : 'text-red-400'
          }`}>
            {feedback === 'correct' ? '✓ Correct!' : `✗ Answer: ${current.answer}`}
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
        placeholder="Your answer..."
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

export default function PlayPage() {
  return (
    <Suspense>
      <PlayContent />
    </Suspense>
  )
}