import type { FormEvent } from 'react'

interface QuestionSearchBarProps {
  value: string
  inputDisabled: boolean
  askDisabled: boolean
  fallbackMessage: string | null
  onChange: (value: string) => void
  onAsk: (query: string) => void
  onClearFallback: () => void
}

export function QuestionSearchBar({
  value,
  inputDisabled,
  askDisabled,
  fallbackMessage,
  onChange,
  onAsk,
  onClearFallback,
}: QuestionSearchBarProps) {
  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = value.trim()
    if (!trimmed || askDisabled) return
    onAsk(trimmed)
  }

  return (
    <section className="search-section">
      <label className="search-label" htmlFor="question-search">
        Ask a Question
      </label>
      <form className="search-form" onSubmit={handleSubmit}>
        <div className="search-input-wrap">
          <span className="search-icon" aria-hidden="true">
            ✦
          </span>
          <input
            id="question-search"
            type="text"
            className="search-input"
            placeholder="Ask a question like: Which vendors received the most funding?"
            value={value}
            disabled={inputDisabled}
            onChange={(event) => {
              onChange(event.target.value)
              if (fallbackMessage) onClearFallback()
            }}
          />
          <button
            type="submit"
            className="search-submit"
            disabled={askDisabled || !value.trim()}
          >
            Ask
          </button>
        </div>
      </form>
      {fallbackMessage && <p className="search-hint search-fallback">{fallbackMessage}</p>}
    </section>
  )
}
