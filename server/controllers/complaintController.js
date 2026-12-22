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

        // Step 1: Multimodal AI classification (text + optional image) with fallback
        let aiResult;

        try {
            aiResult = await classifyComplaint(title, description, req.file);
        } catch (error) {
            console.error("AI unavailable. Using fallback:", error.message);

            aiResult = {
                category: "Unclassified",
                priority: "Medium",
                department: "Unassigned",
                reason: "AI classification unavailable. Manual review required."
            };
        }

        // Step 2: Duplicate detection
        const duplicateResult = await checkDuplicate(
            title,
            description
        );

        // Step 3: Upload image if provided
        let imageUrl = "";
        let imagePublicId = "";

        console.log("IMAGE RECEIVED:", req.file ? {
            name: req.file.originalname,
            size: req.file.size,
            type: req.file.mimetype
        } : "NO IMAGE RECEIVED");

        if (req.file) {
            const uploadedImage = await uploadToCloudinary(
                req.file.buffer
            );

            console.log("CLOUDINARY UPLOAD SUCCESS:", uploadedImage.secure_url);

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
        console.error("FULL ERROR:", error);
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

// WITHDRAW COMPLAINT
const withdrawComplaint = async (req, res) => {
    try {
        const complaint = await Complaint.findOne({
            _id: req.params.id,
            submittedBy: req.user.id
        });

        if (!complaint) {
            return res.status(404).json({
                message: "Complaint not found"
            });
        }

        if (complaint.status !== "Pending") {
            return res.status(400).json({
                message: "Only pending complaints can be withdrawn"
            });
        }

        complaint.status = "Withdrawn";
        await complaint.save();

        res.status(200).json({
            message: "Complaint withdrawn successfully",
            complaint
        });

    } catch (error) {
        console.error("Withdraw Complaint Error:", error.message);

        res.status(500).json({
            message: "Unable to withdraw complaint"
        });
    }
};

module.exports = {
    createComplaint,
    getMyComplaints,
    withdrawComplaint
};