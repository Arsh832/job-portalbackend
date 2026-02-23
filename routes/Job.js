const express = require("express");
const Job = require("../models/Job");
const auth = require("../middleware/auth");

const router = express.Router();

// CREATE JOB
router.post("/", auth, async (req, res) => {
  try {
    const { company, role, status } = req.body;

    const job = new Job({
      company,
      role,
      status,
      userId: req.user, // FROM TOKEN
    });

    await job.save();
    res.json(job);
  } catch (err) {
    console.log(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// GET USER JOBS
router.get("/", auth, async (req, res) => {
  try {
    const jobs = await Job.find({ userId: req.user }).sort({
      createdAt: -1,
    });

    res.json(jobs);
  } catch (err) {
    console.log(err);
    res.status(500).json({ msg: "Server error" });
  }
});
// DELETE JOB
router.delete("/:id", auth, async (req, res) => {
  try {
    const deleted = await Job.findOneAndDelete({
      _id: req.params.id,
      userId: req.user,
    });

    if (!deleted) {
      return res.status(404).json({ msg: "Job not found" });
    }

    res.json({ msg: "Job deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ msg: "Server error" });
  }
});


module.exports = router;
