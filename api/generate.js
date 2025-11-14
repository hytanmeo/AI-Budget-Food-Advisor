// api/generate.js
import { GoogleGenerativeAI } from "@google/generative-ai";

export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method Not Allowed" });
    }

    const {
        budget,
        district,
        tempFeel,
        mood,
        notes,
        tier,
        languageLabel,
        currentLang
    } = req.body;

    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const prompt = `
You are a Vietnamese food expert AI.
Use ${languageLabel} for all descriptions ("summary", "reason", "tips").

Based on:
- Budget: ${budget} VND (Tier: ${tier})
- District: ${district}, Ho Chi Minh City
- Weather feeling: ${tempFeel}
- Mood: ${mood}
- Notes: ${notes}
- App language: ${currentLang}

TASK:
Suggest 4–5 FOOD TYPES that match the budget tier, mood and weather feeling.
If the user mentions vegetarian, vegan, or "ăn chay" in Notes, you MUST only recommend fully vegetarian dishes.

IMPORTANT:
- Dish name must follow the app language:
  - English mode → English dish names (e.g., "Spring rolls", "Vietnamese baguette").
  - Vietnamese mode → Vietnamese dish names (e.g., "Gỏi cuốn", "Bánh mì", "Bún bò").
- Return realistic Saigon price ranges.
- avgPrice must be a NUMBER ONLY (no text, no "k").

RETURN STRICT, PURE JSON ONLY:
{
  "summary": "Short ${languageLabel} summary (25–35 words)",
  "recommendations": [
    {
      "dishName": "",
      "priceRange": "",
      "avgPrice": 0,
      "reason": "",
      "tips": ""
    }
  ]
}
No markdown. No explanations. JSON only.
`;

        const result = await model.generateContent(prompt);
        const raw = result.response.text();

        const clean = raw
            .replace(/```json/gi, "")
            .replace(/```/g, "")
            .trim();

        const data = JSON.parse(clean);

        return res.status(200).json(data);
    } catch (error) {
        console.error("AI ERROR:", error);
        return res.status(500).json({ error: error.message });
    }
}
