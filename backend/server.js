// server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import chatRoutes from './routes/chatRoutes.js';
import coachRoute from './routes/coachRoute.js';
import mlBridgeRoute from './routes/mlBridgeRoute.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ===== GLOBAL MIDDLEWARE =====
app.use(express.json());

// CORS — allow frontend
app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// Optional: respond to preflight OPTIONS
app.options('*', cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// ===== ROUTES =====
// All route files must use relative paths like "/gemini-advice" inside them
app.use('/api', chatRoutes);
app.use('/api/coach', coachRoute); // e.g. POST /api/coach/gemini-advice
app.use('/api', mlBridgeRoute);

// ===== ROOT =====
app.get('/', (req, res) => {
  res.send('🔗 Credit Scoring Backend is Running!');
});

// ===== START =====
app.listen(PORT, () => {
  console.log(`✅ Server is running on http://localhost:${PORT}`);
});
