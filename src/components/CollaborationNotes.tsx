const NOTES = [
  'AI initially suggested a technical analytics dashboard with filters and dense tables.',
  'I simplified the experience into guided questions for non-technical users.',
  'I intentionally avoided SQL exposure and backend complexity for this prototype.',
]

export function CollaborationNotes() {
  return (
    <section className="card collaboration-card">
      <h2>AI Collaboration Notes</h2>
      <ul>
        {NOTES.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </section>
  )
}
