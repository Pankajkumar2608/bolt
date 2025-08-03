import express from 'express';
import dotenv from 'dotenv';
import fetch from 'node-fetch';
import { BASE_PROMPT, getSystemPrompt } from "./prompt";
import {basePrompt as nodeBasePrompt} from "./defaults/node";
import {basePrompt as reactBasePrompt} from "./defaults/react";
import cors from "cors";

const app = express();
dotenv.config();

// Middleware to parse JSON body
app.use(express.json());

app.post("/templete", async (req, res) => {
  const { messages } = req.body;

  let messagePayload;

  if (Array.isArray(messages)) {
    messagePayload = messages;
  } else {
    messagePayload = [{ role: "user", content: messages + "Return either node or react based on what do you think this project should be. Only return a single word either 'node' or 'react'. Do not return anything extra" }];
  }

  const url = 'https://chatbot-ji1z.onrender.com/chatbot-ji1z';
  const headers = {
    'User-Agent': 'Mozilla/5.0',
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'Origin': 'https://seoschmiede.at',
  };

  const data = { messages: messagePayload};

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });

    const result: any = await response.json();
    
    const answer = result.choices[0].message.content; 
    console.log(answer) // react or node
    if (answer == "react") {
        res.json({
            prompts: [BASE_PROMPT, `Here is an artifact that contains all files of the project visible to you.\nConsider the contents of ALL files in the project.\n\n${reactBasePrompt}\n\nHere is a list of files that exist on the file system but are not being shown to you:\n\n  - .gitignore\n  - package-lock.json\n`],
            uiPrompts: [reactBasePrompt]
        })
        return;
    }

    if (answer === "node") {
        res.json({
            prompts: [`Here is an artifact that contains all files of the project visible to you.\nConsider the contents of ALL files in the project.\n\n${reactBasePrompt}\n\nHere is a list of files that exist on the file system but are not being shown to you:\n\n  - .gitignore\n  - package-lock.json\n`],
            uiPrompts: [nodeBasePrompt]
        })
        return;
    }

    res.status(403).json({message: "You cant access this"})
    return;

  } catch (error: any) {
    console.error("Fetch error:", error);
    res.status(500).json({ error: "Server error", details: error.message });
  }
});
app.post("/chat", async (req, res) => {

  const { messages } = req.body;
  const url = 'https://chatbot-ji1z.onrender.com/chatbot-ji1z';
  const headers = {
    'User-Agent': 'Mozilla/5.0',
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'Origin': 'https://seoschmiede.at',
  };

  const data = { messages };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });

    const result: any = await response.json();
    const answer = result.choices[0].message.content;
    console.log(answer);
    res.json({ answer });
  } catch (error: any) {
    console.error("Fetch error:", error);
    res.status(500).json({ error: "Server error", details: error.message });
  }
})


app.listen(process.env.PORT || 3000, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});
