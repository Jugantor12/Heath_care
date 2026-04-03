const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

app.post("/analyze", async (req, res) => {
  const { symptoms } = req.body;

  if (!symptoms) {
    return res.status(400).json({ error: "No symptoms provided." });
  }

  const prompt = `You are a medical education assistant. A user has described the following symptoms: "${symptoms}".

Based on these symptoms, provide:
1. 3-5 possible conditions (educational purposes only)
2. Recommended next steps (e.g., see a doctor, rest, hydrate)
3. Warning signs that need immediate emergency care

Always include this disclaimer at the end:
"DISCLAIMER: This information is for educational purposes only and is NOT a substitute for professional medical advice. Always consult a qualified healthcare provider for diagnosis and treatment."

Format your response clearly with headings.`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        max_tokens: 1024,
        messages: [
          { role: "user", content: prompt }
        ]
      })
    });

    const data = await response.json();

    if (data.error) {
      return res.status(500).json({ error: data.error.message });
    }

    const result = data.choices[0].message.content;
    res.json({ result });

  } catch (error) {
    console.error("Error:", error.message);
    res.status(500).json({ error: "Failed to get response from AI." });
  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});