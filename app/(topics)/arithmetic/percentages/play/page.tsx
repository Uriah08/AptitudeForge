'use client'

import { useState, useEffect, useCallback, useRef, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Check, X, ArrowRight, RotateCcw, Trophy } from 'lucide-react'

// --- Types ---

type PercentQuestion = {
  mode: string
  prompt: string
  answer: string
  displayAnswer: string
  inputType: 'number' | 'percent'
  unit?: string // e.g. '%' or a currency/plain number hint
}

type Result = {
  prompt: string
  correct: boolean
  userAnswer: string
  correctAnswer: string
  time: number
}

// --- Math helpers ---

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/** Round to at most `dp` decimal places, strip trailing zeros */
function nice(n: number, dp = 2): string {
  return parseFloat(n.toFixed(dp)).toString()
}

/** Returns nice percent values by difficulty */
function randPercent(difficulty: string): number {
  if (difficulty === 'easy') {
    const easy = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80, 100]
    return easy[randInt(0, easy.length - 1)]
  }
  if (difficulty === 'medium') {
    const med = [5, 10, 12, 15, 18, 20, 22, 25, 30, 33, 35, 40, 45, 50, 60, 66, 70, 75, 80, 90]
    return med[randInt(0, med.length - 1)]
  }
  // hard — any integer 1–99
  return randInt(1, 99)
}

function randBase(difficulty: string): number {
  if (difficulty === 'easy') return randInt(1, 10) * 10           // 10–100
  if (difficulty === 'medium') return randInt(2, 20) * 5          // 10–100, step 5
  return randInt(10, 500)
}

// --- Generators ---

/** What is P% of N? */
function genFindPercent(difficulty: string): PercentQuestion {
  const pct = randPercent(difficulty)
  const base = randBase(difficulty)
  const result = nice((pct / 100) * base)
  return {
    mode: 'find_percent',
    prompt: `What is ${pct}% of ${base}?`,
    answer: result,
    displayAnswer: result,
    inputType: 'number',
  }
}

/** X is what percent of N? */
function genPercentOfTotal(difficulty: string): PercentQuestion {
  const pct = randPercent(difficulty)
  const base = randBase(difficulty)
  const part = parseFloat(nice((pct / 100) * base))
  const answer = nice(pct)
  return {
    mode: 'percent_of_total',
    prompt: `${part} is what % of ${base}?`,
    answer,
    displayAnswer: `${answer}%`,
    inputType: 'percent',
  }
}

/** X is P% of what? */
function genFindWhole(difficulty: string): PercentQuestion {
  const pct = randPercent(difficulty)
  const whole = randBase(difficulty)
  const part = parseFloat(nice((pct / 100) * whole))
  const answer = nice(whole)
  return {
    mode: 'find_whole',
    prompt: `${part} is ${pct}% of what number?`,
    answer,
    displayAnswer: answer,
    inputType: 'number',
  }
}

/** Percent change from A to B */
function genPercentChange(difficulty: string): PercentQuestion {
  const from = randBase(difficulty)
  // make a % that gives a clean-ish result
  const pct = randPercent(difficulty)
  const increase = Math.random() > 0.5
  const to = increase
    ? parseFloat(nice(from * (1 + pct / 100)))
    : parseFloat(nice(from * (1 - pct / 100)))
  const actual = parseFloat(nice(((to - from) / from) * 100))
  const sign = actual >= 0 ? '+' : ''
  return {
    mode: 'percent_change',
    prompt: `A value changed from ${from} to ${nice(to)}. What is the % change?`,
    answer: nice(actual),
    displayAnswer: `${sign}${nice(actual)}%`,
    inputType: 'percent',
  }
}

/** Increase N by P% */
function genIncrease(difficulty: string): PercentQuestion {
  const pct = randPercent(difficulty)
  const base = randBase(difficulty)
  const result = nice(base * (1 + pct / 100))
  return {
    mode: 'increase',
    prompt: `Increase ${base} by ${pct}%`,
    answer: result,
    displayAnswer: result,
    inputType: 'number',
  }
}

