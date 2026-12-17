import { Link as RouterLink } from 'react-router-dom'
import { Alert, Box, Button, GlobalStyles, Stack, Typography } from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined'
import { CENTER } from '../configurations/fees'
import { fonts } from '../Theme/theme'

// On paper: hide the buttons, drop the page background, border and shadows, and keep the ink colours.
// The page margin is 0 so the browser prints no date / web address / page number in the corners;
// the white margin around the receipt comes from the sheet's own padding instead.
const printStyles = (
  <GlobalStyles
    styles={{
      '@page': { size: 'A4', margin: 0 },
      '@media print': {
        'html, body, #root': { background: '#fff !important' },
        '.no-print': { display: 'none !important' },
        '.print-page': { padding: '0 !important', minHeight: '0 !important', background: '#fff !important' },
        '.print-page > div': { maxWidth: 'none !important' },
        '.print-sheet': { boxShadow: 'none !important', border: 'none !important', borderRadius: '0 !important', margin: '0 !important', padding: '14mm 16mm !important', maxWidth: 'none !important' },
        '*': { WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' },
      },
    }}
  />
)

/* The centre's name, logo and contact details at the top of a printed document. */
export function Letterhead({ title, right }) {
  return (
    <>
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', pb: 2, borderBottom: '2px solid', borderColor: 'primary.main' }}>
        <Box component="img" src="/fdsc-logo.png" alt="FDSC" sx={{ width: 68, height: 68, borderRadius: '50%', flex: 'none' }} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontFamily: fonts.display, fontWeight: 600, fontSize: 22, lineHeight: 1.2, color: 'primary.main' }}>{CENTER.name}</Typography>
          <Typography sx={{ fontSize: 12.5, color: 'text.secondary', lineHeight: 1.5 }}>
            {CENTER.addressLines.join(', ')}
            <br />
            Phone / WhatsApp: {CENTER.phone} · {CENTER.email}
          </Typography>
        </Box>
      </Stack>
      {/* Side by side on paper and wide screens; stacked on a phone. */}
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'flex-end' }, mt: 2.5, mb: 2.5, gap: { xs: 0.75, sm: 2 }, '@media print': { flexDirection: 'row', alignItems: 'flex-end' } }}>
        <Typography sx={{ fontFamily: fonts.display, fontWeight: 600, fontSize: 24, letterSpacing: '.04em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{title}</Typography>
        <Box sx={{ textAlign: { xs: 'left', sm: 'right' }, fontSize: 14, '@media print': { textAlign: 'right' } }}>{right}</Box>
      </Stack>
    </>
  )
}

/* A document page: a small toolbar (not printed) above one white sheet that prints on A4.
   backTo / backLabel: where the Back button goes. */
export default function PrintPage({ backTo, backLabel, error, notice, children }) {
  return (
    <Box className="print-page" sx={{ minHeight: '100svh', bgcolor: 'background.default', py: { xs: 2, md: 4 }, px: 2 }}>
      {printStyles}
      <Box sx={{ maxWidth: 820, mx: 'auto' }}>
        <Stack className="no-print" direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2, gap: 1, flexWrap: 'wrap' }}>
          <Button component={RouterLink} to={backTo} startIcon={<ArrowBackIcon />}>{backLabel}</Button>
          <Button variant="contained" startIcon={<PrintOutlinedIcon />} onClick={() => window.print()} disabled={Boolean(error) || !children}>Print / Save as PDF</Button>
        </Stack>
        {notice && <Alert className="no-print" severity="success" sx={{ mb: 2 }}>{notice}</Alert>}
        {error && <Alert className="no-print" severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {children && (
          <Box className="print-sheet" sx={{ position: 'relative', bgcolor: '#fff', color: '#111827', boxShadow: '0 12px 40px -24px rgba(11,26,51,.35)', borderRadius: '4px', p: { xs: 2.5, sm: 5 }, overflow: 'hidden' }}>
            {children}
          </Box>
        )}
      </Box>
    </Box>
  )
}
