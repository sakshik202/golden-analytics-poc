import { useCallback, useEffect, useMemo, useState } from 'react'
import { SUGGESTED_QUESTIONS, runQuery } from './analytics/queries'
import { AiInsightCard } from './components/AiInsightCard'
import { AnalysisLoadingCard, ANALYSIS_DELAY_MS } from './components/AnalysisLoadingCard'
import { CollaborationNotes } from './components/CollaborationNotes'
import { LoadingCard } from './components/LoadingCard'
import { QuestionChips } from './components/QuestionChips'
import { QuestionSearchBar } from './components/QuestionSearchBar'
import { ResultsChart } from './components/ResultsChart'
import { ResultsTable } from './components/ResultsTable'
import { SummaryCard } from './components/SummaryCard'
import { SuggestedPrompts } from './components/SuggestedPrompts'
import { useVendorPayments } from './hooks/useVendorPayments'
import type { QuestionId } from './types'
import { ASK_FALLBACK_MESSAGE, mapQuestionInput } from './utils/questionMapping'
import './App.css'

function App() {
  const { payments, loading, error } = useVendorPayments()
  const [askQuery, setAskQuery] = useState('')
  const [activeQuestion, setActiveQuestion] = useState<QuestionId | null>(null)
  const [activePrompt, setActivePrompt] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [askFallback, setAskFallback] = useState<string | null>(null)

  const result = useMemo(() => {
    if (!activeQuestion || payments.length === 0) return null
    return runQuery(activeQuestion, payments)
  }, [activeQuestion, payments])

  const selectQuestion = useCallback((id: QuestionId, promptText?: string) => {
    setAskFallback(null)
    setActiveQuestion(id)
    setActivePrompt(promptText ?? null)
    setIsAnalyzing(true)
  }, [])

  const handleAsk = useCallback(
    (query: string) => {
      const matched = mapQuestionInput(query)

      if (matched) {
        selectQuestion(matched)
        return
      }

      setAskFallback(ASK_FALLBACK_MESSAGE)
    },
    [selectQuestion],
  )

  const handlePromptSelect = useCallback(
    (text: string, questionId: QuestionId) => {
      setAskQuery(text)
      selectQuestion(questionId, text)
    },
    [selectQuestion],
  )

  const handleChipSelect = useCallback(
    (id: QuestionId) => {
      setAskQuery('')
      selectQuestion(id)
    },
    [selectQuestion],
  )

  useEffect(() => {
    if (!isAnalyzing || !activeQuestion) return

    const timer = window.setTimeout(() => {
      setIsAnalyzing(false)
    }, ANALYSIS_DELAY_MS)

    return () => window.clearTimeout(timer)
  }, [isAnalyzing, activeQuestion])

  const showResults = !loading && !error && activeQuestion && !isAnalyzing && result
  const showAnalyzing = !loading && !error && activeQuestion && isAnalyzing
  const showEmptyState = !loading && !error && !activeQuestion && !askFallback
  const inputDisabled = loading || !!error
  const askDisabled = loading || !!error || isAnalyzing
  const controlsDisabled = loading || !!error || isAnalyzing

  return (
    <div className="app">
      <header className="hero">
        <div className="hero-badge">Government spending explorer</div>
        <h1>BudgetLens</h1>
        <p className="subtitle">Understand government spending without writing SQL</p>
      </header>

      <main className="dashboard">
        <QuestionSearchBar
          value={askQuery}
          inputDisabled={inputDisabled}
          askDisabled={askDisabled}
          fallbackMessage={askFallback}
          onChange={setAskQuery}
          onAsk={handleAsk}
          onClearFallback={() => setAskFallback(null)}
        />

        <SuggestedPrompts
          disabled={controlsDisabled}
          activePrompt={activePrompt}
          onSelect={handlePromptSelect}
        />

        <section className="card intro-card">
          <p>
            Pick a question below to explore vendor payment data. We&apos;ll summarize the
            answer in plain English and show you a chart and table — no technical skills
            required.
          </p>
        </section>

        <QuestionChips
          questions={SUGGESTED_QUESTIONS}
          activeId={activeQuestion}
          disabled={controlsDisabled}
          onSelect={handleChipSelect}
        />

        {loading && <LoadingCard />}

        {error && (
          <section className="card state-card error">
            <p>{error}</p>
          </section>
        )}

        {showEmptyState && (
          <section className="card state-card">
            <p>Select a question above to see spending insights.</p>
          </section>
        )}

        {showAnalyzing && <AnalysisLoadingCard />}

        {showResults && (
          <div className="results results-enter" key={activeQuestion}>
            <SummaryCard summary={result.summary} />
            <AiInsightCard insight={result.insight} />
            <ResultsChart data={result.chartData} />
            <ResultsTable recordTable={result.recordTable} />
          </div>
        )}

        <CollaborationNotes />
      </main>
    </div>
  )
}

export default App
