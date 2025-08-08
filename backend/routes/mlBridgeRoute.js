// routes/mlBridgeRoute.js
import express from "express";
import axios from "axios";

const router = express.Router();

router.post("/ml/predict-score", async (req, res) => {
  try {
    const flaskResponse = await axios.post('http://localhost:5001/api/ml/predict-score', req.body);
    res.json(flaskResponse.data);
  } catch (error) {
    console.error("Error contacting ML Flask API:", error.message);
    res.status(500).json({ error: "Failed to get score from ML server" });
  }
});

export default router;
