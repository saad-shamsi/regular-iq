const fs = require("fs");
const pdfParse = require("pdf-parse");

const filePath = process.argv[2];

if (!filePath) {
  console.error("No file path provided");
  process.exit(1);
}

async function run() {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    console.log(JSON.stringify({ text: data.text }));
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

run();
