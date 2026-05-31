export interface VendorPayment {
  bien: string
  fy: number
  fmonth: number
  agency: string
  object: string
  category: string
  vendor: string
  amount: number
  calendarYear: number
}

export interface ChartPoint {
  label: string
  value: number
}

export interface RecordColumn {
  key: string
  label: string
  align?: 'left' | 'right'
}

export interface RecordRow {
  id: string
  cells: Record<string, string>
}

export interface RecordTable {
  columns: RecordColumn[]
  rows: RecordRow[]
}

export interface QueryResult {
  summary: string
  insight: string
  chartData: ChartPoint[]
  recordTable: RecordTable
}

export type QuestionId =
  | 'top-vendors-2023'
  | 'top-agencies'
  | 'spending-by-fund'
  | 'yoy-trends'
  | 'healthcare-trends'
  | 'spending-spikes'

export interface SuggestedQuestion {
  id: QuestionId
  label: string
}
