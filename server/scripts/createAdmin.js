
require("dotenv").config();

const connectDB = require("../config/db");
const User = require("../models/user");

const createAdmin = async () => {
    try {
        // Connect to MongoDB
        await connectDB();

        // Admin email from .env
        const email = process.env.ADMIN_EMAIL;

        if (!email) {
            throw new Error("ADMIN_EMAIL is missing in .env");
        }

        // Find existing user
        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            throw new Error(
                "Admin account not found. Register it first."
            );
        }

        // Assign admin role
        user.role = "admin";

        await user.save();

        console.log("--------------------------------");
        console.log("ADMIN SETUP SUCCESSFUL");
        console.log("--------------------------------");
        console.log("Email:", user.email);
        console.log("Name:", user.name);
        console.log("Role:", user.role);
        console.log("--------------------------------");

        process.exit(0);

    } catch (error) {
        console.error("Admin Setup Error:", error.message);
        process.exit(1);
    }
};

createAdmin();
