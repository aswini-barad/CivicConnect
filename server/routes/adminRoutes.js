const express = require("express");
const router = express.Router();

const {
    getAllComplaints,
    getDashboardStats,
    getAnalytics,
    updateComplaintStatus,
    assignDepartment
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

// Get all complaints (Admin only)
router.get("/complaints", protect, adminOnly, getAllComplaints);

// Get dashboard statistics (Admin only)
router.get("/stats", protect, adminOnly, getDashboardStats);

// Get analytics (Admin only)
router.get("/analytics", protect, adminOnly, getAnalytics);

// Update complaint status
router.put(
    "/complaints/:id/status",
    protect,
    adminOnly,
    updateComplaintStatus
);

// Assign complaint department
router.put(
    "/complaints/:id/assign",
    protect,
    adminOnly,
    assignDepartment
);

module.exports = router;