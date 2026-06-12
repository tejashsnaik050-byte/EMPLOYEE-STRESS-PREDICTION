import mongoose, { Schema, Document } from "mongoose";

export interface IAttendance extends Document {
  studentId: mongoose.Types.ObjectId;
  date: string; // YYYY-MM-DD
  status: "Present" | "Absent" | "Late";
  qrScanned: boolean;
  biometricVerified: boolean;
  markedBy: string;
}

const AttendanceSchema = new Schema<IAttendance>({
  studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
  date: { type: String, required: true },
  status: { type: String, enum: ["Present", "Absent", "Late"], required: true },
  qrScanned: { type: Boolean, default: false },
  biometricVerified: { type: Boolean, default: false },
  markedBy: { type: String, default: "System" },
});

export const AttendanceModel = mongoose.models.Attendance || mongoose.model<IAttendance>("Attendance", AttendanceSchema);
