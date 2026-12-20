const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const classifyComplaint = async (title, description) => {
    try {
        const prompt = `
You are an AI assistant for a government complaint management system.

Analyze the following complaint:

Title: ${title}
Description: ${description}

Classify this complaint and return ONLY valid JSON in this format:

{
    "category": "Water/Electricity/Road/Sanitation/Other",
    "priority": "Low/Medium/High/Critical",
    "department": "Responsible department",
    "reason": "Short explanation"
}

Priority guidelines:
- Low: Minor issue with no immediate risk.
- Medium: Normal issue requiring attention.
- High: Serious issue requiring quick action.
- Critical: Emergency involving danger to people or major damage.

Do not include Markdown or additional text.
`;

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });

        const result = response.text.trim();

        const cleanedResult = result
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim();

        return JSON.parse(cleanedResult);

    } catch (error) {
        console.error("Gemini AI Error:", error.message);
        throw new Error("AI classification failed");
    }
};

module.exports = { classifyComplaint };