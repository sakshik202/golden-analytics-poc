import type { RecordTable } from '../types'

interface ResultsTableProps {
  recordTable: RecordTable
}

export function ResultsTable({ recordTable }: ResultsTableProps) {
  const { columns, rows } = recordTable

  return (
    <section className="card table-card">
      <div className="table-header">
        <h2>Results</h2>
        <p className="table-helper">
          Showing summarized records from Washington State vendor payment data.
        </p>
      </div>

      <div className="table-scroll">
        <table className="results-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={column.align === 'right' ? 'align-right' : undefined}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id} className={index % 2 === 1 ? 'row-alt' : undefined}>
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={column.align === 'right' ? 'align-right' : undefined}
                    data-label={column.label}
                  >
                    {row.cells[column.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
