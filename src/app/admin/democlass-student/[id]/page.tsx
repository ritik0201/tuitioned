"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Mail,
  Phone,
  Hash,
  User as UserIcon,
  MapPin,
  BookOpen,
  Calendar,
  Tag,
  Clock,
  Link as LinkIcon,
  UserCheck,
  Globe,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import { Alert, CircularProgress } from "@mui/material";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { SearchableSelect, SearchableOption } from "@/components/ui/searchable-select";
import {
  formatDateAndTimeInZone,
  getTimezoneDisplay,
  getTimezoneSelectOptions,
  normalizeIanaTimezone,
  zonedDateTimeToUtc,
} from "@/lib/timezone";

export type DemoClassDetails = {
  _id: string;
  studentName?: string;
  mobile?: string;
  studentId: {
    _id: string;
    fullName: string;
    email: string;
    mobile?: string;
  };
  teacherId?: {
    _id: string;
    fullName: string;
    email: string;
  };
  joinLink?: string;
  fatherName?: string;
  city?: string;
  country?: string;
  topic?: string;
  subject: string;
  grade?: string;
  bookingDateAndTime: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  timeZone?: string;
};

export interface TeacherOptionItem {
  id: string;
  name: string;
  email: string;
  mobile?: string;
  teacherStatus?: string;
}

