const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const ALLOWED_PRIORITIES = [
    "Low",
    "Medium",
    "High",
    "Critical"
];

const ALLOWED_CATEGORIES = [
    "Water",
    "Electricity",
    "Road",
    "Sanitation",
    "Other"
];

const DEPARTMENT_MAP = {
    Water: "Water Supply Department",
    Electricity: "Electricity Department",
    Road: "Road and Transport Department",
    Sanitation: "Sanitation Department",
    Other: "General Administration"
};

const classifyComplaint = async (title, description, imageFile = null) => {
    try {
        const prompt = `
You are an AI assistant for a government complaint management system.

Analyze this complaint${imageFile ? " and the attached photo" : ""}:

Title: ${title}
Description: ${description}

${imageFile ? "Use both the text and visual details in the attached image (for example: severity of a pothole, water leak, garbage pile, or damaged electrical pole) to determine the most accurate category and priority." : ""}

Return ONLY valid JSON with these fields:

{
  "category": "Water/Electricity/Road/Sanitation/Other",
  "priority": "Low/Medium/High/Critical",
  "reason": "Short explanation"
}

Priority guidelines:
- Low: Minor issue with no immediate risk.
- Medium: Normal issue requiring attention.
- High: Serious issue requiring quick action.
- Critical: Emergency involving danger to people or major damage.

Choose exactly one allowed category and priority.
Do not include department.
Do not include Markdown or additional text.
`;

        const contents = [prompt];

        // If an image was uploaded, send it to Gemini as inline data
        if (imageFile && imageFile.buffer) {
            contents.push({
                inlineData: {
                    data: imageFile.buffer.toString("base64"),
                    mimeType: imageFile.mimetype || "image/jpeg"
                }
            });
        }

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents,
            config: {
                responseMimeType: "application/json"
            }
        });

        const result = JSON.parse(response.text);

        const category = ALLOWED_CATEGORIES.includes(result.category)
            ? result.category
            : "Other";

        const priority = ALLOWED_PRIORITIES.includes(result.priority)
            ? result.priority
            : "Medium";

        return {
            category,
            priority,
            department: DEPARTMENT_MAP[category],
            reason: typeof result.reason === "string"
                ? result.reason
                : "Classification completed."
        };

    } catch (error) {
        console.error("Gemini AI Error:", error.message);
        throw new Error("AI classification failed");
    }
};

module.exports = { classifyComplaint };