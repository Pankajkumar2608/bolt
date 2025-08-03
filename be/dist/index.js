"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const node_fetch_1 = __importDefault(require("node-fetch"));
const prompt_1 = require("./prompt");
const node_1 = require("./defaults/node");
const react_1 = require("./defaults/react");
const app = (0, express_1.default)();
dotenv_1.default.config();
// Middleware to parse JSON body
app.use(express_1.default.json());
app.post("/templete", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { messages } = req.body;
    let messagePayload;
    if (Array.isArray(messages)) {
        messagePayload = messages;
    }
    else {
        messagePayload = [{ role: "user", content: messages + "Return either node or react based on what do you think this project should be. Only return a single word either 'node' or 'react'. Do not return anything extra" }];
    }
    const url = 'https://chatbot-ji1z.onrender.com/chatbot-ji1z';
    const headers = {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Origin': 'https://seoschmiede.at',
    };
    const data = { messages: messagePayload };
    try {
        const response = yield (0, node_fetch_1.default)(url, {
            method: 'POST',
            headers,
            body: JSON.stringify(data),
        });
        const result = yield response.json();
        const answer = result.choices[0].message.content;
        console.log(answer); // react or node
        if (answer == "react") {
            res.json({
                prompts: [prompt_1.BASE_PROMPT, `Here is an artifact that contains all files of the project visible to you.\nConsider the contents of ALL files in the project.\n\n${react_1.basePrompt}\n\nHere is a list of files that exist on the file system but are not being shown to you:\n\n  - .gitignore\n  - package-lock.json\n`],
                uiPrompts: [react_1.basePrompt]
            });
            return;
        }
        if (answer === "node") {
            res.json({
                prompts: [`Here is an artifact that contains all files of the project visible to you.\nConsider the contents of ALL files in the project.\n\n${react_1.basePrompt}\n\nHere is a list of files that exist on the file system but are not being shown to you:\n\n  - .gitignore\n  - package-lock.json\n`],
                uiPrompts: [node_1.basePrompt]
            });
            return;
        }
        res.status(403).json({ message: "You cant access this" });
        return;
    }
    catch (error) {
        console.error("Fetch error:", error);
        res.status(500).json({ error: "Server error", details: error.message });
    }
}));
app.post("/chat", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        const response = yield (0, node_fetch_1.default)(url, {
            method: 'POST',
            headers,
            body: JSON.stringify(data),
        });
        const result = yield response.json();
        const answer = result.choices[0].message.content;
        console.log(answer);
        res.json({ answer });
    }
    catch (error) {
        console.error("Fetch error:", error);
        res.status(500).json({ error: "Server error", details: error.message });
    }
}));
app.listen(process.env.PORT || 3000, () => {
    console.log(`Server is running on port ${process.env.PORT}`);
});
