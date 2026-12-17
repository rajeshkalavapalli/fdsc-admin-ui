import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { Alert, Box, Button, Card, Divider, Grid, Skeleton, Stack, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import NorthEastRoundedIcon from '@mui/icons-material/NorthEastRounded'
import PersonAddAlt1OutlinedIcon from '@mui/icons-material/PersonAddAlt1Outlined'
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined'
import TodayOutlinedIcon from '@mui/icons-material/TodayOutlined'
import MarkEmailUnreadOutlinedIcon from '@mui/icons-material/MarkEmailUnreadOutlined'
import PhoneInTalkOutlinedIcon from '@mui/icons-material/PhoneInTalkOutlined'
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined'
import api, { errorMessage } from '../configurations/api'
import { getAdmin } from '../configurations/session'
import { STATUS_COLORS } from '../configurations/enquiries'
import { formatDay, money } from '../configurations/fees'
import AdminLayout from '../components/AdminLayout'
import { CalendarArt, CapArt, CoinsArt, HourglassArt } from '../components/DashboardArt'
import { fonts } from '../Theme/theme'

/* Colour themes for the big tiles: background, text colours and the hover shadow. */
const TONES = {
  navy: {
    bg: 'linear-gradient(140deg, #1d3a6b 0%, #0b1a33 58%, #07111f 100%)',
    title: '#ffffff', value: '#ffffff', note: '#a9b4c8', chip: 'rgba(255,255,255,.12)', chipText: '#e8cd8a',
    shadow: '0 24px 48px -24px rgba(11,26,51,.75)',
  },
  gold: {
    bg: 'linear-gradient(140deg, #f2d792 0%, #d9b05c 50%, #c29544 100%)',
    title: '#0b1a33', value: '#0b1a33', note: 'rgba(11,26,51,.7)', chip: 'rgba(11,26,51,.1)', chipText: '#0b1a33',
    shadow: '0 24px 48px -24px rgba(156,112,31,.7)',
  },
  cream: {
    bg: 'linear-gradient(140deg, #fbf8f1 0%, #efe9dc 100%)',
    title: '#0b1a33', value: '#0b1a33', note: '#5b6475', chip: 'rgba(179,38,30,.1)', chipText: '#b3261e',
    shadow: '0 24px 48px -26px rgba(11,26,51,.35)',
    border: 'rgba(11,26,51,.07)',
  },
  white: {
    bg: '#ffffff',
    title: '#0b1a33', value: '#0b1a33', note: '#5b6475', chip: 'rgba(29,107,60,.1)', chipText: '#1d6b3c',
    shadow: '0 24px 48px -26px rgba(11,26,51,.35)',
    border: 'rgba(11,26,51,.08)',
  },
}

/* A big colour tile: title, large figure, a small note chip, and an illustration in the corner.
   The whole tile is a link when `to` is given; on hover it lifts and the illustration floats up. */
function FeatureTile({ tone, title, value, note, art, to }) {
  const t = TONES[tone]
  return (
    <Box
      component={to ? RouterLink : 'div'}
      to={to}
      sx={{
        position: 'relative',
        display: 'block',
        height: '100%',
        minHeight: 138,
        p: 2.25,
        pr: 10,
        borderRadius: '18px',
        overflow: 'hidden',
        textDecoration: 'none',
        background: t.bg,
        border: t.border ? `1px solid ${t.border}` : 'none',
        boxShadow: '0 2px 6px -2px rgba(11,26,51,.12)',
        transition: 'transform .35s cubic-bezier(.2,.8,.2,1), box-shadow .35s',
        // A soft glow behind the illustration.
        '&::before': { content: '""', position: 'absolute', right: -40, bottom: -50, width: 150, height: 150, borderRadius: '50%', background: `radial-gradient(circle, ${alpha('#ffffff', tone === 'navy' ? 0.08 : 0.5)}, transparent 70%)` },
        ...(to && {
          cursor: 'pointer',
          '&:hover': { transform: 'translateY(-3px)', boxShadow: t.shadow },
          '&:hover .tile-art': { transform: 'translateY(-4px) rotate(-3deg)' },
          '&:hover .tile-go': { opacity: 1, transform: 'none' },
          '&:focus-visible': { outline: '3px solid #c9a04e', outlineOffset: 3 },
        }),
      }}
    >
      <Typography sx={{ position: 'relative', fontWeight: 600, fontSize: 13.5, lineHeight: 1.3, color: t.title, opacity: 0.92 }}>{title}</Typography>
      <Typography sx={{ position: 'relative', fontFamily: fonts.display, fontWeight: 600, fontSize: 30, lineHeight: 1.1, mt: 1, color: t.value, whiteSpace: 'nowrap' }}>
        {value ?? <Skeleton width={90} sx={{ bgcolor: alpha(t.value, 0.15) }} />}
      </Typography>
      {note && (
        <Box sx={{ position: 'relative', display: 'inline-flex', mt: 1.5, px: 1, py: 0.35, borderRadius: '999px', bgcolor: t.chip, color: t.chipText, fontSize: 11.5, fontWeight: 600, lineHeight: 1.4 }}>
          {note}
        </Box>
      )}
      <Box className="tile-art" aria-hidden="true" sx={{ position: 'absolute', right: 10, bottom: 8, width: 78, transition: 'transform .45s cubic-bezier(.2,.8,.2,1)', '& svg': { width: '100%', height: 'auto' } }}>
        {art}
      </Box>
      {to && (
        <Box className="tile-go" sx={{ position: 'absolute', top: 12, right: 12, display: 'grid', placeItems: 'center', width: 26, height: 26, borderRadius: '50%', bgcolor: t.chip, color: t.title, opacity: 0, transform: 'translate(-4px, 4px)', transition: 'all .3s' }}>
          <NorthEastRoundedIcon sx={{ fontSize: 14 }} />
        </Box>
      )}
    </Box>
  )
}

/* A small soft tile for an enquiry number: a gentle tint of its colour, a small icon and the figure. */
function MiniTile({ label, value, color, icon, to }) {
  return (
    <Box
      component={RouterLink}
      to={to}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        height: '100%',
        px: 2,
        py: 1.75,
        borderRadius: '16px',
        textDecoration: 'none',
        background: `linear-gradient(135deg, ${alpha(color, 0.1)} 0%, ${alpha(color, 0.03)} 100%)`,
        border: '1px solid',
        borderColor: alpha(color, 0.14),
        transition: 'transform .3s, box-shadow .3s, border-color .3s',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 14px 28px -20px ${alpha(color, 0.8)}`, borderColor: alpha(color, 0.35) },
      }}
    >
      <Box sx={{ display: 'grid', placeItems: 'center', width: 38, height: 38, flex: 'none', borderRadius: '12px', bgcolor: '#fff', color, boxShadow: `0 4px 10px -6px ${alpha(color, 0.6)}`, '& svg': { fontSize: 19 } }}>
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: alpha('#0b1a33', 0.62), lineHeight: 1.2 }}>{label}</Typography>
        <Typography sx={{ fontFamily: fonts.display, fontWeight: 600, fontSize: 24, lineHeight: 1.15, color: '#0b1a33' }}>
          {value ?? <Skeleton width={30} />}
        </Typography>
      </Box>
    </Box>
  )
}

function SectionTitle({ icon, title, children }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 1.5, mb: 2.25 }}>
      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
        <Box sx={{ display: 'grid', placeItems: 'center', width: 36, height: 36, borderRadius: '11px', bgcolor: alpha('#c9a04e', 0.16), color: 'secondary.dark' }}>{icon}</Box>
        <Typography variant="h4" color="text.primary">{title}</Typography>
      </Stack>
      <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>{children}</Stack>
    </Stack>
  )
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

export default function Dashboard() {
  const [admin, setAdmin] = useState(getAdmin())
  const [summary, setSummary] = useState(null)
  const [fees, setFees] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/me').then(({ data }) => setAdmin(data.admin)).catch((err) => setError(errorMessage(err, 'Could not load your account.')))
    api.get('/enquiries/summary').then(({ data }) => setSummary(data)).catch((err) => setError(errorMessage(err, 'Could not load the enquiry summary.')))
    api.get('/students/summary').then(({ data }) => setFees(data)).catch((err) => setError(errorMessage(err, 'Could not load the fee summary.')))
  }, [])

  const m = (key) => (fees ? money(fees[key]) : undefined)
  const buttonSx = { borderRadius: '12px', px: 2.25, py: 1 }

  return (
    <AdminLayout admin={admin}>
      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      <Typography variant="h2" sx={{ mb: 1 }}>Welcome{admin?.name ? `, ${admin.name}` : ''}</Typography>
      <Typography color="text.secondary" sx={{ mb: 4.5 }}>
        {admin?.lastLoginOn ? `Last sign-in: ${new Date(admin.lastLoginOn).toLocaleString('en-IN')}` : 'You are signed in to the FDSC admin panel.'}
      </Typography>

      {/* ---------------- fees ---------------- */}
      <SectionTitle icon={<AccountBalanceWalletOutlinedIcon sx={{ fontSize: 20 }} />} title="Fees">
        <Button component={RouterLink} to="/students?add=1" startIcon={<PersonAddAlt1OutlinedIcon />} variant="outlined" sx={{ ...buttonSx, bgcolor: '#fff' }}>Add student</Button>
        <Button component={RouterLink} to="/students?balance=due" endIcon={<ArrowForwardIcon />} variant="contained" sx={buttonSx}>Collect fee</Button>
      </SectionTitle>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <FeatureTile tone="navy" title="Collected today" value={m('collectedToday')} note={fees ? plural(fees.receiptsToday, 'receipt') + ' today' : null} art={<CoinsArt />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <FeatureTile tone="gold" title="Collected this month" value={m('collectedThisMonth')} note={fees ? `${money(fees.collected)} in all` : null} art={<CalendarArt />} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <FeatureTile tone="cream" title="Pending balance" value={m('pending')} note={fees ? `${plural(fees.studentsWithBalance, 'student')} still to pay` : null} art={<HourglassArt />} to="/students?balance=due" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <FeatureTile tone="white" title="Students" value={fees?.students} note={fees ? `${fees.activeStudents} active` : null} art={<CapArt />} to="/students" />
        </Grid>
      </Grid>

      <Card sx={{ mt: 2, borderRadius: '18px', border: '1px solid', borderColor: alpha('#0b1a33', 0.08) }}>
        <Stack direction="row" sx={{ px: { xs: 2.25, md: 3 }, py: 2, alignItems: 'center', justifyContent: 'space-between' }}>
          <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
            <ReceiptLongOutlinedIcon fontSize="small" sx={{ color: 'secondary.dark' }} />
            <Typography sx={{ fontWeight: 700, fontSize: 16 }}>Latest payments</Typography>
          </Stack>
          <Button component={RouterLink} to="/students" size="small" endIcon={<ArrowForwardIcon />} sx={{ borderRadius: '10px' }}>All students</Button>
        </Stack>
        <Divider />
        {!fees && <Box sx={{ p: 3 }}><Skeleton /><Skeleton /><Skeleton width="60%" /></Box>}
        {fees && fees.recentPayments.length === 0 && (
          <Typography color="text.secondary" sx={{ p: 4, textAlign: 'center' }}>No payments yet. Add a student, then click &quot;Collect fee&quot; when they pay.</Typography>
        )}
        {fees?.recentPayments.map((p) => (
          <Stack
            key={p.PaymentId}
            component={RouterLink}
            to={`/receipts/${p.PaymentId}`}
            direction="row"
            sx={{ px: { xs: 2.25, md: 3 }, py: 1.5, gap: 2, alignItems: 'center', textDecoration: 'none', color: 'text.primary', borderBottom: '1px solid', borderColor: 'divider', '&:last-of-type': { borderBottom: 0 }, transition: 'background-color .2s', '&:hover': { bgcolor: 'brand.paper' } }}
          >
            <Box sx={{ display: 'grid', placeItems: 'center', width: 38, height: 38, flex: 'none', borderRadius: '12px', bgcolor: alpha('#c9a04e', 0.14), color: 'secondary.dark', fontWeight: 700, fontSize: 15 }}>
              {p.Name?.[0]?.toUpperCase()}
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography noWrap sx={{ fontWeight: 600 }}>{p.Name}</Typography>
              <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>{p.ReceiptNo} · {formatDay(p.PaidOn)} · {p.Mode}</Typography>
            </Box>
            <Typography sx={{ fontWeight: 700, whiteSpace: 'nowrap', color: '#1d6b3c' }}>+ {money(p.Amount)}</Typography>
          </Stack>
        ))}
      </Card>

      {/* ---------------- enquiries ---------------- */}
      <Box sx={{ mt: 5.5 }}>
        <SectionTitle icon={<InboxOutlinedIcon sx={{ fontSize: 20 }} />} title="Enquiries">
          <Button component={RouterLink} to="/enquiries" endIcon={<ArrowForwardIcon />} variant="contained" sx={buttonSx}>Open enquiries</Button>
        </SectionTitle>
      </Box>

      <Grid container spacing={2}>
        <Grid size={{ xs: 6, sm: 4, md: 2.4 }}><MiniTile label="Today" value={summary?.today} color="#9c7a2f" icon={<TodayOutlinedIcon />} to="/enquiries" /></Grid>
        <Grid size={{ xs: 6, sm: 4, md: 2.4 }}><MiniTile label="All enquiries" value={summary?.total} color="#0b1a33" icon={<InboxOutlinedIcon />} to="/enquiries" /></Grid>
        {[
          ['New', <MarkEmailUnreadOutlinedIcon key="n" />],
          ['Contacted', <PhoneInTalkOutlinedIcon key="c" />],
          ['Admitted', <HowToRegOutlinedIcon key="a" />],
        ].map(([s, icon]) => (
          <Grid key={s} size={{ xs: 6, sm: 4, md: 2.4 }}>
            <MiniTile label={s} value={summary?.byStatus?.[s]} color={STATUS_COLORS[s].fg} icon={icon} to={`/enquiries?status=${encodeURIComponent(s)}`} />
          </Grid>
        ))}
      </Grid>
    </AdminLayout>
  )
}
