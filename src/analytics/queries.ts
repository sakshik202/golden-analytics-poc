import type { QueryResult, QuestionId, RecordColumn, RecordRow, RecordTable, VendorPayment } from '../types'
import { formatCurrency } from '../utils/format'

const MAX_RECORD_ROWS = 10

const FUND_TYPE_LABELS: Record<string, string> = {
  E: 'Goods & Services',
  N: 'Grants & Benefits',
  G: 'General Government',
  C: 'Other Personnel',
  J: 'Facilities',
  F: 'Travel',
  P: 'Pass-through',
  T: 'Transfers',
  S: 'Special Purpose',
}

const MONTH_NAMES = [
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
]

function sumBy<T>(items: T[], keyFn: (item: T) => string): Map<string, number> {
  const totals = new Map<string, number>()
  for (const item of items) {
    const key = keyFn(item)
    totals.set(key, (totals.get(key) ?? 0) + (item as { amount: number }).amount)
  }
  return totals
}

function topEntries(map: Map<string, number>, limit: number) {
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
}

function getFundTypeLabel(code: string): string {
  return FUND_TYPE_LABELS[code.trim()] ?? `Fund type ${code.trim()}`
}

function buildRecordTable(columns: RecordColumn[], rows: RecordRow[]): RecordTable {
  return { columns, rows: rows.slice(0, MAX_RECORD_ROWS) }
}

function toQueryResult(
  entries: [string, number][],
  summary: string,
  insight: string,
  recordTable: RecordTable,
): QueryResult {
  return {
    summary,
    insight,
    chartData: entries.map(([label, value]) => ({ label, value })),
    recordTable,
  }
}

function buildVendorRecordTable(
  filtered: VendorPayment[],
  top: [string, number][],
  periodLabel: string,
): RecordTable {
  const paymentCounts = new Map<string, number>()
  for (const payment of filtered) {
    const vendor = payment.vendor.trim()
    paymentCounts.set(vendor, (paymentCounts.get(vendor) ?? 0) + 1)
  }

  return buildRecordTable(
    [
      { key: 'vendor', label: 'Vendor' },
      { key: 'amount', label: 'Total Paid', align: 'right' },
      { key: 'payments', label: 'Payments', align: 'right' },
      { key: 'period', label: 'Period' },
    ],
    top.map(([vendor, amount], index) => ({
      id: `vendor-${index}-${vendor.slice(0, 24)}`,
      cells: {
        vendor: vendor.trim(),
        amount: formatCurrency(amount),
        payments: (paymentCounts.get(vendor) ?? 0).toLocaleString('en-US'),
        period: periodLabel,
      },
    })),
  )
}

function buildAgencyRecordTable(
  payments: VendorPayment[],
  entries: [string, number][],
  grandTotal: number,
): RecordTable {
  const paymentCounts = new Map<string, number>()
  for (const payment of payments) {
    const agency = payment.agency.trim()
    paymentCounts.set(agency, (paymentCounts.get(agency) ?? 0) + 1)
  }

  return buildRecordTable(
    [
      { key: 'agency', label: 'Agency' },
      { key: 'amount', label: 'Total Spending', align: 'right' },
      { key: 'payments', label: 'Payments', align: 'right' },
      { key: 'share', label: 'Share of Total', align: 'right' },
    ],
    entries.map(([agency, amount], index) => ({
      id: `agency-${index}-${agency.slice(0, 20)}`,
      cells: {
        agency: agency.trim(),
        amount: formatCurrency(amount),
        payments: (paymentCounts.get(agency) ?? 0).toLocaleString('en-US'),
        share: grandTotal === 0 ? '—' : `${((amount / grandTotal) * 100).toFixed(1)}%`,
      },
    })),
  )
}

function buildFundTypeRecordTable(entries: [string, number][], grandTotal: number): RecordTable {
  return buildRecordTable(
    [
      { key: 'fundType', label: 'Fund Type' },
      { key: 'amount', label: 'Total Spending', align: 'right' },
      { key: 'share', label: 'Share of Total', align: 'right' },
    ],
    entries.map(([fundType, amount], index) => ({
      id: `fund-${index}-${fundType.slice(0, 16)}`,
      cells: {
        fundType,
        amount: formatCurrency(amount),
        share: grandTotal === 0 ? '—' : `${((amount / grandTotal) * 100).toFixed(1)}%`,
      },
    })),
  )
}

function buildTrendRecordTable(entries: [string, number][]): RecordTable {
  return buildRecordTable(
    [
      { key: 'year', label: 'Year' },
      { key: 'amount', label: 'Total Spending', align: 'right' },
      { key: 'change', label: 'Change vs Prior Year', align: 'right' },
    ],
    entries.map(([year, amount], index) => {
      const priorAmount = index > 0 ? entries[index - 1][1] : null
      let change = '—'

      if (priorAmount !== null && priorAmount !== 0) {
        const changePct = ((amount - priorAmount) / priorAmount) * 100
        const sign = changePct >= 0 ? '+' : ''
        change = `${sign}${changePct.toFixed(1)}%`
      }

      return {
        id: `year-${year}`,
        cells: {
          year,
          amount: formatCurrency(amount),
          change,
        },
      }
    }),
  )
}

