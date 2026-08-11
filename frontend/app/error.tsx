'use client';

import { Button, Stack, Typography } from '@mui/material';

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Stack spacing={2} alignItems="flex-start" sx={{ p: 4 }}>
      <Typography variant="h4">Something went wrong</Typography>
      <Typography color="text.secondary">{error.message}</Typography>
      <Button onClick={reset} variant="contained">
        Try again
      </Button>
    </Stack>
  );
}

