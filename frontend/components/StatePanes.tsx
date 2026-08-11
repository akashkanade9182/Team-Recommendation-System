import { Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material';

export const LoadingPane = ({ label = 'Loading data...' }: { label?: string }) => (
  <Box sx={{ py: 10, display: 'grid', placeItems: 'center' }}>
    <Stack spacing={2} alignItems="center">
      <CircularProgress color="secondary" />
      <Typography color="text.secondary">{label}</Typography>
    </Stack>
  </Box>
);

export const ErrorPane = ({ message, onRetry }: { message: string; onRetry?: () => void }) => (
  <Alert
    severity="error"
    action={
      onRetry ? (
        <Button color="inherit" size="small" onClick={onRetry}>
          Retry
        </Button>
      ) : null
    }
  >
    {message}
  </Alert>
);

export const EmptyPane = ({ title, subtitle }: { title: string; subtitle: string }) => (
  <Box
    sx={{
      border: '1px dashed rgba(148, 169, 194, 0.28)',
      borderRadius: 4,
      p: 4,
      textAlign: 'center',
      color: 'text.secondary'
    }}
  >
    <Typography variant="h6" gutterBottom>
      {title}
    </Typography>
    <Typography>{subtitle}</Typography>
  </Box>
);

