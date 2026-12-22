import { sendEmail } from '@/lib/sendEmail';
import User from '@/models/User';

const DEFAULT_ADMIN_EMAILS = [
  'ritikkatsa2005@gmail.com',
  'adityayadav114@gmail.com',
  'tuitioned01@gmail.com',
  'harshitverma503@gmail.com',
];

export interface ReminderCourseInfo {
  _id: string;
  title: string;
  grade: string;
  noOfClasses: number;
  noOfclassTeacher?: number;
}

export interface ReminderStudentInfo {
  _id?: string;
  fullName?: string;
  email?: string;
  mobile?: string;
}

export interface ReminderTeacherInfo {
  fullName?: string;
  email?: string;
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

async function getAdminRecipientEmails(): Promise<string[]> {
  const emailSet = new Set<string>(DEFAULT_ADMIN_EMAILS.map((e) => e.trim().toLowerCase()));

  if (process.env.ADMIN_EMAIL) {
    for (const raw of process.env.ADMIN_EMAIL.split(',')) {
      const cleaned = raw.trim().toLowerCase();
      if (cleaned) emailSet.add(cleaned);
    }
  }

  try {
    const dbAdmins = await User.find({ role: 'admin' }).select('email').lean();
    for (const admin of dbAdmins) {
      if (admin.email && typeof admin.email === 'string') {
        const cleaned = admin.email.trim().toLowerCase();
        if (cleaned) emailSet.add(cleaned);
      }
    }
  } catch (err) {
    console.error('Failed to query admin users for reminder emails:', err);
  }

  return Array.from(emailSet);
}

/**
 * Sends reminder emails to both the student and admins when a course reaches 2 remaining classes.
 */
export async function sendTwoClassesLeftReminder({
  course,
  student,
  teacher,
}: {
  course: ReminderCourseInfo;
  student?: ReminderStudentInfo | null;
  teacher?: ReminderTeacherInfo | null;
}): Promise<void> {
  const baseUrl = getBaseUrl();
  const safeTitle = escapeHtml(course.title || 'Your Course');
  const safeGrade = escapeHtml(course.grade || 'N/A');
  const safeStudentName = escapeHtml(student?.fullName || 'Student');
  const safeStudentEmail = escapeHtml(student?.email || 'Not provided');
  const safeStudentMobile = student?.mobile ? escapeHtml(student.mobile) : '';
  const safeTeacherName = escapeHtml(teacher?.fullName || 'Assigned Tutor');
  const completedCount = course.noOfclassTeacher ?? 0;
  const studentCourseUrl = `${baseUrl}/student/courses/${course._id}`;
  const adminCourseUrl = student?._id
    ? `${baseUrl}/admin/students/${student._id}/${course._id}`
    : `${baseUrl}/admin`;

  const emailTasks: Promise<unknown>[] = [];

  if (student?.email) {
    emailTasks.push(
      sendEmail({
        to: student.email,
        subject: `Reminder: Only 2 Classes Left in ${course.title}`,
        html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>2 Classes Remaining Reminder</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; background-color: #f4f4f4; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 20px auto; background-color: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0 0 10px rgba(0,0,0,0.08); }
        .header { background-color: #f59e0b; color: #ffffff; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { padding: 20px 0; }
        .details { background-color: #fffbeb; border-left: 4px solid #f59e0b; padding: 14px 16px; border-radius: 4px; margin: 18px 0; }
        .button { display: inline-block; background-color: #4f46e5; color: #ffffff !important; padding: 12px 25px; text-decoration: none; border-radius: 6px; font-weight: bold; }
        .footer { text-align: center; margin-top: 30px; font-size: 0.9em; color: #777; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2 style="margin: 0;">Only 2 Classes Remaining</h2>
        </div>
        <div class="content">
            <p>Hi ${safeStudentName},</p>
            <p>This is a friendly reminder that you have <strong>only 2 classes left</strong> in your course <strong>${safeTitle}</strong>.</p>
            <div class="details">
                <p style="margin: 4px 0;"><strong>Course:</strong> ${safeTitle}</p>
                <p style="margin: 4px 0;"><strong>Grade:</strong> ${safeGrade}</p>
                <p style="margin: 4px 0;"><strong>Tutor:</strong> ${safeTeacherName}</p>
                <p style="margin: 4px 0;"><strong>Classes Remaining:</strong> 2</p>
            </div>
            <p>To continue your sessions smoothly without any break in schedule, please renew or add more classes before your remaining sessions are completed.</p>
            <p style="text-align: center; margin-top: 25px;">
                <a href="${studentCourseUrl}" class="button">View Course &amp; Add Classes</a>
            </p>
        </div>
        <div class="footer">
            <p>&copy; ${new Date().getFullYear()} Tuitioned. All rights reserved.</p>
        </div>
    </div>
</body>
</html>`,
      })
    );
  }

  const adminEmails = await getAdminRecipientEmails();
  if (adminEmails.length > 0) {
    emailTasks.push(
      sendEmail({
        to: adminEmails.join(', '),
        subject: `Low Classes Alert: ${student?.fullName || 'Student'} has 2 classes left (${course.title})`,
        html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Low Classes Alert</title>
</head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f5; margin: 0; padding: 20px;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.08);">
        <h2 style="color: #d97706; text-align: center; border-bottom: 2px solid #f4f4f5; padding-bottom: 14px; margin-top: 0;">
            2 Classes Left Reminder
        </h2>
        <p style="font-size: 15px; color: #334155; text-align: center; margin-bottom: 22px;">
            A student course has reached <strong>2 remaining classes</strong>. Please follow up for renewal.
        </p>
        <table style="width: 100%; border-collapse: collapse;">
            <tr style="background-color: #f8fafc;">
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600; width: 40%;">Student Name</td>
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-weight: 600;">${safeStudentName}</td>
            </tr>
            <tr>
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Student Email</td>
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; color: #334155;">${safeStudentEmail}</td>
            </tr>
            <tr style="background-color: #f8fafc;">
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Mobile Number</td>
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; color: #334155;">
                    ${safeStudentMobile ? `<a href="tel:${safeStudentMobile.replace(/\s+/g, '')}" style="color: #2563EB; text-decoration: none; font-weight: 600;">${safeStudentMobile}</a>` : '<span style="color: #94a3b8;">Not provided</span>'}
                </td>
            </tr>
            <tr>
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Course</td>
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; color: #334155;">${safeTitle} (Grade ${safeGrade})</td>
            </tr>
            <tr style="background-color: #f8fafc;">
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Teacher</td>
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; color: #334155;">${safeTeacherName}</td>
            </tr>
            <tr>
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Classes Remaining</td>
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; color: #d97706; font-weight: 700;">2</td>
            </tr>
            <tr style="background-color: #f8fafc;">
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-weight: 600;">Completed Classes</td>
                <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; color: #334155;">${completedCount}</td>
            </tr>
        </table>
        <div style="text-align: center; margin-top: 25px;">
            <a href="${adminCourseUrl}" style="display: inline-block; background-color: #4f46e5; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; font-size: 14px;">
                Open Student Course in Admin
            </a>
        </div>
        <p style="font-size: 12px; color: #94a3b8; text-align: center; margin-top: 25px;">
            &copy; ${new Date().getFullYear()} Tuitioned Admin Notifications
        </p>
    </div>
</body>
</html>`,
      })
    );
  }

  const results = await Promise.allSettled(emailTasks);
  for (const result of results) {
    if (result.status === 'rejected') {
      console.error('Error sending 2-classes-left reminder email:', result.reason);
    }
  }
}
