import type { SuggestedQuestion, QuestionId } from '../types'

interface QuestionChipsProps {
  questions: SuggestedQuestion[]
  activeId: QuestionId | null
  disabled: boolean
  onSelect: (id: QuestionId) => void
}

export function QuestionChips({
  questions,
  activeId,
  disabled,
  onSelect,
}: QuestionChipsProps) {
  return (
    <div className="question-chips">
      {questions.map((question) => (
        <button
          key={question.id}
          type="button"
          className={`question-chip${activeId === question.id ? ' active' : ''}`}
          disabled={disabled}
          onClick={() => onSelect(question.id)}
        >
          {question.label}
        </button>
      ))}
    </div>
  )
}
