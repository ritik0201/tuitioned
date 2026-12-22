"use client";

import { useEffect, useState, FormEvent, useMemo } from "react";
import { useParams } from "next/navigation";
import {
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Button,
  Divider,
  Box,
  CardHeader,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Chip,
  Collapse,
} from "@mui/material";
import { Download, ChevronDown, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import CourseMessageModal from "@/components/CourseMessageModal";
import { groupCompletedClassesByMonth, formatHoursFromMinutes } from "@/lib/monthlyLogs";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  Calendar,
  Clock,
  PlusCircle,
  X,
  ArrowLeft,
  MessageSquare,
} from "lucide-react";
import { Video } from "lucide-react";

interface Student {
  _id: string;
  fullName: string;
  email: string;
  mobile: string;
}

interface CourseDetails {
  _id: string;
  title: string;
  description: string;
  grade: string;
  noOfClasses: number;
  studentId: Student;
  joinLink?: string;
  noOfclassTeacher?: number;
  teacherPerClassPrice?: number;
  classroomLink?: string;
  classTime?: string;
  teacherClassTime?: string;
  classDays?: string[];
  schedules?: { studentSchedule?: string; teacherSchedule?: string }[];
}

interface CompletedClass {
  _id: string;
  topic: string;
  duration?: number;
  completedAt: string;
  homeworkFile?: string;
}

interface ApiResponse {
  course: CourseDetails;
  completedClasses: CompletedClass[];
}

