'use client'

import { useState, useEffect, useCallback, useRef, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Check, X, ArrowRight, RotateCcw, Trophy } from 'lucide-react'

// --- Types ---

type FractionQuestion = {
  mode: string
  prompt: string
  answer: string          // canonical string answer
  displayAnswer: string   // human-friendly answer shown on reveal
  inputType: 'text' | 'compare' | 'fraction'
  // for fraction input
  answerNumerator?: number
  answerDenominator?: number
}

type Result = {
  prompt: string
  correct: boolean
  userAnswer: string
  correctAnswer: string
  time: number
}

// --- Math helpers ---

function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b)
  return b === 0 ? a : gcd(b, a % b)
}

function simplify(n: number, d: number): [number, number] {
  if (d === 0) return [n, d]
  const g = gcd(Math.abs(n), Math.abs(d))
  return [n / g, d / g]
}

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randDenom(difficulty: string): number {
  if (difficulty === 'easy') return randInt(2, 6)
  if (difficulty === 'medium') return randInt(2, 12)
  return randInt(2, 20)
}

// --- Generators ---

function genSimplify(difficulty: string): FractionQuestion {
  const d = randDenom(difficulty)
  const factor = difficulty === 'easy' ? randInt(2, 4) : difficulty === 'medium' ? randInt(2, 6) : randInt(2, 10)
  const n = randInt(1, d - 1)
  const bigN = n * factor
  const bigD = d * factor
  const [sn, sd] = simplify(bigN, bigD)
  return {
    mode: 'simplify',
    prompt: `Simplify  ${bigN}/${bigD}`,
    answer: `${sn}/${sd}`,
    displayAnswer: `${sn}/${sd}`,
    inputType: 'fraction',
    answerNumerator: sn,
    answerDenominator: sd,
  }
}

function genCompare(difficulty: string): FractionQuestion {
  const d1 = randDenom(difficulty)
  const d2 = randDenom(difficulty)
  const n1 = randInt(1, d1 - 1)
  const n2 = randInt(1, d2 - 1)
  const val1 = n1 / d1
  const val2 = n2 / d2
  let answer: string
  if (Math.abs(val1 - val2) < 0.001) answer = '='
  else if (val1 > val2) answer = '>'
  else answer = '<'
  return {
    mode: 'compare',
    prompt: `${n1}/${d1}  ☐  ${n2}/${d2}`,
    answer,
    displayAnswer: `${n1}/${d1} ${answer} ${n2}/${d2}`,
    inputType: 'compare',
  }
}

function genAdd(difficulty: string): FractionQuestion {
  const d1 = randDenom(difficulty)
  const d2 = randDenom(difficulty)
  const n1 = randInt(1, d1 - 1)
  const n2 = randInt(1, d2 - 1)
  const rn = n1 * d2 + n2 * d1
  const rd = d1 * d2
  const [sn, sd] = simplify(rn, rd)
  return {
    mode: 'add',
    prompt: `${n1}/${d1}  +  ${n2}/${d2}`,
    answer: `${sn}/${sd}`,
    displayAnswer: `${sn}/${sd}`,
    inputType: 'fraction',
    answerNumerator: sn,
    answerDenominator: sd,
  }
}

function genSubtract(difficulty: string): FractionQuestion {
  const d1 = randDenom(difficulty)
  const d2 = randDenom(difficulty)
  let n1 = randInt(1, d1 - 1)
  let n2 = randInt(1, d2 - 1)
  // ensure positive result
  if (n1 / d1 < n2 / d2) {
    [n1, n2] = [n2, n1]
    // swap denominators too
    const rn = n1 * d2 - n2 * d1
    const rd = d1 * d2
    const [sn, sd] = simplify(rn, rd)
    return {
      mode: 'subtract',
      prompt: `${n1}/${d1}  −  ${n2}/${d2}`,
      answer: `${sn}/${sd}`,
      displayAnswer: `${sn}/${sd}`,
      inputType: 'fraction',
      answerNumerator: sn,
      answerDenominator: sd,
    }
  }
  const rn = n1 * d2 - n2 * d1
  const rd = d1 * d2
  const [sn, sd] = simplify(rn, rd)
  return {
    mode: 'subtract',
    prompt: `${n1}/${d1}  −  ${n2}/${d2}`,
    answer: `${sn}/${sd}`,
    displayAnswer: `${sn}/${sd}`,
    inputType: 'fraction',
    answerNumerator: sn,
    answerDenominator: sd,
  }
}

