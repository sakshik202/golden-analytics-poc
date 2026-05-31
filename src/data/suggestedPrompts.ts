import type { QuestionId } from '../types'

export interface SuggestedPrompt {
  text: string
  questionId: QuestionId
}

export const SUGGESTED_PROMPTS: SuggestedPrompt[] = [
  {
    text: 'Which agencies spend the most money?',
    questionId: 'top-agencies',
  },
  {
    text: 'Which vendors received the largest payments?',
    questionId: 'top-vendors-2023',
  },
  {
    text: 'Which categories increased the fastest?',
    questionId: 'yoy-trends',
  },
  {
    text: 'Were there unusual payment spikes?',
    questionId: 'spending-spikes',
  },
  {
    text: 'How did healthcare spending change?',
    questionId: 'healthcare-trends',
  },
]