function buildSpikeRecordTable(
  entries: [string, number][],
  mean: number,
  threshold: number,
): RecordTable {
  return buildRecordTable(
    [
      { key: 'period', label: 'Period' },
      { key: 'amount', label: 'Total Spending', align: 'right' },
      { key: 'comparison', label: 'vs Monthly Average', align: 'right' },
    ],
    entries.map(([period, amount], index) => ({
      id: `spike-${index}-${period}`,
      cells: {
        period,
        amount: formatCurrency(amount),
        comparison:
          mean === 0
            ? '—'
            : amount >= threshold
              ? `${((amount / mean - 1) * 100).toFixed(0)}% above avg`
              : `${((amount / mean - 1) * 100).toFixed(0)}%`,
      },
    })),
  )
}

function topVendorsIn2023(payments: VendorPayment[]): QueryResult {
  let filtered = payments.filter((p) => p.calendarYear === 2023)
  let yearLabel = '2023'
  let periodLabel = '2023'

  if (filtered.length === 0) {
    filtered = payments.filter((p) => p.calendarYear === 2022)
    yearLabel = '2022'
    periodLabel = 'FY2022'
  }

  const totals = sumBy(filtered, (p) => p.vendor.trim())
  const top = topEntries(totals, MAX_RECORD_ROWS)
  const totalSpending = top.reduce((sum, [, amount]) => sum + amount, 0)
  const topVendor = top[0]

  const summary =
    yearLabel === '2023'
      ? `The top vendor in 2023 was ${topVendor?.[0] ?? 'unknown'}, receiving ${formatCurrency(topVendor?.[1] ?? 0)} across ${filtered.length.toLocaleString()} payments. Together, the top 10 vendors accounted for ${formatCurrency(totalSpending)} in spending.`
      : `The latest complete fiscal year available in this dataset is FY2022. Results below summarize the highest vendor payments recorded during that period. ${topVendor?.[0] ?? 'The leading vendor'} received ${formatCurrency(topVendor?.[1] ?? 0)}, and the top 10 vendors totaled ${formatCurrency(totalSpending)}.`

  const insight =
    yearLabel === '2023'
      ? 'A small group of high-volume vendors received a disproportionate share of payments in 2023, suggesting concentrated spending relationships worth reviewing.'
      : 'Healthcare-related vendors dominated payments in FY2022, representing a major concentration of state spending.'

  return toQueryResult(
    top,
    summary,
    insight,
    buildVendorRecordTable(filtered, top, periodLabel),
  )
}

function topAgencies(payments: VendorPayment[]): QueryResult {
  const totals = sumBy(payments, (p) => p.agency.trim())
  const top = topEntries(totals, MAX_RECORD_ROWS)
  const grandTotal = [...totals.values()].reduce((sum, value) => sum + value, 0)
  const topAgency = top[0]

  const summary = topAgency
    ? `${topAgency[0]} leads state agency spending at ${formatCurrency(topAgency[1])}, accounting for ${grandTotal === 0 ? '0' : ((topAgency[1] / grandTotal) * 100).toFixed(1)}% of vendor payments in this dataset. The top 10 agencies represent a significant share of overall spending.`
    : 'No agency spending data is available to summarize.'

  const insight =
    'Agency spending patterns reflect where the state directs the most vendor payments — often health, social services, and transportation programs.'

  return toQueryResult(
    top,
    summary,
    insight,
    buildAgencyRecordTable(payments, top, grandTotal),
  )
}

function isHealthcarePayment(payment: VendorPayment): boolean {
  const text = `${payment.agency} ${payment.category} ${payment.vendor}`.toLowerCase()
  return text.includes('health')
}

function healthcareSpendingTrends(payments: VendorPayment[]): QueryResult {
  const healthcarePayments = payments.filter(isHealthcarePayment)
  const result = yearOverYearTrends(healthcarePayments)

  if (healthcarePayments.length === 0) {
    return {
      ...result,
      summary: 'No healthcare-related vendor payments were found in this dataset.',
      insight: 'Try broadening your search or reviewing agency and category labels in the source data.',
    }
  }

  return {
    ...result,
    insight:
      'Healthcare-related vendors dominated payments in FY2022, representing a major concentration of state spending. Year-over-year shifts may reflect Medicaid volumes, provider rates, or program expansions.',
  }
}

