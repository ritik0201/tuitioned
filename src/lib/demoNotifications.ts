import { sendEmail } from '@/lib/sendEmail';
import { getTimezoneDisplay, normalizeIanaTimezone } from '@/lib/timezone';

export interface DemoNotificationCourseDetails {
  _id: string;
  subject: string;
  grade?: string;
  topic?: string;
  bookingDateAndTime: Date | string;
  timeZone?: string;
  status: string;
  joinLink?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_BASE_URL) {
    return process.env.NEXT_PUBLIC_BASE_URL.replace(/\/$/, '');
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return 'http://localhost:3000';
}

function formatDemoDateTime(dateInput: Date | string, timeZone?: string): string {
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return 'To be confirmed';

  const ianaZone = normalizeIanaTimezone(timeZone);
  const formatted = new Intl.DateTimeFormat('en-US', {
    timeZone: ianaZone,
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(date);

  return `${formatted} (${getTimezoneDisplay(timeZone || ianaZone)})`;
}

function buildGoogleCalendarUrl(
  demo: DemoNotificationCourseDetails,
  studentName: string
): string {
  const start = new Date(demo.bookingDateAndTime);
  if (isNaN(start.getTime())) return '#';
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const fmtIso = (d: Date) => d.toISOString().replace(/-|:|\.\d\d\d/g, '');

  const title = encodeURIComponent(`Tuitioned 1-on-1 Demo Class - ${demo.subject}`);
  const details = encodeURIComponent(
    `Tuitioned Live 1-on-1 Demo Class Session.\n\n` +
      `Student: ${studentName}\n` +
      `Subject: ${demo.subject}\n` +
      (demo.grade ? `Grade: ${demo.grade}\n` : '') +
      (demo.topic ? `Topic: ${demo.topic}\n` : '')
  );
  const location = encodeURIComponent(demo.joinLink || 'Tuitioned Online Classroom');

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}&dates=${fmtIso(start)}/${fmtIso(end)}`;
}

/**
 * Notifies a teacher that they have been assigned a demo class.
 * Intentionally excludes student email and contact number for privacy.
 */
export async function sendDemoAssignedToTeacherEmail({
  demo,
  teacher,
  studentName,
}: {
  demo: DemoNotificationCourseDetails;
  teacher: { fullName?: string; email?: string };
  studentName: string;
}) {
  if (!teacher.email) return;

  const baseUrl = getBaseUrl();
  const dashboardUrl = `${baseUrl}/teacher/dashboard`;
  const safeTeacherName = escapeHtml(teacher.fullName || 'Teacher');
  const safeStudentName = escapeHtml(studentName || 'Student');
  const safeSubject = escapeHtml(demo.subject || 'Demo Class');
  const safeGrade = escapeHtml(demo.grade || 'N/A');
  const safeTopic = demo.topic ? escapeHtml(demo.topic) : '';
  const safeStatus = escapeHtml((demo.status || 'confirmed').toUpperCase());
  const safeSchedule = escapeHtml(formatDemoDateTime(demo.bookingDateAndTime, demo.timeZone));
  const safeJoinLink = demo.joinLink ? escapeHtml(demo.joinLink) : '';

  return sendEmail({
    to: teacher.email,
    subject: `New Demo Class Assigned: ${demo.subject}`,
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Demo Class Assigned</title>
</head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #1e293b; background-color: #f4f4f5; margin: 0; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08);">
    <div style="background-color: #10b981; color: #ffffff; padding: 24px; text-align: center;">
      <h2 style="margin: 0; font-size: 22px;">New Demo Class Assigned</h2>
    </div>
    <div style="padding: 28px;">
      <p style="margin-top: 0;">Hi <strong>${safeTeacherName}</strong>,</p>
      <p>You have been assigned a new demo class. Please check your dashboard for complete session details.</p>

      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <tr style="background-color: #f8fafc;">
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600; width: 38%;">Student Name</td>
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-weight: 600;">${safeStudentName}</td>
        </tr>
        <tr>
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Subject</td>
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #0f172a;">${safeSubject}</td>
        </tr>
        <tr style="background-color: #f8fafc;">
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Grade</td>
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #0f172a;">${safeGrade}</td>
        </tr>
        ${safeTopic ? `
        <tr>
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Topic</td>
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #0f172a;">${safeTopic}</td>
        </tr>` : ''}
        <tr style="background-color: #f8fafc;">
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Scheduled Date &amp; Time</td>
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-weight: 600;">${safeSchedule}</td>
        </tr>
        <tr>
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Status</td>
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #0f172a;">${safeStatus}</td>
        </tr>
        ${safeJoinLink ? `
        <tr style="background-color: #f8fafc;">
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Class Link</td>
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0;"><a href="${safeJoinLink}" style="color: #4f46e5; text-decoration: none; font-weight: 600;">Join Meeting Link</a></td>
        </tr>` : ''}
      </table>

      <div style="text-align: center; margin-top: 26px;">
        <a href="${dashboardUrl}" style="display: inline-block; background-color: #4f46e5; color: #ffffff; text-decoration: none; padding: 12px 26px; border-radius: 8px; font-weight: 700; font-size: 14px;">
          Check Your Dashboard
        </a>
      </div>

      <p style="font-size: 12px; color: #94a3b8; text-align: center; margin-top: 28px; margin-bottom: 0;">
        &copy; ${new Date().getFullYear()} Tuitioned. All rights reserved.
      </p>
    </div>
  </div>
</body>
</html>`,
  });
}

