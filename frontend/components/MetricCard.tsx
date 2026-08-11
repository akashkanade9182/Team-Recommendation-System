import { Card, CardContent, Stack, Typography } from '@mui/material';
import { ReactNode } from 'react';

export const MetricCard = ({
  label,
  value,
  detail,
  icon
}: {
  label: string;
  value: string;
  detail?: string;
  icon?: ReactNode;
}) => {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Stack spacing={1.5}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="overline" color="text.secondary">
              {label}
            </Typography>
            {icon}
          </Stack>
          <Typography variant="h4" sx={{ fontFamily: 'var(--font-display)' }}>
            {value}
          </Typography>
          {detail ? (
            <Typography variant="body2" color="text.secondary">
              {detail}
            </Typography>
          ) : null}
        </Stack>
      </CardContent>
    </Card>
  );
};

