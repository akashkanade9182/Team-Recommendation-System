import { Card, CardContent } from '@mui/material';
import { ReactNode } from 'react';

export const SectionCard = ({ children }: { children: ReactNode }) => {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>{children}</CardContent>
    </Card>
  );
};

