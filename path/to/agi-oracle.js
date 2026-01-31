import OpenAI from "openai";
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function scoreRisk(txData) {
  try {
    const resp = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are a blockchain risk estimator." },
        { role: "user", content: `Score risk for transaction: ${txData}` }
      ]
    });
    return resp.choices[0].message.content;
  } catch (error) {
    console.error('Failed to score risk:', error);
    return null;
  }
}