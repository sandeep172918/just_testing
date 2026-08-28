import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAttendance extends Document {
  admissionNumber: string;
  name?: string;
  eventId: string;
  timestamp: Date;
  ip?: string;
  userAgent?: string;
}

const AttendanceSchema = new Schema<IAttendance>(
  {
    admissionNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    name: {
      type: String,
      trim: true,
      default: '',
    },
    eventId: {
      type: String,
      required: true,
      default: 'default',
      index: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    ip: {
      type: String,
      default: '',
    },
    userAgent: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure uniqueness per event
AttendanceSchema.index({ eventId: 1, admissionNumber: 1 }, { unique: true });

const Attendance: Model<IAttendance> =
  mongoose.models.Attendance || mongoose.model<IAttendance>('Attendance', AttendanceSchema);

export default Attendance;
