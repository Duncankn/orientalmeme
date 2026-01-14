require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Solar } = require('lunar-javascript');
const { BedrockAgentRuntimeClient, RetrieveAndGenerateCommand } = require("@aws-sdk/client-bedrock-agent-runtime");
const { MongoMemoryServer } = require('mongodb-memory-server');
const connectDB = require('./config/db');

const app = express();
const port = process.env.PORT || 3001;

// Initialize Bedrock Client
const bedrockClient = new BedrockAgentRuntimeClient({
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

app.use(express.json());

// Routes
app.use('/auth', require('./routes/auth'));
app.use('/payment', require('./routes/payment'));

// Wuxing Map
const WUXING_MAP = {
    '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土', '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水',
    '寅': '木', '卯': '木', '巳': '火', '午': '火', '辰': '土', '戌': '土', '丑': '土', '未': '土', '申': '金', '酉': '金', '亥': '水', '子': '水'
};

// Bazi Validation
function calculateBazi(params) {
    const { year, month, day, hour, minute } = params;
    if (!year || !month || !day) throw new Error("缺少必要的日期參數");

    const solar = Solar.fromYmdHms(year, month, day, hour || 0, minute || 0, 0);
    const lunar = solar.getLunar();
    const bazi = lunar.getEightChar();
    bazi.setSect(2);

    const pillars = {
        year: { gan: bazi.getYearGan(), zhi: bazi.getYearZhi() },
        month: { gan: bazi.getMonthGan(), zhi: bazi.getMonthZhi() },
        day: { gan: bazi.getDayGan(), zhi: bazi.getDayZhi() },
        hour: { gan: bazi.getTimeGan(), zhi: bazi.getTimeZhi() }
    };

    const stats = { '金': 0, '木': 0, '水': 0, '火': 0, '土': 0 };
    const details = [];

    Object.keys(pillars).forEach(key => {
        const p = pillars[key];
        const ganWx = WUXING_MAP[p.gan];
        const zhiWx = WUXING_MAP[p.zhi];
        stats[ganWx]++;
        stats[zhiWx]++;
        details.push({ column: key, gan: p.gan, ganElement: ganWx, zhi: p.zhi, zhiElement: zhiWx });
    });

    const dayMaster = pillars.day.gan;
    const missingElements = Object.keys(stats).filter(e => stats[e] === 0);

    return {
        input: { year, month, day, hour, minute },
        bazi: [
            `${pillars.year.gan}${pillars.year.zhi}`,
            `${pillars.month.gan}${pillars.month.zhi}`,
            `${pillars.day.gan}${pillars.day.zhi}`,
            `${pillars.hour.gan}${pillars.hour.zhi}`
        ],
        dayMaster: { stem: dayMaster, element: WUXING_MAP[dayMaster] },
        wuxingStats: stats,
        missingElements: missingElements,
        details: details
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

        // Bedrock Call
        let baziContext = "";
        try {
            const baziResult = calculateBazi({ year, month, day, hour, minute });
            baziContext = JSON.stringify(baziResult, null, 2);
        } catch (e) {
            baziContext = "User did not provide valid birth data.";
        }

        const inputPayload = {
            input: { text: `User's Bazi Chart/Info: ${baziContext}\n\nUser Question: ${question}` },
            retrieveAndGenerateConfiguration: {
                type: "KNOWLEDGE_BASE",
                knowledgeBaseConfiguration: {
                    knowledgeBaseId: process.env.BEDROCK_KB_ID,
                    modelArn: process.env.BEDROCK_MODEL_ID,
                }
            }
        };

        const command = new RetrieveAndGenerateCommand(inputPayload);
        const response = await bedrockClient.send(command);

        res.json({
            answer: response.output.text,
            citations: response.citations,
            remainingCredits: user.credits,
            isFreeTrialUsed: user.isFreeTrialUsed
        });

    } catch (error) {
        console.error("Error in RAG chat:", error);
        res.status(500).json({ error: error.message });
    }
});

// START SERVER
const start = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            console.log("Starting MongoMemoryServer...");
            const mongod = await MongoMemoryServer.create();
            process.env.MONGODB_URI = mongod.getUri();
            console.log("MongoMemoryServer URI:", process.env.MONGODB_URI);
        }

        await connectDB();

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

        // Start server
        app.listen(port, () => {
            console.log(`Backend server running on port ${port}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};

start();