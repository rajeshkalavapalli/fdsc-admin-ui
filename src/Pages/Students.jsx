import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Alert, Box, Button, Card, Chip, InputAdornment, MenuItem, Snackbar, Stack, Tab, Table, TableBody, TableCell, TableContainer, TableHead,
  TablePagination, TableRow, Tabs, TextField, Typography,
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import RefreshIcon from '@mui/icons-material/Refresh'
import PersonAddAlt1OutlinedIcon from '@mui/icons-material/PersonAddAlt1Outlined'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined'
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined'
import api, { errorMessage } from '../configurations/api'
import { COURSE_LABELS } from '../configurations/enquiries'
import { STUDENT_STATUSES, STUDENT_STATUS_COLORS, money } from '../configurations/fees'
import AdminLayout from '../components/AdminLayout'
import StudentFormDialog from '../components/StudentFormDialog'
import CollectFeeDialog from '../components/CollectFeeDialog'

const BALANCE_TABS = [
  { value: '', label: 'All students' },
  { value: 'due', label: 'With balance' },
  { value: 'paid', label: 'Fully paid' },
]

export function StudentStatusChip({ status }) {
  const c = STUDENT_STATUS_COLORS[status] || STUDENT_STATUS_COLORS.Discontinued
  return <Chip size="small" label={status} sx={{ bgcolor: c.bg, color: c.fg, fontWeight: 600 }} />
}

export function BalanceChip({ balance }) {
  return Number(balance) > 0
    ? <Chip size="small" label={money(balance)} sx={{ bgcolor: '#fdecea', color: '#b3261e', fontWeight: 700 }} />
    : <Chip size="small" label="Paid" sx={{ bgcolor: '#e3f3e8', color: '#1d6b3c', fontWeight: 700 }} />
}

