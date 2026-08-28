import { NextRequest, NextResponse } from 'next/server';
import { getAttendanceList } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId') || 'default';

    const records = await getAttendanceList(eventId);

    // Build CSV
    const headers = ['S.No', 'Admission Number', 'Name', 'Time (IST / Local)', 'ISO Timestamp', 'IP Address'];
    const rows = records.map((r, index) => {
      const date = new Date(r.timestamp);
      const formattedDate = date.toLocaleString();
      return [
        index + 1,
        `"${r.admissionNumber.replace(/"/g, '""')}"`,
        `"${(r.name || '').replace(/"/g, '""')}"`,
        `"${formattedDate}"`,
        `"${r.timestamp}"`,
        `"${r.ip || ''}"`,
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const dateStr = new Date().toISOString().split('T')[0];
    const filename = `attendance_${eventId}_${dateStr}.csv`;

    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('Error generating CSV export:', error);
    return NextResponse.json({ error: 'Failed to generate CSV export' }, { status: 500 });
  }
}
