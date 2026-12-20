const Complaint = require("../models/Complaint");

const checkDuplicate = async (title, description) => {
    try {
        const existingComplaints = await Complaint.find({
            status: { $ne: "Rejected" }
        })
        .sort({ createdAt: -1 })
        .limit(100);

        const newText = `${title} ${description}`.toLowerCase();

        for (const complaint of existingComplaints) {
            const oldText =
                `${complaint.title} ${complaint.description}`.toLowerCase();

            const newWords = new Set(
                newText.match(/\b\w+\b/g) || []
            );

            const oldWords = new Set(
                oldText.match(/\b\w+\b/g) || []
            );

            const commonWords = [...newWords].filter(word =>
                oldWords.has(word) && word.length > 2
            );

            const similarity =
                commonWords.length /
                Math.max(newWords.size, oldWords.size, 1);

            if (similarity >= 0.5) {
                return {
                    isDuplicate: true,
                    duplicateOf: complaint._id
                };
            }
        }

        return {
            isDuplicate: false,
            duplicateOf: null
        };

    } catch (error) {
        console.error("Duplicate Detection Error:", error.message);
        throw error;
    }
};

module.exports = { checkDuplicate };