export default function Students() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const balance = ['due', 'paid'].includes(params.get('balance')) ? params.get('balance') : ''
  const course = COURSE_LABELS[params.get('course')] || params.get('course') === 'other' ? params.get('course') : ''
  const status = STUDENT_STATUSES.includes(params.get('status')) ? params.get('status') : ''
  const [search, setSearch] = useState(params.get('search') || '')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(20)
  const [data, setData] = useState({ items: [], total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [adding, setAdding] = useState(false)
  const [collectFrom, setCollectFrom] = useState(null)

  // Coming from an enquiry ("Add as student"): /students?add=1&name=..&phone=..&c=..&enquiry=..
  const prefill = useMemo(
    () => (params.get('add') ? { name: params.get('name') || '', phone: params.get('phone') || '', course: params.get('c') || '', enquiryId: params.get('enquiry') || undefined } : null),
    [params],
  )
  useEffect(() => {
    if (prefill) setAdding(true)
  }, [prefill])

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
    setPage(0)
  }

  const closeAdd = () => {
    setAdding(false)
    if (params.get('add')) {
      const next = new URLSearchParams(params)
      ;['add', 'name', 'phone', 'c', 'enquiry'].forEach((k) => next.delete(k))
      setParams(next, { replace: true })
    }
  }

  const query = params.get('search') || ''
  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data: list } = await api.get('/students', {
        params: { search: query || undefined, course: course || undefined, status: status || undefined, balance: balance || undefined, page: page + 1, pageSize },
      })
      setData(list)
    } catch (err) {
      setError(errorMessage(err, 'Could not load students.'))
    }
    setLoading(false)
  }, [query, course, status, balance, page, pageSize])

  useEffect(() => {
    load()
  }, [load])

  // Search as you type, after a short pause.
  useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get('search') || '') !== search.trim()) setFilter('search', search.trim())
    }, 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  const filtered = Boolean(query || course || status || balance)

  return (
    <AdminLayout>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-end' }, mb: 3 }}>
        <Box>
          <Typography variant="h2">Students &amp; Fees</Typography>
          <Typography color="text.secondary">Add students, set each student&apos;s fee, collect payments and print receipts.</Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={load}>Refresh</Button>
          <Button variant="contained" startIcon={<PersonAddAlt1OutlinedIcon />} onClick={() => setAdding(true)}>Add student</Button>
        </Stack>
      </Stack>

      <Card>
        <Tabs value={balance} onChange={(_, v) => setFilter('balance', v)} variant="scrollable" scrollButtons={false} sx={{ px: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
          {BALANCE_TABS.map((t) => <Tab key={t.value || 'all'} value={t.value} label={t.label} />)}
        </Tabs>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ p: 2 }}>
          <TextField
            placeholder="Search name, mobile, student number or class / batch"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            hiddenLabel
            autoFocus
            slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> } }}
            sx={{ flex: 1, minWidth: 0, '& .MuiFilledInput-root': { minHeight: 48 } }}
          />
          <TextField select label="Course" value={course} onChange={(e) => setFilter('course', e.target.value)} sx={{ width: { xs: '100%', md: 200 }, flex: 'none' }}>
            <MenuItem value="">All courses</MenuItem>
            {Object.entries(COURSE_LABELS).map(([id, label]) => <MenuItem key={id} value={id}>{label}</MenuItem>)}
            <MenuItem value="other">Other courses</MenuItem>
          </TextField>
          <TextField select label="Status" value={status} onChange={(e) => setFilter('status', e.target.value)} sx={{ width: { xs: '100%', md: 180 }, flex: 'none' }}>
            <MenuItem value="">Any status</MenuItem>
            {STUDENT_STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
        </Stack>

        {error && <Alert severity="error" sx={{ mx: 2, mb: 2 }}>{error}</Alert>}

        <TableContainer>
          <Table size="medium" sx={{ minWidth: 900 }}>
            <TableHead>
              <TableRow sx={{ '& th': { fontWeight: 600, color: 'text.secondary', bgcolor: 'brand.paper' } }}>
                <TableCell>Student</TableCell>
                <TableCell>Mobile</TableCell>
                <TableCell>Course</TableCell>
                <TableCell align="right">Total fee</TableCell>
                <TableCell align="right">Paid</TableCell>
                <TableCell align="right">Balance</TableCell>
                <TableCell align="right">Fee</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.items.map((s) => (
                <TableRow key={s.StudentId} hover onClick={() => navigate(`/students/${s.StudentId}`)} sx={{ cursor: 'pointer', '&:last-child td': { borderBottom: 0 } }}>
                  <TableCell>
                    <Typography sx={{ fontWeight: 600 }}>{s.Name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {s.StudentNo}{s.Status !== 'Active' ? ` · ${s.Status}` : ''}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{s.Phone}</TableCell>
                  <TableCell>
                    {COURSE_LABELS[s.Course] || s.Course}
                    {s.Batch && <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{s.Batch}</Typography>}
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>{money(s.TotalFee)}</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap', color: 'text.secondary' }}>{money(s.Paid)}</TableCell>
                  <TableCell align="right"><BalanceChip balance={s.Balance} /></TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<PaymentsOutlinedIcon />}
                      disabled={!(Number(s.Balance) > 0)}
                      onClick={(e) => { e.stopPropagation(); setCollectFrom(s) }}
                      sx={{ whiteSpace: 'nowrap' }}
                    >
                      Collect fee
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && data.items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} sx={{ py: 8, textAlign: 'center', color: 'text.secondary', borderBottom: 0 }}>
                    <SchoolOutlinedIcon sx={{ fontSize: 40, color: 'text.disabled', display: 'block', mx: 'auto', mb: 1 }} />
                    {filtered ? 'No students match this search.' : 'No students yet. Click "Add student" to add the first one.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={data.total || 0}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={pageSize}
          onRowsPerPageChange={(e) => { setPageSize(parseInt(e.target.value, 10)); setPage(0) }}
          rowsPerPageOptions={[10, 20, 50]}
        />
      </Card>

      <StudentFormDialog
        open={adding}
        prefill={prefill}
        onClose={closeAdd}
        onSaved={(result) => { closeAdd(); navigate(`/students/${result.studentId}`, { state: { toast: `Student added as ${result.studentNo}.` } }) }}
      />
      <CollectFeeDialog
        open={Boolean(collectFrom)}
        student={collectFrom}
        onClose={() => setCollectFrom(null)}
        onPaid={(result) => { setCollectFrom(null); navigate(`/receipts/${result.paymentId}`, { state: { justPaid: true } }) }}
      />
      <Snackbar open={Boolean(toast)} autoHideDuration={2500} onClose={() => setToast('')} message={toast} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} />
    </AdminLayout>
  )
}
