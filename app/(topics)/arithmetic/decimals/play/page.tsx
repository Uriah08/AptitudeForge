'use client'

import { useState, useEffect, useCallback, useRef, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Check, X, ArrowRight, RotateCcw, Trophy } from 'lucide-react'

// --- Types ---

type DecimalQuestion = {
  mode: string
  prompt: string
  answer: string
  displayAnswer: string
  inputType: 'text' | 'compare'
  placeholder?: string
}

type Result = {
  prompt: string
  correct: boolean
  userAnswer: string
  correctAnswer: string
  time: number
}

// --- Math helpers ---

function ri(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function rf(min: number, max: number, decimals: number) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals))
}

function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b)
  return b === 0 ? a : gcd(b, a % b)
}

// --- Generators ---

function genRound(difficulty: string): DecimalQuestion {
  const places = difficulty === 'easy'
    ? ['tenth']
    : difficulty === 'medium'
    ? ['tenth', 'hundredth']
    : ['tenth', 'hundredth', 'thousandth']
  const place = places[ri(0, places.length - 1)]
  const dec = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 3 : 4
  const n = rf(0.1, 99.9, dec)
  const placeIdx: Record<string, number> = { tenth: 1, hundredth: 2, thousandth: 3 }
  const factor = Math.pow(10, placeIdx[place])
  const ans = (Math.round(n * factor) / factor).toFixed(placeIdx[place])
  return {
    mode: 'round',
    prompt: `Round ${n} to the nearest ${place}`,
    answer: ans,
    displayAnswer: ans,
    inputType: 'text',
    placeholder: '0.0',
  }
}

function genCompare(difficulty: string): DecimalQuestion {
  const dec = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3
  const a = rf(0.1, 9.9, dec)
  const b = rf(0.1, 9.9, dec)
  let sym: string
  if (Math.abs(a - b) < 0.0001) sym = '='
  else if (a > b) sym = '>'
  else sym = '<'
  return {
    mode: 'compare',
    prompt: `${a}  ☐  ${b}`,
    answer: sym,
    displayAnswer: `${a} ${sym} ${b}`,
    inputType: 'compare',
  }
}

function genAdd(difficulty: string): DecimalQuestion {
  const dec = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3
  const max = difficulty === 'easy' ? 9.9 : difficulty === 'medium' ? 99.9 : 999.9
  const a = rf(0.1, max, dec)
  const b = rf(0.1, max, dec)
  const ans = parseFloat((a + b).toFixed(dec + 1))
  return {
    mode: 'add',
    prompt: `${a} + ${b}`,
    answer: String(ans),
    displayAnswer: String(ans),
    inputType: 'text',
    placeholder: '0.0',
  }
}

function genSubtract(difficulty: string): DecimalQuestion {
  const dec = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3
  const max = difficulty === 'easy' ? 9.9 : difficulty === 'medium' ? 99.9 : 999.9
  const a = rf(1, max, dec)
  const b = rf(0.1, a, dec)
  const ans = parseFloat((a - b).toFixed(dec + 1))
  return {
    mode: 'subtract',
    prompt: `${a} − ${b}`,
    answer: String(ans),
    displayAnswer: String(ans),
    inputType: 'text',
    placeholder: '0.0',
  }
}

function genMultiply(difficulty: string): DecimalQuestion {
  const dec = difficulty === 'easy' ? 1 : 2
  const a = rf(0.1, difficulty === 'easy' ? 9.9 : 19.9, dec)
  const b = rf(0.1, 9.9, dec)
  const ans = parseFloat((a * b).toFixed(4))
  const dispAns = parseFloat(ans.toPrecision(6)).toString()
  return {
    mode: 'multiply',
    prompt: `${a} × ${b}`,
    answer: dispAns,
    displayAnswer: dispAns,
    inputType: 'text',
    placeholder: '0.0',
  }
}

