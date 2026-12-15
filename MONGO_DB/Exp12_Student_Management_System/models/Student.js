const mongoose = require("mongoose");

// student schema
const studentSchema = new mongoose.Schema({
  rollNo: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  age: { type: Number, required: true },
  course: { type: String, required: true },
  city: String
});

module.exports = mongoose.model("Student", studentSchema);
