const express = require("express");
const router = express.Router();

const {
    createComplaint,
    getMyComplaints,
    withdrawComplaint
} = require("../controllers/complaintController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Submit a new complaint
router.post("/", protect, upload.single("image"), createComplaint);

// Get complaints submitted by logged-in user
router.get("/my", protect, getMyComplaints);

// Withdraw a pending complaint
router.put("/:id/withdraw", protect, withdrawComplaint);

module.exports = router;