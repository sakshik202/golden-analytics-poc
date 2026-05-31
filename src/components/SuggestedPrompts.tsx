import { SUGGESTED_PROMPTS } from '../data/suggestedPrompts'
import type { QuestionId } from '../types'

interface SuggestedPromptsProps {
  disabled: boolean
  activePrompt: string | null
  onSelect: (text: string, questionId: QuestionId) => void
}

export function SuggestedPrompts({ disabled, activePrompt, onSelect }: SuggestedPromptsProps) {
  return (
    <section className="suggested-prompts">
      <h3 className="suggested-prompts-title">Suggested Questions</h3>
      <div className="suggested-prompt-grid">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt.text}
            type="button"
            className={`suggested-prompt-card${activePrompt === prompt.text ? ' active' : ''}`}
            disabled={disabled}
            onClick={() => onSelect(prompt.text, prompt.questionId)}
          >
            {prompt.text}
          </button>
        ))}
      </div>
    </section>
  )
}
