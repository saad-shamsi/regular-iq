import OpenAI from "openai";

async function test() {
  try {
    const groq = new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: "https://api.groq.com/openai/v1",
    });

    const models = await groq.models.list();
    console.log(models.data.map(m => m.id).filter(id => id.includes("vision")));
  } catch (err) {
    console.error("Error:", err);
  }
}
test();
