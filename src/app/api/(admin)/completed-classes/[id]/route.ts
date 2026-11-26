import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/dbConnect';
import CompletedClass from '@/models/CompletedClass';
import Course from '@/models/Course';
import cloudinary from '@/lib/cloudinary';
import mongoose from 'mongoose';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  await dbConnect();

  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid session ID' }, { status: 400 });
    }

    const completedClass = await CompletedClass.findById(id).lean();
    if (!completedClass) {
      return NextResponse.json({ success: false, message: 'Completed session not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, completedClass });
  } catch (error: any) {
    console.error('Error fetching completed class:', error);
    return NextResponse.json({ success: false, message: error.message || 'Server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  await dbConnect();

  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid session ID' }, { status: 400 });
    }

    const contentType = request.headers.get('content-type') || '';
    let topic: string | undefined;
    let duration: number | undefined;
    let completedAt: Date | undefined;
    let homeworkAssigned: string | undefined;
    let homeworkFileUrl: string | undefined | null;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      topic = formData.get('topic') as string | undefined;
      const durationVal = formData.get('duration');
      if (durationVal !== null && durationVal !== undefined) {
        duration = Number(durationVal);
      }
      const completedAtVal = formData.get('completedAt') as string | null;
      if (completedAtVal) {
        completedAt = new Date(completedAtVal);
      }
      homeworkAssigned = formData.get('homeworkAssigned') as string | undefined;

      const file = formData.get('homeworkFile');
      if (file && typeof file === 'object' && 'arrayBuffer' in file && (file as File).size > 0) {
        const fileObj = file as File;
        const fileBuffer = await fileObj.arrayBuffer();
        const mimeType = fileObj.type || 'application/octet-stream';
        const encoding = 'base64';
        const base64Data = Buffer.from(fileBuffer).toString('base64');
        const fileUri = `data:${mimeType};${encoding},${base64Data}`;

        const uploadResult = await cloudinary.uploader.upload(fileUri, {
          folder: 'tuition-ed/homework',
        });
        homeworkFileUrl = uploadResult.secure_url;
      } else {
        const fileStr = formData.get('homeworkFileUrl') as string | null;
        if (fileStr !== null) {
          homeworkFileUrl = fileStr;
        }
      }
    } else {
      const body = await request.json();
      topic = body.topic;
      if (body.duration !== undefined) duration = Number(body.duration);
      if (body.completedAt) completedAt = new Date(body.completedAt);
      if (body.homeworkAssigned !== undefined) homeworkAssigned = body.homeworkAssigned;
      if (body.homeworkFile !== undefined) homeworkFileUrl = body.homeworkFile;
    }

    const updateFields: Record<string, any> = {};
    if (topic !== undefined) updateFields.topic = topic.trim();
    if (duration !== undefined && !isNaN(duration)) updateFields.duration = duration;
    if (completedAt !== undefined && !isNaN(completedAt.getTime())) updateFields.completedAt = completedAt;
    if (homeworkAssigned !== undefined) updateFields.homeworkAssigned = homeworkAssigned;
    if (homeworkFileUrl !== undefined) updateFields.homeworkFile = homeworkFileUrl;

    const updated = await CompletedClass.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json({ success: false, message: 'Completed session not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Session log updated successfully',
      completedClass: updated,
    });
  } catch (error: any) {
    console.error('Error updating completed class:', error);
    return NextResponse.json({ success: false, message: error.message || 'Server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  await dbConnect();

  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 403 });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, message: 'Invalid session ID' }, { status: 400 });
    }

    const searchParams = request.nextUrl.searchParams;
    const restoreClass = searchParams.get('restoreClass') !== 'false'; // default true

    const existing = await CompletedClass.findById(id);
    if (!existing) {
      return NextResponse.json({ success: false, message: 'Completed session not found' }, { status: 404 });
    }

    if (restoreClass && existing.courseId) {
      await Course.findByIdAndUpdate(existing.courseId, {
        $inc: {
          noOfClasses: 1,
          noOfclassTeacher: -1,
        },
      });
    }

    await CompletedClass.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: 'Session log deleted successfully',
      restoredClass: restoreClass,
    });
  } catch (error: any) {
    console.error('Error deleting completed class:', error);
    return NextResponse.json({ success: false, message: error.message || 'Server error' }, { status: 500 });
  }
}
