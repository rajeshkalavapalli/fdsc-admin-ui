import { useEffect, useRef, useState } from 'react'
import {
  Alert, Box, Button, Collapse, Dialog, DialogActions, DialogContent, Grid, IconButton, InputAdornment, MenuItem, Stack, TextField, Typography, useMediaQuery,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import CurrencyRupeeOutlinedIcon from '@mui/icons-material/CurrencyRupeeOutlined'
import FamilyRestroomOutlinedIcon from '@mui/icons-material/FamilyRestroomOutlined'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import CheckRoundedIcon from '@mui/icons-material/CheckRounded'
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded'
import api, { errorMessage } from '../configurations/api'
import { COURSE_LABELS } from '../configurations/enquiries'
import { STUDENT_STATUSES, cleanAmountInput, money, todayISO } from '../configurations/fees'
import { fonts } from '../Theme/theme'

const NAVY = '#0b1a33'
const GOLD = '#c9a04e'

const FEES = [
  { key: 'applicationFee', label: 'Application fee', hint: 'One-time, at joining' },
  { key: 'courseFee', label: 'Course fee', hint: 'Tuition and guidance' },
  { key: 'examFee', label: 'Exam fee', hint: 'Board / university exam' },
]

const empty = {
  name: '', phone: '', email: '', guardianName: '', address: '', course: '', courseOther: '', batch: '',
  applicationFee: '', courseFee: '', examFee: '', joinedOn: '', status: 'Active', notes: '',
}

const amountText = (n) => (Number(n) ? String(Number(n)) : '')

const fromStudent = (s) => {
  const hasBreakdown = Number(s.ApplicationFee) || Number(s.CourseFee) || Number(s.ExamFee)
  const listed = Boolean(COURSE_LABELS[s.Course])
  return {
    name: s.Name || '',
    phone: s.Phone || '',
    email: s.Email || '',
    guardianName: s.GuardianName || '',
    address: s.Address || '',
    // A course typed by hand shows as "Other" with its name in the box below.
    course: listed ? s.Course : 'other',
    courseOther: listed ? '' : s.Course || '',
    batch: s.Batch || '',
    applicationFee: amountText(s.ApplicationFee),
    // A student saved before the breakdown existed: the whole fee shows as the course fee.
    courseFee: hasBreakdown ? amountText(s.CourseFee) : amountText(s.TotalFee),
    examFee: amountText(s.ExamFee),
    joinedOn: s.JoinedOn || '',
    status: s.Status || 'Active',
    notes: s.Notes || '',
  }
}

const sumFees = (v) => Math.round(FEES.reduce((total, f) => total + (Number(v[f.key]) || 0), 0) * 100) / 100

/* Compact outlined field (MUI): the label sits inside while empty and moves up onto the border when
   the field is in use. Soft rounded corners, a light border and a gold glow when focused. */
const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '10px',
    bgcolor: '#fff',
    fontSize: 14.5,
    transition: 'box-shadow .2s, border-color .2s',
    '& .MuiOutlinedInput-notchedOutline': { borderColor: alpha(NAVY, 0.16), transition: 'border-color .2s' },
    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: alpha(NAVY, 0.38) },
    '&.Mui-focused': { boxShadow: `0 0 0 4px ${alpha(GOLD, 0.18)}` },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: NAVY, borderWidth: '1.5px' },
    '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: '#b3412b' },
  },
  '& .MuiInputLabel-root': { fontSize: 14.5, color: alpha(NAVY, 0.6) },
  '& .MuiInputLabel-root.MuiInputLabel-shrink': { fontWeight: 600 },
  '& .MuiInputLabel-root.Mui-focused': { color: NAVY },
  '& .MuiFormHelperText-root': { mx: 0.5, mt: 0.5, fontSize: 11.5, color: alpha(NAVY, 0.5) },
  '& .MuiInputAdornment-root .MuiTypography-root': { fontSize: 14, color: alpha(NAVY, 0.55) },
}

function Field({ sx, ...props }) {
  return <TextField variant="outlined" size="small" fullWidth sx={{ ...fieldSx, ...sx }} {...props} />
}