function genDivide(difficulty: string): DecimalQuestion {
  const dec = difficulty === 'easy' ? 1 : 2
  const b = rf(0.1, 9.9, dec)
  const ans = rf(0.1, difficulty === 'easy' ? 9.9 : 19.9, dec)
  const a = parseFloat((b * ans).toFixed(4))
  const ansStr = parseFloat(ans.toFixed(dec)).toString()
  return {
    mode: 'divide',
    prompt: `${parseFloat(a.toFixed(4))} ÷ ${b}`,
    answer: ansStr,
    displayAnswer: ansStr,
    inputType: 'text',
    placeholder: '0.0',
  }
}

function genPlaceValue(difficulty: string): DecimalQuestion {
  const places = difficulty === 'hard'
    ? ['tenths', 'hundredths', 'thousandths']
    : ['tenths', 'hundredths']
  const place = places[ri(0, places.length - 1)]
  const n = rf(0.001, 9.999, 3).toFixed(3)
  const dotIdx = n.indexOf('.')
  const placeOff: Record<string, number> = { tenths: 1, hundredths: 2, thousandths: 3 }
  const digits = n.replace('.', '')
  const ans = digits[dotIdx - 1 + placeOff[place]]
  return {
    mode: 'place_value',
    prompt: `In ${n}, what digit is in the ${place} place?`,
    answer: ans,
    displayAnswer: ans,
    inputType: 'text',
    placeholder: '0–9',
  }
}

function genToFraction(difficulty: string): DecimalQuestion {
  const opts =
    difficulty === 'easy'
      ? [[0.5, '1/2'], [0.25, '1/4'], [0.75, '3/4'], [0.2, '1/5'], [0.4, '2/5'], [0.1, '1/10']]
      : difficulty === 'medium'
      ? [[0.5, '1/2'], [0.25, '1/4'], [0.75, '3/4'], [0.2, '1/5'], [0.125, '1/8'], [0.375, '3/8'], [0.6, '3/5'], [0.3, '3/10'], [0.8, '4/5']]
      : [[0.5, '1/2'], [0.25, '1/4'], [0.125, '1/8'], [0.375, '3/8'], [0.625, '5/8'], [0.875, '7/8'], [0.2, '1/5'], [0.4, '2/5'], [0.6, '3/5'], [0.8, '4/5'], [0.1, '1/10'], [0.3, '3/10'], [0.7, '7/10'], [0.9, '9/10']]
  const [num, frac] = opts[ri(0, opts.length - 1)] as [number, string]
  return {
    mode: 'to_fraction',
    prompt: `Convert ${num} to a fraction in simplest form`,
    answer: frac,
    displayAnswer: frac,
    inputType: 'text',
    placeholder: 'e.g. 3/4',
  }
}

function genOrder(difficulty: string): DecimalQuestion {
  const dec = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3
  const count = difficulty === 'easy' ? 3 : difficulty === 'medium' ? 4 : 5
  const nums = Array.from({ length: count }, () => rf(0.1, 9.9, dec))
  const fixed = [...new Set(nums.map((x) => x.toFixed(dec)))].map(Number)
  while (fixed.length < count) fixed.push(rf(0.1, 9.9, dec))
  const sorted = [...fixed].sort((a, b) => a - b).map((x) => x.toFixed(dec))
  const display = fixed.map((x) => x.toFixed(dec)).join(', ')
  const ans = sorted.join(', ')
  return {
    mode: 'order',
    prompt: `Order from least to greatest:\n${display}`,
    answer: ans,
    displayAnswer: ans,
    inputType: 'text',
    placeholder: `${sorted[0]}, ...`,
  }
}

