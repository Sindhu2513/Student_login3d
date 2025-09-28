const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const Student = require("./models/Student");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.error("❌ MongoDB Error:", err));
  const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));



// Register API
app.post("/api/register", async (req, res) => {
    const { rollNo, name, email, department, password } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const student = new Student({ rollNo, name, email, department, password: hashedPassword });
        await student.save();
        res.json({ message: "✅ Registration successful!" });
    } catch (err) {
        res.status(400).json({ error: "❌ Registration failed: " + err.message });
    }
});

// Login API
app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;
    try {
        const student = await Student.findOne({ email });
        if (!student) return res.status(400).json({ error: "❌ Student not found" });

        const isMatch = await bcrypt.compare(password, student.password);
        if (!isMatch) return res.status(400).json({ error: "❌ Incorrect password" });

        const token = jwt.sign({ id: student._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
        res.json({ message: "✅ Login successful!", token });
    } catch (err) {
        res.status(400).json({ error: "❌ Login failed" });
    }
});

app.listen(process.env.PORT, () => console.log(`🚀 Server running on port ${process.env.PORT}`));
