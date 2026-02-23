const express = require("express");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const User = require("../models/User");
const Otp = require("../models/Otp");
const authMiddleware = require("../middleware/auth");
const multer = require("multer");
const path = require("path");
const adminMiddleware = require("../middleware/admin");
const router = express.Router();

/* ================= EMAIL SETUP ================= */

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // App Password
  },
});

/* ================= MULTER SETUP ================= */

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

/* ================= GENERATE OTP ================= */

const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

/* ================= REGISTER - SEND OTP ================= */

router.post("/register/send-otp", async (req, res) => {
  const { email } = req.body;

  try {
    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ msg: "User already exists" });

    const otp = generateOTP();

    await Otp.deleteMany({ email });

    await Otp.create({
      email,
      otp,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "JobTracker - Registration OTP",
      html:`
  <div style="font-family: Arial, sans-serif; background-color: #f4f6f8; padding: 20px;">
    <div style="max-width: 500px; margin: auto; background: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
      
      <h2 style="text-align: center; color: #0a66c2; margin-bottom: 20px;">
        JobTracker
      </h2>

      <p style="font-size: 16px; color: #333;">
        Hello,
      </p>

      <p style="font-size: 15px; color: #555;">
        Use the One-Time Password (OTP) below to complete your Registration. 
        This OTP is valid for <strong>5 minutes</strong>.
      </p>
      
      <div style="text-align: center; margin: 30px 0;">
        <span style="display: inline-block; padding: 15px 30px; font-size: 26px; letter-spacing: 5px; background-color: #f0f4ff; color: #0a66c2; border-radius: 6px; font-weight: bold;">
          ${otp}
        </span>
      </div>

      <p style="font-size: 14px; color: #777;">
        If you did not request this OTP, please ignore this email.
      </p>

      <hr style="margin: 25px 0; border: none; border-top: 1px solid #eee;" />

      <p style="font-size: 14px; color: #444;">
        Regards,<br/>
        <strong>Mohammed Arshak</strong><br/>
        Lead Developer<br/>
        JobTracker
      </p>

      <p style="font-size: 12px; color: #999; text-align: center; margin-top: 20px;">
        © ${new Date().getFullYear()} JobTracker. All rights reserved.
      </p>

    </div>
  </div>
`,
    });

    res.json({ msg: "OTP sent successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ msg: "Server error" });
  }
});

/* ================= REGISTER - VERIFY OTP ================= */

router.post("/register/verify-otp", async (req, res) => {
  const { firstName, lastName, education, email, phone, otp } = req.body;

  try {
    const record = await Otp.findOne({ email, otp });
    if (!record)
      return res.status(400).json({ msg: "Invalid OTP" });

    await User.create({
      firstName,
      lastName,
      education,
      email,
      phone,
    });

    await Otp.deleteMany({ email });

    const token = jwt.sign(
      { id: email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ token });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

/* ================= LOGIN - SEND OTP ================= */

router.post("/login/send-otp", async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ msg: "User not found" });

    const otp = generateOTP();

    await Otp.deleteMany({ email });

    await Otp.create({
      email,
      otp,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "JobTracker - Login OTP",
      html:`
  <div style="font-family: Arial, sans-serif; background-color: #f4f6f8; padding: 20px;">
    <div style="max-width: 500px; margin: auto; background: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
      
      <h2 style="text-align: center; color: #0a66c2; margin-bottom: 20px;">
        JobTracker
      </h2>

      <p style="font-size: 16px; color: #333;">
        Hello,
      </p>

      <p style="font-size: 15px; color: #555;">
        Use the One-Time Password (OTP) below to complete your login. 
        This OTP is valid for <strong>5 minutes</strong>.
      </p>

      <div style="text-align: center; margin: 30px 0;">
        <span style="display: inline-block; padding: 15px 30px; font-size: 26px; letter-spacing: 5px; background-color: #f0f4ff; color: #0a66c2; border-radius: 6px; font-weight: bold;">
          ${otp}
        </span>
      </div>

      <p style="font-size: 14px; color: #777;">
        If you did not request this OTP, please ignore this email.
      </p>

      <hr style="margin: 25px 0; border: none; border-top: 1px solid #eee;" />

      <p style="font-size: 14px; color: #444;">
        Regards,<br/>
        <strong>Mohammed Arshak</strong><br/>
        Lead Developer<br/>
        JobTracker
      </p>

      <p style="font-size: 12px; color: #999; text-align: center; margin-top: 20px;">
        © ${new Date().getFullYear()} JobTracker. All rights reserved.
      </p>

    </div>
  </div>
`,
    });

    console.log("OTP Sent:", otp); // Debug

    res.json({ msg: "OTP sent" });
  } catch (err) {
    console.log("EMAIL ERROR:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

/* ================= LOGIN - VERIFY OTP ================= */

router.post("/login/verify-otp", async (req, res) => {
  const { email, otp } = req.body;

  try {
    const record = await Otp.findOne({ email, otp });
    if (!record)
      return res.status(400).json({ msg: "Invalid OTP" });

    await Otp.deleteMany({ email });

    const token = jwt.sign(
      { id: email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ token });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

/* ================= UPDATE PROFILE WITH FILE ================= */

router.put(
  "/update-profile",
  authMiddleware,
  upload.fields([
    { name: "photo", maxCount: 1 },
    { name: "resume", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const updates = {
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        education: req.body.education,
        phone: req.body.phone,
        about: req.body.about,
        skills: req.body.skills,
      };

      if (req.files?.photo) {
        updates.photo = req.files.photo[0].filename;
      }

      if (req.files?.resume) {
        updates.resume = req.files.resume[0].filename;
      }

      const user = await User.findOneAndUpdate(
        { email: req.user },
        updates,
        { new: true }
      );

      res.json(user);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

/* ================= SIMPLE UPDATE ================= */

router.put("/update", authMiddleware, async (req, res) => {
  try {
    const { about, skills } = req.body;

    const user = await User.findOne({ email: req.user });

    user.about = about;
    user.skills = skills;

    await user.save();

    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

/* ================= GET PROFILE ================= */

router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findOne({ email: req.user });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}); 

/*admin page*/
const Job = require("../models/Job");

module.exports = router;
router.get(
  "/admin-dashboard",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const users = await User.find().select ("email firstName education resume");
      const jobs = await Job.find();

      res.json({
        totalUsers: users.length,
        totalJobs: jobs.length,
        users,
        jobs,
      });
    } catch (err) {
      res.status(500).json({ msg: "Server error" });
    }
  }
);
router.get(
  "/admin-user-jobs/:email",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const jobs = await Job.find({ userId: req.params.email });
      res.json(jobs);
    } catch (err) {
      res.status(500).json({ msg: "Server error" });
    }
  }
);

