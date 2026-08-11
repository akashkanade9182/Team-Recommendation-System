import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#8ddcff'
    },
    secondary: {
      main: '#ffb36b'
    },
    background: {
      default: '#07111f',
      paper: 'rgba(10, 19, 35, 0.84)'
    },
    text: {
      primary: '#f4f8fb',
      secondary: '#b4c2d2'
    }
  },
  shape: {
    borderRadius: 20
  },
  typography: {
    fontFamily: 'var(--font-body)',
    h1: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      letterSpacing: '-0.04em'
    },
    h2: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      letterSpacing: '-0.03em'
    },
    h3: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700
    },
    h4: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700
    },
    h5: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700
    },
    h6: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700
    }
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'linear-gradient(180deg, rgba(18, 29, 48, 0.92), rgba(10, 18, 33, 0.96))',
          border: '1px solid rgba(148, 169, 194, 0.16)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.28)'
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600
        }
      }
    }
  }
});

export default theme;

