"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Users,
  UserCheck,
  BookOpen,
  Bell,
  UserPlus,
  DollarSign,
  Clock,
  TrendingUp,
  ArrowUpRight,
  ShieldCheck,
  Activity,
  Zap,
  Target,
  Calendar,
  Video,
  CheckCircle2,
  Phone
} from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Box, IconButton } from "@mui/material";
import { getTimezoneDisplay, normalizeIanaTimezone } from "@/lib/timezone";

interface UpcomingDemoItem {
  _id: string;
  studentName?: string;
  mobile?: string;
  subject: string;
  topic?: string;
  grade: string;
  bookingDateAndTime: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  timeZone?: string;
  joinLink?: string;
  studentId?: { _id: string; fullName: string; email: string; mobile?: string; profileImage?: string } | null;
  teacherId?: { _id: string; fullName: string; email: string } | null;
}

interface DashboardData {
  totalStudents: number;
  totalTeachers: number;
  activeCourses: number;
  totalPendingEarnings: number;
  recentDemos: {
    _id: string;
    subject: string;
    studentId: { _id: string; fullName: string; email: string; profileImage?: string };
  }[];
  upcomingDemos: UpcomingDemoItem[];
  recentStudents: {
    _id: string;
    fullName: string;
    email: string;
    createdAt: string;
    profileImage?: string;
  }[];
}

function getRelativeDemoBadge(dateIso: string): { label: string; tone: 'past' | 'today' | 'soon' | 'upcoming' } {
  const target = new Date(dateIso);
  const now = new Date();
  const startOfNow = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  const diffDays = Math.round((startOfTarget - startOfNow) / (1000 * 60 * 60 * 24));

  if (diffDays === -1) return { label: 'Yesterday', tone: 'past' };
  if (diffDays < -1) return { label: `${Math.abs(diffDays)} days ago`, tone: 'past' };
  if (diffDays === 0) return { label: 'Today', tone: 'today' };
  if (diffDays === 1) return { label: 'Tomorrow', tone: 'soon' };
  return { label: `In ${diffDays} days`, tone: 'upcoming' };
}