export default function DemoClassDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const [booking, setBooking] = useState<DemoClassDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [teachers, setTeachers] = useState<TeacherOptionItem[]>([]);
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const [teacherIdInput, setTeacherIdInput] = useState("");
  const [joinLinkInput, setJoinLinkInput] = useState("");
  const [demoDateInput, setDemoDateInput] = useState("");
  const [demoTimeInput, setDemoTimeInput] = useState("");
  const [statusInput, setStatusInput] = useState<
    "pending" | "confirmed" | "completed" | "cancelled"
  >("pending");
  const [timeZoneInput, setTimeZoneInput] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { id } = React.use(params);

  const syncFormFields = (data: DemoClassDetails) => {
    const resolvedTz = normalizeIanaTimezone(data.timeZone);
    setTeacherIdInput(data.teacherId?._id || "");
    setJoinLinkInput(data.joinLink || "");
    setStatusInput(data.status || "pending");
    setTimeZoneInput(resolvedTz);

    if (data.bookingDateAndTime) {
      const { date, time } = formatDateAndTimeInZone(data.bookingDateAndTime, resolvedTz);
      setDemoDateInput(date);
      setDemoTimeInput(time);
    }
  };

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        setLoadingTeachers(true);
        const res = await fetch("/api/teachers");
        if (res.ok) {
          const data = await res.json();
          setTeachers(data);
        }
      } catch (err) {
        console.error("Failed to fetch teachers:", err);
      } finally {
        setLoadingTeachers(false);
      }
    };
    fetchTeachers();
  }, []);

  useEffect(() => {
    const fetchBookingDetails = async () => {
      try {
        const response = await fetch(`/api/demoClass/${id}`);
        if (!response.ok) {
          throw new Error("Failed to fetch demo class details");
        }
        const data: DemoClassDetails = await response.json();
        setBooking(data);
        syncFormFields(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBookingDetails();
  }, [id]);

  const handleUpdate = async () => {
    if (!demoDateInput || !demoTimeInput) {
      toast.error("Please select both Demo Date and Demo Time.");
      return;
    }

    const normalizedTz = normalizeIanaTimezone(timeZoneInput);
    const utcDate = zonedDateTimeToUtc(`${demoDateInput}T${demoTimeInput}`, normalizedTz);
    if (!utcDate || isNaN(utcDate.getTime())) {
      toast.error("Invalid Demo Date or Time.");
      return;
    }

    try {
      setIsUpdating(true);
      const response = await fetch("/api/demoClass", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: booking?._id,
          teacherId: teacherIdInput,
          joinLink: joinLinkInput,
          bookingDateAndTime: utcDate.toISOString(),
          status: statusInput,
          timeZone: normalizedTz,
        }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Update failed");
      }

      toast.success("Demo class updated successfully");

      // Refresh the data to show updated details (including populated teacher & new schedule)
      const refreshRes = await fetch(`/api/demoClass/${id}`);
      if (refreshRes.ok) {
        const refreshData: DemoClassDetails = await refreshRes.json();
        setBooking(refreshData);
        syncFormFields(refreshData);
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!booking?._id) return;
    try {
      setIsDeleting(true);
      const response = await fetch(`/api/demoClass/${booking._id}`, {
        method: "DELETE",
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || "Failed to delete demo class");
      }
      toast.success("Demo class deleted successfully");
      setIsDeleteDialogOpen(false);
      router.push("/admin/democlass-student");
    } catch (err: any) {
      toast.error(err.message || "Failed to delete demo class");
    } finally {
      setIsDeleting(false);
    }
  };

  const teacherSelectOptions = React.useMemo(() => {
    const opts: SearchableOption[] = [
      {
        value: "",
        label: "None / Unassigned",
        sublabel: "No teacher assigned",
      },
    ];

    teachers.forEach((t) => {
      opts.push({
        value: t.id,
        label: t.name || "Unnamed Teacher",
        sublabel: t.email
          ? `${t.email}${t.mobile && t.mobile !== "N/A" ? " • " + t.mobile : ""}`
          : undefined,
        badge: t.teacherStatus,
      });
    });

    if (booking?.teacherId?._id && !opts.some((o) => o.value === booking.teacherId?._id)) {
      opts.push({
        value: booking.teacherId._id,
        label: booking.teacherId.fullName || "Assigned Teacher",
        sublabel: booking.teacherId.email,
      });
    }

    return opts;
  }, [teachers, booking]);

  const timeZoneSelectOptions = React.useMemo(() => {
    return getTimezoneSelectOptions();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <CircularProgress />
      </div>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!booking) {
    return <Alert severity="warning">No booking data found.</Alert>;
  }

  const student = booking.studentId;
  const studentDisplayName = booking.studentName || student?.fullName || "Student";
  const studentMobile = booking.mobile || student?.mobile || "Not provided";
  const displayZone = normalizeIanaTimezone(booking.timeZone);

  return (
    <div className="w-full min-h-screen bg-slate-50 dark:bg-[#030712] p-4 sm:p-6 text-slate-900 dark:text-white transition-colors duration-200">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-5">
          <Link
            href="/admin/democlass-student"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Demo Sessions
          </Link>

          <Button
            type="button"
            variant="destructive"
            onClick={() => setIsDeleteDialogOpen(true)}
            className="font-semibold cursor-pointer"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Demo Class
          </Button>
        </div>

        {/* Student Details Card */}
        <Card className="w-full shadow-sm dark:shadow-xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#111827] text-slate-900 dark:text-white mb-6">
          <CardHeader className="bg-slate-100/80 dark:bg-[#1f2937] p-6 sm:p-8 flex flex-col md:flex-row md:items-center gap-6 rounded-t-xl border-b border-slate-200 dark:border-gray-800">
            <Avatar className="h-20 w-20 sm:h-24 sm:w-24 border-2 border-blue-500">
              <AvatarImage
                src={`https://api.dicebear.com/7.x/initials/svg?seed=${studentDisplayName}`}
                alt={studentDisplayName}
              />
              <AvatarFallback className="text-3xl bg-blue-600 text-white font-bold">
                {studentDisplayName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                {studentDisplayName}
              </CardTitle>
              {student?._id && (
                <p className="text-sm text-slate-500 dark:text-gray-400 flex items-center gap-2 mt-2">
                  <Hash className="h-4 w-4" /> <span>{student._id}</span>
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600 dark:text-gray-300">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-slate-400" />
                  {student?.email || "Not provided"}
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-slate-400" />
                  {studentMobile}
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Demo Class Details Card */}
        <Card className="w-full shadow-sm dark:shadow-xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#111827] text-slate-900 dark:text-white mb-6">
          <CardHeader className="border-b border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-[#1f2937]/50">
            <CardTitle className="text-2xl font-bold text-slate-900 dark:text-white">
              Demo Class Booking Details
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6 text-sm p-6">
            <div className="flex items-center gap-3">
              <UserIcon className="h-5 w-5 text-blue-500 dark:text-blue-400" />
              <div>
                <p className="text-slate-500 dark:text-gray-400">Father's Name</p>
                <p className="font-medium text-slate-900 dark:text-white">
                  {booking.fatherName || "Not provided"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-blue-500 dark:text-blue-400" />
              <div>
                <p className="text-slate-500 dark:text-gray-400">Location</p>
                <p className="font-medium text-slate-900 dark:text-white">
                  {`${booking.city || ""}${booking.city && booking.country ? ", " : ""}${booking.country || ""}` ||
                    "Not provided"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <BookOpen className="h-5 w-5 text-blue-500 dark:text-blue-400" />
              <div>
                <p className="text-slate-500 dark:text-gray-400">Topic</p>
                <p className="font-medium text-slate-900 dark:text-white">
                  {booking.topic || "Not specified"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Tag className="h-5 w-5 text-blue-500 dark:text-blue-400" />
              <div>
                <p className="text-slate-500 dark:text-gray-400">Subject &amp; Grade</p>
                <p className="font-medium text-slate-900 dark:text-white">
                  {booking.subject}
                  {booking.grade ? ` (Grade ${booking.grade})` : ""}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-blue-500 dark:text-blue-400" />
              <div>
                <p className="text-slate-500 dark:text-gray-400">Demo Date &amp; Time</p>
                <p className="font-medium text-slate-900 dark:text-white">
                  {new Date(booking.bookingDateAndTime).toLocaleString(undefined, {
                    timeZone: displayZone,
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}{" "}
                  ({getTimezoneDisplay(booking.timeZone)})
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-blue-500 dark:text-blue-400" />
              <div>
                <p className="text-slate-500 dark:text-gray-400">Status</p>
                <Badge className="bg-blue-600/15 dark:bg-blue-600/20 text-blue-700 dark:text-blue-400 border border-blue-500/30 uppercase text-[11px] px-2.5 py-0.5">
                  {booking.status}
                </Badge>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Globe className="h-5 w-5 text-blue-500 dark:text-blue-400" />
              <div>
                <p className="text-slate-500 dark:text-gray-400">Time Zone</p>
                <p className="font-medium text-slate-900 dark:text-white">
                  {booking.timeZone ? getTimezoneDisplay(booking.timeZone, true) : "Not Set"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <UserCheck className="h-5 w-5 text-blue-500 dark:text-blue-400" />
              <div>
                <p className="text-slate-500 dark:text-gray-400">Assigned Teacher</p>
                <p className="font-medium text-slate-900 dark:text-white">
                  {booking.teacherId?.fullName || "Not Assigned"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <LinkIcon className="h-5 w-5 text-blue-500 dark:text-blue-400" />
              <div>
                <p className="text-slate-500 dark:text-gray-400">Join Link</p>
                <p className="font-medium text-slate-900 dark:text-white truncate max-w-[240px]">
                  {booking.joinLink || "Not Set"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Admin Actions Card */}
        <Card className="w-full shadow-sm dark:shadow-xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#111827] text-slate-900 dark:text-white">
          <CardHeader className="border-b border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-[#1f2937]/50">
            <CardTitle className="text-2xl font-bold text-slate-900 dark:text-white">
              Admin Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-gray-300">
                  Select Teacher
                </label>
                <SearchableSelect
                  options={teacherSelectOptions}
                  value={teacherIdInput}
                  onChange={setTeacherIdInput}
                  placeholder="Select a teacher..."
                  searchPlaceholder="Search teacher by name or email..."
                  emptyMessage="No teacher found."
                  loading={loadingTeachers}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-gray-300">
                  Class Join Link
                </label>
                <Input
                  placeholder="Enter Meeting URL"
                  value={joinLinkInput}
                  onChange={(e) => setJoinLinkInput(e.target.value)}
                  className="bg-white dark:bg-[#1f2937] border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white placeholder:text-slate-400 h-10"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-gray-300">
                  Demo Date &amp; Time ({getTimezoneDisplay(timeZoneInput)})
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="date"
                    value={demoDateInput}
                    onChange={(e) => setDemoDateInput(e.target.value)}
                    className="bg-white dark:bg-[#1f2937] border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white dark:[color-scheme:dark] h-10"
                  />
                  <Input
                    type="time"
                    value={demoTimeInput}
                    onChange={(e) => setDemoTimeInput(e.target.value)}
                    className="bg-white dark:bg-[#1f2937] border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white dark:[color-scheme:dark] h-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-gray-300">
                  Time Zone
                </label>
                <SearchableSelect
                  options={timeZoneSelectOptions}
                  value={timeZoneInput}
                  onChange={setTimeZoneInput}
                  placeholder="Select a timezone..."
                  searchPlaceholder="Search timezone..."
                  emptyMessage="No timezone found."
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-gray-300">
                  Status
                </label>
                <Select value={statusInput} onValueChange={(value) => setStatusInput(value as any)}>
                  <SelectTrigger className="bg-white dark:bg-[#1f2937] border-slate-300 dark:border-gray-700 text-slate-900 dark:text-white h-10 w-full">
                    <SelectValue placeholder="Select a status" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-[#111827] text-slate-900 dark:text-white border border-slate-200 dark:border-gray-700 shadow-2xl">
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-gray-800">
              <Button
                type="button"
                onClick={handleUpdate}
                disabled={isUpdating || isDeleting}
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer"
              >
                {isUpdating ? "Updating..." : "Update Details"}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDeleteDialogOpen(true)}
                disabled={isUpdating || isDeleting}
                className="w-full sm:w-auto border-red-300 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 font-semibold cursor-pointer"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Demo Class
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="bg-white dark:bg-[#111827] border-slate-200 dark:border-gray-800 text-slate-900 dark:text-white">
          <DialogHeader>
            <DialogTitle>Delete Demo Class?</DialogTitle>
            <DialogDescription className="text-slate-600 dark:text-slate-400">
              This will permanently delete the demo class booking for{" "}
              <strong className="text-slate-900 dark:text-white">{studentDisplayName}</strong> ({booking.subject}).
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={isDeleting}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
              className="cursor-pointer"
            >
              {isDeleting ? "Deleting..." : "Yes, Delete Demo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
