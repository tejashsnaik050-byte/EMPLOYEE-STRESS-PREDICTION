import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import bcryptjs from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import { seedDatabase } from "./seed.js";
import { UserModel } from "./models/User.js";
import { StudentModel } from "./models/Student.js";
import { AttendanceModel } from "./models/Attendance.js";
import { MarksModel } from "./models/Marks.js";
import { FacultyModel } from "./models/Faculty.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || "futuristic_3d_secret_2026";

app.use(cors());
app.use(express.json());

// In-Memory fallback DB arrays
let mockUsers: any[] = [];
let mockStudents: any[] = [];
let mockAttendance: any[] = [];
let mockMarks: any[] = [];
let mockFaculty: any[] = [];

let isMongoConnected = false;

// Helpers to sync DB/Memory
const getStudents = async () => isMongoConnected ? await StudentModel.find() : mockStudents;
const getAttendance = async () => isMongoConnected ? await AttendanceModel.find() : mockAttendance;
const getFaculty = async () => isMongoConnected ? await FacultyModel.find() : mockFaculty;
const getMarks = async () => isMongoConnected ? await MarksModel.find() : mockMarks;

// Initialize some starter seed data for InMemory DB (just in case Mongo fails to start)
const initializeInMemoryData = () => {
  mockUsers = [
    {
      _id: "u1",
      username: "admin",
      email: "admin@university.edu",
      passwordHash: bcryptjs.hashSync("admin123", 10),
      role: "admin",
      status: "active",
    }
  ];

  mockStudents = [
    { _id: "s1", studentId: "STU20261001", name: "Sandra Jenkins", email: "sandra.j@university.edu", department: "COMP SCI", course: "Computer Science", photoUrl: "https://i.pravatar.cc/150?u=sandra", gpa: 3.98, cgpa: 3.95, attendancePercent: 99, performancePrediction: "A", status: "active" },
    { _id: "s2", studentId: "STU20261002", name: "Marcus Thorne", email: "marcus.t@university.edu", department: "MECHANICAL", course: "Robotics Engineering", photoUrl: "https://i.pravatar.cc/150?u=marcus", gpa: 3.85, cgpa: 3.82, attendancePercent: 94, performancePrediction: "A", status: "active" },
    { _id: "s3", studentId: "STU20261003", name: "Elena Rodriguez", email: "elena.r@university.edu", department: "ELECTRICAL", course: "Power Systems", photoUrl: "https://i.pravatar.cc/150?u=elena", gpa: 3.82, cgpa: 3.78, attendancePercent: 97, performancePrediction: "A", status: "active" },
    { _id: "s4", studentId: "STU20261004", name: "David Chen", email: "david.c@university.edu", department: "CIVIL ENG", course: "Structural Engineering", photoUrl: "https://i.pravatar.cc/150?u=david", gpa: 3.79, cgpa: 3.75, attendancePercent: 95, performancePrediction: "B", status: "active" },
    { _id: "s5", studentId: "STU20261005", name: "Aria Sterling", email: "aria.s@university.edu", department: "BIOTECH", course: "Bioinformatics", photoUrl: "https://i.pravatar.cc/150?u=aria", gpa: 3.92, cgpa: 3.90, attendancePercent: 98, performancePrediction: "A", status: "active" },
  ];

  mockFaculty = [
    { _id: "f1", name: "Dr. Elizabeth Vance", email: "e.vance@university.edu", department: "COMP SCI", designation: "Professor", courses: ["Advanced AI", "Quantum Computing"] },
    { _id: "f2", name: "Prof. Arthur Pendelton", email: "a.pendelton@university.edu", department: "MECHANICAL", designation: "HOD", courses: ["Robotics 101", "Thermodynamics"] },
    { _id: "f3", name: "Dr. Sarah Conner", email: "s.conner@university.edu", department: "BIOTECH", designation: "Associate Professor", courses: ["Genetic Algorithms", "Cybernetics"] },
  ];

  mockAttendance = [
    { _id: "a1", studentId: "s1", date: "2026-06-07", status: "Present", qrScanned: true, biometricVerified: true, markedBy: "Faculty" },
    { _id: "a2", studentId: "s2", date: "2026-06-07", status: "Present", qrScanned: false, biometricVerified: true, markedBy: "Faculty" },
    { _id: "a3", studentId: "s3", date: "2026-06-07", status: "Present", qrScanned: true, biometricVerified: false, markedBy: "Faculty" },
    { _id: "a4", studentId: "s4", date: "2026-06-07", status: "Absent", qrScanned: false, biometricVerified: false, markedBy: "System" },
  ];

  mockMarks = [
    { _id: "m1", studentId: "s1", subject: "Quantum Computing", internalMarks: 38, semesterResult: 58, totalMarks: 96, grade: "S", semester: 6 },
    { _id: "m2", studentId: "s1", subject: "Advanced AI", internalMarks: 39, semesterResult: 56, totalMarks: 95, grade: "S", semester: 6 },
    { _id: "m3", studentId: "s2", subject: "Robotics 101", internalMarks: 34, semesterResult: 54, totalMarks: 88, grade: "A", semester: 4 },
    { _id: "m4", studentId: "s3", subject: "Power Systems", internalMarks: 35, semesterResult: 52, totalMarks: 87, grade: "A", semester: 8 },
  ];
};

