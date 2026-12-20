const { checkDuplicate } = require("../services/duplicateService");
const Complaint = require("../models/Complaint");
const { classifyComplaint } = require("../services/geminiService");
const cloudinary = require("../config/cloudinary");

const uploadToCloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
            { folder: "civicconnect/complaints" },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        ).end(buffer);
    });
};

// CREATE COMPLAINT
const createComplaint = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({
                message: "Title and description are required"
            });
        }

        // Step 1: AI classification
        const aiResult = await classifyComplaint(title, description);

        // Step 2: Duplicate detection
        const duplicateResult = await checkDuplicate(
            title,
            description
        );

        // Step 3: Upload image if provided
        let imageUrl = "";
        let imagePublicId = "";

        if (req.file) {
            const uploadedImage = await uploadToCloudinary(
                req.file.buffer
            );

            imageUrl = uploadedImage.secure_url;
            imagePublicId = uploadedImage.public_id;
        }

        // Step 4: Save complaint in MongoDB
        const complaint = await Complaint.create({
            title,
            description,
            submittedBy: req.user.id,

            category: aiResult.category,
            priority: aiResult.priority,
            department: aiResult.department,
            aiReason: aiResult.reason,

            isDuplicate: duplicateResult.isDuplicate,
            duplicateOf: duplicateResult.duplicateOf,

            imageUrl,
            imagePublicId
        });

        res.status(201).json({
            message: "Complaint submitted successfully",
            complaint
        });

    } catch (error) {
        console.error("Complaint Error:", error.message);

        res.status(500).json({
            message: "Server error while submitting complaint"
        });
    }
};

// GET LOGGED-IN USER COMPLAINTS
const getMyComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({
            submittedBy: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            count: complaints.length,
            complaints
        });

    } catch (error) {
        console.error("Fetch Complaint Error:", error.message);

        res.status(500).json({
            message: "Unable to fetch complaints"
        });
    }
};

module.exports = {
    createComplaint,
    getMyComplaints
};