/** Decrease N by P% */
function genDecrease(difficulty: string): PercentQuestion {
  const pct = randPercent(difficulty)
  const base = randBase(difficulty)
  const result = nice(base * (1 - pct / 100))
  return {
    mode: 'decrease',
    prompt: `Decrease ${base} by ${pct}%`,
    answer: result,
    displayAnswer: result,
    inputType: 'number',
  }
}

/** Tip or discount on an amount */
function genTipDiscount(difficulty: string): PercentQuestion {
  const isTip = Math.random() > 0.5
  const pct = difficulty === 'easy'
    ? [10, 15, 20][randInt(0, 2)]
    : difficulty === 'medium'
    ? [10, 12, 15, 18, 20, 25][randInt(0, 5)]
    : randInt(5, 30)
  const amount = difficulty === 'easy'
    ? randInt(1, 10) * 100
    : difficulty === 'medium'
    ? randInt(2, 40) * 50
    : randInt(50, 2000)
  const extra = nice((pct / 100) * amount)
  if (isTip) {
    return {
      mode: 'tip_discount',
      prompt: `${pct}% tip on ₱${amount}. How much is the tip?`,
      answer: extra,
      displayAnswer: `₱${extra}`,
      inputType: 'number',
    }
  } else {
    const discounted = nice(amount - parseFloat(extra))
    return {
      mode: 'tip_discount',
      prompt: `${pct}% discount on ₱${amount}. What is the final price?`,
      answer: discounted,
      displayAnswer: `₱${discounted}`,
      inputType: 'number',
    }
  }
}

/** After P% off, price is X. Find original. */
function genReversePercent(difficulty: string): PercentQuestion {
  const pct = difficulty === 'easy'
    ? [10, 20, 25, 50][randInt(0, 3)]
    : difficulty === 'medium'
    ? [10, 15, 20, 25, 30, 40][randInt(0, 5)]
    : randInt(5, 60)
  const original = randBase(difficulty)
  const after = nice(original * (1 - pct / 100))
  const answer = nice(original)
  return {
    mode: 'reverse_percent',
    prompt: `After a ${pct}% discount, the price is ${after}. What was the original price?`,
    answer,
    displayAnswer: answer,
    inputType: 'number',
  }
}

const GENERATORS: Record<string, (d: string) => PercentQuestion> = {
  find_percent: genFindPercent,
  percent_of_total: genPercentOfTotal,
  find_whole: genFindWhole,
  percent_change: genPercentChange,
  increase: genIncrease,
  decrease: genDecrease,
  tip_discount: genTipDiscount,
  reverse_percent: genReversePercent,
}

function generateQuestion(modes: string[], difficulty: string): PercentQuestion {
  const mode = modes[Math.floor(Math.random() * modes.length)]
  return GENERATORS[mode]?.(difficulty) ?? genFindPercent(difficulty)
}

// --- Play content ---

