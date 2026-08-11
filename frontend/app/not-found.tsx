import { Button, Stack, Typography } from '@mui/material';
import Link from 'next/link';

export default function NotFound() {
  return (
    <Stack spacing={2} alignItems="flex-start" sx={{ py: 8 }}>
      <Typography variant="h3">Page not found</Typography>
      <Typography color="text.secondary">The page you requested does not exist in TeamForge.</Typography>
      <Button component={Link} href="/" variant="contained">
        Back to dashboard
      </Button>
    </Stack>
  );
}