/* A titled group of fields. */
function Section({ icon, title, subtitle, children, tone = 'plain' }) {
  return (
    <Box
      sx={{
        p: { xs: 1.75, sm: 2.25 },
        borderRadius: '14px',
        border: '1px solid',
        borderColor: tone === 'gold' ? alpha(GOLD, 0.32) : alpha(NAVY, 0.08),
        bgcolor: tone === 'gold' ? alpha(GOLD, 0.05) : '#fff',
        boxShadow: tone === 'gold' ? 'none' : '0 1px 2px rgba(11,26,51,.04)',
      }}
    >
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1.75 }}>
        <Box sx={{ display: 'grid', placeItems: 'center', width: 26, height: 26, borderRadius: '8px', bgcolor: alpha(GOLD, 0.16), color: 'secondary.dark', '& svg': { fontSize: 15 } }}>
          {icon}
        </Box>
        <Typography sx={{ fontWeight: 600, fontSize: 13, letterSpacing: '.06em', textTransform: 'uppercase', color: alpha(NAVY, 0.78) }}>{title}</Typography>
        {subtitle && <Typography sx={{ fontSize: 12, color: alpha(NAVY, 0.5), display: { xs: 'none', sm: 'block' } }}>· {subtitle}</Typography>}
      </Stack>
      {children}
    </Box>
  )
}

/* The live total: the three fees added up as the admin types. */
function TotalPanel({ v, paid }) {
  const total = sumFees(v)
  const parts = FEES.filter((f) => Number(v[f.key]) > 0)
  const belowPaid = paid > 0 && total < paid
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      sx={{
        mt: 1.75,
        px: { xs: 2, sm: 2.25 },
        py: 1.6,
        gap: 1,
        borderRadius: '12px',
        color: '#fff',
        alignItems: { sm: 'center' },
        justifyContent: 'space-between',
        background: `linear-gradient(120deg, #112447 0%, ${NAVY} 55%, #07111f 100%)`,
        boxShadow: '0 8px 24px -14px rgba(11,26,51,.65)',
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 10.5, fontWeight: 600, letterSpacing: '.16em', textTransform: 'uppercase', color: 'secondary.light' }}>Total fee</Typography>
        <Typography sx={{ fontSize: 12, color: 'brand.onNavy2', lineHeight: 1.4 }}>
          {parts.length ? parts.map((f) => `${f.label.replace(' fee', '')} ${money(v[f.key])}`).join('  +  ') : 'Calculated from the fees above'}
        </Typography>
        {paid > 0 && (
          <Typography sx={{ fontSize: 12, color: belowPaid ? '#ffb4a8' : 'brand.onNavy2', mt: 0.25 }}>
            Already paid {money(paid)} · {belowPaid ? 'the total cannot be less than this' : `balance after saving ${money(total - paid)}`}
          </Typography>
        )}
      </Box>
      <Typography aria-live="polite" sx={{ fontFamily: fonts.display, fontWeight: 600, fontSize: { xs: 26, sm: 28 }, lineHeight: 1.1, color: '#fff', whiteSpace: 'nowrap' }}>
        {money(total)}
      </Typography>
    </Stack>
  )
}

/* Add a student (student = null) or edit one. Fees are entered in three parts; the total is calculated.
   prefill: { name, phone, course, enquiryId } when the student comes from a website enquiry. */
