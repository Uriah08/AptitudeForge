'use client'

import { useState, useEffect, useCallback, useRef, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Check, X, ArrowRight, RotateCcw, Trophy } from 'lucide-react'

// --- Types ---

type RatioQuestion = {
  mode: string
  prompt: string
  answer: string
  displayAnswer: string
  inputType: 'number' | 'ratio' // 'ratio' = "a:b" string, 'number' = numeric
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

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}

function simplify(a: number, b: number): [number, number] {
  const g = gcd(a, b)
  return [a / g, b / g]
}

/** Nice number stringifier */
function nice(n: number, dp = 2): string {
  return parseFloat(n.toFixed(dp)).toString()
}

function randBase(difficulty: string): number {
  if (difficulty === 'easy') return randInt(1, 8) * 10
  if (difficulty === 'medium') return randInt(2, 20) * 5
  return randInt(15, 300)
}

/** Returns a pair [a, b] suitable for ratio work */
function randRatioPair(difficulty: string): [number, number] {
  if (difficulty === 'easy') {
    const pairs: [number, number][] = [
      [1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [2, 5], [3, 5], [1, 5],
    ]
    return pairs[randInt(0, pairs.length - 1)]
  }
  if (difficulty === 'medium') {
    const pairs: [number, number][] = [
      [2, 3], [3, 4], [3, 5], [4, 5], [2, 7], [3, 7], [5, 6], [4, 7],
      [5, 8], [3, 8], [2, 9], [5, 9],
    ]
    return pairs[randInt(0, pairs.length - 1)]
  }
  // hard — any coprime pair
  const a = randInt(2, 12)
  let b = randInt(2, 12)
  while (b === a || gcd(a, b) !== 1) b = randInt(2, 12)
  return [a, b]
}

function randMultiplier(difficulty: string): number {
  if (difficulty === 'easy') return randInt(2, 5)
  if (difficulty === 'medium') return randInt(2, 10)
  return randInt(2, 20)
}

// --- Generators ---

/** Simplify ratio: 12:8 → 3:2 */
function genSimplifyRatio(difficulty: string): RatioQuestion {
  const [sa, sb] = randRatioPair(difficulty)
  const k = randMultiplier(difficulty)
  const a = sa * k
  const b = sb * k
  return {
    mode: 'simplify_ratio',
    prompt: `Simplify the ratio ${a}:${b}`,
    answer: `${sa}:${sb}`,
    displayAnswer: `${sa}:${sb}`,
    inputType: 'ratio',
  }
}

/** Missing term: 3:4 = ?:20 or 3:4 = 12:? */
function genMissingTerm(difficulty: string): RatioQuestion {
  const [sa, sb] = randRatioPair(difficulty)
  const k = randMultiplier(difficulty)
  const a = sa * k
  const b = sb * k
  const missingFirst = Math.random() > 0.5
  if (missingFirst) {
    return {
      mode: 'missing_term',
      prompt: `${sa}:${sb} = ?:${b}`,
      answer: `${a}`,
      displayAnswer: `${a}`,
      inputType: 'number',
    }
  } else {
    return {
      mode: 'missing_term',
      prompt: `${sa}:${sb} = ${a}:?`,
      answer: `${b}`,
      displayAnswer: `${b}`,
      inputType: 'number',
    }
  }
}

/** Divide quantity in a:b */
function genDivideQuantity(difficulty: string): RatioQuestion {
  const [sa, sb] = randRatioPair(difficulty)
  // Total must be divisible by sa+sb
  const parts = sa + sb
  const unit = difficulty === 'easy'
    ? randInt(1, 8) * 10
    : difficulty === 'medium'
    ? randInt(2, 20) * 5
    : randInt(5, 50) * parts // guarantee divisibility
  const total = difficulty === 'hard' ? unit : Math.ceil(randInt(parts, parts * 10) / parts) * parts
  const shareA = (total / parts) * sa
  const shareB = (total / parts) * sb
  const askA = Math.random() > 0.5
  return {
    mode: 'divide_quantity',
    prompt: `Divide ${total} in the ratio ${sa}:${sb}. What is the ${askA ? 'larger' : 'smaller'} share?`,
    answer: `${askA ? Math.max(shareA, shareB) : Math.min(shareA, shareB)}`,
    displayAnswer: `${askA ? Math.max(shareA, shareB) : Math.min(shareA, shareB)}`,
    inputType: 'number',
  }
}

/** Ratio → fraction: 3:5, what fraction is the 3 part? → 3/8 */
function genRatioToFraction(difficulty: string): RatioQuestion {
  const [sa, sb] = randRatioPair(difficulty)
  const total = sa + sb
  const [sn, sd] = simplify(sa, total)
  return {
    mode: 'ratio_to_fraction',
    prompt: `In the ratio ${sa}:${sb}, what fraction of the total does the first part represent?`,
    answer: `${sn}/${sd}`,
    displayAnswer: `${sn}/${sd}`,
    inputType: 'ratio', // reuse ratio input for fraction a/b
  }
}

/** Ratio → percent: 1:4, what % is 1 part? */
function genRatioToPercent(difficulty: string): RatioQuestion {
  const [sa, sb] = randRatioPair(difficulty)
  const total = sa + sb
  const pct = nice((sa / total) * 100)
  return {
    mode: 'ratio_to_percent',
    prompt: `In the ratio ${sa}:${sb}, what percentage is the first part?`,
    answer: pct,
    displayAnswer: `${pct}%`,
    inputType: 'number',
  }
}

/** Direct proportion: 3 items cost ₱45, 7 items cost ? */
function genDirectProportion(difficulty: string): RatioQuestion {
  const unitPrice = difficulty === 'easy'
    ? randInt(1, 10) * 10
    : difficulty === 'medium'
    ? randInt(5, 50) * 5
    : randInt(7, 200)
  const qty1 = randInt(2, 8)
  const qty2 = randInt(2, 15)
  const cost1 = unitPrice * qty1
  const cost2 = unitPrice * qty2
  return {
    mode: 'direct_proportion',
    prompt: `${qty1} items cost ₱${cost1}. How much do ${qty2} items cost?`,
    answer: `${cost2}`,
    displayAnswer: `₱${cost2}`,
    inputType: 'number',
  }
}

/** Inverse proportion: 4 workers take 6 days → 8 workers take ? */
function genInverseProportion(difficulty: string): RatioQuestion {
  const w1 = randInt(2, 6)
  const d1 = difficulty === 'easy' ? randInt(1, 6) * 2 : randInt(3, 20)
  const w2 = w1 * randInt(2, 4) // always a clean multiplier
  const d2 = (w1 * d1) / w2
  return {
    mode: 'inverse_proportion',
    prompt: `${w1} workers finish a job in ${d1} days. How many days for ${w2} workers?`,
    answer: `${nice(d2)}`,
    displayAnswer: `${nice(d2)} days`,
    inputType: 'number',
  }
}

/** Rate / unit rate: ₱360 for 12 pcs → per piece? */
function genRateProblem(difficulty: string): RatioQuestion {
  const unitRate = difficulty === 'easy'
    ? randInt(1, 10) * 10
    : difficulty === 'medium'
    ? randInt(5, 50) * 5
    : randInt(7, 300)
  const qty = difficulty === 'easy'
    ? randInt(2, 8)
    : difficulty === 'medium'
    ? randInt(3, 15)
    : randInt(5, 30)
  const total = unitRate * qty
  const askRate = Math.random() > 0.3
  if (askRate) {
    return {
      mode: 'rate_problem',
      prompt: `₱${total} for ${qty} items. What is the cost per item?`,
      answer: `${unitRate}`,
      displayAnswer: `₱${unitRate}`,
      inputType: 'number',
    }
  } else {
    const newQty = randInt(2, 20)
    return {
      mode: 'rate_problem',
      prompt: `₱${total} for ${qty} items. How much for ${newQty} items?`,
      answer: `${unitRate * newQty}`,
      displayAnswer: `₱${unitRate * newQty}`,
      inputType: 'number',
    }
  }
}

const GENERATORS: Record<string, (d: string) => RatioQuestion> = {
  simplify_ratio: genSimplifyRatio,
  missing_term: genMissingTerm,
  divide_quantity: genDivideQuantity,
  ratio_to_fraction: genRatioToFraction,
  ratio_to_percent: genRatioToPercent,
  direct_proportion: genDirectProportion,
  inverse_proportion: genInverseProportion,
  rate_problem: genRateProblem,
}

function generateQuestion(modes: string[], difficulty: string): RatioQuestion {
  const mode = modes[Math.floor(Math.random() * modes.length)]
  return GENERATORS[mode]?.(difficulty) ?? genSimplifyRatio(difficulty)
}

// --- Answer checking ---

/**
 * Normalize and compare.
 * For 'ratio' type: accept "3:2", "3/2", "3 2" — compare both parts.
 * For 'number' type: numeric with ±0.5 tolerance.
 */
function checkAnswer(userRaw: string, question: RatioQuestion): boolean {
  const raw = userRaw.trim()
  if (question.inputType === 'ratio') {
    // Could be a:b or a/b
    const sep = raw.includes(':') ? ':' : raw.includes('/') ? '/' : null
    if (!sep) return false
    const [ua, ub] = raw.split(sep).map((s) => parseFloat(s.trim()))
    const [ca, cb] = question.answer.split(/[:\/]/).map((s) => parseFloat(s.trim()))
    if (isNaN(ua) || isNaN(ub) || isNaN(ca) || isNaN(cb)) return false
    // Accept if equivalent fraction: ua/ub === ca/cb
    return Math.abs(ua * cb - ca * ub) < 0.01
  }
  // numeric
  const userVal = parseFloat(raw.replace(/[^0-9.\-]/g, ''))
  const correctVal = parseFloat(question.answer)
  if (isNaN(userVal) || isNaN(correctVal)) return false
  return Math.abs(userVal - correctVal) <= 0.5
}

function isAnswerComplete(inputValue: string, question: RatioQuestion): boolean {
  const raw = inputValue.trim()
  if (!raw) return false
  if (question.inputType === 'ratio') {
    return /^[\d.]+[:\/][\d.]+$/.test(raw)
  }
  return !isNaN(parseFloat(raw.replace(/[^0-9.\-]/g, '')))
}

// --- Play content ---

function PlayContent() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const modes = (searchParams.get('modes') ?? 'simplify_ratio').split(',')
  const count = parseInt(searchParams.get('count') ?? '10')
  const difficulty = searchParams.get('difficulty') ?? 'medium'
  const timerLimit = parseInt(searchParams.get('timer') ?? '0')

  const [questions] = useState<RatioQuestion[]>(() =>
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

  const next = useCallback((skipped?: boolean) => {
    const elapsed = parseFloat(((Date.now() - questionStart) / 1000).toFixed(1))
    const userAns = skipped ? '' : inputValue.trim()
    const correct = !skipped && checkAnswer(userAns, current)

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
    if (!isAnswerComplete(inputValue, current) || feedback) return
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
  const isRatio = current.inputType === 'ratio'
  const placeholder = isRatio ? 'e.g. 3:2' : '0'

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
          // ratio mode needs text input; number mode uses number
          type={isRatio ? 'text' : 'number'}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={!!feedback}
          placeholder={placeholder}
          className="flex-1 px-4 py-4 text-center text-lg font-semibold rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white placeholder:text-gray-300 dark:placeholder:text-gray-600 focus:outline-none focus:border-blue-300 dark:focus:border-blue-500/50 transition-colors disabled:opacity-50"
        />
      </div>

      {isRatio && (
        <p className="text-center text-[10px] text-gray-400 dark:text-gray-500 mb-3">
          Enter as <span className="font-semibold">a:b</span> or <span className="font-semibold">a/b</span>
        </p>
      )}

      <button
        onClick={handleSubmit}
        disabled={!isAnswerComplete(inputValue, current) || !!feedback}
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

export default function RatioPlay() {
  return (
    <Suspense>
      <PlayContent />
    </Suspense>
  )
}