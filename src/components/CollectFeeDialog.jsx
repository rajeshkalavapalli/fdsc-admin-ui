import { useEffect, useState } from 'react'
import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material'
import api, { errorMessage } from '../configurations/api'
import { PAYMENT_MODES, cleanAmountInput, money, todayISO } from '../configurations/fees'
import { fonts } from '../Theme/theme'

function Figure({ label, value, strong }) {
  return (
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textTransform: 'uppercase', letterSpacing: '.08em', fontWeight: 600 }}>{label}</Typography>
      <Typography sx={{ fontFamily: fonts.display, fontWeight: 600, fontSize: strong ? 26 : 20, lineHeight: 1.2, color: strong ? 'primary.main' : 'text.primary' }}>{value}</Typography>
    </Box>
  )
}

/* Collect a fee payment from one student. On success onPaid({ paymentId, receiptNo, balanceAfter }) is called
   (the page then opens the receipt). student: { StudentId, Name, StudentNo, TotalFee, Paid, Balance }. */
export default function CollectFeeDialog({ open, student, onClose, onPaid }) {
  const [amount, setAmount] = useState('')
  const [paidOn, setPaidOn] = useState(todayISO())
  const [mode, setMode] = useState('Cash')
  const [reference, setReference] = useState('')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setAmount('')
    setPaidOn(todayISO())
    setMode('Cash')
    setReference('')
    setNote('')
    setError('')
  }, [open, student?.StudentId])

  if (!student) return null
  const balance = Number(student.Balance || 0)
  const entered = Number(amount || 0)
  const tooMuch = entered > balance
  const after = Math.max(0, Math.round((balance - entered) * 100) / 100)

  const save = async (e) => {
    e.preventDefault()
    if (saving) return
    setSaving(true)
    setError('')
    try {
      const { data } = await api.post(`/students/${student.StudentId}/payments`, { amount, paidOn, mode, reference, note })
      onPaid(data)
    } catch (err) {
      setError(errorMessage(err, 'Could not record the payment. Check the student before trying again.'))
    }
    setSaving(false)
  }

  return (
    <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="sm" slotProps={{ paper: { component: 'form', onSubmit: save, noValidate: true } }}>
      <DialogTitle sx={{ pb: 0.5 }}>
        Collect fee
        <Typography variant="body2" color="text.secondary">{student.Name} · {student.StudentNo}</Typography>
      </DialogTitle>
      <DialogContent sx={{ pt: '16px !important' }}>
        <Stack direction="row" spacing={2} sx={{ p: 2, mb: 2.5, borderRadius: 1, bgcolor: 'brand.paper', border: '1px solid', borderColor: 'divider' }}>
          <Figure label="Total fee" value={money(student.TotalFee)} />
          <Figure label="Paid so far" value={money(student.Paid)} />
          <Figure label="Balance" value={money(balance)} strong />
        </Stack>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Grid container spacing={1.5}>
          <Grid size={12}>
            <TextField
              label="Amount received *"
              value={amount}
              onChange={(e) => setAmount(cleanAmountInput(e.target.value))}
              autoFocus
              error={tooMuch}
              helperText={tooMuch ? `More than the balance of ${money(balance)}.` : entered > 0 ? `Balance after this payment: ${money(after)}` : ' '}
              slotProps={{ input: { startAdornment: <InputAdornment position="start">₹</InputAdornment>, sx: { fontSize: 22, fontWeight: 600 } }, htmlInput: { inputMode: 'decimal' } }}
            />
            <Stack direction="row" spacing={1} sx={{ mt: 0.5, flexWrap: 'wrap', rowGap: 1 }}>
              <Chip label={`Full balance ${money(balance)}`} onClick={() => setAmount(String(balance))} variant="outlined" clickable />
              {[1000, 2000, 5000, 10000].filter((n) => n < balance).map((n) => (
                <Chip key={n} label={money(n)} onClick={() => setAmount(String(n))} variant="outlined" clickable />
              ))}
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField select label="Paid by *" value={mode} onChange={(e) => setMode(e.target.value)}>
              {PAYMENT_MODES.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField type="date" label="Payment date" value={paidOn} onChange={(e) => setPaidOn(e.target.value)} slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: todayISO() } }} />
          </Grid>
          {mode !== 'Cash' && (
            <Grid size={12}>
              <TextField
                label={mode === 'Cheque' ? 'Cheque number' : 'Transaction / reference number'}
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                slotProps={{ htmlInput: { maxLength: 100 } }}
              />
            </Grid>
          )}
          <Grid size={12}>
            <TextField label="Note (optional, only admins see this)" placeholder="e.g. First instalment" value={note} onChange={(e) => setNote(e.target.value)} slotProps={{ htmlInput: { maxLength: 300 } }} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={saving}>Cancel</Button>
        <Button type="submit" variant="contained" color="secondary" loading={saving} disabled={!(entered > 0) || tooMuch}>
          {entered > 0 && !tooMuch ? `Receive ${money(entered)} and make receipt` : 'Receive and make receipt'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