function PlayContent() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const modes = (searchParams.get('modes') ?? 'find_percent').split(',')
  const count = parseInt(searchParams.get('count') ?? '10')
  const difficulty = searchParams.get('difficulty') ?? 'medium'
  const timerLimit = parseInt(searchParams.get('timer') ?? '0')

  const [questions] = useState<PercentQuestion[]>(() =>
    Array.from({ length: count }, () => generateQuestion(modes, difficulty))
  )

  const [index, setIndex] = useState(0)
  const [inputValue, setInputValue] = useState('')
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [results, setResults] = useState<Result[]>([])
  const [done, setDone] = useState(false)
  const [timeLeft, setTimeLeft] = useState(timerLimit)
  // eslint-disable-next-line react-hooks/purity
  const [questionStart, setQuestionStart] = useState(Date.now())
  const inputRef = useRef<HTMLInputElement>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const current = questions[index]

  /** Normalize user input and compare to answer */
  function checkAnswer(userRaw: string): boolean {
    const userVal = parseFloat(userRaw.replace(/[^0-9.\-]/g, ''))
    const correctVal = parseFloat(current.answer)
    if (isNaN(userVal) || isNaN(correctVal)) return false
    // Allow ±0.5% tolerance for rounding
    return Math.abs(userVal - correctVal) <= 0.5
  }

  function isAnswerComplete(): boolean {
    return inputValue.trim() !== '' && !isNaN(parseFloat(inputValue.replace(/[^0-9.\-]/g, '')))
  }

  const next = useCallback((skipped?: boolean) => {
    const elapsed = parseFloat(((Date.now() - questionStart) / 1000).toFixed(1))
    const userAns = skipped ? '' : inputValue.trim()
    const correct = !skipped && checkAnswer(userAns)

    const result: Result = {
      prompt: current.prompt,
      correct,
      userAnswer: skipped ? '—' : (userAns || '—'),
      correctAnswer: current.displayAnswer,
      time: elapsed,
    }

    setResults((prev) => [...prev, result])
    setFeedback(skipped ? 'wrong' : correct ? 'correct' : 'wrong')

    setTimeout(() => {
      if (index + 1 >= count) {
        setDone(true)
      } else {
        setIndex((i) => i + 1)
        setInputValue('')
        setFeedback(null)
        setTimeLeft(timerLimit)
        setQuestionStart(Date.now())
        inputRef.current?.focus()
      }
    }, 800)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputValue, current, index, count, questionStart, timerLimit])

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
    if (!isAnswerComplete() || feedback) return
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

  // --- Results screen ---
  if (done) {
    return (
      <div className="max-w-lg mx-auto py-10 px-2">
        <div className="text-center mb-8">
          <div className="inline-flex p-4 rounded-2xl bg-yellow-50 dark:bg-yellow-900/20 mb-4">
            <Trophy size={28} className="text-yellow-500" />
          </div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">Session complete</h1>
          <p className="text-sm text-gray-400 dark:text-gray-500">Here&apos;s how you did</p>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Correct', value: `${correctCount}/${count}` },
            { label: 'Accuracy', value: `${accuracy}%` },
            { label: 'Avg. time', value: `${avgTime}s` },
          ].map((s) => (
            <div key={s.label} className="bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl p-4 text-center">
              <p className="text-xl font-semibold text-gray-900 dark:text-white">{s.value}</p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5 uppercase tracking-widest">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-2xl overflow-hidden mb-6">
          <div className="px-5 py-3 border-b border-gray-100 dark:border-white/10">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest">Review</p>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-white/5 max-h-72 overflow-y-auto">
            {results.map((r, i) => (
              <div key={i} className="flex items-center justify-between px-5 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                    r.correct ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-red-50 dark:bg-red-900/20'
                  }`}>
                    {r.correct
                      ? <Check size={11} className="text-emerald-500" />
                      : <X size={11} className="text-red-400" />}
                  </div>
                  <span className="text-xs text-gray-700 dark:text-gray-300 truncate">{r.prompt}</span>
                </div>
                <div className="flex items-center gap-3 text-xs shrink-0 ml-2">
                  <span className={r.correct ? 'text-emerald-500' : 'text-red-400'}>{r.userAnswer}</span>
                  <span className="text-gray-400 dark:text-gray-500">→ {r.correctAnswer}</span>
                  <span className="text-gray-300 dark:text-gray-600">{r.time}s</span>
                </div>
              </div>
            ))}
          </div>
        </div>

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

  // --- Play screen ---
  const progress = (index / count) * 100
  const timerPct = timerLimit ? (timeLeft / timerLimit) * 100 : 100
  const timerColor = timeLeft <= 5 ? 'bg-red-400' : timeLeft <= 10 ? 'bg-yellow-400' : 'bg-blue-500'

  const modeLabel = current.mode.replace(/_/g, ' ')
  const isPercent = current.inputType === 'percent'
  const placeholder = isPercent ? '0' : '0'

  return (
    <div className="max-w-lg mx-auto py-10 px-2">

      {/* Progress */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-400 dark:text-gray-500">{index + 1} / {count}</span>
        {timerLimit > 0 && (
          <span className={`text-xs font-semibold tabular-nums ${timeLeft <= 5 ? 'text-red-400' : 'text-gray-400 dark:text-gray-500'}`}>
            {timeLeft}s
          </span>
        )}
      </div>

      <div className="w-full h-1 bg-gray-100 dark:bg-white/10 rounded-full mb-1">
        <div className="h-1 bg-blue-500 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      {timerLimit > 0 && (
        <div className="w-full h-0.5 bg-gray-100 dark:bg-white/10 rounded-full mb-8">
          <div className={`h-0.5 rounded-full transition-all duration-1000 ${timerColor}`} style={{ width: `${timerPct}%` }} />
        </div>
      )}
      {!timerLimit && <div className="mb-8" />}

      {/* Question card */}
      <div className={`bg-white dark:bg-white/5 border rounded-2xl p-8 mb-4 text-center transition-colors duration-150 ${
        feedback === 'correct'
          ? 'border-emerald-200 dark:border-emerald-500/30'
          : feedback === 'wrong'
          ? 'border-red-200 dark:border-red-500/30'
          : 'border-gray-100 dark:border-white/10'
      }`}>
        <p className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-5">
          {modeLabel}
        </p>

        <p className="text-xl font-semibold text-gray-900 dark:text-white leading-snug">
          {current.prompt}
        </p>

        {feedback && (
          <div className={`mt-4 text-sm font-medium ${feedback === 'correct' ? 'text-emerald-500' : 'text-red-400'}`}>
            {feedback === 'correct' ? '✓ Correct!' : `✗ Answer: ${current.displayAnswer}`}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="flex items-center gap-2 mb-3">
        <input
          ref={inputRef}
          type="number"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={!!feedback}
          placeholder={placeholder}
          className="flex-1 px-4 py-4 text-center text-lg font-semibold rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white placeholder:text-gray-300 dark:placeholder:text-gray-600 focus:outline-none focus:border-blue-300 dark:focus:border-blue-500/50 transition-colors disabled:opacity-50"
        />
        {isPercent && (
          <span className="text-2xl font-semibold text-gray-400 dark:text-gray-500 select-none pr-1">%</span>
        )}
      </div>

      <button
        onClick={handleSubmit}
        disabled={!isAnswerComplete() || !!feedback}
        className="w-full py-3.5 rounded-xl bg-blue-500 hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
      >
        Submit
      </button>

      {/* Mini stats */}
      <div className="flex justify-center gap-6 mt-6">
        <div className="text-center">
          <p className="text-base font-semibold text-gray-900 dark:text-white">{results.filter((r) => r.correct).length}</p>
          <p className="text-[10px] text-gray-400 uppercase tracking-widest">Correct</p>
        </div>
        <div className="text-center">
          <p className="text-base font-semibold text-gray-900 dark:text-white">{results.filter((r) => !r.correct).length}</p>
          <p className="text-[10px] text-gray-400 uppercase tracking-widest">Wrong</p>
        </div>
        <div className="text-center">
          <p className="text-base font-semibold text-gray-900 dark:text-white">
            {results.length > 0 ? Math.round((results.filter((r) => r.correct).length / results.length) * 100) : 0}%
          </p>
          <p className="text-[10px] text-gray-400 uppercase tracking-widest">Accuracy</p>
        </div>
      </div>

    </div>
  )
}

export default function PercentagesPlay() {
  return (
    <Suspense>
      <PlayContent />
    </Suspense>
  )
}