export default function StudentFormDialog({ open, student, prefill, onClose, onSaved }) {
  const editing = Boolean(student)
  const phone = useMediaQuery((t) => t.breakpoints.down('sm'))
  const [v, setV] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [showMore, setShowMore] = useState(false)
  const otherRef = useRef(null)

  useEffect(() => {
    if (!open) return
    setError('')
    if (editing) {
      const values = fromStudent(student)
      setV(values)
      setShowMore(Boolean(values.guardianName || values.email || values.address || values.notes))
    } else {
      setV({ ...empty, joinedOn: todayISO(), name: prefill?.name || '', phone: prefill?.phone || '', course: COURSE_LABELS[prefill?.course] ? prefill.course : '' })
      setShowMore(false)
    }
  }, [open, editing, student, prefill])

  const set = (key) => (e) => setV((s) => ({ ...s, [key]: e.target.value }))
  const setAmount = (key) => (e) => setV((s) => ({ ...s, [key]: cleanAmountInput(e.target.value) }))
  const setCourse = (e) => {
    const course = e.target.value
    setV((s) => ({ ...s, course }))
    // "Other": move straight to the course-name box.
    if (course === 'other') setTimeout(() => otherRef.current?.focus(), 150)
  }
  const paid = editing ? Number(student.Paid || 0) : 0
  const total = sumFees(v)
  const isOther = v.course === 'other'

  const save = async (e) => {
    e.preventDefault()
    if (saving) return
    setSaving(true)
    setError('')
    try {
      const body = { ...v, phone: v.phone.replace(/\D/g, '').slice(-10), enquiryId: prefill?.enquiryId }
      const { data } = editing ? await api.put(`/students/${student.StudentId}`, body) : await api.post('/students', body)
      onSaved(data)
    } catch (err) {
      setError(errorMessage(err, 'Could not save the student. Please try again.'))
    }
    setSaving(false)
  }

  // Prefixes (+91, ₹) appear only once the field is in use, so an empty field shows just its label.
  const prefix = (symbol, value) => (value ? { startAdornment: <InputAdornment position="start">{symbol}</InputAdornment> } : {})

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      fullWidth
      maxWidth="md"
      fullScreen={phone}
      slotProps={{
        paper: {
          component: 'form',
          onSubmit: save,
          noValidate: true,
          sx: { borderRadius: phone ? 0 : '20px', bgcolor: '#faf8f4', overflow: 'hidden', boxShadow: '0 30px 80px -30px rgba(7,17,31,.55)' },
        },
        backdrop: { sx: { backgroundColor: 'rgba(7,17,31,.42)', backdropFilter: 'blur(4px)' } },
      }}
    >
      {/* Header */}
      <Stack direction="row" spacing={1.75} sx={{ alignItems: 'center', px: { xs: 2, sm: 3 }, pt: { xs: 2, sm: 2.5 }, pb: 1.75 }}>
        <Box sx={{ display: 'grid', placeItems: 'center', width: 40, height: 40, flex: 'none', borderRadius: '12px', color: 'secondary.main', background: `linear-gradient(135deg, #112447, ${NAVY})`, '& svg': { fontSize: 21 } }}>
          <PersonOutlineRoundedIcon />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontFamily: fonts.display, fontWeight: 600, fontSize: { xs: 21, sm: 23 }, lineHeight: 1.15 }}>
            {editing ? `Edit ${student.Name}` : 'Add a new student'}
          </Typography>
          <Typography sx={{ fontSize: 13, color: alpha(NAVY, 0.58), lineHeight: 1.4 }}>
            {editing ? `${student.StudentNo} · the fee can be corrected, but not below what is already paid` : 'Student details and the fee agreed for this student'}
          </Typography>
        </Box>
        <IconButton onClick={onClose} disabled={saving} aria-label="Close" size="small" sx={{ alignSelf: 'flex-start', width: 34, height: 34, border: '1px solid', borderColor: alpha(NAVY, 0.12), bgcolor: '#fff', '&:hover': { bgcolor: '#fff', borderColor: GOLD } }}>
          <CloseRoundedIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Stack>

      <DialogContent sx={{ px: { xs: 1.5, sm: 3 }, pt: 0.5, pb: 2 }}>
        <Collapse in={Boolean(error)}>
          <Alert severity="error" sx={{ mb: 1.5, borderRadius: '10px', py: 0.25 }}>{error}</Alert>
        </Collapse>

        <Stack spacing={1.5}>
          <Section icon={<PersonOutlineRoundedIcon />} title="Student">
            <Grid container spacing={1.5}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Field label="Student name" required value={v.name} onChange={set('name')} autoFocus={!editing && !phone} slotProps={{ htmlInput: { maxLength: 150 } }} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Field label="Mobile / WhatsApp" required value={v.phone} onChange={set('phone')} slotProps={{ input: prefix('+91', v.phone), htmlInput: { inputMode: 'tel', maxLength: 15 } }} />
              </Grid>
            </Grid>
          </Section>

          <Section icon={<MenuBookOutlinedIcon />} title="Course">
            <Grid container spacing={1.5}>
              <Grid size={{ xs: 12, sm: editing ? 4 : 5 }}>
                <Field select label="Course" required value={v.course} onChange={setCourse}>
                  {Object.entries(COURSE_LABELS).map(([id, label]) => <MenuItem key={id} value={id}>{label}</MenuItem>)}
                  <MenuItem value="other" sx={{ borderTop: '1px solid', borderColor: 'divider', mt: 0.5, color: 'secondary.dark', fontWeight: 600 }}>Other (type the course name)</MenuItem>
                </Field>
              </Grid>
              <Grid size={{ xs: 12, sm: editing ? 3 : 4 }}>
                <Field label="Class / batch" placeholder="e.g. 2026-27" value={v.batch} onChange={set('batch')} slotProps={{ htmlInput: { maxLength: 30 } }} />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <Field type="date" label="Joined on" value={v.joinedOn} onChange={set('joinedOn')} slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: todayISO() } }} />
              </Grid>
              {editing && (
                <Grid size={{ xs: 12, sm: 2 }}>
                  <Field select label="Status" value={v.status} onChange={set('status')}>
                    {STUDENT_STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                  </Field>
                </Grid>
              )}
              {/* Opens when "Other" is chosen. */}
              <Grid size={12} sx={{ display: isOther ? 'block' : 'none' }}>
                <Collapse in={isOther}>
                  <Field
                    label="Course name"
                    required={isOther}
                    inputRef={otherRef}
                    value={v.courseOther}
                    onChange={set('courseOther')}
                    placeholder="e.g. D.El.Ed, B.Ed, Diploma in Computer Applications"
                    helperText="Type the course exactly as it should appear on receipts."
                    slotProps={{ htmlInput: { maxLength: 50 } }}
                  />
                </Collapse>
              </Grid>
            </Grid>
          </Section>

          <Section icon={<CurrencyRupeeOutlinedIcon />} title="Fees" subtitle="leave a fee empty if it does not apply" tone="gold">
            <Grid container spacing={1.5}>
              {FEES.map((f) => (
                <Grid key={f.key} size={{ xs: 12, sm: 4 }}>
                  <Field
                    label={f.label}
                    value={v[f.key]}
                    onChange={setAmount(f.key)}
                    helperText={f.hint}
                    slotProps={{ input: { ...prefix('₹', v[f.key]), sx: { fontWeight: 600 } }, htmlInput: { inputMode: 'decimal', 'aria-label': f.label } }}
                  />
                </Grid>
              ))}
            </Grid>
            <TotalPanel v={v} paid={paid} />
          </Section>

          <Box>
            <Button
              onClick={() => setShowMore((x) => !x)}
              startIcon={<FamilyRestroomOutlinedIcon sx={{ fontSize: '18px !important' }} />}
              endIcon={<ExpandMoreRoundedIcon sx={{ transition: 'transform .25s', transform: showMore ? 'rotate(180deg)' : 'none' }} />}
              size="small"
              sx={{ color: alpha(NAVY, 0.7), px: 1.25, borderRadius: '9px', fontSize: 13.5, '&:hover': { bgcolor: alpha(NAVY, 0.05) } }}
              aria-expanded={showMore}
            >
              Parent, email, address and notes (optional)
            </Button>
            <Collapse in={showMore}>
              <Box sx={{ mt: 1 }}>
                <Section icon={<FamilyRestroomOutlinedIcon />} title="More details" subtitle="parent name appears on receipts">
                  <Grid container spacing={1.5}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Field label="Parent / guardian name" value={v.guardianName} onChange={set('guardianName')} slotProps={{ htmlInput: { maxLength: 150 } }} />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Field label="Email" value={v.email} onChange={set('email')} slotProps={{ htmlInput: { inputMode: 'email', maxLength: 200 } }} />
                    </Grid>
                    <Grid size={12}>
                      <Field label="Address" value={v.address} onChange={set('address')} slotProps={{ htmlInput: { maxLength: 300 } }} />
                    </Grid>
                    <Grid size={12}>
                      <Field label="Notes (only admins see these)" value={v.notes} onChange={set('notes')} multiline minRows={2} slotProps={{ htmlInput: { maxLength: 1000 } }} />
                    </Grid>
                  </Grid>
                </Section>
              </Box>
            </Collapse>
          </Box>
        </Stack>
      </DialogContent>

      {/* Footer */}
      <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 1.5, gap: 1, bgcolor: '#fff', borderTop: '1px solid', borderColor: alpha(NAVY, 0.08) }}>
        <Typography sx={{ mr: 'auto', display: { xs: 'none', sm: 'block' }, fontSize: 13, color: alpha(NAVY, 0.6) }}>
          Total fee <Box component="strong" sx={{ color: NAVY, fontSize: 15 }}>{money(total)}</Box>
        </Typography>
        <Button onClick={onClose} disabled={saving} sx={{ borderRadius: '10px', px: 2.25, color: alpha(NAVY, 0.75) }}>Cancel</Button>
        <Button
          type="submit"
          variant="contained"
          loading={saving}
          startIcon={<CheckRoundedIcon sx={{ fontSize: '18px !important' }} />}
          sx={{ borderRadius: '10px', px: 2.75, py: 0.9, fontSize: 14.5, boxShadow: '0 6px 16px -8px rgba(11,26,51,.7)' }}
        >
          {editing ? 'Save changes' : 'Add student'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
