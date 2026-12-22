"use client";

import { useRouter } from 'next/navigation';
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Home, LogIn } from 'lucide-react';
import { motion } from 'framer-motion';
import { useUI } from '@/provider/UIProvider';

export default function UnauthorizedPage() {
  const router = useRouter();
  const { openModal } = useUI();

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full flex items-center justify-center bg-slate-50 dark:bg-[#020617] p-4 relative overflow-hidden transition-colors duration-200">
      {/* Subtle Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[480px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="w-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 backdrop-blur-xl text-slate-900 dark:text-white shadow-xl rounded-3xl overflow-hidden">
          <CardHeader className="flex flex-col items-center space-y-4 pt-10 pb-2 border-none">
            <div className="rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 p-4 border border-indigo-200 dark:border-indigo-500/25">
              <LogIn className="h-9 w-9 text-indigo-600 dark:text-indigo-400" />
            </div>
            <CardTitle className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white text-center">
              Login Required
            </CardTitle>
          </CardHeader>

          <CardContent className="text-center space-y-6 p-8 pt-3">
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
              You need to login to continue. Please log in to your account or return to the home page.
            </p>

            <div className="space-y-3 pt-1">
              <Button
                onClick={() => openModal('login')}
                className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
                size="lg"
              >
                <LogIn className="mr-2 h-5 w-5" />
                Login
              </Button>

              <Button
                variant="outline"
                onClick={() => router.push('/')}
                className="w-full h-12 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold rounded-xl transition-all cursor-pointer"
                size="lg"
              >
                <Home className="mr-2 h-5 w-5" />
                Go to Home
              </Button>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => openModal('teacherSignin')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Are you a teacher? Sign in as Teacher
              </button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
