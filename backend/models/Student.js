const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    rollNo: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    department: { type: String, required: true },
    password: { type: String, required: true }
});

module.exports = mongoose.model("Student", studentSchema);
