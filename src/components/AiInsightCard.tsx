interface AiInsightCardProps {
  insight: string
}

export function AiInsightCard({ insight }: AiInsightCardProps) {
  return (
    <section className="card insight-card">
      <div className="insight-header">
        <span className="insight-icon" aria-hidden="true">
          ✦
        </span>
        <h2>AI Insight</h2>
      </div>
      <p>{insight}</p>
    </section>
  )
}
