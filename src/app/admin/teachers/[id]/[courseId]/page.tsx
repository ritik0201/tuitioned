"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Alert,
  Button,
  Divider,
  Avatar,
  IconButton,
  TextField,
  InputAdornment,
  Chip,
  Collapse,
} from "@mui/material";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  Clock,
  Edit,
  GraduationCap,
  Coins,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { getCurrencySymbol } from "@/lib/currency";
import { groupCompletedClassesByMonth, formatHoursFromMinutes } from "@/lib/monthlyLogs";
import EditCompletedClassModal from "@/components/admin/EditCompletedClassModal";

interface Student {
  _id: string;
  fullName: string;
  email: string;
}

interface CourseDetails {
  _id: string;
  title: string;
  description: string;
  grade: string;
  noOfClasses: number;
  perClassPrice: number;
  currency?: string;
  noOfclassTeacher?: number;
  teacherPerClassPrice?: number;
  studentId: Student;
  classTime?: string;
  classDays?: string;
}

interface CompletedClass {
  _id: string;
  topic: string;
  duration?: number;
  completedAt: string;
}

interface ApiResponse {
  course: CourseDetails;
  completedClasses: CompletedClass[];
}

export default function TeacherCourseDetailPage() {
  const params = useParams();
  const teacherId = params.id as string;
  const courseId = params.courseId as string;

  const [data, setData] = useState<ApiResponse | null>(null);
  const [isEditingClassesTaught, setIsEditingClassesTaught] = useState(false);
  const [classesTaughtValue, setClassesTaughtValue] = useState("0");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedSessionToEdit, setSelectedSessionToEdit] = useState<CompletedClass | null>(null);
  const [isSessionEditModalOpen, setIsSessionEditModalOpen] = useState(false);
  const [expandedMonths, setExpandedMonths] = useState<Record<string, boolean>>({});

  const toggleMonth = (monthKey: string) => {
    setExpandedMonths((prev) => ({ ...prev, [monthKey]: !prev[monthKey] }));
  };

  const monthlySummary = useMemo(
    () =>
      groupCompletedClassesByMonth(
        data?.completedClasses || [],
        data?.course?.teacherPerClassPrice || 0
      ),
    [data?.completedClasses, data?.course?.teacherPerClassPrice]
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!teacherId || !courseId) return;

    const fetchDetails = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/teachers/${teacherId}/${courseId}`);
        if (!response.ok) {
          throw new Error("Failed to fetch course details.");
        }
        const responseData: ApiResponse = await response.json();
        setData(responseData);
        if (responseData.course) {
          setClassesTaughtValue(String(responseData.course.noOfclassTeacher || 0));
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [teacherId, courseId]);

  const handleUpdateClassesTaught = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/course/${courseId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ noOfclassTeacher: Number(classesTaughtValue) }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update classes taught.');
      }

      toast.success('Successfully updated classes taught.');
      setData(prevData => prevData ? { ...prevData, course: result.course } : null);
      setIsEditingClassesTaught(false);

    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSessionUpdateSuccess = (updatedSession: CompletedClass) => {
    setData((prev) =>
      prev
        ? {
            ...prev,
            completedClasses: prev.completedClasses.map((c) =>
              c._id === updatedSession._id ? updatedSession : c
            ),
          }
        : null
    );
  };

  const handleSessionDeleteSuccess = (deletedSessionId: string, restoredClass?: boolean) => {
    setData((prev) =>
      prev
        ? {
            ...prev,
            course: restoredClass
              ? {
                  ...prev.course,
                  noOfClasses: (prev.course.noOfClasses || 0) + 1,
                  noOfclassTeacher: Math.max(0, (prev.course.noOfclassTeacher || 1) - 1),
                }
              : prev.course,
            completedClasses: prev.completedClasses.filter((c) => c._id !== deletedSessionId),
          }
        : null
    );
  };


  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "70vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error" sx={{ m: 4 }}>{error}</Alert>;
  }

  if (!data) {
    return <Alert severity="info" sx={{ m: 4 }}>No course data found.</Alert>;
  }

  if (!data.course) {
    return <Alert severity="warning" sx={{ m: 4 }}>Course details are not available.</Alert>;
  }

  const { course } = data;
  const { currentMonth, previousMonths } = monthlySummary;

  const renderTimelineList = (classes: CompletedClass[]) => (
    <Box
      sx={{
        position: "relative",
        pl: 2,
        '::before': {
          content: '""',
          position: "absolute",
          top: '10px',
          bottom: '10px',
          left: "18px",
          width: "2px",
          bgcolor: "divider",
        },
      }}
    >
      {classes.map((c, index) => (
        <Box
          key={c._id}
          sx={{
            display: "flex",
            gap: 2,
            mb: index === classes.length - 1 ? 0 : 3,
            position: "relative",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: "5px",
              left: "-8px",
              width: "18px",
              height: "18px",
              borderRadius: "50%",
              bgcolor: "primary.main",
              border: "3px solid",
              borderColor: "background.paper",
              zIndex: 1,
            }}
          />
          <Box sx={{ pl: 3, flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Box>
              <Typography variant="subtitle1" fontWeight={700} color="text.primary">{c.topic}</Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 2, color: "text.secondary", mt: 0.5 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <Calendar size={14} />
                  <Typography variant="caption" fontWeight={600}>{new Date(c.completedAt).toLocaleDateString()}</Typography>
                </Box>
                {c.duration !== undefined && c.duration > 0 && (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <Clock size={14} />
                    <Typography variant="caption" fontWeight={600}>{c.duration} minutes ({(c.duration / 60).toFixed(1)} hrs)</Typography>
                  </Box>
                )}
              </Box>
            </Box>

            <IconButton
              size="small"
              onClick={() => {
                setSelectedSessionToEdit(c);
                setIsSessionEditModalOpen(true);
              }}
              sx={{
                bgcolor: 'action.hover',
                color: 'primary.main',
                border: '1px solid',
                borderColor: 'divider',
                '&:hover': { bgcolor: 'primary.main', color: 'white', borderColor: 'primary.main' },
                transition: 'all 0.2s ease',
              }}
              title="Edit Session History"
            >
              <Edit size={16} />
            </IconButton>
          </Box>
        </Box>
      ))}
    </Box>
  );

  const InfoItem = ({ icon, label, value }: { icon: React.ReactNode; label: string; value?: string | null }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1 }}>
      <Box sx={{ color: 'primary.main' }}>{icon}</Box>
      <Box>
        <Typography variant="body2" color="text.secondary">{label}</Typography>
        <Typography variant="body1" fontWeight="bold" color="text.primary">{value || 'N/A'}</Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ p: { xs: 1, sm: 2, md: 3 } }}>
      <Button
        startIcon={<ArrowLeft size={16} />} 
        href={`/admin/teachers/${teacherId}`} sx={{ mb: 3, textTransform: "none", color: "text.secondary", fontWeight: 700 }}
      >
        Back to Teacher Details
      </Button>

      {/* Header */}
      <Box
        sx={{
          p: { xs: 2, md: 3 },
          mb: 4,
          borderRadius: 3,
          background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          color: "primary.contrastText",
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" component="h1" fontWeight={700}>{course.title}</Typography>
          <Typography variant="h6" component="p" sx={{ opacity: 0.8 }}>Grade: {course.grade}</Typography>
        </Box>
        <Box sx={{ width: { xs: '100%', sm: 'auto' } }}>
          {isEditingClassesTaught ? (
            <TextField
              label="Classes Taught"
              type="number"
              value={classesTaughtValue}
              onChange={(e) => setClassesTaughtValue(e.target.value)}
              size="small"
              variant="filled"
              autoFocus
              disabled={isSubmitting}
              sx={{ bgcolor: 'rgba(255,255,255,0.15)', borderRadius: 1, '& .MuiInputBase-root': { color: 'white' }, '& .MuiFormLabel-root': { color: 'rgba(255,255,255,0.7)' } }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={handleUpdateClassesTaught} disabled={isSubmitting} size="small" sx={{ color: 'white' }}>
                      {isSubmitting ? <CircularProgress size={20} color="inherit" /> : <Save size={20} />}
                    </IconButton>
                    <IconButton onClick={() => setIsEditingClassesTaught(false)} disabled={isSubmitting} size="small" sx={{ color: 'white' }}>
                      <X size={20} />
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
          ) : (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <InfoItem icon={<GraduationCap size={20} />} label="Classes Taught" value={`${String(course.noOfclassTeacher || 0)}`} />
              <IconButton
                onClick={() => setIsEditingClassesTaught(true)}
                size="small"
                sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}
              ><Edit size={16} /></IconButton>
            </Box>
          )}
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4 }}>
        {/* Left Column - Course & Student Info */}
        <Box sx={{ flex: '1 1 400px', minWidth: 300 }}>
          <Paper
            elevation={0}
            className="border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl"
            sx={{ p: 4, borderRadius: 5, bgcolor: 'background.paper', height: '100%' }}
          >
            <Typography variant="h5" fontWeight="bold" color="text.primary" gutterBottom>Course & Payment Info</Typography>
            <Divider sx={{ my: 2, borderColor: 'divider' }} />
            <InfoItem icon={<BookOpen size={20} />} label="Classes Left" value={String(course.noOfClasses)} />
            <InfoItem icon={<Clock size={20} />} label="Class Time" value={course.classTime} />
            <InfoItem icon={<Calendar size={20} />} label="Class Days" value={course.classDays} />
            <InfoItem icon={<Coins size={20} />} label="Price Per Class" value={`${getCurrencySymbol(course.currency)}${course.perClassPrice.toFixed(2)}`} />
            <Divider sx={{ my: 2, borderColor: 'divider' }} />
            <Typography variant="h6" fontWeight="bold" color="text.primary" gutterBottom>Payment Status</Typography>
            <Paper elevation={0} sx={{ p: 2.5, bgcolor: 'action.hover', borderRadius: 3, textAlign: 'center' }}>
              <Chip
                label={`Current Month · ${currentMonth.monthLabel}`}
                size="small"
                color="primary"
                variant="outlined"
                sx={{ mb: 1, fontWeight: 700 }}
              />
              <Typography
                variant="h4"
                component="p"
                fontWeight={800}
                color="primary.main"
              >
                ₹{currentMonth.payment.toFixed(2)}
              </Typography>
              <Typography variant="body2" color="text.secondary" fontWeight={600} sx={{ mt: 0.5 }}>
                Pending Teacher Payment ({currentMonth.classCount} {currentMonth.classCount === 1 ? 'class' : 'classes'})
              </Typography>
            </Paper>
            {previousMonths.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography
                  variant="caption"
                  sx={{
                    display: 'block',
                    fontWeight: 800,
                    color: 'text.secondary',
                    textTransform: 'uppercase',
                    letterSpacing: 0.6,
                    mb: 1,
                  }}
                >
                  Previous Months Log
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {previousMonths.map((m) => (
                    <Box
                      key={m.monthKey}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        px: 1.5,
                        py: 1,
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: 'divider',
                      }}
                    >
                      <Box>
                        <Typography variant="body2" fontWeight={700} color="text.primary">
                          {m.monthLabel}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {m.classCount} {m.classCount === 1 ? 'class' : 'classes'} taken
                        </Typography>
                      </Box>
                      <Typography variant="subtitle2" fontWeight={800} color="text.primary">
                        ₹{m.payment.toFixed(2)}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
            )}
            <Divider sx={{ my: 2, borderColor: 'divider' }} />
            <Typography variant="h6" fontWeight="bold" color="text.primary" gutterBottom>Student</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2, bgcolor: 'action.hover', borderRadius: 3 }}>
              <Avatar sx={{ bgcolor: 'primary.main', fontWeight: 'bold' }}>{course.studentId.fullName.charAt(0)}</Avatar>
              <Box>
                <Typography variant="body1" fontWeight="bold" color="text.primary">{course.studentId.fullName}</Typography>
                <Typography variant="body2" color="text.secondary">{course.studentId.email}</Typography>
              </Box>
            </Box>
          </Paper>
        </Box>

        {/* Right Column - Completed Classes */}
        <Box sx={{ flex: '2 1 600px' }}>
          <Paper
            elevation={0}
            className="border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-xl"
            sx={{ p: 4, borderRadius: 5, bgcolor: 'background.paper' }}
          >
            <Typography variant="h5" fontWeight="bold" color="text.primary">Completed Class History</Typography>
            <Divider sx={{ my: 2.5, borderColor: 'divider' }} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* Current Month - Always Open */}
              <Box
                sx={{
                  border: '1px solid',
                  borderColor: 'primary.main',
                  borderRadius: 3,
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    px: 2.5,
                    py: 1.5,
                    bgcolor: 'action.hover',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 1,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="subtitle1" fontWeight={700} color="text.primary">
                      {currentMonth.monthLabel}
                    </Typography>
                    <Chip
                      label="Current Month"
                      size="small"
                      color="primary"
                      sx={{ height: 22, fontWeight: 700 }}
                    />
                  </Box>
                  <Typography variant="caption" fontWeight={700} color="text.secondary">
                    {currentMonth.classCount} {currentMonth.classCount === 1 ? 'class' : 'classes'}
                    {currentMonth.totalMinutes > 0
                      ? ` · ${formatHoursFromMinutes(currentMonth.totalMinutes)}`
                      : ''}
                  </Typography>
                </Box>
                <Box sx={{ p: 2.5 }}>
                  {currentMonth.classes.length > 0 ? (
                    renderTimelineList(currentMonth.classes)
                  ) : (
                    <Alert severity="info" sx={{ borderRadius: 2 }}>
                      No classes have been marked as complete in {currentMonth.monthLabel} yet.
                    </Alert>
                  )}
                </Box>
              </Box>

              {/* Previous Months - Collapsible Dropdowns */}
              {previousMonths.length > 0 && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 800,
                      color: 'text.secondary',
                      textTransform: 'uppercase',
                      letterSpacing: 0.6,
                    }}
                  >
                    Previous Months
                  </Typography>
                  {previousMonths.map((month) => {
                    const isOpen = !!expandedMonths[month.monthKey];
                    return (
                      <Box
                        key={month.monthKey}
                        sx={{
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 2.5,
                          overflow: 'hidden',
                        }}
                      >
                        <Box
                          component="button"
                          type="button"
                          onClick={() => toggleMonth(month.monthKey)}
                          sx={{
                            width: '100%',
                            px: 2.5,
                            py: 1.5,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            bgcolor: isOpen ? 'action.selected' : 'action.hover',
                            border: 'none',
                            cursor: 'pointer',
                            textAlign: 'left',
                            color: 'text.primary',
                            '&:hover': { bgcolor: 'action.selected' },
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                            <Typography variant="subtitle2" fontWeight={700}>
                              {month.monthLabel}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Chip
                              label={`${month.classCount} ${month.classCount === 1 ? 'class' : 'classes'}`}
                              size="small"
                              variant="outlined"
                              sx={{ height: 22, fontWeight: 700 }}
                            />
                            {month.totalMinutes > 0 && (
                              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                {formatHoursFromMinutes(month.totalMinutes)}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                        <Collapse in={isOpen} unmountOnExit>
                          <Divider />
                          <Box sx={{ p: 2.5 }}>{renderTimelineList(month.classes)}</Box>
                        </Collapse>
                      </Box>
                    );
                  })}
                </Box>
              )}
            </Box>
          </Paper>
        </Box>
      </Box>

      <EditCompletedClassModal
        open={isSessionEditModalOpen}
        onClose={() => {
          setIsSessionEditModalOpen(false);
          setSelectedSessionToEdit(null);
        }}
        completedClass={selectedSessionToEdit}
        onUpdateSuccess={handleSessionUpdateSuccess}
        onDeleteSuccess={handleSessionDeleteSuccess}
      />
    </Box>
  );
}