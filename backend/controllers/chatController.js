// import { GoogleGenerativeAI } from "@google/generative-ai";
// import dotenv from 'dotenv';
// dotenv.config();
// const apiKey = process.env.GEMINI_API_KEY;
// if (!apiKey) {
//     throw new Error("GEMINI_API_KEY is not defined in the environment variables.");
// }
// const genAI = new GoogleGenerativeAI(apiKey);
// export const chatWithBot = async (req, res) => {
//     const { message } = req.body;
//     const systemPrompt = `
//   You are a credit scoring assistant for a platform that evaluates credit using alternative data like rent, utilities, income, expenses, education, and employment. 
//   Only answer questions related to credit score improvement, financial coaching, and the user's data as submitted in the app. 
//   If a user asks anything outside the scope (e.g., jokes, random questions), politely decline.
//   Keep answers short and helpful.
//   `;
//     const model = genAI.getGenerativeModel({ model: "gemini-pro" });
//     const result = await model.generateContent([systemPrompt, message]);
//     const reply = result.response.text();
//     res.json({ reply });
// };
// controllers/chatController.ts
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const chatWithBot = async (req, res) => {
  try {
    const { message } = req.body;
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent([
      "You are a financial coaching assistant...", 
      message
    ]);
    const reply = result.response.text();
    res.json({ reply });
  } catch (error) {
    console.error("Chatbot error:", error); // Already present, but check your terminal for details!
    if (error.response) {
      console.error("Gemini API response:", error.response.data);
    }
    res.status(500).json({ reply: "Error talking to Gemini." });
  }
};

//# sourceMappingURL=chatController.js.map