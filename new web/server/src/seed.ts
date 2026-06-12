import mongoose from "mongoose";
import bcryptjs from "bcryptjs";
import { UserModel } from "./models/User.js";
import { StudentModel } from "./models/Student.js";
import { FacultyModel } from "./models/Faculty.js";
import { AttendanceModel } from "./models/Attendance.js";
import { MarksModel } from "./models/Marks.js";

export const seedDatabase = async () => {
  try {
    // Check if we already have users
    const userCount = await UserModel.countDocuments();
    if (userCount > 0) {
      console.log("Database already seeded.");
      return;
    }

    console.log("Seeding database with high-fidelity academic data...");

    // Create Admin and Faculty Users
    const salt = bcryptjs.genSaltSync(10);
    const adminPassword = bcryptjs.hashSync("admin123", salt);
    const facultyPassword = bcryptjs.hashSync("faculty123", salt);

    const admin = new UserModel({
      username: "admin",
      email: "admin@university.edu",
      passwordHash: adminPassword,
      role: "admin",
      status: "active",
    });
    await admin.save();

    const facultyUser = new UserModel({
      username: "faculty",
      email: "faculty@university.edu",
      passwordHash: facultyPassword,
      role: "faculty",
      status: "active",
    });
    await facultyUser.save();

    // Create Students
    const student1 = new StudentModel({
      studentId: "STU20261001",
      name: "Sandra Jenkins",
      email: "sandra.j@university.edu",
      department: "COMP SCI",
      course: "Computer Science",
      photoUrl: "https://i.pravatar.cc/150?u=sandra",
      gpa: 3.98,
      cgpa: 3.95,
      attendancePercent: 99,
      performancePrediction: "A",
      status: "active",
    });
    await student1.save();

    const student2 = new StudentModel({
      studentId: "STU20261002",
      name: "Marcus Thorne",
      email: "marcus.t@university.edu",
      department: "MECHANICAL",
      course: "Robotics Engineering",
      photoUrl: "https://i.pravatar.cc/150?u=marcus",
      gpa: 3.85,
      cgpa: 3.82,
      attendancePercent: 94,
      performancePrediction: "A",
      status: "active",
    });
    await student2.save();

    const student3 = new StudentModel({
      studentId: "STU20261003",
      name: "Elena Rodriguez",
      email: "elena.r@university.edu",
      department: "ELECTRICAL",
      course: "Power Systems",
      photoUrl: "https://i.pravatar.cc/150?u=elena",
      gpa: 3.82,
      cgpa: 3.78,
      attendancePercent: 97,
      performancePrediction: "A",
      status: "active",
    });
    await student3.save();

    const student4 = new StudentModel({
      studentId: "STU20261004",
      name: "David Chen",
      email: "david.c@university.edu",
      department: "CIVIL ENG",
      course: "Structural Engineering",
      photoUrl: "https://i.pravatar.cc/150?u=david",
      gpa: 3.79,
      cgpa: 3.75,
      attendancePercent: 95,
      performancePrediction: "B",
      status: "active",
    });
    await student4.save();

    const student5 = new StudentModel({
      studentId: "STU20261005",
      name: "Aria Sterling",
      email: "aria.s@university.edu",
      department: "BIOTECH",
      course: "Bioinformatics",
      photoUrl: "https://i.pravatar.cc/150?u=aria",
      gpa: 3.92,
      cgpa: 3.90,
      attendancePercent: 98,
      performancePrediction: "A",
      status: "active",
    });
    await student5.save();

    // Create Faculty List
    const faculty1 = new FacultyModel({
      name: "Dr. Elizabeth Vance",
      email: "e.vance@university.edu",
      department: "COMP SCI",
      designation: "Professor",
      courses: ["Advanced AI", "Quantum Computing"],
    });
    await faculty1.save();

    const faculty2 = new FacultyModel({
      name: "Prof. Arthur Pendelton",
      email: "a.pendelton@university.edu",
      department: "MECHANICAL",
      designation: "HOD",
      courses: ["Robotics 101", "Thermodynamics"],
    });
    await faculty2.save();

    // Create Attendance Records
    const attendanceRecords = [
      { studentId: student1._id, date: "2026-06-07", status: "Present", qrScanned: true, biometricVerified: true, markedBy: "Faculty" },
      { studentId: student2._id, date: "2026-06-07", status: "Present", qrScanned: false, biometricVerified: true, markedBy: "Faculty" },
      { studentId: student3._id, date: "2026-06-07", status: "Present", qrScanned: true, biometricVerified: false, markedBy: "Faculty" },
      { studentId: student4._id, date: "2026-06-07", status: "Absent", qrScanned: false, biometricVerified: false, markedBy: "System" },
    ];
    await AttendanceModel.insertMany(attendanceRecords);

    // Create Marks Records
    const marksRecords = [
      { studentId: student1._id, subject: "Quantum Computing", internalMarks: 38, semesterResult: 58, totalMarks: 96, grade: "S", semester: 6 },
      { studentId: student1._id, subject: "Advanced AI", internalMarks: 39, semesterResult: 56, totalMarks: 95, grade: "S", semester: 6 },
      { studentId: student2._id, subject: "Robotics 101", internalMarks: 34, semesterResult: 54, totalMarks: 88, grade: "A", semester: 4 },
      { studentId: student3._id, subject: "Power Systems", internalMarks: 35, semesterResult: 52, totalMarks: 87, grade: "A", semester: 8 },
    ];
    await MarksModel.insertMany(marksRecords);

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
};
