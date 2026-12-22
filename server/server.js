import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import peopleRouter from "./routes/people.js";
import expensesRouter from "./routes/expenses.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/people", peopleRouter);
app.use("/api/expenses", expensesRouter);

// Unknown route handler
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Error handler (including malformed JSON bodies)
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON in request body." });
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error." });
});

async function startServer() {
  if (!MONGO_URI) {
    console.error("Missing MONGO_URI in .env. Copy server/.env.example to server/.env and fill it in.");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB Atlas");
    app.listen(PORT, () => {
      console.log(`SplitEasy server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  }
}

startServer();