function genWord(difficulty: string): DecimalQuestion {
  type Scenario = { prompt: string; answer: string; displayAnswer: string }
  const easyScenarios: Array<() => Scenario> = [
    () => {
      const p = rf(1, 20, 2), q = ri(2, 5)
      const ans = parseFloat((p * q).toFixed(2))
      return { prompt: `A pencil costs ₱${p.toFixed(2)}. How much do ${q} pencils cost?`, answer: String(ans), displayAnswer: `₱${ans.toFixed(2)}` }
    },
    () => {
      const total = rf(5, 50, 2), spent = rf(1, total, 2)
      const ans = parseFloat((total - spent).toFixed(2))
      return { prompt: `You have ₱${total.toFixed(2)} and spend ₱${spent.toFixed(2)}. How much is left?`, answer: String(ans), displayAnswer: `₱${ans.toFixed(2)}` }
    },
    () => {
      const a = rf(0.5, 5, 1), b = rf(0.5, 5, 1)
      const ans = parseFloat((a + b).toFixed(1))
      return { prompt: `One rope is ${a.toFixed(1)} m long and another is ${b.toFixed(1)} m. What is the total length?`, answer: String(ans), displayAnswer: `${ans} m` }
    },
  ]
  const mediumScenarios: Array<() => Scenario> = [
    () => {
      const price = rf(50, 500, 2), disc = ri(1, 9) / 10
      const ans = parseFloat((price * disc).toFixed(2))
      return { prompt: `An item costs ₱${price.toFixed(2)}. The discount is ${(disc * 100).toFixed(0)}%. How much is the discount?`, answer: String(ans), displayAnswer: `₱${ans.toFixed(2)}` }
    },
    () => {
      const dist = rf(1, 20, 1), speed = rf(0.5, 5, 1)
      const ans = parseFloat((dist / speed).toFixed(2))
      return { prompt: `A car travels ${dist.toFixed(1)} km at ${speed.toFixed(1)} km/h. How many hours does it take?`, answer: String(ans), displayAnswer: `${ans} hours` }
    },
    () => {
      const a = rf(1, 10, 2), b = rf(1, 10, 2)
      const ans = parseFloat((a + b).toFixed(2))
      return { prompt: `One bag weighs ${a.toFixed(2)} kg and another weighs ${b.toFixed(2)} kg. What is the total weight?`, answer: String(ans), displayAnswer: `${ans} kg` }
    },
  ]
  const hardScenarios: Array<() => Scenario> = [
    () => {
      const rate = rf(50, 200, 2), hrs = rf(1, 8, 1)
      const ans = parseFloat((rate * hrs).toFixed(2))
      return { prompt: `A worker earns ₱${rate.toFixed(2)} per hour. How much is earned in ${hrs.toFixed(1)} hours?`, answer: String(ans), displayAnswer: `₱${ans.toFixed(2)}` }
    },
    () => {
      const total = rf(100, 500, 2), n = ri(3, 8)
      const ans = parseFloat((total / n).toFixed(2))
      return { prompt: `₱${total.toFixed(2)} is split equally among ${n} people. How much does each person get?`, answer: String(ans), displayAnswer: `₱${ans.toFixed(2)}` }
    },
    () => {
      const unit = rf(10, 100, 2), qty = rf(1, 10, 1), tax = ri(1, 3) / 100
      const subtotal = unit * qty
      const ans = parseFloat((subtotal + subtotal * tax).toFixed(2))
      return { prompt: `An item costs ₱${unit.toFixed(2)} per unit. You buy ${qty.toFixed(1)} units with ${(tax * 100).toFixed(0)}% tax. What is the total?`, answer: String(ans), displayAnswer: `₱${ans.toFixed(2)}` }
    },
  ]
  const scenarios =
    difficulty === 'easy' ? easyScenarios : difficulty === 'medium' ? mediumScenarios : hardScenarios
  const s = scenarios[ri(0, scenarios.length - 1)]()
  return {
    mode: 'word',
    prompt: s.prompt,
    answer: s.answer,
    displayAnswer: s.displayAnswer,
    inputType: 'text',
    placeholder: '0.00',
  }
}

const GENERATORS: Record<string, (d: string) => DecimalQuestion> = {
  round: genRound,
  compare: genCompare,
  add: genAdd,
  subtract: genSubtract,
  multiply: genMultiply,
  divide: genDivide,
  place_value: genPlaceValue,
  to_fraction: genToFraction,
  order: genOrder,
  word: genWord,
}

function generateQuestion(modes: string[], difficulty: string): DecimalQuestion {
  const mode = modes[Math.floor(Math.random() * modes.length)]
  return GENERATORS[mode]?.(difficulty) ?? genAdd(difficulty)
}

function checkAnswer(q: DecimalQuestion, input: string): boolean {
  const clean = input.trim()
  if (clean === q.answer) return true
  const ua = parseFloat(clean)
  const ca = parseFloat(q.answer)
  if (!isNaN(ua) && !isNaN(ca)) return Math.abs(ua - ca) < 0.001
  return false
}

