import { NextRequest, NextResponse } from 'next/server';
import { validateToken, DEFAULT_WINDOW_SECONDS } from '@/lib/auth';
import { getAttendanceList, markAttendance, clearAttendance } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId') || 'default';

    const records = await getAttendanceList(eventId);

    return NextResponse.json({
      success: true,
      records,
      totalCount: records.length,
      lastUpdated: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching attendance:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { admissionNumber, name, token, windowIndex, eventId = 'default', isManual = false, interval = DEFAULT_WINDOW_SECONDS } = body;

    if (!admissionNumber || typeof admissionNumber !== 'string' || !admissionNumber.trim()) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid admission number.' },
        { status: 400 }
      );
    }

    // Token validation (unless marked manually by admin dashboard)
    if (!isManual) {
      if (!token || windowIndex === undefined) {
        return NextResponse.json(
          { success: false, expired: true, message: 'Missing token or timestamp window. Please scan the QR code again.' },
          { status: 400 }
        );
      }

      const validation = validateToken(token, Number(windowIndex), eventId, Number(interval));
      if (!validation.valid) {
        return NextResponse.json(
          {
            success: false,
            expired: true,
            message: validation.reason || 'This QR code has expired or is invalid. Please scan the latest QR code on screen.',
          },
          { status: 403 }
        );
      }
    }

    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '';
    const userAgent = request.headers.get('user-agent') || '';

    const result = await markAttendance(admissionNumber, name, eventId, { ip, userAgent });

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          isDuplicate: result.isDuplicate,
          message: result.message,
        },
        { status: result.isDuplicate ? 409 : 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Attendance recorded successfully!',
      record: result.record,
    });
  } catch (error) {
    console.error('Error marking attendance:', error);
    return NextResponse.json({ success: false, message: 'Failed to record attendance. Please try again.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId') || 'default';

    const result = await clearAttendance(eventId);
    return NextResponse.json({
      success: true,
      message: `Cleared ${result.count} attendance records.`,
      count: result.count,
    });
  } catch (error) {
    console.error('Error clearing attendance:', error);
    return NextResponse.json({ success: false, error: 'Failed to clear attendance.' }, { status: 500 });
  }
}