/**
 * Notifies an assigned teacher when date, time, or class details are updated by admin.
 * Intentionally excludes student email and contact number for privacy.
 */
export async function sendDemoUpdatedToTeacherEmail({
  demo,
  teacher,
  studentName,
  changesSummary,
}: {
  demo: DemoNotificationCourseDetails;
  teacher: { fullName?: string; email?: string };
  studentName: string;
  changesSummary: string[];
}) {
  if (!teacher.email) return;

  const baseUrl = getBaseUrl();
  const dashboardUrl = `${baseUrl}/teacher/dashboard`;
  const safeTeacherName = escapeHtml(teacher.fullName || 'Teacher');
  const safeStudentName = escapeHtml(studentName || 'Student');
  const safeSubject = escapeHtml(demo.subject || 'Demo Class');
  const safeGrade = escapeHtml(demo.grade || 'N/A');
  const safeStatus = escapeHtml((demo.status || 'pending').toUpperCase());
  const safeSchedule = escapeHtml(formatDemoDateTime(demo.bookingDateAndTime, demo.timeZone));
  const safeJoinLink = demo.joinLink ? escapeHtml(demo.joinLink) : '';
  const safeChanges = changesSummary.map((c) => escapeHtml(c)).join(', ');

  return sendEmail({
    to: teacher.email,
    subject: `Demo Class Updated: ${demo.subject}`,
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Demo Class Updated</title>
</head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #1e293b; background-color: #f4f4f5; margin: 0; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08);">
    <div style="background-color: #2563eb; color: #ffffff; padding: 24px; text-align: center;">
      <h2 style="margin: 0; font-size: 22px;">Demo Class Schedule / Details Updated</h2>
    </div>
    <div style="padding: 28px;">
      <p style="margin-top: 0;">Hi <strong>${safeTeacherName}</strong>,</p>
      <p>The admin has updated details for your assigned demo class${safeChanges ? ` (<strong>${safeChanges}</strong>)` : ''}. Please review the updated schedule below and check your dashboard.</p>

      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <tr style="background-color: #f8fafc;">
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600; width: 38%;">Student Name</td>
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-weight: 600;">${safeStudentName}</td>
        </tr>
        <tr>
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Subject &amp; Grade</td>
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #0f172a;">${safeSubject} (Grade ${safeGrade})</td>
        </tr>
        <tr style="background-color: #f8fafc;">
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Updated Date &amp; Time</td>
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-weight: 600;">${safeSchedule}</td>
        </tr>
        <tr>
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Status</td>
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #0f172a;">${safeStatus}</td>
        </tr>
        ${safeJoinLink ? `
        <tr style="background-color: #f8fafc;">
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Class Link</td>
          <td style="padding: 11px 12px; border-bottom: 1px solid #e2e8f0;"><a href="${safeJoinLink}" style="color: #4f46e5; text-decoration: none; font-weight: 600;">Join Meeting Link</a></td>
        </tr>` : ''}
      </table>

      <div style="text-align: center; margin-top: 26px;">
        <a href="${dashboardUrl}" style="display: inline-block; background-color: #4f46e5; color: #ffffff; text-decoration: none; padding: 12px 26px; border-radius: 8px; font-weight: 700; font-size: 14px;">
          Check Your Dashboard
        </a>
      </div>

      <p style="font-size: 12px; color: #94a3b8; text-align: center; margin-top: 28px; margin-bottom: 0;">
        &copy; ${new Date().getFullYear()} Tuitioned. All rights reserved.
      </p>
    </div>
  </div>
</body>
</html>`,
  });
}

/**
 * Notifies a student when date, time, or class details are updated by admin.
 */
export async function sendDemoUpdatedToStudentEmail({
  demo,
  student,
  teacherName,
  changesSummary,
}: {
  demo: DemoNotificationCourseDetails;
  student: { fullName?: string; email?: string };
  teacherName?: string;
  changesSummary: string[];
}) {
  if (!student.email) return;

  const baseUrl = getBaseUrl();
  const dashboardUrl = `${baseUrl}/student/dashboard`;
  const safeStudentName = escapeHtml(student.fullName || 'Student');
  const safeSubject = escapeHtml(demo.subject || 'Demo Class');
  const safeGrade = escapeHtml(demo.grade || 'N/A');
  const safeStatus = escapeHtml((demo.status || 'pending').toUpperCase());
  const safeSchedule = escapeHtml(formatDemoDateTime(demo.bookingDateAndTime, demo.timeZone));
  const safeTeacherName = teacherName ? escapeHtml(teacherName) : '';
  const safeJoinLink = demo.joinLink ? escapeHtml(demo.joinLink) : '';
  const safeChanges = changesSummary.map((c) => escapeHtml(c)).join(', ');
  const calendarUrl = buildGoogleCalendarUrl(demo, student.fullName || 'Student');

  return sendEmail({
    to: student.email,
    subject: `Demo Class Updated: ${demo.subject}`,
    html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Demo Class Updated</title>
</head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #1e293b; background-color: #f4f4f5; margin: 0; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08);">
    <div style="background-color: #0ea5e9; color: #ffffff; padding: 24px; text-align: center;">
      <h2 style="margin: 0; font-size: 22px;">Your Demo Class Details Were Updated</h2>
    </div>
    <div style="padding: 28px;">
      <p style="margin-top: 0;">Hi <strong>${safeStudentName}</strong>,</p>
      <p>Your demo class details have been updated by our team${safeChanges ? ` (<strong>${safeChanges}</strong>)` : ''}. Here are your updated session details:</p>

      <div style="background-color: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 16px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 5px 0;"><strong>Subject:</strong> ${safeSubject} (Grade ${safeGrade})</p>
        <p style="margin: 5px 0;"><strong>Date &amp; Time:</strong> ${safeSchedule}</p>
        <p style="margin: 5px 0;"><strong>Status:</strong> ${safeStatus}</p>
        ${safeTeacherName ? `<p style="margin: 5px 0;"><strong>Tutor:</strong> ${safeTeacherName}</p>` : ''}
        ${safeJoinLink ? `<p style="margin: 5px 0;"><strong>Class Link:</strong> <a href="${safeJoinLink}" style="color: #0284c7; font-weight: 600;">${safeJoinLink}</a></p>` : ''}
      </div>

      <div style="text-align: center; margin-top: 24px;">
        ${demo.status !== 'cancelled' && calendarUrl !== '#' ? `
        <a href="${calendarUrl}" target="_blank" style="display: inline-block; background-color: #4f46e5; color: #ffffff; text-decoration: none; padding: 11px 22px; border-radius: 8px; font-weight: 700; font-size: 14px; margin: 4px;">
          Add to Google Calendar
        </a>` : ''}
        <a href="${dashboardUrl}" style="display: inline-block; background-color: #0ea5e9; color: #ffffff; text-decoration: none; padding: 11px 22px; border-radius: 8px; font-weight: 700; font-size: 14px; margin: 4px;">
          View Dashboard
        </a>
      </div>

      <p style="font-size: 12px; color: #94a3b8; text-align: center; margin-top: 28px; margin-bottom: 0;">
        &copy; ${new Date().getFullYear()} Tuitioned. All rights reserved.
      </p>
    </div>
  </div>
</body>
</html>`,
  });
}
