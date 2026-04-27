const { GoogleGenerativeAI } = require("@google/generative-ai");

async function listModels() {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // Just fetch it from REST API manually since listModels might not be exposed on standard class
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
    const json = await res.json();
    const models = json.models.map(m => m.name).filter(n => n.includes("gemini"));
    console.log(models);
  } catch (err) {
    console.error(err);
  }
}

listModels();
