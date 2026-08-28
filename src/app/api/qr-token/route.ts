import { NextRequest, NextResponse } from 'next/server';
import { getCurrentWindow, generateTokenForWindow, getRemainingSeconds, DEFAULT_WINDOW_SECONDS } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId') || 'default';
    const intervalStr = searchParams.get('interval');
    const intervalSeconds = intervalStr ? parseInt(intervalStr, 10) : DEFAULT_WINDOW_SECONDS;

    const windowIndex = getCurrentWindow(intervalSeconds);
    const token = generateTokenForWindow(windowIndex, eventId);
    const remainingSeconds = getRemainingSeconds(intervalSeconds);

    return NextResponse.json({
      success: true,
      token,
      windowIndex,
      remainingSeconds,
      intervalSeconds,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('Error generating QR token:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
