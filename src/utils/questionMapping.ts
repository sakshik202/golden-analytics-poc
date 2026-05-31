import type { QuestionId } from '../types'

export const ASK_FALLBACK_MESSAGE =
  "I couldn't fully understand that question yet. Try asking about vendors, fund types, trends, or unusual spikes."

const QUESTION_RULES: { test: (input: string) => boolean; id: QuestionId }[] = [
  { test: (s) => s.includes('agency') || s.includes('agencies'), id: 'top-agencies' },
  { test: (s) => s.includes('healthcare') || s.includes('health care'), id: 'healthcare-trends' },
  { test: (s) => s.includes('highest vendor'), id: 'top-vendors-2023' },
  { test: (s) => s.includes('largest payment'), id: 'top-vendors-2023' },
  { test: (s) => s.includes('fund type'), id: 'spending-by-fund' },
  { test: (s) => s.includes('over time'), id: 'yoy-trends' },
  { test: (s) => s.includes('fastest') || s.includes('increased'), id: 'yoy-trends' },
  { test: (s) => s.includes('vendor') || s.includes('funding'), id: 'top-vendors-2023' },
  { test: (s) => s.includes('category') || s.includes('fund'), id: 'spending-by-fund' },
  { test: (s) => s.includes('year') || s.includes('trend') || s.includes('change'), id: 'yoy-trends' },
  {
    test: (s) => s.includes('spike') || s.includes('unusual') || s.includes('anomaly'),
    id: 'spending-spikes',
  },
]

export function mapQuestionInput(input: string): QuestionId | null {
  const normalized = input.toLowerCase().trim()
  if (!normalized) return null

  for (const rule of QUESTION_RULES) {
    if (rule.test(normalized)) return rule.id
  }

  return null
}
