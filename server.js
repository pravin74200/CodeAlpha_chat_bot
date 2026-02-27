import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// In-memory conversations
const conversations = {};

app.post("/api/chat", async (req, res) => {
  try {
    const { message, conversationId } = req.body;

    if (!conversations[conversationId]) {
      conversations[conversationId] = [
        { role: "system", content: "You are a helpful assistant." }
      ];
    }

    conversations[conversationId].push({
      role: "user",
      content: message
    });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: conversations[conversationId]
    });

    const reply = completion.choices[0].message.content;

    conversations[conversationId].push({
      role: "assistant",
      content: reply
    });

    res.json({ reply });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error processing request" });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});