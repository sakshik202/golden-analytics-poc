import { useEffect, useState } from 'react'

export const ANALYSIS_DELAY_MS = 1000

export const ANALYSIS_MESSAGES = [
  'Analyzing spending patterns...',
  'Summarizing payment records...',
  'Generating plain-English insights...',
] as const

const MESSAGE_INTERVAL_MS = 350

export function AnalysisLoadingCard() {
  const [messageIndex, setMessageIndex] = useState(0)

  useEffect(() => {
    setMessageIndex(0)

    const interval = window.setInterval(() => {
      setMessageIndex((current) => (current + 1) % ANALYSIS_MESSAGES.length)
    }, MESSAGE_INTERVAL_MS)

    return () => window.clearInterval(interval)
  }, [])

  return (
    <section
      className="card state-card loading-card analysis-loading"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="spinner" aria-hidden="true" />
      <p className="loading-message" key={messageIndex}>
        {ANALYSIS_MESSAGES[messageIndex]}
      </p>
    </section>
  )
}
