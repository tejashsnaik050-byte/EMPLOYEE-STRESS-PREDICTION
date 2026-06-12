import mongoose, { Schema, Document } from "mongoose";

export interface IMarks extends Document {
  studentId: mongoose.Types.ObjectId;
  subject: string;
  internalMarks: number; // Max 40
  semesterResult: number; // Max 60
  totalMarks: number; // Max 100
  grade: string;
  semester: number;
}

const MarksSchema = new Schema<IMarks>({
  studentId: { type: Schema.Types.ObjectId, ref: "Student", required: true },
  subject: { type: String, required: true },
  internalMarks: { type: Number, required: true },
  semesterResult: { type: Number, required: true },
  totalMarks: { type: Number, required: true },
  grade: { type: String, required: true },
  semester: { type: Number, default: 1 },
});

export const MarksModel = mongoose.models.Marks || mongoose.model<IMarks>("Marks", MarksSchema);
