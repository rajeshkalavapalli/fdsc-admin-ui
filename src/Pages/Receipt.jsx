import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { Box, Stack, Typography } from '@mui/material'
import api, { errorMessage } from '../configurations/api'
import { COURSE_LABELS } from '../configurations/enquiries'
import { amountInWords, formatDay, money } from '../configurations/fees'
import PrintPage, { Letterhead } from '../components/PrintPage'
import { fonts } from '../Theme/theme'

// Thin lines that print crisply (no grey fills or rounded boxes on paper).
const LINE = '1px solid #d6d3cc'
const STRONG_LINE = '1.5px solid #0b1a33'

function Line({ label, value }) {
  if (!value) return null
  return (
    <Stack direction="row" sx={{ py: 0.9, borderBottom: '1px dashed', borderColor: 'divider', gap: 2 }}>
      <Typography sx={{ width: { xs: 130, sm: 190 }, flex: 'none', fontSize: 14, color: 'text.secondary' }}>{label}</Typography>
      <Typography sx={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 600, overflowWrap: 'anywhere' }}>{value}</Typography>
    </Stack>
  )
}

/* One fee receipt, ready to print on A4 or save as PDF. */
export default function Receipt() {
  const { id } = useParams()
  const location = useLocation()
  const [receipt, setReceipt] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setReceipt(null)
    setError('')
    api.get(`/payments/${id}`)
      .then(({ data }) => {
        setReceipt(data.receipt)
        document.title = `Receipt ${data.receipt.ReceiptNo.replaceAll('/', '-')} - ${data.receipt.StudentName}`
      })
      .catch((err) => setError(errorMessage(err, 'Could not load the receipt.')))
    return () => {
      document.title = 'FDSC Admin'
    }
  }, [id])

  const r = receipt
  return (
    <PrintPage
      backTo={r ? `/students/${r.StudentId}` : '/students'}
      backLabel={r ? `Back to ${r.StudentName}` : 'Back to students'}
      error={error}
      notice={r && location.state?.justPaid && !r.IsCancelled ? `Payment saved. Receipt ${r.ReceiptNo} is ready to print. Balance: ${money(r.BalanceAfter)}.` : ''}
    >
      {r && (
        <>
          {r.IsCancelled && (
            <Typography
              aria-hidden="true"
              sx={{ position: 'absolute', top: '42%', left: 0, right: 0, textAlign: 'center', transform: 'rotate(-18deg)', fontSize: { xs: 56, sm: 96 }, fontWeight: 800, letterSpacing: '.12em', color: 'rgba(179,38,30,.16)', pointerEvents: 'none' }}
            >
              CANCELLED
            </Typography>
          )}

          <Letterhead
            title="Fee Receipt"
            right={
              <>
                <div>Receipt No: <strong>{r.ReceiptNo}</strong></div>
                <div>Date: <strong>{formatDay(r.PaidOn)}</strong></div>
              </>
            }
          />

          <Line label="Received from" value={r.StudentName} />
          <Line label="Student number" value={r.StudentNo} />
          <Line label="Course" value={`${COURSE_LABELS[r.Course] || r.Course}${r.Batch ? ` (${r.Batch})` : ''}`} />
          <Line label="Parent / guardian" value={r.GuardianName} />
          <Line label="Mobile" value={`+91 ${r.Phone}`} />
          <Line label="Paid by" value={`${r.Mode}${r.Reference ? ` · Ref: ${r.Reference}` : ''}`} />

          {/* Amount received: a clean band between two lines (no grey box, no rounded border). */}
          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ mt: 3, alignItems: { sm: 'center' }, gap: 2, py: 2, px: 0.5, borderTop: STRONG_LINE, borderBottom: STRONG_LINE }}>
            <Box sx={{ flex: 'none' }}>
              <Typography sx={{ fontSize: 11, fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase', color: 'text.secondary' }}>Amount received</Typography>
              <Typography sx={{ fontFamily: fonts.display, fontWeight: 600, fontSize: 38, lineHeight: 1.1, color: 'primary.main' }}>{money(r.Amount)}</Typography>
            </Box>
            <Typography sx={{ flex: 1, minWidth: 0, fontSize: 14.5, fontStyle: 'italic', textAlign: { sm: 'right' } }}>{amountInWords(r.Amount)}</Typography>
          </Stack>

          {r.IsCancelled && (
            <Typography sx={{ mt: 2, py: 1, borderTop: LINE, borderBottom: LINE, color: '#b3261e', fontSize: 14 }}>
              This receipt was cancelled{r.CancelledByName ? ` by ${r.CancelledByName}` : ''}. Reason: {r.CancelReason}
            </Typography>
          )}

          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-end', mt: 7, gap: 3 }}>
            <Box sx={{ fontSize: 13, color: 'text.secondary' }}>
              Received by: <strong style={{ color: '#111827' }}>{r.ReceivedByName || 'FDSC'}</strong>
            </Box>
            <Box sx={{ width: 220, textAlign: 'center', borderTop: '1px solid #111827', pt: 0.75, fontSize: 13 }}>Authorised signature</Box>
          </Stack>

          <Typography sx={{ mt: 4, pt: 1.5, borderTop: LINE, fontSize: 12, color: 'text.secondary', textAlign: 'center' }}>
            Fees once paid are subject to the centre&apos;s refund rules. Please keep this receipt safely. This is a computer-generated receipt.
          </Typography>
        </>
      )}
    </PrintPage>
  )
}
