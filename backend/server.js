import express from "express";
import cors from "cors";
import { nanoid } from "nanoid";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;

// In-memory store (not persistent)
const urlMap = {};

// Shorten URL route
app.post("/shorten", (req, res) => {
  const { longUrl } = req.body;

  if (!longUrl) return res.status(400).json({ error: "URL is required" });

  const shortId = nanoid(6);
  urlMap[shortId] = longUrl;

  const shortUrl = `http://localhost:${PORT}/${shortId}`;
  res.json({ shortUrl });
});

// Redirect route
app.get("/:shortId", (req, res) => {
  const longUrl = urlMap[req.params.shortId];
  if (longUrl) {
    res.redirect(longUrl);
  } else {
    res.status(404).send("URL not found");
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