export default function CourseDetailsPage() {
  const { id: courseId } = useParams();

  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Dialog state
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState("");
  const [homeworkFile, setHomeworkFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const [completedAt, setCompletedAt] = useState(new Date().toISOString().split('T')[0]);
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

  // Fetch data
  const fetchCourseDetails = async () => {
    if (courseId) {
      try {
        setLoading(true);
        const response = await fetch(`/api/teachers-student/${courseId}`);
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to fetch course details");
        }
        const responseData: ApiResponse = await response.json();
        setData(responseData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchCourseDetails();
  }, [courseId]);

  const handleMarkComplete = async (e: FormEvent) => {
    e.preventDefault();
    if (!topic) {
      toast.error("Please enter the topic that was taught.");
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('courseId', courseId as string);
      formData.append('topic', topic);
      if (duration) {
        // Convert hours to minutes for storage
        formData.append('duration', (parseFloat(duration) * 60).toString());
      }
      if (homeworkFile) {
        formData.append('homeworkFile', homeworkFile);
      }
      if (completedAt) {
        formData.append('completedAt', completedAt);
      }

      const response = await fetch("/api/classCompleted", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || "Failed to mark class as complete");

      toast.success("Class marked as complete!");
      await fetchCourseDetails();
      setTopic("");
      setDuration("");
      setHomeworkFile(null);
      setIsDialogOpen(false);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "70vh",
        }}
      >
        <CircularProgress size={60} />
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Box sx={{ p: 3, display: "flex", justifyContent: "center" }}>
        <Alert severity="error" sx={{ width: "100%", maxWidth: "md" }}>
          {error}
        </Alert>
      </Box>
    );
  }

  if (!data) {
    return (
      <Box sx={{ p: 3, display: "flex", justifyContent: "center" }}>
        <Alert severity="info" sx={{ width: "100%", maxWidth: "md" }}>
          No course data found.
        </Alert>
      </Box>
    );
  }

  const { course } = data;
  const { currentMonth, previousMonths } = monthlySummary;

  const renderTimelineList = (classes: CompletedClass[]) => (
    <Box
      sx={{
        position: "relative",
        pl: 2,
        "::before": {
          content: '""',
          position: "absolute",
          top: 0,
          bottom: 0,
          left: "20px",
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
          <Box sx={{ pl: 3, flex: 1 }}>
            <Typography variant="subtitle1" fontWeight={600}>
              {c.topic}
            </Typography>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                color: "text.secondary",
                mt: 0.5,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                }}
              >
                <Calendar size={14} />
                <Typography variant="caption">
                  {new Date(c.completedAt).toLocaleDateString()}
                </Typography>
              </Box>
              {Boolean(c.duration) && (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.5,
                  }}
                >
                  <Clock size={14} />
                  <Typography variant="caption">
                    {((c.duration || 0) / 60).toFixed(1).replace(/\.0$/, '')} hours
                  </Typography>
                </Box>
              )}
            </Box>
            {c.homeworkFile && (
              <Button
                variant="text"
                size="small"
                startIcon={<Download size={16} />}
                href={c.homeworkFile}
                target="_blank"
                rel="noopener noreferrer"
                download
                sx={{
                  mt: 1,
                  p: 0.5,
                  color: 'primary.light',
                }}
              >
                View Homework
              </Button>
            )}
          </Box>
        </Box>
      ))}
    </Box>
  );


  return (
    <Box sx={{ maxWidth: "1200px", mx: "auto" }}>
      <Button
        component={Link}
        href="/teacher/students"
        startIcon={<ArrowLeft size={16} />}
        sx={{
          mb: 3,
          color: 'text.secondary'
        }}
      >
        Back to Students
      </Button>
      {/* Header */}
      <Box
        sx={{
          p: { xs: 2, md: 4 },
          mb: 4,
          borderRadius: 3,
          background: (theme) =>
            `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          color: "primary.contrastText",
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" component="h1" fontWeight={700}>
            {course.title}
          </Typography>
          <Typography variant="h6" component="p" sx={{ opacity: 0.8 }}>
            Grade: {course.grade}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
          <Button
            variant="contained"
            color="info"
            startIcon={<MessageSquare />}
            onClick={() => setIsMessageModalOpen(true)}
          >
            Message Student
          </Button>
        <Button
          variant="contained"
          title="Add class"
          color="secondary"
          startIcon={<PlusCircle />}
          onClick={() => setIsDialogOpen(true)}
          disabled={course.noOfClasses <= 0}
          sx={{
            bgcolor: "secondary.main",
            "&:hover": { bgcolor: "secondary.dark" },
            color: "secondary.contrastText",
            px: 3,
            py: 1.5,
            borderRadius: 2,
          }}
        >
          {course.noOfClasses > 0 ? "Mark Class" : "No Classes Left"}
        </Button>
        </Box>
      </Box>

      {/* Layout Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left Column */}
        <div className="md:col-span-5 lg:col-span-4">
           <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 3,
              position: { md: "sticky" },
              top: "6rem",
            }}
          >
            <Card variant="outlined" sx={{ borderRadius: 3 }}>
              <CardHeader title="Student Information" />
              <Divider />
              <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <User size={20} />
                  <Typography>{course.studentId.fullName}</Typography>
                </Box>
                {course.schedules && course.schedules.length > 0 ? (
                  <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: "text.secondary", textTransform: "uppercase" }}>
                      My Class Schedule
                    </Typography>
                    {course.schedules.map((s, idx) => (
                      <Box key={idx} sx={{ display: "flex", alignItems: "center", gap: 1.5, p: 1, bgcolor: "action.hover", borderRadius: 1.5 }}>
                        <Clock size={16} className="text-emerald-500 shrink-0" />
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {s.teacherSchedule || s.studentSchedule}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <>
                    {(course.teacherClassTime || course.classTime) && (
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Clock size={20} />
                        <Typography>{course.teacherClassTime || course.classTime}</Typography>
                      </Box>
                    )}
                    {course.classDays && course.classDays.length > 0 && (
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Calendar size={20} />
                        <Typography>{course.classDays.join(", ")}</Typography>
                      </Box>
                    )}
                  </>
                )}
                <Button
                  fullWidth
                  title="Start class"
                  variant="contained"
                  startIcon={<Video />}
                  {...(course.joinLink && course.noOfClasses > 0
                    ? {
                        component: 'a' as const,
                        href: course.joinLink,
                        target: "_blank",
                        rel: "noopener noreferrer",
                      }
                    : {} // No href if no classes left
                  )}
                  disabled={!course.joinLink || course.noOfClasses <= 0}
                  sx={{ justifyContent: 'flex-start', pl: 1.5, gap: 1.5 }}
                >
                  Join Class
                </Button>
                <Button
                  component="a"
                  fullWidth
                  variant="outlined"
                  color="secondary"
                  startIcon={<Mail />}
                  href={course.noOfClasses > 0 ? course.classroomLink || '#' : undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  disabled={!course.classroomLink || course.noOfClasses <= 0}
                  sx={{ justifyContent: 'flex-start', pl: 1.5, gap: 1.5 }}
                >
                  Visit Classroom
                </Button>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderRadius: 3 }}>
              <CardHeader title="Course Progress" />
              <Divider />
              <CardContent sx={{ textAlign: "center" }}>
                <Typography
                  variant="h2"
                  component="p"
                  fontWeight={700}
                  color="primary"
                >
                  {course.noOfClasses}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Remaining Classes
                </Typography>
              </CardContent>
            </Card>

            <Card variant="outlined" sx={{ borderRadius: 3 }}>
              <CardHeader title="Payment Status" />
              <Divider />
              <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Box
                  sx={{
                    textAlign: "center",
                    p: 2,
                    borderRadius: 2,
                    bgcolor: "action.hover",
                  }}
                >
                  <Chip
                    label={`Current Month · ${currentMonth.monthLabel}`}
                    size="small"
                    color="secondary"
                    variant="outlined"
                    sx={{ mb: 1, fontWeight: 700 }}
                  />
                  <Typography
                    variant="h4"
                    component="p"
                    fontWeight={700}
                    color="secondary"
                  >
                    ₹{currentMonth.payment.toFixed(2)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    Pending Payment ({currentMonth.classCount}{" "}
                    {currentMonth.classCount === 1 ? "class" : "classes"})
                  </Typography>
                </Box>

                {previousMonths.length > 0 && (
                  <Box>
                    <Typography
                      variant="caption"
                      sx={{
                        display: "block",
                        fontWeight: 800,
                        color: "text.secondary",
                        textTransform: "uppercase",
                        letterSpacing: 0.6,
                        mb: 1,
                      }}
                    >
                      Previous Months Log
                    </Typography>
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                      {previousMonths.map((m) => (
                        <Box
                          key={m.monthKey}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            px: 1.5,
                            py: 1,
                            borderRadius: 1.5,
                            border: "1px solid",
                            borderColor: "divider",
                          }}
                        >
                          <Box>
                            <Typography variant="body2" fontWeight={700}>
                              {m.monthLabel}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {m.classCount} {m.classCount === 1 ? "class" : "classes"} taken
                            </Typography>
                          </Box>
                          <Typography variant="subtitle2" fontWeight={700} color="text.primary">
                            ₹{m.payment.toFixed(2)}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Box>
        </div>

        {/* Right Column */}
        <div className="md:col-span-7 lg:col-span-8">
          <Card variant="outlined" sx={{ borderRadius: 3 }}>
            <CardHeader title="Completed Class History" />
            <Divider />
            <CardContent sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {/* Current Month - Always Open */}
              <Box
                sx={{
                  border: "1px solid",
                  borderColor: "primary.main",
                  borderRadius: 2.5,
                  overflow: "hidden",
                }}
              >
                <Box
                  sx={{
                    px: 2.5,
                    py: 1.5,
                    bgcolor: "action.hover",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 1,
                    borderBottom: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography variant="subtitle1" fontWeight={700}>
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
                    {currentMonth.classCount} {currentMonth.classCount === 1 ? "class" : "classes"}
                    {currentMonth.totalMinutes > 0
                      ? ` · ${formatHoursFromMinutes(currentMonth.totalMinutes)}`
                      : ""}
                  </Typography>
                </Box>
                <Box sx={{ p: 2.5 }}>
                  {currentMonth.classes.length > 0 ? (
                    renderTimelineList(currentMonth.classes)
                  ) : (
                    <Alert severity="info" variant="outlined">
                      No classes have been marked as complete in {currentMonth.monthLabel} yet.
                    </Alert>
                  )}
                </Box>
              </Box>

              {/* Previous Months - Collapsible Dropdowns */}
              {previousMonths.length > 0 && (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 800,
                      color: "text.secondary",
                      textTransform: "uppercase",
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
                          border: "1px solid",
                          borderColor: "divider",
                          borderRadius: 2,
                          overflow: "hidden",
                        }}
                      >
                        <Box
                          component="button"
                          type="button"
                          onClick={() => toggleMonth(month.monthKey)}
                          sx={{
                            width: "100%",
                            px: 2.5,
                            py: 1.5,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            bgcolor: isOpen ? "action.selected" : "action.hover",
                            border: "none",
                            cursor: "pointer",
                            textAlign: "left",
                            color: "text.primary",
                            "&:hover": { bgcolor: "action.selected" },
                          }}
                        >
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                            <Typography variant="subtitle2" fontWeight={700}>
                              {month.monthLabel}
                            </Typography>
                          </Box>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Chip
                              label={`${month.classCount} ${month.classCount === 1 ? "class" : "classes"}`}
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
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Dialog */}
      <Dialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
        >
          Complete a Class
          <IconButton onClick={() => setIsDialogOpen(false)}>
            <X size={20} />
          </IconButton>
        </DialogTitle>
        <form onSubmit={handleMarkComplete}>
          <DialogContent>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pt: 1 }}>
              <TextField
                label="Topic Taught"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                fullWidth
                required
                autoFocus
              />
              <TextField
                label="Duration (in hours)"
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                fullWidth
                inputProps={{ step: 0.5, min: 0 }}
              />
              <TextField
                label="Date of Class"
                type="date"
                value={completedAt}
                onChange={(e) => setCompletedAt(e.target.value)}
                fullWidth
                InputLabelProps={{ shrink: true }}
                required
              />
              <Button
                variant="outlined"
                component="label"
              >
                {homeworkFile ? `Selected: ${homeworkFile.name}` : "Upload Homework (Image only)"}
                <input
                  type="file"
                  hidden
                  onChange={(e) => {
                    const file = e.target.files ? e.target.files[0] : null;
                    if (file && file.type.startsWith("image/")) {
                      setHomeworkFile(file);
                    } else {
                      toast.error("Please select an image file.");
                    }
                  }}
                  accept="image/*"
                />
              </Button>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 2 }}>
            <Button variant="outlined" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={isSubmitting || course.noOfClasses <= 0}
            >
              {isSubmitting ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                "Submit Completion"
              )}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Message Modal */}
      {data && (
        <CourseMessageModal
          courseId={course._id}
          open={isMessageModalOpen}
          onClose={() => setIsMessageModalOpen(false)}
        />
      )}
    </Box>
  );
}
