const Complaint = require("../models/Complaint");

// GET ALL COMPLAINTS
const getAllComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find()
            .populate("submittedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: complaints.length,
            complaints
        });

    } catch (error) {
        console.error("Admin Fetch Error:", error.message);

        res.status(500).json({
            message: "Unable to fetch complaints"
        });
    }
};

// GET DASHBOARD STATISTICS
const getDashboardStats = async (req, res) => {
    try {
        const total = await Complaint.countDocuments();

        const pending = await Complaint.countDocuments({
            status: "Pending"
        });

        const inProgress = await Complaint.countDocuments({
            status: "In Progress"
        });

        const resolved = await Complaint.countDocuments({
            status: "Resolved"
        });

        const rejected = await Complaint.countDocuments({
            status: "Rejected"
        });

        const withdrawn = await Complaint.countDocuments({
            status: "Withdrawn"
        });

        res.status(200).json({
            total,
            pending,
            inProgress,
            resolved,
            rejected,
            withdrawn
        });

    } catch (error) {
        console.error("Dashboard Stats Error:", error.message);

        res.status(500).json({
            message: "Unable to fetch dashboard statistics"
        });
    }
};

// GET ADMIN ANALYTICS
const getAnalytics = async (req, res) => {
    try {
        // Category-wise complaint count
        const categoryStats = await Complaint.aggregate([
            {
                $group: {
                    _id: "$category",
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { count: -1 }
            }
        ]);

        // Priority-wise complaint count
        const priorityStats = await Complaint.aggregate([
            {
                $group: {
                    _id: "$priority",
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { count: -1 }
            }
        ]);

        // Resolution statistics
        const total = await Complaint.countDocuments();

        const resolved = await Complaint.countDocuments({
            status: "Resolved"
        });

        const resolutionRate = total > 0
            ? Number(((resolved / total) * 100).toFixed(2))
            : 0;

        res.status(200).json({
            categoryStats,
            priorityStats,
            resolution: {
                total,
                resolved,
                resolutionRate
            }
        });

    } catch (error) {
        console.error("Analytics Error:", error.message);

        res.status(500).json({
            message: "Unable to fetch analytics"
        });
    }
};

const updateComplaintStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "In Progress",
            "Resolved",
            "Rejected"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid complaint status"
            });
        }

        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({
                message: "Complaint not found"
            });
        }

        // Prevent changing withdrawn complaints
        if (complaint.status === "Withdrawn") {
            return res.status(400).json({
                message: "Withdrawn complaints cannot be updated"
            });
        }

        complaint.status = status;
        await complaint.save();

        res.status(200).json({
            message: "Complaint status updated successfully",
            complaint
        });

    } catch (error) {
        console.error("Update Status Error:", error.message);

        res.status(500).json({
            message: "Unable to update complaint status"
        });
    }
};

const assignDepartment = async (req, res) => {
    try {
        const { department } = req.body;

        if (!department || !department.trim()) {
            return res.status(400).json({
                message: "Department is required"
            });
        }

        const complaint = await Complaint.findByIdAndUpdate(
            req.params.id,
            { department: department.trim() },
            { new: true, runValidators: true }
        );

        if (!complaint) {
            return res.status(404).json({
                message: "Complaint not found"
            });
        }

        res.status(200).json({
            message: "Department assigned successfully",
            complaint
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to assign department"
        });
    }
};

module.exports = {
    getAllComplaints,
    getDashboardStats,
    getAnalytics,
    updateComplaintStatus,
    assignDepartment
};