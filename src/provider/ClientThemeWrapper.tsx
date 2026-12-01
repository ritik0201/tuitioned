'use client';

import * as React from 'react';
import { createTheme, ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { useTheme } from 'next-themes';

export function ClientThemeWrapper({ children }: { children: React.ReactNode }) {
    const { resolvedTheme } = useTheme();
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    const isDark = mounted ? resolvedTheme === 'dark' : false;

    const muiTheme = React.useMemo(
        () =>
            createTheme({
                palette: {
                    mode: isDark ? 'dark' : 'light',
                    background: {
                        default: isDark ? '#0f172a' : '#f8fafc',
                        paper: isDark ? '#1e293b' : '#ffffff',
                    },
                    text: {
                        primary: isDark ? '#f8fafc' : '#0f172a',
                        secondary: isDark ? '#94a3b8' : '#475569',
                    },
                    divider: isDark ? '#334155' : '#e2e8f0',
                    primary: {
                        main: '#3b82f6',
                    },
                    secondary: {
                        main: '#8b5cf6',
                    },
                    action: {
                        hover: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
                        selected: isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(0, 0, 0, 0.08)',
                    }
                },
            }),
        [isDark],
    );

    return <MuiThemeProvider theme={muiTheme}><CssBaseline />{children}</MuiThemeProvider>;
}
