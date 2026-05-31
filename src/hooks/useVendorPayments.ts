import { useEffect, useState } from 'react'
import Papa from 'papaparse'
import type { VendorPayment } from '../types'

interface UseVendorPaymentsResult {
  payments: VendorPayment[]
  loading: boolean
  error: string | null
}

function parseCalendarYear(fy: number, fmonth: number): number {
  return fmonth <= 6 ? fy - 1 : fy
}

function normalizeRow(row: Record<string, string>): VendorPayment | null {
  const amount = parseFloat(row.Amount?.replace(/,/g, '') ?? '')
  const fy = parseInt(row.FY ?? '', 10)
  const fmonth = parseInt(row.FMonth ?? '', 10)

  if (!row.Vendor?.trim() || Number.isNaN(amount) || Number.isNaN(fy) || Number.isNaN(fmonth)) {
    return null
  }

  return {
    bien: row.Bien?.trim() ?? '',
    fy,
    fmonth,
    agency: row.Agency?.trim() ?? '',
    object: row.Object?.trim() ?? '',
    category: row.Category?.trim() ?? '',
    vendor: row.Vendor.trim(),
    amount,
    calendarYear: parseCalendarYear(fy, fmonth),
  }
}

export function useVendorPayments(): UseVendorPaymentsResult {
  const [payments, setPayments] = useState<VendorPayment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadData() {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch('/data/vendor-payments.csv')
        if (!response.ok) {
          throw new Error('Could not load spending data. Please try again later.')
        }

        const csvText = await response.text()

        Papa.parse<Record<string, string>>(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            if (cancelled) return

            if (results.errors.length > 0) {
              setError('Some rows in the spending data could not be read.')
              setLoading(false)
              return
            }

            const parsed = results.data
              .map(normalizeRow)
              .filter((row): row is VendorPayment => row !== null)

            if (parsed.length === 0) {
              setError('No valid payment records were found in the dataset.')
            } else {
              setPayments(parsed)
            }

            setLoading(false)
          },
          error: () => {
            if (cancelled) return
            setError('Failed to parse spending data.')
            setLoading(false)
          },
        })
      } catch (err) {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Something went wrong loading the data.')
        setLoading(false)
      }
    }

    loadData()

    return () => {
      cancelled = true
    }
  }, [])

  return { payments, loading, error }
}
