'use client';

import React, { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';
import {
    Button,
} from '@mui/material';
import { Menu, X } from 'lucide-react';
import LoginModal from './LoginModal';
import SignUpModal from './SignUpModal';
import TeacherAuthModal from './TeacherAuthModal';
import TeacherSignInModal from './TeacherSignInModal';
import TeacherSignUpModal from './TeacherSignUpModal';
import UserProfileMenu from './UserProfileMenu';
import { useUI } from '@/provider/UIProvider';

import ThemeToggle from './ThemeToggle';

const Logo = () => (
    <Link href="/" className="flex items-center gap-2.5 group">
        <div className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 overflow-hidden transition-transform duration-200 group-hover:scale-105">
            <Image
                src="/logo.png"
                alt="Tuitioned Logo"
                width={36}
                height={36}
                priority
                className="object-contain w-full h-full"
            />
        </div>
        <span className="font-black text-xl sm:text-2xl tracking-tight text-foreground group-hover:text-primary transition-colors">
            Tuitioned
        </span>
    </Link>
);

const navLinks = [
    { href: 'https://tuition-ed.com/k-12-school-time-courses/', label: 'Courses' },
    { href: '/math-programs', label: 'Math Programs' },
    { href: '/science-programs', label: 'Science Programs' },
    { href: '/english-programs', label: 'English Programs' },
    { href: 'https://tuition-ed.com/about-us/', label: 'About' },
    { href: 'https://tuition-ed.com/blog/', label: 'Blog' },
    { href: 'https://tuition-ed.com/contact-us/', label: 'Contact' },
];

const Navbar = () => {
    const { data: session, status } = useSession();
    const { activeModal, openModal, closeModal, switchModal } = useUI();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    return (
        <header className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-lg transition-colors duration-200">
            <nav className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
                <div className="flex items-center space-x-8">
                    <Logo />
                    <div className="hidden md:flex items-center space-x-6">
                        {navLinks.map((link) => (<Link key={link.href} href={link.href} className="text-sm font-medium text-foreground hover:text-primary transition-colors" > {link.label} </Link>))}
                    </div>
                </div>
                {/* Desktop right side */}
                <div className="hidden md:flex items-center gap-3">
                    <ThemeToggle />
                    {status === 'authenticated' ? (
                        <>
                            <UserProfileMenu userType="student" showDashboardLink={true} dashboardHref="/dashboard" />
                        </>
                    ) : (<>
                        <Button
                            variant="text"
                            onClick={() => openModal('teacherAuth')}
                            sx={{
                                color: 'inherit',
                                '&:hover': { backgroundColor: 'action.hover' }
                            }}
                        >
                            Become a Teacher
                        </Button>
                        <Button 
                            variant="contained" 
                            onClick={() => openModal('login')} 
                            sx={{
                                height: '40px',
                                backgroundColor: 'primary.main',
                                color: '#fff',
                                '&:hover': { opacity: 0.9 }
                            }}>
                                Login
                        </Button></>)}
                </div>

                {/* Mobile menu button & ThemeToggle */}
                <div className="md:hidden flex items-center gap-2">
                    <ThemeToggle />
                    <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="inline-flex items-center justify-center p-2 rounded-md text-foreground hover:text-primary hover:bg-muted focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary cursor-pointer" aria-expanded="false">
                        <span className="sr-only">Open main menu</span>
                        {isMobileMenuOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
                    </button>
                </div>
            </nav>
            {/* Mobile Menu Dropdown */}
            {isClient && (
                <div
                    className={`md:hidden absolute top-full left-0 w-full bg-background/95 backdrop-blur-lg border-b border-border shadow-lg transition-all duration-300 ease-in-out
              ${isMobileMenuOpen
                            ? 'opacity-100 translate-y-0 visible'
                            : 'opacity-0 -translate-y-4 invisible'
                        }`}
                >
                    <div className="px-4 pt-2 pb-4 space-y-4">

                    <div className="flex flex-col space-y-2">
                        {navLinks.map((link) => (
                            <Link key={link.href} href={link.href} className="block px-3 py-2 rounded-md text-base font-medium text-foreground hover:text-primary hover:bg-muted" onClick={() => setIsMobileMenuOpen(false)}>
                                {link.label}
                            </Link>
                        ))}
                    </div>
                    <div className="flex items-center justify-between border-t border-border pt-4 px-3">
                        <span className="text-sm font-medium text-foreground">Theme</span>
                        <ThemeToggle showText />
                    </div>
                    <div className="border-t border-border pt-4">
                        {status === 'authenticated' ? (
                            <Button
                                component={Link}
                                href="/dashboard"
                                variant="outlined"
                                onClick={() => setIsMobileMenuOpen(false)}
                                fullWidth
                                sx={{ color: 'text.primary', borderColor: 'divider' }}
                            >
                                Dashboard
                            </Button>
                        ) : (
                            <Button
                                variant="outlined"
                                onClick={() => { openModal('teacherAuth'); setIsMobileMenuOpen(false); }}
                                fullWidth
                                sx={{
                                    color: 'text.primary',
                                    borderColor: 'divider'
                                }}
                            >
                                Become a Teacher
                            </Button>
                        )}
                    </div>
                    <div className="flex items-center justify-between pt-2">
                        {status === 'authenticated' ? (
                            <Button
                                variant="contained"
                                onClick={() => { signOut({ callbackUrl: '/' }); setIsMobileMenuOpen(false); }}
                                fullWidth sx={{
                                    backgroundColor: 'primary.main',
                                    color: '#fff',
                                    '&:hover': { opacity: 0.9 }
                                }}
                            >
                                Logout
                            </Button>
                        ) : (
                            <Button
                                variant="contained"
                                onClick={() => { openModal('login'); setIsMobileMenuOpen(false); }}
                                fullWidth sx={{
                                    backgroundColor: 'primary.main',
                                    color: '#fff',
                                    '&:hover': { opacity: 0.9 }
                                }}
                            >
                                Login / Sign Up
                            </Button>
                        )}
                    </div>
                    </div>
                </div>
            )}
            <LoginModal open={activeModal === 'login'} onClose={closeModal} onSwitchToSignUp={() => switchModal('signup')} />
            <SignUpModal open={activeModal === 'signup'} onClose={closeModal} />
            <TeacherAuthModal open={activeModal === 'teacherAuth'} onClose={closeModal} />
            <TeacherSignInModal open={activeModal === 'teacherSignin'} onClose={closeModal} />
            <TeacherSignUpModal open={activeModal === 'teacherSignup'} onClose={closeModal} />
        </header>
    );
};

export default Navbar;