
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

require("dotenv").config();

const generatePresentation = require("./generate-presentation");
const generateContent = require("./generate-content");

const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/", (req, res) => {
  res.send("CampusSlides Backend is Running!");
});
// Generate presentation content using Gemini
app.post("/api/generate-content", async (req, res) => {
  try {
    const presentation = req.body;

    const slides = await generateContent(presentation);

    res.json({ slides });
  } catch (error) {
    console.error("Gemini generation error:", error);

    res.status(500).json({
      message: error.message || "Content generation failed.",
    });
  }
});

// Generate and download PowerPoint
app.post("/api/generate-ppt", async (req, res) => {
  try {
    const { presentation, slides } = req.body;

    if (!presentation || !Array.isArray(slides)) {
      return res.status(400).json({
        message: "Presentation details or slides are missing.",
      });
    }

    const filePath = await generatePresentation(
      presentation,
      slides
    );

    const downloadName = "CampusSlides-Presentation.pptx";

    res.download(filePath, downloadName, (error) => {
      if (error) {
        console.error("Download error:", error.message);

        if (!res.headersSent) {
          res.status(500).json({
            message: "Unable to download presentation.",
          });
        }
      }

      // Keep generated file for debugging
console.log("Generated PPT saved at:", filePath);
    });
  } catch (error) {
    console.error("PPT generation error:", error);

    res.status(500).json({
      message: error.message || "PowerPoint generation failed.",
    });
  }
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`CampusSlides server running on port ${PORT}`);
});