// --- Play content ---

function PlayContent() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const modes = (searchParams.get('modes') ?? 'add').split(',')
  const count = parseInt(searchParams.get('count') ?? '10')
  const difficulty = searchParams.get('difficulty') ?? 'medium'
  const timerLimit = parseInt(searchParams.get('timer') ?? '0')

  const [questions] = useState<DecimalQuestion[]>(() =>
    Array.from({ length: count }, () => generateQuestion(modes, difficulty))
  )

  const [index, setIndex] = useState(0)
  const [textInput, setTextInput] = useState('')
  const [compareInput, setCompareInput] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [results, setResults] = useState<Result[]>([])
  const [done, setDone] = useState(false)
  const [timeLeft, setTimeLeft] = useState(timerLimit)
  // eslint-disable-next-line react-hooks/purity
  const [questionStart, setQuestionStart] = useState(Date.now())
  const inputRef = useRef<HTMLInputElement>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const current = questions[index]

  function getUserAnswer(): string {
    if (current.inputType === 'compare') return compareInput ?? ''
    return textInput.trim()
  }

  function isAnswerComplete(): boolean {
    if (current.inputType === 'compare') return compareInput !== null
    return textInput.trim() !== ''
  }

  const next = useCallback((skipped?: boolean) => {
    const elapsed = parseFloat(((Date.now() - questionStart) / 1000).toFixed(1))
    const userAns = skipped ? '' : getUserAnswer()
    const correct = !skipped && checkAnswer(current, userAns)

    const result: Result = {
      prompt: current.prompt.replace(/\n/g, ' '),
      correct,
      userAnswer: skipped ? '—' : userAns || '—',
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
        setTextInput('')
        setCompareInput(null)
        setFeedback(null)
        setTimeLeft(timerLimit)
        setQuestionStart(Date.now())
        inputRef.current?.focus()
      }
    }, 800)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textInput, compareInput, current, index, count, questionStart, timerLimit])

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
                  <span className="text-sm text-gray-700 dark:text-gray-300 truncate">{r.prompt}</span>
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
          {current.mode.replace(/_/g, ' ')}
        </p>

        <div className="text-gray-900 dark:text-white">
          {current.prompt.split('\n').map((line, i) => (
            <p key={i} className={`font-semibold ${i === 0 ? 'text-2xl' : 'text-lg mt-2 text-gray-600 dark:text-gray-300'}`}>
              {line}
            </p>
          ))}
        </div>

        {feedback && (
          <div className={`mt-4 text-sm font-medium ${feedback === 'correct' ? 'text-emerald-500' : 'text-red-400'}`}>
            {feedback === 'correct' ? '✓ Correct!' : `✗ Answer: ${current.displayAnswer}`}
          </div>
        )}
      </div>

      {/* Compare input */}
      {current.inputType === 'compare' && (
        <div className="flex gap-2 mb-3">
          {(['<', '=', '>'] as const).map((sym) => (
            <button
              key={sym}
              onClick={() => !feedback && setCompareInput(sym)}
              disabled={!!feedback}
              className={`flex-1 py-4 text-xl font-semibold rounded-xl border transition-all duration-150 disabled:opacity-50 ${
                compareInput === sym
                  ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-500/50 text-blue-600 dark:text-blue-400'
                  : 'bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/10'
              }`}
            >
              {sym}
            </button>
          ))}
        </div>
      )}

      {/* Text input */}
      {current.inputType === 'text' && (
        <input
          ref={inputRef}
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={!!feedback}
          placeholder={current.placeholder ?? 'Answer'}
          className="w-full px-4 py-4 text-center text-lg font-semibold rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white placeholder:text-gray-300 dark:placeholder:text-gray-600 focus:outline-none focus:border-blue-300 dark:focus:border-blue-500/50 transition-colors disabled:opacity-50 mb-3"
        />
      )}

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

export default function DecimalsPlay() {
  return (
    <Suspense>
      <PlayContent />
    </Suspense>
  )
}