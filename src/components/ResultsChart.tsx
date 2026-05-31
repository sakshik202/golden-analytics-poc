import { useMemo } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import type { ChartPoint } from '../types'
import { formatCompactCurrency, truncateLabel } from '../utils/format'

interface ResultsChartProps {
  data: ChartPoint[]
}

export function ResultsChart({ data }: ResultsChartProps) {
  const chartData = useMemo(
    () =>
      data.map((point) => ({
        ...point,
        shortLabel: truncateLabel(point.label, 18),
      })),
    [data],
  )

  return (
    <section className="card chart-card">
      <h2>Chart</h2>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 16, right: 24, left: 8, bottom: 64 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
            <XAxis
              dataKey="shortLabel"
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              angle={-40}
              textAnchor="end"
              interval={0}
              height={80}
              tickMargin={12}
            />
            <YAxis
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              tickFormatter={(value: number) => formatCompactCurrency(value)}
              width={80}
              tickMargin={8}
            />
            <Tooltip
              cursor={{ fill: 'rgba(99, 102, 241, 0.12)' }}
              contentStyle={{
                background: '#1e293b',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                color: '#f8fafc',
                padding: '0.75rem 1rem',
              }}
              formatter={(value) => [
                typeof value === 'number' ? formatCompactCurrency(value) : value,
                'Amount',
              ]}
              labelFormatter={(_, payload) => {
                const item = payload?.[0]?.payload as { label?: string } | undefined
                return item?.label ?? ''
              }}
            />
            <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
