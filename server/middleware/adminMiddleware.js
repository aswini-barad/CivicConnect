const User = require("../models/user");

const adminOnly = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.role !== "admin") {
            return res.status(403).json({
                message: "Access denied. Admin only."
            });
        }

        next();

    } catch (error) {
        console.error("Admin Middleware Error:", error.message);

        res.status(500).json({
            message: "Server error while checking admin access"
        });
    }
};

module.exports = { adminOnly };