function genMultiply(difficulty: string): FractionQuestion {
  const d1 = randDenom(difficulty)
  const d2 = randDenom(difficulty)
  const n1 = randInt(1, d1)
  const n2 = randInt(1, d2)
  const [sn, sd] = simplify(n1 * n2, d1 * d2)
  return {
    mode: 'multiply',
    prompt: `${n1}/${d1}  ×  ${n2}/${d2}`,
    answer: `${sn}/${sd}`,
    displayAnswer: `${sn}/${sd}`,
    inputType: 'fraction',
    answerNumerator: sn,
    answerDenominator: sd,
  }
}

function genDivide(difficulty: string): FractionQuestion {
  const d1 = randDenom(difficulty)
  const d2 = randDenom(difficulty)
  const n1 = randInt(1, d1)
  const n2 = randInt(1, d2)
  const [sn, sd] = simplify(n1 * d2, d1 * n2)
  return {
    mode: 'divide',
    prompt: `${n1}/${d1}  ÷  ${n2}/${d2}`,
    answer: `${sn}/${sd}`,
    displayAnswer: `${sn}/${sd}`,
    inputType: 'fraction',
    answerNumerator: sn,
    answerDenominator: sd,
  }
}

function genToDecimal(difficulty: string): FractionQuestion {
  const d = difficulty === 'easy' ? [2, 4, 5, 10][randInt(0, 3)] : difficulty === 'medium' ? randDenom('medium') : randDenom('hard')
  const n = randInt(1, d - 1)
  const dec = parseFloat((n / d).toFixed(4))
  const decStr = dec.toString()
  return {
    mode: 'to_decimal',
    prompt: `Convert  ${n}/${d}  to a decimal`,
    answer: decStr,
    displayAnswer: decStr,
    inputType: 'text',
  }
}

function genToMixed(difficulty: string): FractionQuestion {
  const d = randDenom(difficulty)
  const whole = randInt(1, difficulty === 'easy' ? 5 : difficulty === 'medium' ? 10 : 20)
  const n = randInt(1, d - 1)
  const improperN = whole * d + n
  const [sn] = simplify(n, d)
  return {
    mode: 'to_mixed',
    prompt: `Convert  ${improperN}/${d}  to a mixed number`,
    answer: `${whole} ${sn}/${d}`,
    displayAnswer: `${whole} ${sn}/${d}`,
    inputType: 'text',
  }
}

const GENERATORS: Record<string, (d: string) => FractionQuestion> = {
  simplify: genSimplify,
  compare: genCompare,
  add: genAdd,
  subtract: genSubtract,
  multiply: genMultiply,
  divide: genDivide,
  to_decimal: genToDecimal,
  to_mixed: genToMixed,
}

function generateQuestion(modes: string[], difficulty: string): FractionQuestion {
  const mode = modes[Math.floor(Math.random() * modes.length)]
  return GENERATORS[mode]?.(difficulty) ?? genAdd(difficulty)
}

// --- Fraction display component ---
function Frac({ n, d, size = 'lg' }: { n: string | number; d: string | number; size?: 'sm' | 'lg' }) {
  const textSize = size === 'lg' ? 'text-xl' : 'text-base'
  const lineH = size === 'lg' ? 'h-px w-full bg-current my-0.5' : 'h-px w-full bg-current my-0.5'
  return (
    <span className={`inline-flex flex-col items-center justify-center ${textSize} font-semibold leading-none`}>
      <span>{n}</span>
      <span className={lineH} />
      <span>{d}</span>
    </span>
  )
}

// --- Play content ---

