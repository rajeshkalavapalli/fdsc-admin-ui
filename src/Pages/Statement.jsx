import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Box, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'
import api, { errorMessage } from '../configurations/api'
import { COURSE_LABELS } from '../configurations/enquiries'
import { formatDay, money, todayISO } from '../configurations/fees'
import PrintPage, { Letterhead } from '../components/PrintPage'

const cell = { py: 1, px: 1.25, fontSize: 13.5, borderColor: '#d9d9d9' }

/* A student's fee statement: the total fee, every payment from the first to the latest, and the balance. */
export default function Statement() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setData(null)
    setError('')
    api.get(`/students/${id}`)
      .then(({ data: result }) => {
        setData(result)
        document.title = `Fee statement - ${result.student.Name} (${result.student.StudentNo})`
      })
      .catch((err) => setError(errorMessage(err, 'Could not load the statement.')))
    return () => {
      document.title = 'FDSC Admin'
    }
  }, [id])

  const s = data?.student
  const payments = data?.payments || []
  const counted = payments.filter((p) => !p.IsCancelled)

  return (
    <PrintPage backTo={s ? `/students/${s.StudentId}` : '/students'} backLabel={s ? `Back to ${s.Name}` : 'Back to students'} error={error}>
      {s && (
        <>
          <Letterhead title="Fee Statement" right={<div>As on: <strong>{formatDay(todayISO())}</strong></div>} />

          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: { xs: 1, sm: 4 }, mb: 2.5, fontSize: 14.5 }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <div>Student: <strong>{s.Name}</strong></div>
              <div>Student number: <strong>{s.StudentNo}</strong></div>
              {s.GuardianName && <div>Parent / guardian: <strong>{s.GuardianName}</strong></div>}
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <div>Course: <strong>{COURSE_LABELS[s.Course] || s.Course}{s.Batch ? ` (${s.Batch})` : ''}</strong></div>
              <div>Mobile: <strong>+91 {s.Phone}</strong></div>
              <div>Joined on: <strong>{formatDay(s.JoinedOn)}</strong></div>
            </Box>
          </Stack>

          <Table size="small" sx={{ border: '1px solid #d9d9d9', '& th': { ...cell, fontWeight: 700, bgcolor: '#f3f1ec' } }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 36 }}>#</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Receipt no.</TableCell>
                <TableCell>Paid by</TableCell>
                <TableCell align="right">Amount paid</TableCell>
                <TableCell align="right">Balance</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {/* The fee as it was agreed: each part, then the total. A fee entered in one amount shows as one line. */}
              {[['Application fee', s.ApplicationFee], ['Course fee', s.CourseFee], ['Exam fee', s.ExamFee]]
                .filter(([, amount]) => Number(amount) > 0)
                .filter(() => Number(s.ApplicationFee) + Number(s.ExamFee) > 0)
                .map(([label, amount]) => (
                  <TableRow key={label}>
                    <TableCell sx={cell} />
                    <TableCell sx={cell}>{formatDay(s.JoinedOn)}</TableCell>
                    <TableCell sx={cell} colSpan={3}>{label}</TableCell>
                    <TableCell sx={cell} align="right">{money(amount)}</TableCell>
                  </TableRow>
                ))}
              <TableRow>
                <TableCell sx={cell} />
                <TableCell sx={cell}>{formatDay(s.JoinedOn)}</TableCell>
                <TableCell sx={{ ...cell, fontWeight: 600 }} colSpan={3}>Total fee for the course</TableCell>
                <TableCell sx={{ ...cell, fontWeight: 600 }} align="right">{money(s.TotalFee)}</TableCell>
              </TableRow>
              {payments.map((p) => (
                <TableRow key={p.PaymentId} sx={p.IsCancelled ? { '& td': { color: '#8a8a8a' } } : undefined}>
                  <TableCell sx={cell}>{p.IsCancelled ? '' : counted.indexOf(p) + 1}</TableCell>
                  <TableCell sx={{ ...cell, whiteSpace: 'nowrap' }}>{formatDay(p.PaidOn)}</TableCell>
                  <TableCell sx={{ ...cell, whiteSpace: 'nowrap' }}>{p.ReceiptNo}</TableCell>
                  <TableCell sx={cell}>
                    {p.Mode}{p.Reference ? ` · ${p.Reference}` : ''}
                    {p.IsCancelled && <div>Cancelled: {p.CancelReason}</div>}
                  </TableCell>
                  <TableCell sx={{ ...cell, whiteSpace: 'nowrap', textDecoration: p.IsCancelled ? 'line-through' : 'none' }} align="right">{money(p.Amount)}</TableCell>
                  <TableCell sx={{ ...cell, whiteSpace: 'nowrap' }} align="right">{p.IsCancelled ? 'not counted' : money(p.BalanceAfter)}</TableCell>
                </TableRow>
              ))}
              {payments.length === 0 && (
                <TableRow>
                  <TableCell sx={{ ...cell, textAlign: 'center', color: '#6b6b6b' }} colSpan={6}>No payments received yet.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          <Stack direction="row" sx={{ justifyContent: 'flex-end', mt: 2.5 }}>
            <Box sx={{ width: { xs: '100%', sm: 320 }, fontSize: 15 }}>
              {[
                ['Total fee', money(s.TotalFee), false],
                [`Total paid (${counted.length} receipt${counted.length === 1 ? '' : 's'})`, money(s.Paid), false],
                ['Balance to pay', money(s.Balance), true],
              ].map(([label, value, strong]) => (
                <Stack key={label} direction="row" sx={{ justifyContent: 'space-between', py: 0.85, borderTop: strong ? '2px solid #111827' : '1px solid #d9d9d9', fontWeight: strong ? 700 : 400, fontSize: strong ? 17 : 15 }}>
                  <span>{label}</span>
                  <span>{value}</span>
                </Stack>
              ))}
            </Box>
          </Stack>

          <Stack direction="row" sx={{ justifyContent: 'flex-end', mt: 7 }}>
            <Box sx={{ width: 220, textAlign: 'center', borderTop: '1px solid #111827', pt: 0.75, fontSize: 13 }}>Authorised signature</Box>
          </Stack>

          <Typography sx={{ mt: 4, pt: 1.5, borderTop: '1px solid', borderColor: 'divider', fontSize: 12, color: 'text.secondary', textAlign: 'center' }}>
            This statement lists the payments recorded by FDSC up to the date above. This is a computer-generated statement.
          </Typography>
        </>
      )}
    </PrintPage>
  )
}
