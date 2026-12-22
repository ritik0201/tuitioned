"use client"

import React, { useMemo, useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import CssBaseline from '@mui/material/CssBaseline';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import IconButton from '@mui/material/IconButton';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import { LayoutDashboard, BookOpen, User, LogOut, Menu, ClipboardList, AlertCircle, Sparkles, Gamepad2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { signOut, useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import UserProfileMenu from '@/components/UserProfileMenu';
import ThemeToggle from '@/components/ThemeToggle';

const drawerWidth = 240;

const navItems = [
  { text: 'Dashboard', icon: <LayoutDashboard size={20} />, href: '/teacher/dashboard' },
  { text: 'Courses', icon: <BookOpen size={20} />, href: '/teacher/courses' },
  { text: 'Demo Classes', icon: <ClipboardList size={20} />, href: '/teacher/demo-classes-assigned' },
  { text: 'AI Test Generator', icon: <Sparkles size={20} />, href: '/teacher/test' },
  { text: 'Kids Games', icon: <Gamepad2 size={20} />, href: '/teacher/games' },
  { text: 'Profile', icon: <User size={20} />, href: '/teacher/profile' },
];

export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [teacherStatus, setTeacherStatus] = useState<string | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const pathname = usePathname();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const { data: session } = useSession();

  const { userName, userInitial } = useMemo(() => {
    const name = session?.user?.fullName || 'User';
    return {
      userName: name,
      userInitial: name.charAt(0).toUpperCase(),
    };
  }, [session]);

  useEffect(() => {
    const fetchStatus = async () => {
      if (session?.user?.email) {
        try {
          const res = await fetch('/api/teachers/status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: session.user.email }),
          });
          if (res.ok) {
            const data = await res.json();
            setTeacherStatus(data.teacherStatus);
          }
        } catch (error) {
          console.error("Failed to fetch status", error);
        } finally {
          setLoadingStatus(false);
        }
      } else if (session === null) {
        setLoadingStatus(false);
      }
    };
    fetchStatus();
  }, [session]);

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          <Image
            src="/logo.png"
            alt="Tuitioned Logo"
            width={32}
            height={32}
            style={{ objectFit: 'contain' }}
          />
          <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: 900, letterSpacing: '-0.02em' }}>
            Tuitioned
          </Typography>
        </Link>
      </Toolbar>
      <Divider />
      <List>
        {(teacherStatus === 'approved' ? navItems : []).map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <ListItem key={item.text} disablePadding component={Link} href={item.href} sx={{ color: 'inherit', textDecoration: 'none' }}>
              <ListItemButton
                sx={{
                  bgcolor: isActive ? 'action.selected' : 'transparent',
                  '&:hover': { bgcolor: 'action.hover' },
                  m: 1,
                  borderRadius: 2,
                }}
              >
                <ListItemIcon sx={{ color: isActive ? 'primary.main' : 'text.secondary' }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} sx={{ color: isActive ? 'text.primary' : 'text.secondary' }} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      <List sx={{ marginTop: 'auto' }}>
        <Divider sx={{ borderColor: 'divider' }} />
        <ListItem disablePadding>
          <ListItemButton
            onClick={() => signOut({ callbackUrl: '/' })}
            sx={{
              '&:hover': { bgcolor: 'action.hover' },
              m: 1,
              borderRadius: 2,
            }}
          >
            <ListItemIcon sx={{ color: 'text.secondary' }}><LogOut size={20} /></ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <style jsx global>{`
        @media (max-width: 767px) {
          header.fixed.top-0 {
            display: none;
          }
        }
        @media (min-width: 600px) {
          footer.bg-black {
            margin-left: ${drawerWidth}px;
            width: calc(100% - ${drawerWidth}px);
          }
        }
      `}</style>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          bgcolor: 'background.paper',
          color: 'text.primary',
          boxShadow: 'none',
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2, display: { sm: 'none' } }}
            >
              <Menu />
            </IconButton>
            <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 800 }}>Teacher Portal</Typography>

            {teacherStatus === 'approved' && (
              <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1, ml: 3 }}>
                <Button
                  component={Link}
                  href="/teacher/test"
                  size="small"
                  startIcon={<Sparkles size={16} />}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '0.8125rem',
                    borderRadius: 2,
                    px: 1.5,
                    py: 0.6,
                    color: pathname.startsWith('/teacher/test') ? 'primary.main' : 'text.secondary',
                    bgcolor: pathname.startsWith('/teacher/test') ? 'action.selected' : 'transparent',
                    border: '1px solid',
                    borderColor: pathname.startsWith('/teacher/test') ? 'primary.main' : 'divider',
                    '&:hover': { bgcolor: 'action.hover', color: 'text.primary' }
                  }}
                >
                  AI Test Generator
                </Button>
                <Button
                  component={Link}
                  href="/teacher/games"
                  size="small"
                  startIcon={<Gamepad2 size={16} />}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '0.8125rem',
                    borderRadius: 2,
                    px: 1.5,
                    py: 0.6,
                    color: pathname.startsWith('/teacher/games') ? 'primary.main' : 'text.secondary',
                    bgcolor: pathname.startsWith('/teacher/games') ? 'action.selected' : 'transparent',
                    border: '1px solid',
                    borderColor: pathname.startsWith('/teacher/games') ? 'primary.main' : 'divider',
                    '&:hover': { bgcolor: 'action.hover', color: 'text.primary' }
                  }}
                >
                  Kids Games
                </Button>
              </Box>
            )}
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ThemeToggle />
            <Typography variant="body1" sx={{ display: { xs: 'none', sm: 'block' } }}>{userName}</Typography>
            <UserProfileMenu userType="teacher" />
          </Box>
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        sx={{
          width: { sm: drawerWidth },
          flexShrink: { sm: 0 },
          '& .MuiDrawer-paper': {
            bgcolor: 'background.paper',
            color: 'text.primary',
            width: drawerWidth,
            boxSizing: 'border-box',
          },
        }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true, // Better open performance on mobile.
          }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
              bgcolor: 'background.paper',
              color: 'text.primary'
            },
          }}
        >
          {drawerContent}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
              bgcolor: 'background.paper',
              color: 'text.primary'
            },
          }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>
      <Box
        component="main"
        sx={{ 
          flexGrow: 1, 
          bgcolor: 'background.default', 
          p: 3, 
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          minHeight: '100vh'
        }}
      >
        <Toolbar />
        {loadingStatus ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100vh - 100px)', color: 'text.secondary' }}>
            <Typography fontWeight={600}>Loading...</Typography>
          </Box>
        ) : teacherStatus === 'approved' ? (
          children
        ) : (
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center', 
            minHeight: 'calc(100vh - 140px)', 
            color: 'text.primary',
            textAlign: 'center',
            px: 2,
            py: 4
          }}>
            <Box
              sx={{
                maxWidth: 520,
                width: '100%',
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 4,
                p: { xs: 3.5, sm: 5 },
                boxShadow: '0 10px 30px -10px rgba(15, 23, 42, 0.08)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 2.5,
                  bgcolor: teacherStatus === 'rejected' ? 'rgba(239, 68, 68, 0.12)' : 'rgba(245, 158, 11, 0.14)',
                  color: teacherStatus === 'rejected' ? '#ef4444' : '#d97706',
                  border: '1px solid',
                  borderColor: teacherStatus === 'rejected' ? 'rgba(239, 68, 68, 0.28)' : 'rgba(245, 158, 11, 0.32)',
                }}
              >
                <AlertCircle size={40} />
              </Box>
              <Typography
                variant="caption"
                sx={(theme) => ({
                  px: 1.5,
                  py: 0.5,
                  borderRadius: 99,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  mb: 1.5,
                  bgcolor: teacherStatus === 'rejected' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.14)',
                  color:
                    teacherStatus === 'rejected'
                      ? theme.palette.mode === 'dark'
                        ? '#f87171'
                        : '#dc2626'
                      : theme.palette.mode === 'dark'
                      ? '#fbbf24'
                      : '#b45309',
                })}
              >
                {teacherStatus === 'rejected' ? 'Application Status' : 'Under Review'}
              </Typography>
              <Typography variant="h4" gutterBottom fontWeight={800} sx={{ color: 'text.primary', fontSize: { xs: '1.65rem', sm: '2rem' } }}>
                Account {teacherStatus === 'rejected' ? 'Rejected' : 'Pending Approval'}
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.7, mt: 0.5 }}>
                {teacherStatus === 'rejected' 
                  ? "We're sorry, but your application to become a teacher has been rejected. Please contact support for more information."
                  : "Your application is currently under review by our administrators. You will receive full access to the dashboard and courses once your account is approved."}
              </Typography>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}
