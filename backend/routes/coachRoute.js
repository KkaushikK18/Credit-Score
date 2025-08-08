// routes/coachRoute.js
import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

const router = express.Router();

if (!process.env.GEMINI_API_KEY) {
  console.error("❌ GEMINI_API_KEY is not defined in .env");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post("/gemini-advice", async (req, res) => {
  const { score } = req.body;

  if (!score && score !== 0) {
    return res.status(400).json({ error: "Credit score is required in request body." });
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const systemPrompt = `
You are a personal finance coach.
Give helpful, motivating, and actionable advice based on the user's credit score.
Focus only on advice relevant to alternative credit scoring factors like rent, utility bills, income stability, expenses, education, and employment.
Use short paragraphs, emojis, and friendly tone.
If the score is low, suggest how to build trust. If it's high, show how to maintain it.
`;

    // ✅ Use dynamic score from frontend
    const userPrompt = `My credit score is ${score}. What are 3 things I can do to improve it, based on rent, education, and income?`;

    console.log("🔍 Sending prompt to Gemini:\n", userPrompt);

    const result = await model.generateContent([systemPrompt, userPrompt]);
    const response = await result.response;
    const reply = response.text();

    console.log("✅ Gemini Response:\n", reply);

    if (!reply || reply.trim().length < 10) {
      return res.status(200).json({
        tips: "AI couldn't generate advice right now. Please try again shortly.",
      });
    }

    res.status(200).json({ tips: reply });

  } catch (error) {
    console.error("❌ Gemini Coach Error:", error);
    res.status(500).json({
      tips: "Something went wrong while generating AI tips. Please try again later.",
      error: error.message,
    });
  }
});

export default router;
