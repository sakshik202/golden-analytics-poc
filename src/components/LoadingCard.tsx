interface LoadingCardProps {
  message?: string
}

export function LoadingCard({
  message = 'Analyzing government spending data...',
}: LoadingCardProps) {
  return (
    <section className="card state-card loading-card">
      <div className="spinner" aria-hidden="true" />
      <p>{message}</p>
    </section>
  )
}