// Start DB connection
connectDB().then(async (connected) => {
  isMongoConnected = connected;
  if (!connected) {
    initializeInMemoryData();
  } else {
    await seedDatabase();
  }
});

// --- ROUTES ---

// 1. Auth routes
app.post("/api/auth/register", async (req: Request, res: Response) => {
  const { username, email, password, role } = req.body;
  const passwordHash = bcryptjs.hashSync(password, 10);

  if (isMongoConnected) {
    try {
      const user = new UserModel({ username, email, passwordHash, role });
      await user.save();
      res.status(201).json({ message: "User registered successfully" });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  } else {
    if (mockUsers.some(u => u.username === username || u.email === email)) {
      res.status(400).json({ error: "Username or email already exists" });
      return;
    }
    const newUser = { _id: "u_" + Date.now(), username, email, passwordHash, role, status: "active" };
    mockUsers.push(newUser);
    res.status(201).json({ message: "User registered successfully in-memory" });
  }
});

app.post("/api/auth/login", async (req: Request, res: Response) => {
  const { username, password } = req.body;

  if (isMongoConnected) {
    try {
      const user = await UserModel.findOne({ username });
      if (!user || !bcryptjs.compareSync(password, user.passwordHash)) {
        res.status(401).json({ message: "Invalid credentials" });
        return;
      }
      const token = jwt.sign({ userId: user._id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: "24h" });
      res.json({ token, user: { username: user.username, email: user.email, role: user.role } });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  } else {
    const user = mockUsers.find(u => u.username === username);
    if (!user || !bcryptjs.compareSync(password, user.passwordHash)) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }
    const token = jwt.sign({ userId: user._id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: "24h" });
    res.json({ token, user: { username: user.username, email: user.email, role: user.role } });
  }
});

// 2. Dashboard Stats
app.get("/api/dashboard/stats", async (req: Request, res: Response) => {
  try {
    const students = await getStudents();
    const attendance = await getAttendance();
    const faculty = await getFaculty();
    const activeCourses = 480;

    const totalStudents = students.length;
    const presentToday = attendance.filter(a => a.date === "2026-06-07" && a.status === "Present").length;
    const absentToday = attendance.filter(a => a.date === "2026-06-07" && a.status === "Absent").length;

    const avgAttendance = students.reduce((acc, s) => acc + (s.attendancePercent || 0), 0) / (totalStudents || 1);

    res.json({
      totalStudents,
      presentToday,
      absentToday,
      facultyCount: faculty.length,
      coursesCount: activeCourses,
      avgAttendancePercent: parseFloat(avgAttendance.toFixed(1)),
      semesterPerformance: [
        { name: "COMP SCI", gpa: 8.9, students: 2400 },
        { name: "MECHANICAL", gpa: 7.2, students: 1800 },
        { name: "ELECTRICAL", gpa: 9.4, students: 2100 },
        { name: "CIVIL ENG", gpa: 8.1, students: 1500 },
        { name: "BIOTECH", gpa: 9.0, students: 1200 },
      ],
      recentActivities: [
        { title: "Student Enrollment", desc: "Admin John Wick added Sandra Jenkins and 11 others to CS dept.", time: "JUST NOW", source: "SYSTEM", category: "enrollment" },
        { title: "Result Published", desc: "Semester 6 Quantum Computing major results uploaded.", time: "45 MINS AGO", source: "EXAMS", category: "results" },
        { title: "Attendance Audit", desc: "Biometric and QR-Scanned verification completed for average 92% attendance.", time: "3 HOURS AGO", source: "SECURITY", category: "attendance" },
      ],
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Students endpoints
app.get("/api/students", async (req: Request, res: Response) => {
  const students = await getStudents();
  res.json(students);
});

app.post("/api/students", async (req: Request, res: Response) => {
  const studentData = req.body;
  const studentId = "STU2026" + Math.floor(1000 + Math.random() * 9000);
  const prediction = ["A", "B", "C", "D"][Math.floor(Math.random() * 4)];

  const fullData = {
    ...studentData,
    studentId,
    gpa: parseFloat((2.5 + Math.random() * 1.5).toFixed(2)),
    cgpa: parseFloat((2.5 + Math.random() * 1.5).toFixed(2)),
    attendancePercent: Math.floor(75 + Math.random() * 25),
    performancePrediction: prediction,
    status: "active",
  };

  if (isMongoConnected) {
    try {
      const student = new StudentModel(fullData);
      await student.save();
      res.status(201).json(student);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  } else {
    const newStudent = { _id: "s_" + Date.now(), ...fullData };
    mockStudents.push(newStudent);
    res.status(201).json(newStudent);
  }
});

app.put("/api/students/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  const updateData = req.body;

  if (isMongoConnected) {
    try {
      const student = await StudentModel.findByIdAndUpdate(id, updateData, { new: true });
      res.json(student);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  } else {
    const index = mockStudents.findIndex(s => s._id === id);
    if (index === -1) {
      res.status(404).json({ message: "Student not found" });
      return;
    }
    mockStudents[index] = { ...mockStudents[index], ...updateData };
    res.json(mockStudents[index]);
  }
});

app.delete("/api/students/:id", async (req: Request, res: Response) => {
  const { id } = req.params;

  if (isMongoConnected) {
    try {
      await StudentModel.findByIdAndDelete(id);
      res.json({ message: "Student deleted" });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  } else {
    mockStudents = mockStudents.filter(s => s._id !== id);
    res.json({ message: "Student deleted from memory" });
  }
});

// 4. Attendance endpoints
app.get("/api/attendance", async (req: Request, res: Response) => {
  const attendance = await getAttendance();
  res.json(attendance);
});

app.post("/api/attendance", async (req: Request, res: Response) => {
  const { studentId, status, date, qrScanned, biometricVerified } = req.body;

  const data = { studentId, status, date, qrScanned, biometricVerified, markedBy: "Faculty Portal" };

  if (isMongoConnected) {
    try {
      const attendance = new AttendanceModel(data);
      await attendance.save();
      // Update student's attendance percent
      const countAll = await AttendanceModel.countDocuments({ studentId });
      const countPresent = await AttendanceModel.countDocuments({ studentId, status: "Present" });
      const attendancePercent = Math.round((countPresent / (countAll || 1)) * 100);
      await StudentModel.findByIdAndUpdate(studentId, { attendancePercent });

      res.status(201).json(attendance);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  } else {
    const newAttendance = { _id: "att_" + Date.now(), ...data };
    mockAttendance.push(newAttendance);

    // Update student
    const student = mockStudents.find(s => s._id === studentId);
    if (student) {
      const personalAtt = mockAttendance.filter(a => a.studentId === studentId);
      const present = personalAtt.filter(a => a.status === "Present").length;
      student.attendancePercent = Math.round((present / (personalAtt.length || 1)) * 100);
    }

    res.status(201).json(newAttendance);
  }
});

// 5. Marks endpoints
app.get("/api/marks", async (req: Request, res: Response) => {
  const marks = await getMarks();
  res.json(marks);
});

app.post("/api/marks", async (req: Request, res: Response) => {
  const { studentId, subject, internalMarks, semesterResult, semester } = req.body;
  const totalMarks = Number(internalMarks) + Number(semesterResult);
  let grade = "F";
  if (totalMarks >= 90) grade = "S";
  else if (totalMarks >= 80) grade = "A";
  else if (totalMarks >= 70) grade = "B";
  else if (totalMarks >= 60) grade = "C";
  else if (totalMarks >= 50) grade = "D";

  const data = { studentId, subject, internalMarks, semesterResult, totalMarks, grade, semester };

  if (isMongoConnected) {
    try {
      const marks = new MarksModel(data);
      await marks.save();

      // Recalculate Student GPA
      const studentMarks = await MarksModel.find({ studentId });
      const totalPoints = studentMarks.reduce((acc, m) => {
        if (m.grade === "S") return acc + 10;
        if (m.grade === "A") return acc + 9;
        if (m.grade === "B") return acc + 8;
        if (m.grade === "C") return acc + 7;
        if (m.grade === "D") return acc + 6;
        return acc + 0;
      }, 0);
      const gpa = parseFloat((totalPoints / (studentMarks.length || 1)).toFixed(2));
      await StudentModel.findByIdAndUpdate(studentId, { gpa, cgpa: gpa });

      res.status(201).json(marks);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  } else {
    const newMarks = { _id: "m_" + Date.now(), ...data };
    mockMarks.push(newMarks);

    // Recalculate memory student GPA
    const student = mockStudents.find(s => s._id === studentId);
    if (student) {
      const personalMarks = mockMarks.filter(m => m.studentId === studentId);
      const totalPoints = personalMarks.reduce((acc, m) => {
        if (m.grade === "S") return acc + 10;
        if (m.grade === "A") return acc + 9;
        if (m.grade === "B") return acc + 8;
        if (m.grade === "C") return acc + 7;
        if (m.grade === "D") return acc + 6;
        return acc;
      }, 0);
      student.gpa = parseFloat((totalPoints / (personalMarks.length || 1)).toFixed(2));
      student.cgpa = student.gpa;
    }

    res.status(201).json(newMarks);
  }
});

// 6. Faculty endpoints
app.get("/api/faculty", async (req: Request, res: Response) => {
  const faculty = await getFaculty();
  res.json(faculty);
});

app.post("/api/faculty", async (req: Request, res: Response) => {
  const data = req.body;
  if (isMongoConnected) {
    try {
      const faculty = new FacultyModel(data);
      await faculty.save();
      res.status(201).json(faculty);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  } else {
    const newFaculty = { _id: "f_" + Date.now(), ...data };
    mockFaculty.push(newFaculty);
    res.status(201).json(newFaculty);
  }
});

// 7. AI Performance Prediction Formula
app.post("/api/ai/predict", (req: Request, res: Response) => {
  const { gpa, attendancePercent, internalMarks } = req.body;

  // Premium Realistic AI Academic Predictive Engine
  const baseScore = (gpa * 15) + (attendancePercent * 0.4) + (internalMarks * 0.5);
  let predictedGrade = "C";
  let confidence = "85%";
  let suggestions: string[] = [];

  if (baseScore >= 85) {
    predictedGrade = "A";
    confidence = "94%";
    suggestions = ["Maintain quantum project consistency", "Eligible for researcher fellowship program"];
  } else if (baseScore >= 70) {
    predictedGrade = "B";
    confidence = "89%";
    suggestions = ["Increase attendance slightly to exceed 95%", "Focus more on final semester project deliverables"];
  } else {
    predictedGrade = "C";
    confidence = "81%";
    suggestions = ["Urgent: Register for peer tutoring classes", "Mandatory attendance improvement of 10%+ required"];
  }

  res.json({ predictedGrade, confidence, suggestions, analysisScore: Math.round(baseScore) });
});

app.get("/", (req, res) => {
  res.send("Premium Futuristic Student Management System 3D Server is running.");
});

app.listen(PORT, () => {
  console.log(`Server launched on port ${PORT}`);
});
