'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AppBar, Box, Button, Container, Toolbar, Typography } from '@mui/material';
import type { ReactNode } from 'react';

const navItems = [
  { href: '/', label: 'Dashboard' },
  { href: '/employees', label: 'Employees' },
  { href: '/projects', label: 'Projects' },
  { href: '/projects/new', label: 'Create Project' }
];

export const Chrome = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();

  return (
    <Box minHeight="100vh" sx={{ position: 'relative' }}>
      <Box
        sx={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(circle at top left, rgba(141, 220, 255, 0.16), transparent 30%), radial-gradient(circle at right top, rgba(255, 179, 107, 0.12), transparent 32%), linear-gradient(180deg, rgba(7, 17, 31, 0.98), rgba(10, 16, 28, 1))'
        }}
      />
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          borderBottom: '1px solid rgba(148, 169, 194, 0.16)',
          backdropFilter: 'blur(18px)',
          backgroundColor: 'rgba(7, 17, 31, 0.72)'
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ minHeight: 76, gap: 2, justifyContent: 'space-between' }}>
            <Box>
              <Typography variant="h6" sx={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                TeamForge
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Graph-based team recommendations
              </Typography>
            </Box>
            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
              {navItems.map((item) => {
                const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
                return (
                  <Button
                    key={item.href}
                    component={Link}
                    href={item.href}
                    color={active ? 'secondary' : 'inherit'}
                    variant={active ? 'contained' : 'text'}
                    sx={{ borderRadius: 999, textTransform: 'none' }}
                  >
                    {item.label}
                  </Button>
                );
              })}
            </Box>
          </Toolbar>
        </Container>
      </AppBar>
      <Container maxWidth="xl" sx={{ position: 'relative', py: { xs: 3, md: 5 } }}>
        {children}
      </Container>
    </Box>
  );
};
