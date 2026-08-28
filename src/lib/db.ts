import mongoose from 'mongoose';
import Attendance, { IAttendance } from './models/Attendance';

const MONGODB_URI = process.env.MONGODB_URI;

export interface AttendanceItem {
  id: string;
  admissionNumber: string;
  name?: string;
  eventId: string;
  timestamp: string; // ISO string
  ip?: string;
  userAgent?: string;
}

// In-Memory fallback store for serverless/local run if MONGODB_URI is not set
declare global {
  // eslint-disable-next-line no-var
  var __attendanceMemoryStore: AttendanceItem[] | undefined;
  // eslint-disable-next-line no-var
  var mongooseConn: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } | undefined;
}

let cached = global.mongooseConn;
if (!cached) {
  cached = global.mongooseConn = { conn: null, promise: null };
}

if (!global.__attendanceMemoryStore) {
  global.__attendanceMemoryStore = [];
}

export async function connectMongo() {
  if (!MONGODB_URI) {
    return null;
  }

  if (cached!.conn) {
    return cached!.conn;
  }

  if (!cached!.promise) {
    const opts = {
      bufferCommands: false,
    };
    cached!.promise = mongoose.connect(MONGODB_URI, opts).then((m) => m);
  }

  try {
    cached!.conn = await cached!.promise;
  } catch (e) {
    cached!.promise = null;
    console.error('Failed to connect to MongoDB:', e);
    return null;
  }

  return cached!.conn;
}

export async function getAttendanceList(eventId: string = 'default'): Promise<AttendanceItem[]> {
  const mongo = await connectMongo();

  if (mongo) {
    try {
      const records = await Attendance.find({ eventId })
        .sort({ timestamp: -1 })
        .lean<IAttendance[]>();

      return records.map((r: any) => ({
        id: r._id.toString(),
        admissionNumber: r.admissionNumber,
        name: r.name || '',
        eventId: r.eventId,
        timestamp: new Date(r.timestamp || r.createdAt).toISOString(),
        ip: r.ip || '',
        userAgent: r.userAgent || '',
      }));
    } catch (err) {
      console.error('MongoDB find error, falling back to memory store:', err);
    }
  }

  // In-memory fallback
  const list = (global.__attendanceMemoryStore || []).filter((item) => item.eventId === eventId);
  return [...list].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export async function markAttendance(
  admissionNumber: string,
  name: string = '',
  eventId: string = 'default',
  meta: { ip?: string; userAgent?: string } = {}
): Promise<{ success: boolean; isDuplicate?: boolean; message: string; record?: AttendanceItem }> {
  const formattedAdmission = admissionNumber.trim().toUpperCase();

  if (!formattedAdmission) {
    return { success: false, message: 'Admission number is required.' };
  }

  const mongo = await connectMongo();

  if (mongo) {
    try {
      // Check for duplicate
      const existing = await Attendance.findOne({
        eventId,
        admissionNumber: formattedAdmission,
      });

      if (existing) {
        return {
          success: false,
          isDuplicate: true,
          message: `Admission number ${formattedAdmission} was already recorded at ${new Date(
            existing.timestamp
          ).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
        };
      }

      const newRecord = await Attendance.create({
        admissionNumber: formattedAdmission,
        name: name.trim(),
        eventId,
        timestamp: new Date(),
        ip: meta.ip || '',
        userAgent: meta.userAgent || '',
      });

      const recordItem: AttendanceItem = {
        id: newRecord._id.toString(),
        admissionNumber: newRecord.admissionNumber,
        name: newRecord.name,
        eventId: newRecord.eventId,
        timestamp: newRecord.timestamp.toISOString(),
        ip: newRecord.ip,
        userAgent: newRecord.userAgent,
      };

      // Also mirror to memory
      global.__attendanceMemoryStore?.unshift(recordItem);

      return {
        success: true,
        message: 'Attendance recorded successfully!',
        record: recordItem,
      };
    } catch (err: any) {
      if (err.code === 11000) {
        return {
          success: false,
          isDuplicate: true,
          message: `Admission number ${formattedAdmission} has already been recorded for this event.`,
        };
      }
      console.error('MongoDB mark error, falling back to memory:', err);
    }
  }

  // In-Memory store handling
  const store = global.__attendanceMemoryStore || [];
  const existing = store.find(
    (item) => item.eventId === eventId && item.admissionNumber.toUpperCase() === formattedAdmission
  );

  if (existing) {
    return {
      success: false,
      isDuplicate: true,
      message: `Admission number ${formattedAdmission} was already recorded at ${new Date(
        existing.timestamp
      ).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
    };
  }

  const recordItem: AttendanceItem = {
    id: 'rec_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
    admissionNumber: formattedAdmission,
    name: name.trim(),
    eventId,
    timestamp: new Date().toISOString(),
    ip: meta.ip || '',
    userAgent: meta.userAgent || '',
  };

  store.unshift(recordItem);
  global.__attendanceMemoryStore = store;

  return {
    success: true,
    message: 'Attendance recorded successfully!',
    record: recordItem,
  };
}

export async function clearAttendance(eventId: string = 'default'): Promise<{ success: boolean; count: number }> {
  const mongo = await connectMongo();
  let deletedCount = 0;

  if (mongo) {
    try {
      const res = await Attendance.deleteMany({ eventId });
      deletedCount = res.deletedCount || 0;
    } catch (err) {
      console.error('Error clearing attendance in MongoDB:', err);
    }
  }

  if (global.__attendanceMemoryStore) {
    const beforeCount = global.__attendanceMemoryStore.length;
    global.__attendanceMemoryStore = global.__attendanceMemoryStore.filter((item) => item.eventId !== eventId);
    deletedCount = Math.max(deletedCount, beforeCount - global.__attendanceMemoryStore.length);
  }

  return { success: true, count: deletedCount };
}
