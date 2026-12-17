import { useCallback, useEffect, useState } from 'react'
import { Link as RouterLink, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, LinearProgress, Skeleton,
  Snackbar, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography,
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined'
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined'
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined'
import WhatsAppIcon from '@mui/icons-material/WhatsApp'
import api, { errorMessage } from '../configurations/api'
import { COURSE_LABELS } from '../configurations/enquiries'
import { formatDay, money } from '../configurations/fees'
import AdminLayout from '../components/AdminLayout'
import StudentFormDialog from '../components/StudentFormDialog'
import CollectFeeDialog from '../components/CollectFeeDialog'
import { StudentStatusChip } from './Students'
import { fonts } from '../Theme/theme'

function Detail({ label, value }) {
  if (!value) return null
  return (
    <Box sx={{ mb: 1.5 }}>
      <Typography variant="caption" color="text.disabled" sx={{ display: 'block', textTransform: 'uppercase', letterSpacing: '.08em', fontWeight: 600 }}>{label}</Typography>
      <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{value}</Typography>
    </Box>
  )
}

function FeeFigure({ label, value, color }) {
  return (
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography variant="overline" sx={{ color: 'text.secondary' }}>{label}</Typography>
      <Typography sx={{ fontFamily: fonts.display, fontWeight: 600, fontSize: { xs: 26, md: 34 }, lineHeight: 1.15, color: color || 'text.primary' }}>{value}</Typography>
    </Box>
  )
}

/* Asks for the reason, then cancels one receipt (it stays in the list, marked cancelled). */
function CancelReceiptDialog({ payment, onClose, onCancelled }) {
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setReason('')
    setError('')
  }, [payment])

  if (!payment) return null
  const cancel = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await api.post(`/payments/${payment.PaymentId}/cancel`, { reason })
      onCancelled()
    } catch (err) {
      setError(errorMessage(err, 'Could not cancel the receipt.'))
    }
    setSaving(false)
  }

  return (
    <Dialog open onClose={saving ? undefined : onClose} fullWidth maxWidth="xs" slotProps={{ paper: { component: 'form', onSubmit: cancel, noValidate: true } }}>
      <DialogTitle>Cancel receipt {payment.ReceiptNo}?</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          {money(payment.Amount)} will be added back to the student&apos;s balance. The receipt stays on record, marked as cancelled. This cannot be undone.
        </Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <TextField label="Reason for cancelling *" value={reason} onChange={(e) => setReason(e.target.value)} autoFocus multiline minRows={2} slotProps={{ htmlInput: { maxLength: 300 } }} />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={saving}>Keep receipt</Button>
        <Button type="submit" variant="contained" color="error" loading={saving} disabled={reason.trim().length < 5}>Cancel receipt</Button>
      </DialogActions>
    </Dialog>
  )
}

