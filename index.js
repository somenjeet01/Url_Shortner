const express = require("express");
const mongoose = require("mongoose");
const { nanoid } = require("nanoid");
require("dotenv").config();

const app = express();
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error(err));

// URL Schema
const Url = mongoose.model(
  "Url",
  new mongoose.Schema({
    shortId: String,
    longUrl: String,
    createdAt: { type: Date, default: Date.now },
  })
);

// Create short URL
app.post("/shorten", async (req, res) => {
  const { longUrl } = req.body;
  if (!longUrl) return res.status(400).json({ error: "URL required" });

  const shortId = nanoid(6);
  const url = new Url({ shortId, longUrl });
  await url.save();

  res.json({ shortUrl: `${process.env.BASE_URL}/${shortId}` });
});

// Redirect to long URL
app.get("/:shortId", async (req, res) => {
  const { shortId } = req.params;
  const url = await Url.findOne({ shortId });

  if (url) {
    res.redirect(url.longUrl);
  } else {
    res.status(404).json({ error: "URL not found" });
  }
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}:- http://localhost:${process.env.PORT}`);
});
