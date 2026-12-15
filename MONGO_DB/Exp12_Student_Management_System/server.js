// Exp 12: Student Management System (Node.js + Express + MongoDB)

const express = require("express");
const mongoose = require("mongoose");
const Student = require("./models/Student");

const app = express();
app.use(express.json());

// serve the html page from the public folder
app.use(express.static("public"));

// add a new student
app.post("/api/students", async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Roll number already exists" });
    }
    res.status(400).json({ message: err.message });
  }
});

// get all students
app.get("/api/students", async (req, res) => {
  try {
    const students = await Student.find().sort({ rollNo: 1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// update a student
app.put("/api/students/:id", async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json(student);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Roll number already exists" });
    }
    res.status(400).json({ message: err.message });
  }
});

// delete a student
app.delete("/api/students/:id", async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json({ message: "Student deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// mongodb url (MONGO_URL is used when running in docker)
const mongoUrl = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/studentDB";

mongoose
  .connect(mongoUrl)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(3000, () => {
      console.log("Server running on http://localhost:3000");
    });
  })
  .catch((err) => {
    console.log("MongoDB connection error: " + err.message);
  });