export default function StudentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [toast, setToast] = useState(location.state?.toast || '')
  const [collecting, setCollecting] = useState(false)
  const [editing, setEditing] = useState(false)
  const [cancelling, setCancelling] = useState(null)

  const load = useCallback(async () => {
    setError('')
    try {
      const { data: result } = await api.get(`/students/${id}`)
      setData(result)
    } catch (err) {
      setError(errorMessage(err, 'Could not load the student.'))
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  const student = data?.student
  const payments = data?.payments || []
  const total = Number(student?.TotalFee || 0)
  const paid = Number(student?.Paid || 0)
  const balance = Number(student?.Balance || 0)
  const percent = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 100

  return (
    <AdminLayout>
      <Button component={RouterLink} to="/students" startIcon={<ArrowBackIcon />} sx={{ mb: 1.5, ml: -1 }}>All students</Button>
      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {!student && !error && <Skeleton variant="rounded" height={220} />}

      {student && (
        <>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { md: 'flex-end' }, mb: 3 }}>
            <Box>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1 }}>
                <Typography variant="h2">{student.Name}</Typography>
                <StudentStatusChip status={student.Status} />
              </Stack>
              <Typography color="text.secondary">
                {student.StudentNo} · {COURSE_LABELS[student.Course] || student.Course}{student.Batch ? ` · ${student.Batch}` : ''}
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
              <Button variant="outlined" startIcon={<EditOutlinedIcon />} onClick={() => setEditing(true)}>Edit</Button>
              <Button variant="outlined" startIcon={<DescriptionOutlinedIcon />} component={RouterLink} to={`/students/${student.StudentId}/statement`}>Statement</Button>
              <Button variant="contained" color="secondary" startIcon={<PaymentsOutlinedIcon />} disabled={!(balance > 0)} onClick={() => setCollecting(true)}>Collect fee</Button>
            </Stack>
          </Stack>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, lg: 8 }}>
              <Card sx={{ mb: 2.5 }}>
                <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
                  <Stack direction="row" spacing={2}>
                    <FeeFigure label="Total fee" value={money(total)} />
                    <FeeFigure label="Paid" value={money(paid)} color="#1d6b3c" />
                    <FeeFigure label="Balance" value={money(balance)} color={balance > 0 ? '#b3261e' : '#1d6b3c'} />
                  </Stack>
                  <LinearProgress variant="determinate" value={percent} color="secondary" sx={{ mt: 2.5, height: 8, borderRadius: 4, bgcolor: 'brand.paper2' }} />
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {balance > 0 ? `${percent}% of the fee is paid. ${money(balance)} is still to be collected.` : 'The fee is fully paid.'}
                  </Typography>
                  {/* How the total is made up (only when the fee was entered in parts). */}
                  {Number(student.ApplicationFee) + Number(student.ExamFee) > 0 && (
                    <Stack direction="row" sx={{ mt: 2, flexWrap: 'wrap', gap: 1 }}>
                      {[['Application fee', student.ApplicationFee], ['Course fee', student.CourseFee], ['Exam fee', student.ExamFee]]
                        .filter(([, amount]) => Number(amount) > 0)
                        .map(([label, amount]) => (
                          <Box key={label} sx={{ px: 1.5, py: 0.75, borderRadius: '10px', bgcolor: 'brand.paper', border: '1px solid', borderColor: 'divider', fontSize: 13.5 }}>
                            <Box component="span" sx={{ color: 'text.secondary' }}>{label}</Box>{' '}
                            <strong>{money(amount)}</strong>
                          </Box>
                        ))}
                    </Stack>
                  )}
                </CardContent>
              </Card>

              <Card>
                <Stack direction="row" sx={{ px: 2.5, py: 2, alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider' }}>
                  <Typography variant="h4">Payments</Typography>
                  <Typography variant="body2" color="text.secondary">{payments.filter((p) => !p.IsCancelled).length} receipt(s)</Typography>
                </Stack>
                <TableContainer>
                  <Table sx={{ minWidth: 720 }}>
                    <TableHead>
                      <TableRow sx={{ '& th': { fontWeight: 600, color: 'text.secondary', bgcolor: 'brand.paper' } }}>
                        <TableCell>Receipt</TableCell>
                        <TableCell>Date</TableCell>
                        <TableCell>Paid by</TableCell>
                        <TableCell align="right">Amount</TableCell>
                        <TableCell align="right">Balance after</TableCell>
                        <TableCell align="right" />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {payments.map((p) => (
                        <TableRow key={p.PaymentId} sx={{ '&:last-child td': { borderBottom: 0 }, ...(p.IsCancelled && { '& td': { color: 'text.disabled' } }) }}>
                          <TableCell sx={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                            {p.ReceiptNo}
                            {p.IsCancelled && <Chip size="small" label="Cancelled" sx={{ ml: 1, height: 20, fontWeight: 600 }} />}
                          </TableCell>
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDay(p.PaidOn)}</TableCell>
                          <TableCell sx={{ minWidth: 190 }}>
                            {p.Mode}
                            {p.Reference && <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', overflowWrap: 'anywhere' }}>{p.Reference}</Typography>}
                            {p.Note && <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', fontStyle: 'italic', overflowWrap: 'anywhere' }}>Note: {p.Note}</Typography>}
                            {p.IsCancelled && <Typography variant="caption" sx={{ display: 'block' }}>Reason: {p.CancelReason}</Typography>}
                          </TableCell>
                          <TableCell align="right" sx={{ whiteSpace: 'nowrap', fontWeight: 600, textDecoration: p.IsCancelled ? 'line-through' : 'none' }}>{money(p.Amount)}</TableCell>
                          <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>{p.IsCancelled ? '-' : money(p.BalanceAfter)}</TableCell>
                          <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                            <Tooltip title="Open receipt">
                              <IconButton size="small" component={RouterLink} to={`/receipts/${p.PaymentId}`} aria-label={`Open receipt ${p.ReceiptNo}`}><ReceiptLongOutlinedIcon fontSize="small" /></IconButton>
                            </Tooltip>
                            {!p.IsCancelled && (
                              <Tooltip title="Cancel this receipt">
                                <IconButton size="small" onClick={() => setCancelling(p)} aria-label={`Cancel receipt ${p.ReceiptNo}`} sx={{ color: 'text.disabled', '&:hover': { color: 'error.main' } }}><BlockOutlinedIcon fontSize="small" /></IconButton>
                              </Tooltip>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                      {payments.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} sx={{ py: 6, textAlign: 'center', color: 'text.secondary', borderBottom: 0 }}>
                            No payments yet. Click &quot;Collect fee&quot; when the student pays.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, lg: 4 }}>
              <Card>
                <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                  <Typography variant="h4" sx={{ mb: 2 }}>Student details</Typography>
                  <Stack direction="row" spacing={1} sx={{ mb: 2.5 }}>
                    <Button size="small" variant="outlined" startIcon={<PhoneOutlinedIcon />} href={`tel:+91${student.Phone}`}>Call</Button>
                    <Button size="small" variant="outlined" startIcon={<WhatsAppIcon />} href={`https://wa.me/91${student.Phone}`} target="_blank" rel="noreferrer">WhatsApp</Button>
                  </Stack>
                  <Detail label="Mobile" value={`+91 ${student.Phone}`} />
                  <Detail label="Parent / guardian" value={student.GuardianName} />
                  <Detail label="Email" value={student.Email} />
                  <Detail label="Address" value={student.Address} />
                  <Detail label="Joined on" value={formatDay(student.JoinedOn)} />
                  <Detail label="Notes" value={student.Notes} />
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <CollectFeeDialog
            open={collecting}
            student={student}
            onClose={() => setCollecting(false)}
            onPaid={(result) => { setCollecting(false); navigate(`/receipts/${result.paymentId}`, { state: { justPaid: true } }) }}
          />
          <StudentFormDialog
            open={editing}
            student={student}
            onClose={() => setEditing(false)}
            onSaved={() => { setEditing(false); setToast('Student saved.'); load() }}
          />
          <CancelReceiptDialog
            payment={cancelling}
            onClose={() => setCancelling(null)}
            onCancelled={() => { setCancelling(null); setToast('Receipt cancelled. The amount is back in the balance.'); load() }}
          />
        </>
      )}
      <Snackbar open={Boolean(toast)} autoHideDuration={3000} onClose={() => setToast('')} message={toast} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} />
    </AdminLayout>
  )
}
