import mongoose, { Schema, Document } from "mongoose";

export interface IStudent extends Document {
  studentId: string; // generated, e.g. STU20261001
  name: string;
  email: string;
  department: string;
  course: string;
  photoUrl: string;
  gpa: number;
  cgpa: number;
  attendancePercent: number;
  performancePrediction: string; // AI Predicted Grade (A, B, C, etc.)
  status: "active" | "suspended" | "graduated";
  createdAt: Date;
}

const StudentSchema = new Schema<IStudent>({
  studentId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  course: { type: String, required: true },
  photoUrl: { type: String, default: "" },
  gpa: { type: Number, default: 0 },
  cgpa: { type: Number, default: 0 },
  attendancePercent: { type: Number, default: 0 },
  performancePrediction: { type: String, default: "A" },
  status: { type: String, enum: ["active", "suspended", "graduated"], default: "active" },
  createdAt: { type: Date, default: Date.now },
});

export const StudentModel = mongoose.models.Student || mongoose.model<IStudent>("Student", StudentSchema);
