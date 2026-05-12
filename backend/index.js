require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Solar } = require('lunar-javascript');

const { MongoMemoryServer } = require('mongodb-memory-server');
const connectDB = require('./config/db');

const app = express();
const port = process.env.PORT || 3001;

const { BedrockRuntimeClient, InvokeModelCommand } = require("@aws-sdk/client-bedrock-runtime");

// Initialize Bedrock Runtime Client
const bedrockClient = new BedrockRuntimeClient({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    }
});

// Enable CORS
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'OPTIONS']
}));

app.use(express.json({
    verify: (req, res, buf) => {
        req.rawBody = buf;
    }
}));

// Routes
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/payment', require('./routes/payment'));

// Bazi Logic
const WUXING_GAN = {
    "甲": "Wood", "乙": "Wood",
    "丙": "Fire", "丁": "Fire",
    "戊": "Earth", "己": "Earth",
    "庚": "Metal", "辛": "Metal",
    "壬": "Water", "癸": "Water"
};
const WUXING_ZHI = {
    "子": "Water", "丑": "Earth", "寅": "Wood", "卯": "Wood",
    "辰": "Earth", "巳": "Fire", "午": "Fire", "未": "Earth",
    "申": "Metal", "酉": "Metal", "戌": "Earth", "亥": "Water"
};

function calculateBazi(data) {
    const { year, month, day, hour, minute } = data;
    const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
    const lunar = solar.getLunar();
    const eightChar = lunar.getEightChar();

    // 1. Get Pillars (GanZhi)
    const bazi = [
        eightChar.getYear(),
        eightChar.getMonth(),
        eightChar.getDay(),
        eightChar.getTime()
    ];

    // 2. Wuxing Stats
    const wuxingStats = { "Wood": 0, "Fire": 0, "Earth": 0, "Metal": 0, "Water": 0 };

    bazi.forEach(pillar => {
        const ganChar = pillar[0];
        const zhiChar = pillar[1];

        const wGan = WUXING_GAN[ganChar];
        if (wGan) wuxingStats[wGan]++;

        const wZhi = WUXING_ZHI[zhiChar];
        if (wZhi) wuxingStats[wZhi]++;
    });

    // 3. Day Master
    const dayGanChar = eightChar.getDayGan();
    const dayMaster = {
        stem: dayGanChar,
        element: WUXING_GAN[dayGanChar] || "Unknown"
    };

    return {
        bazi,
        wuxingStats,
        dayMaster
    };
}

// Bazi Endpoint
app.post('/api/bazi', (req, res) => {
    try {
        const result = calculateBazi(req.body);
        res.json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Chat Endpoint (Protected)
const authenticateToken = require('./middleware/auth');
const User = require('./models/User');

app.post('/api/chat', authenticateToken, async (req, res) => {
    try {
        const { year, month, day, hour, minute, question } = req.body;
        if (!question) return res.status(400).json({ error: "Missing question" });

        // Credit Check
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ error: "User not found" });

        let canProceed = false;
        if (user.credits > 0) {
            canProceed = true;
            user.credits -= 1;
        } else if (!user.isFreeTrialUsed) {
            canProceed = true;
            user.isFreeTrialUsed = true;
        }

        if (!canProceed) {
            return res.status(402).json({ error: "Insufficient credits", code: "INSUFFICIENT_CREDITS" });
        }
        await user.save();

        // Prepare Bazi Context
        let baziContext = "";
        try {
            const baziResult = calculateBazi({ year, month, day, hour, minute });
            baziContext = JSON.stringify(baziResult, null, 2);
        } catch (e) {
            baziContext = "User did not provide valid birth data.";
        }

        // Construct Prompt for Gemma
        const promptText = `
        You are a Bazi Master, an expert in traditional Chinese astrology (Four Pillars of Destiny).
        Analyze the following user's Bazi chart and answer their question with deep insight, using metaphors where appropriate.
        
        User's Bazi Data:
        ${baziContext}
        
        User's Question:
        ${question}
        
        Answer (in the same language as the question):
        `;

        // Request to Bedrock (InvokeModel)
        // Gemma Model Payload Structure (Chat Format)
        const payload = {
            messages: [
                { role: "user", content: promptText }
            ],
            max_tokens: 1024,
            temperature: 0.7,
            top_p: 0.9
        };

        const command = new InvokeModelCommand({
            modelId: process.env.BEDROCK_MODEL_ID, // google.gemma-3-4b-it
            contentType: "application/json",
            accept: "application/json",
            body: JSON.stringify(payload)
        });

        const response = await bedrockClient.send(command);

        // Parse Response (Gemma/Bedrock format)
        const responseBody = JSON.parse(new TextDecoder().decode(response.body));
        console.log("Bedrock Response Body:", JSON.stringify(responseBody, null, 2));

        // Handle various response formats (Standard or OpenAI-compatible)
        let answer = "";

        // 1. OpenAI-compatible (choices[0].message.content)
        if (responseBody.choices && responseBody.choices[0] && responseBody.choices[0].message) {
            answer = responseBody.choices[0].message.content;
        }
        // 2. Standard Bedrock/Gemma (outputText / generation)
        else if (responseBody.outputText) {
            answer = responseBody.outputText;
        } else if (responseBody.generation) {
            answer = responseBody.generation;
        } else if (responseBody.results && responseBody.results[0]) {
            answer = responseBody.results[0].outputText;
        }

        res.json({
            answer: answer || "No answer generated.",
            citations: [],
            remainingCredits: user.credits,
            isFreeTrialUsed: user.isFreeTrialUsed
        });

    } catch (error) {
        console.error("Error in Bedrock chat:", error);
        res.status(500).json({ error: error.message });
    }
});

// DEBUG ENDPOINT (For Verification Script)
app.post('/api/debug/add-credits', async (req, res) => {
    try {
        const { email, amount } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ error: "User not found" });
        user.credits += amount;
        await user.save();
        res.json({ success: true, credits: user.credits });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// START SERVER
const start = async () => {
    try {
        if (!process.env.VERCEL && !process.env.MONGODB_URI) {
            console.log("Starting MongoMemoryServer...");
            const mongod = await MongoMemoryServer.create();
            process.env.MONGODB_URI = mongod.getUri();
            console.log("MongoMemoryServer URI:", process.env.MONGODB_URI);
        }

        if (!process.env.VERCEL) {
            await connectDB();
            app.listen(port, () => {
                console.log(`Backend server running on port ${port}`);
            });
        }
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};

// Initialize DB immediately for Serverless (Vercel)
if (process.env.VERCEL && process.env.MONGODB_URI) {
    connectDB().catch(console.error);
}

if (!process.env.VERCEL) {
    start();
}

module.exports = app;