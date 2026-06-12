import mongoose, { Schema, Document } from "mongoose";

export interface IFaculty extends Document {
  name: string;
  email: string;
  department: string;
  designation: string;
  courses: string[];
}

const FacultySchema = new Schema<IFaculty>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  designation: { type: String, required: true },
  courses: { type: [String], default: [] },
});

export const FacultyModel = mongoose.models.Faculty || mongoose.model<IFaculty>("Faculty", FacultySchema);
