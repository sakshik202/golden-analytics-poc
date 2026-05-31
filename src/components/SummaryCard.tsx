interface SummaryCardProps {
  summary: string
}

export function SummaryCard({ summary }: SummaryCardProps) {
  return (
    <section className="card summary-card">
      <h2>Summary</h2>
      <p>{summary}</p>
    </section>
  )
}
