import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/dbConnect';
import Course from '@/models/Course';
import User from '@/models/User';
import DemoClass from '@/models/DemoClass';

export async function GET(request: NextRequest) {
  await dbConnect();

  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    // 1. Fetch key metrics in parallel
    const [
      totalStudents,
      totalTeachers,
      activeCourses,
      allCoursesForEarnings,
      recentDemos,
      upcomingDemos,
      recentStudents,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'teacher' }),
      Course.countDocuments({ noOfClasses: { $gt: 0 } }),
      Course.find({}).select('noOfclassTeacher teacherPerClassPrice').lean(),
      DemoClass.find({ status: 'pending' })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate({
          path: 'studentId',
          select: 'fullName email',
          model: User
        })
        .lean(),
      DemoClass.find({
        status: { $in: ['pending', 'confirmed', 'completed'] },
        bookingDateAndTime: { $gte: twoDaysAgo, $lte: sevenDaysLater },
      })
        .sort({ bookingDateAndTime: 1 })
        .populate({
          path: 'studentId',
          select: 'fullName email mobile profileImage',
          model: User,
        })
        .populate({
          path: 'teacherId',
          select: 'fullName email',
          model: User,
        })
        .lean(),
      User.find({ role: 'student' })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('fullName email createdAt')
        .lean(),
    ]);

    // 2. Calculate total pending earnings
    const totalPendingEarnings = allCoursesForEarnings.reduce((acc, course) => {
      const earningsForCourse = (course.noOfclassTeacher || 0) * (course.teacherPerClassPrice || 0);
      return acc + earningsForCourse;
    }, 0);

    // 3. Assemble dashboard data
    const dashboardData = {
      totalStudents,
      totalTeachers,
      activeCourses,
      totalPendingEarnings,
      recentDemos,
      upcomingDemos,
      recentStudents,
    };

    return NextResponse.json({
      success: true,
      data: dashboardData,
    });

  } catch (error: any) {
    console.error('Error fetching admin dashboard data:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'An error occurred while fetching dashboard data.',
      },
      { status: 500 }
    );
  }
}