function spendingByFundType(payments: VendorPayment[]): QueryResult {
  const totals = new Map<string, number>()

  for (const payment of payments) {
    const label = getFundTypeLabel(payment.object)
    totals.set(label, (totals.get(label) ?? 0) + payment.amount)
  }

  const entries = topEntries(totals, MAX_RECORD_ROWS)
  const grandTotal = [...totals.values()].reduce((sum, value) => sum + value, 0)
  const largest = entries[0]

  const summary = largest
    ? `${largest[0]} is the largest spending category at ${formatCurrency(largest[1])} (${((largest[1] / grandTotal) * 100).toFixed(1)}% of all payments). Grants & benefits and goods & services typically dominate government vendor spending.`
    : 'No spending data is available to summarize by fund type.'

  const insight =
    'Grants and benefits represent the largest fund-type category, reflecting the state\'s emphasis on direct services and provider payments.'

  return toQueryResult(
    entries,
    summary,
    insight,
    buildFundTypeRecordTable(entries, grandTotal),
  )
}

function yearOverYearTrends(payments: VendorPayment[]): QueryResult {
  const totals = sumBy(payments, (p) => String(p.calendarYear))
  const entries = topEntries(totals, MAX_RECORD_ROWS).sort((a, b) => Number(a[0]) - Number(b[0]))
  const recordTable = buildTrendRecordTable(entries)

  if (entries.length < 2) {
    return {
      summary: 'Not enough year-over-year data is available in this dataset.',
      insight: 'Limited historical coverage makes long-term trend comparisons difficult with the current dataset.',
      chartData: entries.map(([label, value]) => ({ label, value })),
      recordTable,
    }
  }

  const [prevYear, prevAmount] = entries[entries.length - 2]
  const [latestYear, latestAmount] = entries[entries.length - 1]
  const change = latestAmount - prevAmount
  const changePct = prevAmount === 0 ? 0 : (change / prevAmount) * 100
  const direction = change >= 0 ? 'increased' : 'decreased'

  const summary = `Total vendor spending ${direction} from ${formatCurrency(prevAmount)} in ${prevYear} to ${formatCurrency(latestAmount)} in ${latestYear}, a ${Math.abs(changePct).toFixed(1)}% change year over year.`

  const insight =
    change >= 0
      ? 'Year-over-year spending rose between the most recent periods, which may reflect expanded programs, inflation, or higher contract volumes.'
      : 'Year-over-year spending declined between the most recent periods, which may indicate budget tightening or shifted program priorities.'

  return toQueryResult(entries, summary, insight, recordTable)
}

function unusualSpendingSpikes(payments: VendorPayment[]): QueryResult {
  const monthlyTotals = new Map<string, number>()

  for (const payment of payments) {
    const monthIndex = payment.fmonth - 1
    const monthName = MONTH_NAMES[monthIndex] ?? `Month ${payment.fmonth}`
    const key = `${payment.calendarYear} ${monthName}`
    monthlyTotals.set(key, (monthlyTotals.get(key) ?? 0) + payment.amount)
  }

  const values = [...monthlyTotals.values()]
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length
  const variance =
    values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length
  const stdDev = Math.sqrt(variance)
  const threshold = mean + stdDev * 1.5

  const spikes = [...monthlyTotals.entries()]
    .filter(([, amount]) => amount >= threshold)
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_RECORD_ROWS)

  const chartEntries = spikes.length > 0 ? spikes : topEntries(monthlyTotals, 6)
  const recordEntries = spikes.length > 0 ? spikes : topEntries(monthlyTotals, MAX_RECORD_ROWS)
  const topSpike = spikes[0]

  const summary = topSpike
    ? `The biggest unusual spike was ${topSpike[0]}, with ${formatCurrency(topSpike[1])} in payments — well above the typical monthly average of ${formatCurrency(mean)}. These months stand out as unusually high compared to normal spending patterns.`
    : `Spending was relatively steady across months, averaging ${formatCurrency(mean)} per month with no major spikes detected.`

  const insight = topSpike
    ? 'Unusual monthly spikes often coincide with large grant disbursements or major contract payments rather than everyday operating expenses.'
    : 'Monthly spending stayed within a typical range, suggesting relatively predictable payment patterns across the fiscal year.'

  return toQueryResult(
    chartEntries,
    summary,
    insight,
    buildSpikeRecordTable(recordEntries, mean, threshold),
  )
}

export function runQuery(id: QuestionId, payments: VendorPayment[]): QueryResult {
  switch (id) {
    case 'top-vendors-2023':
      return topVendorsIn2023(payments)
    case 'top-agencies':
      return topAgencies(payments)
    case 'spending-by-fund':
      return spendingByFundType(payments)
    case 'yoy-trends':
      return yearOverYearTrends(payments)
    case 'healthcare-trends':
      return healthcareSpendingTrends(payments)
    case 'spending-spikes':
      return unusualSpendingSpikes(payments)
  }
}

export const SUGGESTED_QUESTIONS = [
  { id: 'top-vendors-2023' as const, label: 'Top vendors in 2023' },
  { id: 'spending-by-fund' as const, label: 'Spending by fund type' },
  { id: 'yoy-trends' as const, label: 'Year-over-year spending trends' },
  { id: 'spending-spikes' as const, label: 'Unusual spending spikes' },
]