const StatCard = ({
  title,
  value,
  icon,
  trend,
  color = "from-blue-600 to-blue-700",
  delay = 0,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  color?: string;
  delay?: number;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="group"
  >
    <Card className={`relative overflow-hidden border-0 shadow-2xl transition-all duration-500 hover:scale-[1.03] group`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-90 group-hover:opacity-100 transition-opacity`} />
      <div className="absolute top-0 right-0 p-8 opacity-10 transform translate-x-4 -translate-y-4 group-hover:translate-x-2 group-hover:-translate-y-2 transition-transform">
         {React.cloneElement(icon as React.ReactElement, { size: 120 })}
      </div>
      <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-xs md:text-sm font-bold tracking-wider uppercase text-white/80">{title}</CardTitle>
        <div className="p-2 rounded-xl bg-white/20 text-white backdrop-blur-md shadow-lg border border-white/20">{icon}</div>
      </CardHeader>
      <CardContent className="relative">
        <div className="text-3xl md:text-4xl font-black tracking-tighter text-white mb-1">{value}</div>
        {trend && (
          <div className="flex items-center space-x-2">
            <div className="flex items-center px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-[10px] font-bold text-white uppercase">
               {trend}
            </div>
            <ArrowUpRight className="h-3 w-3 text-white/70" />
          </div>
        )}
      </CardContent>
    </Card>
  </motion.div>
);

export default function AdminDashboardPage() {
  const { status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingTeachers, setPendingTeachers] = useState(0);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [demoWindowTab, setDemoWindowTab] = useState<'all' | 'upcoming' | 'done'>('all');

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      router.push("/admin/login");
      return;
    }
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [dashboardRes, pendingTeachersRes, transactionsRes] = await Promise.all([
          fetch("/api/admin-dashboard"),
          fetch("/api/teachers?status=pending"),
          fetch("/api/transaction"),
        ]);

        if (!dashboardRes.ok) throw new Error("Failed to fetch dashboard data.");
        const dashboardData = await dashboardRes.json();

        const pendingTeachersData = await pendingTeachersRes.json();
        setPendingTeachers(Array.isArray(pendingTeachersData) ? pendingTeachersData.length : 0);

        const transactionsData = await transactionsRes.json();
        const totalEarned = Array.isArray(transactionsData)
          ? transactionsData
              .filter((tx: any) => tx.status === 'completed')
              .reduce((sum: number, tx: any) => sum + (tx.amount || 0), 0)
          : 0;
        setTotalEarnings(totalEarned);

        setData(dashboardData.data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [status, router]);

  if (status === "loading" || loading) {
    return (
      <div className="p-8 space-y-8">
         <Skeleton className="h-12 w-64 bg-white/5" />
         <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-32 rounded-3xl bg-white/5" />)}
         </div>
      </div>
    );
  }

  if (error) return <Alert variant="destructive" className="m-8"><AlertDescription>{error}</AlertDescription></Alert>;
  if (!data) return <Alert className="m-8"><AlertDescription>No dashboard data available.</AlertDescription></Alert>;

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1600, mx: 'auto' }}>
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative overflow-hidden rounded-[2rem] p-8 md:p-12 mb-10 bg-slate-900 text-white border border-slate-800 shadow-2xl"
      >
        <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-blue-600/20 to-transparent pointer-events-none" />
        <div className="relative z-10">
          <Badge className="mb-4 bg-blue-500/20 text-blue-400 border-blue-500/30 px-4 py-1">Admin Central</Badge>
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight mb-4">
            System <span className="text-blue-500">Overview</span>
          </h1>
          <p className="text-lg text-slate-300 max-w-2xl">
            Welcome back! You have <span className="text-white font-bold">{pendingTeachers} pending teacher approvals</span> and <span className="text-white font-bold">{data.recentDemos.length} new demo requests</span> waiting for review.
          </p>
          <div className="flex flex-wrap gap-4 mt-8">
             <Button onClick={() => router.push('/admin/teachers')} className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-8 h-12 font-bold shadow-lg shadow-blue-600/20 cursor-pointer">
                Review Teachers
             </Button>
             <Button variant="outline" onClick={() => router.push('/admin/mail')} className="border-slate-700 text-white hover:bg-slate-800 rounded-full px-8 h-12 font-bold cursor-pointer">
                Send Bulk Mail
             </Button>
          </div>
        </div>
      </motion.div>

      {/* Modern Stat Grid */}
      <div className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 mb-12">
        <StatCard title="Total Students" value={data.totalStudents} icon={<Users size={24} />} trend="+12% grow" color="from-blue-600 to-blue-800" delay={0.1} />
        <StatCard title="Total Teachers" value={data.totalTeachers} icon={<UserCheck size={24} />} trend="+5% new" color="from-emerald-500 to-teal-700" delay={0.2} />
        <StatCard title="Active Courses" value={data.activeCourses} icon={<BookOpen size={24} />} trend="Stable" color="from-indigo-600 to-purple-800" delay={0.3} />
        <StatCard title="Pending Review" value={pendingTeachers} icon={<ShieldCheck size={24} />} trend="Priority" color="from-orange-500 to-rose-600" delay={0.4} />
        <StatCard title="Platform Revenue" value={`₹${totalEarnings}`} icon={<DollarSign size={24} />} trend="Top performing" color="from-amber-500 to-orange-600" delay={0.5} />
        <StatCard title="Unpaid Balance" value={`₹${data.totalPendingEarnings}`} icon={<TrendingUp size={24} />} trend="Action required" color="from-rose-600 to-pink-800" delay={0.6} />
      </div>

      {/* Upcoming Demos (Next 7 Days) & Recent Trials (Last 2 Days) */}
      {(() => {
        const nowMs = Date.now();
        const allWindowDemos = data.upcomingDemos || [];
        const upcomingOnly = allWindowDemos
          .filter((d) => d.status !== 'completed' && new Date(d.bookingDateAndTime).getTime() >= nowMs)
          .sort((a, b) => new Date(a.bookingDateAndTime).getTime() - new Date(b.bookingDateAndTime).getTime());
        const recentOrDoneOnly = allWindowDemos
          .filter((d) => d.status === 'completed' || new Date(d.bookingDateAndTime).getTime() < nowMs)
          .sort((a, b) => new Date(b.bookingDateAndTime).getTime() - new Date(a.bookingDateAndTime).getTime());

        const displayedDemos =
          demoWindowTab === 'upcoming'
            ? upcomingOnly
            : demoWindowTab === 'done'
            ? recentOrDoneOnly
            : [...upcomingOnly, ...recentOrDoneOnly];

        return (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }} className="mb-8">
            <Card className="bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-[2rem] overflow-hidden shadow-sm dark:shadow-2xl">
              <CardHeader className="p-6 md:p-8 border-b border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-2xl font-black flex flex-wrap items-center gap-3">
                    <Calendar className="text-blue-500" />
                    Upcoming Demos (Next 7 Days)
                    <Badge className="bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30 font-bold">
                      {upcomingOnly.length} Upcoming
                    </Badge>
                    <Badge className="bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/30 font-bold">
                      {recentOrDoneOnly.length} Last 2 Days / Trial Done
                    </Badge>
                  </CardTitle>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                    Upcoming demos in the next 7 days and trials completed/held in the last 2 days
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1">
                    <button
                      type="button"
                      onClick={() => setDemoWindowTab('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        demoWindowTab === 'all'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      All ({allWindowDemos.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setDemoWindowTab('upcoming')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        demoWindowTab === 'upcoming'
                          ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      Upcoming ({upcomingOnly.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setDemoWindowTab('done')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        demoWindowTab === 'done'
                          ? 'bg-white dark:bg-slate-900 text-teal-600 dark:text-teal-400 shadow-sm'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      Last 2 Days / Trial Done ({recentOrDoneOnly.length})
                    </button>
                  </div>

                  <Link href="/admin/democlass-student">
                    <Button variant="ghost" className="text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 font-bold">
                      View All Demos
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {displayedDemos.map((demo) => {
                    const studentDisplayName = demo.studentName || demo.studentId?.fullName || "Student";
                    const studentEmail = demo.studentId?.email || "";
                    const studentMobile = demo.mobile || demo.studentId?.mobile || "";
                    const relative = getRelativeDemoBadge(demo.bookingDateAndTime);
                    const demoDate = new Date(demo.bookingDateAndTime);
                    const displayZone = normalizeIanaTimezone(demo.timeZone);
                    const isTrialDone = demo.status === 'completed';

                    return (
                      <div key={demo._id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <div className="flex items-start sm:items-center gap-4">
                          <Avatar className="h-12 w-12 border-2 border-slate-200 dark:border-slate-700 shrink-0">
                            <AvatarImage src={demo.studentId?.profileImage} />
                            <AvatarFallback className="bg-indigo-600 text-white font-bold">
                              {studentDisplayName.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-bold text-base md:text-lg text-slate-900 dark:text-white">
                                {studentDisplayName}
                              </h4>
                              <Badge
                                className={`text-[10px] font-bold uppercase border-0 ${
                                  relative.tone === 'past'
                                    ? 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                                    : relative.tone === 'today'
                                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                                    : relative.tone === 'soon'
                                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                                    : 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                                }`}
                              >
                                {relative.label}
                              </Badge>
                              <Badge
                                variant="outline"
                                className={`text-[10px] uppercase font-bold inline-flex items-center gap-1 ${
                                  isTrialDone
                                    ? 'border-teal-500/40 text-teal-700 dark:text-teal-300 bg-teal-500/10'
                                    : demo.status === 'confirmed'
                                    ? 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                                    : 'border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-500/10'
                                }`}
                              >
                                {isTrialDone && <CheckCircle2 className="h-3 w-3" />}
                                {isTrialDone ? 'Trial Done' : demo.status}
                              </Badge>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                              <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                                <Clock className="h-3.5 w-3.5 text-blue-500" />
                                {demoDate.toLocaleDateString(undefined, { timeZone: displayZone, weekday: 'short', month: 'short', day: 'numeric' })} at{' '}
                                {demoDate.toLocaleTimeString(undefined, { timeZone: displayZone, hour: '2-digit', minute: '2-digit' })}
                                {demo.timeZone ? ` (${getTimezoneDisplay(demo.timeZone)})` : ''}
                              </span>
                              <span>•</span>
                              <span>
                                {demo.subject}
                                {demo.grade ? ` (Grade ${demo.grade})` : ''}
                                {demo.topic ? ` — ${demo.topic}` : ''}
                              </span>
                              {demo.teacherId?.fullName ? (
                                <>
                                  <span>•</span>
                                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                    Tutor: {demo.teacherId.fullName}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <span>•</span>
                                  <span className="text-amber-600 dark:text-amber-400 font-semibold">
                                    Tutor Unassigned
                                  </span>
                                </>
                              )}
                              {studentMobile && (
                                <>
                                  <span>•</span>
                                  <span className="inline-flex items-center gap-1">
                                    <Phone className="h-3 w-3" />
                                    {studentMobile}
                                  </span>
                                </>
                              )}
                              {studentEmail && (
                                <>
                                  <span>•</span>
                                  <span>{studentEmail}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                          {demo.joinLink && !isTrialDone && (
                            <Button
                              asChild
                              size="sm"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-full px-4 font-bold"
                            >
                              <a href={demo.joinLink} target="_blank" rel="noopener noreferrer">
                                <Video className="h-3.5 w-3.5 mr-1.5" />
                                Join
                              </a>
                            </Button>
                          )}
                          <Link href={`/admin/democlass-student/${demo._id}`}>
                            <IconButton className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-blue-600 hover:text-white transition-all">
                              <ArrowUpRight size={20} />
                            </IconButton>
                          </Link>
                        </div>
                      </div>
                    );
                  })}

                  {displayedDemos.length === 0 && (
                    <div className="p-12 text-center text-slate-400 dark:text-slate-500 flex flex-col items-center">
                      <Calendar size={40} className="mb-3 opacity-25" />
                      <p className="font-medium">
                        {demoWindowTab === 'done'
                          ? 'No trials completed or held in the last 2 days.'
                          : demoWindowTab === 'upcoming'
                          ? 'No upcoming demos scheduled in the next 7 days.'
                          : 'No upcoming demos (7 days) or recent trials (2 days) found.'}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })()}

      <div className="grid gap-8 grid-cols-1 xl:grid-cols-3">
        {/* Recent Demos List - Premium Version */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 }} className="xl:col-span-2">
          <Card className="bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-[2rem] overflow-hidden shadow-sm dark:shadow-2xl">
            <CardHeader className="p-8 border-b border-slate-100 dark:border-slate-800 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-black flex items-center gap-3">
                   <Zap className="text-amber-500" fill="currentColor" />
                   Recent Demo Requests
                </CardTitle>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Direct inquiries from prospective students</p>
              </div>
              <Link href="/admin/democlass-student">
                <Button variant="ghost" className="text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 font-bold">View All</Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
               <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {data.recentDemos.filter(demo => demo.studentId).slice(0, 5).map((demo) => (
                  <div key={demo._id} className="p-6 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group">
                    <div className="flex items-center gap-4">
                      <Avatar className="h-14 w-14 border-2 border-slate-200 dark:border-slate-700 group-hover:border-blue-500/50 transition-colors">
                        <AvatarImage src={demo.studentId.profileImage} />
                        <AvatarFallback className="bg-blue-600 text-white font-bold">{demo.studentId.fullName.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="font-bold text-lg text-slate-900 dark:text-white">{demo.studentId.fullName}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                           <Badge variant="outline" className="text-[10px] uppercase border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400">{demo.subject}</Badge>
                           <span className="text-xs text-slate-400">•</span>
                           <span className="text-xs text-slate-500 dark:text-slate-400">{demo.studentId.email}</span>
                        </div>
                      </div>
                    </div>
                    <Link href={`/admin/democlass-student/${demo._id}`}>
                       <IconButton className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-blue-600 hover:text-white transition-all">
                          <ArrowUpRight size={20} />
                       </IconButton>
                    </Link>
                  </div>
                ))}
                {data.recentDemos.length === 0 && (
                  <div className="p-20 text-center text-slate-400 dark:text-slate-500 flex flex-col items-center">
                     <Activity size={48} className="mb-4 opacity-20" />
                     <p>No recent demo requests found.</p>
                  </div>
                )}
               </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recently Joined Students - Premium Version */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8 }}>
          <Card className="bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-[2rem] overflow-hidden shadow-sm dark:shadow-2xl h-full">
            <CardHeader className="p-8 border-b border-slate-100 dark:border-slate-800">
                <CardTitle className="text-2xl font-black flex items-center gap-3">
                   <Target className="text-emerald-500" />
                   New Students
                </CardTitle>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Latest members to join the platform</p>
            </CardHeader>
            <CardContent className="p-0">
               <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {data.recentStudents.slice(0, 6).map((student) => (
                  <div key={student._id} className="p-6 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <Avatar className="h-12 w-12 rounded-2xl border-2 border-slate-200 dark:border-slate-700">
                      <AvatarImage src={student.profileImage} />
                      <AvatarFallback className="bg-emerald-600 text-white font-bold">{student.fullName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold truncate text-slate-900 dark:text-white">{student.fullName}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{new Date(student.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                    </div>
                    <Link href={`/admin/students/${student._id}`}>
                       <Button size="sm" variant="outline" className="rounded-full border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-blue-600 hover:border-blue-600 hover:text-white font-bold cursor-pointer">Profile</Button>
                    </Link>
                  </div>
                ))}
               </div>
               <div className="p-6">
                  <Button variant="outline" onClick={() => router.push('/admin/students')} className="w-full border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white rounded-xl py-6 font-bold cursor-pointer">
                     Browse All Students
                  </Button>
               </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Box>
  );
}