function PlayContent() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const modes = (searchParams.get('modes') ?? 'add').split(',')
  const count = parseInt(searchParams.get('count') ?? '10')
  const difficulty = searchParams.get('difficulty') ?? 'medium'
  const timerLimit = parseInt(searchParams.get('timer') ?? '0')

  const [questions] = useState<FractionQuestion[]>(() =>
    Array.from({ length: count }, () => generateQuestion(modes, difficulty))
  )

  const [index, setIndex] = useState(0)
  const [textInput, setTextInput] = useState('')
  const [numInput, setNumInput] = useState('')
  const [denInput, setDenInput] = useState('')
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
    if (current.inputType === 'fraction') {
      if (!numInput || !denInput) return ''
      const n = parseInt(numInput)
      const d = parseInt(denInput)
      if (isNaN(n) || isNaN(d) || d === 0) return ''
      const [sn, sd] = simplify(n, d)
      return `${sn}/${sd}`
    }
    return textInput.trim()
  }

  function isAnswerComplete(): boolean {
    if (current.inputType === 'compare') return compareInput !== null
    if (current.inputType === 'fraction') return numInput !== '' && denInput !== ''
    return textInput.trim() !== ''
  }

  const next = useCallback((skipped?: boolean) => {
    const elapsed = parseFloat(((Date.now() - questionStart) / 1000).toFixed(1))
    const userAns = skipped ? '' : getUserAnswer()
    const correct = !skipped && userAns === current.answer

    const result: Result = {
      prompt: current.prompt,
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
        setNumInput('')
        setDenInput('')
        setCompareInput(null)
        setFeedback(null)
        setTimeLeft(timerLimit)
        setQuestionStart(Date.now())
        inputRef.current?.focus()
      }
    }, 800)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textInput, numInput, denInput, compareInput, current, index, count, questionStart, timerLimit])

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

        {/* Mode badge */}
        <p className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-5">
          {current.mode.replace('_', ' ')}
        </p>

        {/* Prompt — render fractions visually */}
        <div className="flex items-center justify-center gap-3 flex-wrap text-gray-900 dark:text-white mb-2">
          {current.prompt.split('  ').map((part, i) => {
            const fracMatch = part.match(/^(-?\d+)\/(\d+)$/)
            if (fracMatch) {
              return <Frac key={i} n={fracMatch[1]} d={fracMatch[2]} />
            }
            return (
              <span key={i} className="text-2xl font-semibold">{part}</span>
            )
          })}
        </div>

        {feedback && (
          <div className={`mt-4 text-sm font-medium ${feedback === 'correct' ? 'text-emerald-500' : 'text-red-400'}`}>
            {feedback === 'correct' ? '✓ Correct!' : `✗ Answer: ${current.displayAnswer}`}
          </div>
        )}
      </div>

      {/* Input area */}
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

      {current.inputType === 'fraction' && (
        <div className="flex items-center gap-3 mb-3">
          <input
            ref={inputRef}
            type="number"
            value={numInput}
            onChange={(e) => setNumInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!!feedback}
            placeholder="Numerator"
            className="flex-1 px-4 py-4 text-center text-lg font-semibold rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white placeholder:text-gray-300 dark:placeholder:text-gray-600 focus:outline-none focus:border-blue-300 dark:focus:border-blue-500/50 transition-colors disabled:opacity-50"
          />
          <span className="text-2xl font-semibold text-gray-300 dark:text-gray-600 select-none">/</span>
          <input
            type="number"
            value={denInput}
            onChange={(e) => setDenInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!!feedback}
            placeholder="Denominator"
            className="flex-1 px-4 py-4 text-center text-lg font-semibold rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white placeholder:text-gray-300 dark:placeholder:text-gray-600 focus:outline-none focus:border-blue-300 dark:focus:border-blue-500/50 transition-colors disabled:opacity-50"
          />
        </div>
      )}

      {current.inputType === 'text' && (
        <input
          ref={inputRef}
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={!!feedback}
          placeholder={current.mode === 'to_decimal' ? '0.75' : '1 3/4'}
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

export default function FractionsPlay() {
  return (
    <Suspense>
      <PlayContent />
    </Suspense>
  )
}