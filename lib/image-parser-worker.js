const fs = require("fs");
const path = require("path");
const Tesseract = require("tesseract.js");

const filePath = process.argv[2];

if (!filePath) {
  console.error("No file path provided");
  process.exit(1);
}

async function run() {
  try {
    const { data: { text } } = await Tesseract.recognize(filePath, "eng", {
      logger: (m) => {} // Suppress progress logs
    });
    console.log(JSON.stringify({ text }));
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

run();
