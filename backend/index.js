require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Solar } = require('lunar-javascript');
const { BedrockAgentRuntimeClient, RetrieveAndGenerateCommand } = require("@aws-sdk/client-bedrock-agent-runtime");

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

// Enable CORS for all routes
app.use(cors());
// Parse JSON bodies
app.use(express.json());

// --- 五行對照字典 ---
const WUXING_MAP = {
    '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土', '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水',
    '寅': '木', '卯': '木', '巳': '火', '午': '火', '辰': '土', '戌': '土', '丑': '土', '未': '土', '申': '金', '酉': '金', '亥': '水', '子': '水'
};

/**
 * Calculates Bazi chart from date/time
 */
function calculateBazi(params) {
    const { year, month, day, hour, minute } = params;

    if (!year || !month || !day) {
        throw new Error("缺少必要的日期參數");
    }

    // 核心計算
    const solar = Solar.fromYmdHms(year, month, day, hour || 0, minute || 0, 0);
    const lunar = solar.getLunar();
    const bazi = lunar.getEightChar();
    bazi.setSect(2); // 設定流派 (晚子時算隔天)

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

// API Endpoint: Get Bazi Chart
app.post('/api/bazi', (req, res) => {
    try {
        const result = calculateBazi(req.body);
        res.json(result);
    } catch (error) {
        if (error.message === "缺少必要的日期參數") {
            return res.status(400).json({ error: error.message });
        }
        console.error("Error calculating Bazi:", error);
        res.status(500).json({ error: error.message });
    }
});

// API Endpoint: RAG Chat
app.post('/api/chat', async (req, res) => {
    try {
        const { year, month, day, hour, minute, question } = req.body;

        if (!question) {
            return res.status(400).json({ error: "Missing question" });
        }

        // Calculate Bazi context
        let baziContext = "";
        try {
            const baziResult = calculateBazi({ year, month, day, hour, minute });
            baziContext = JSON.stringify(baziResult, null, 2);
        } catch (e) {
            console.warn("Bazi calculation failed/skipped:", e.message);
            baziContext = "User did not provide valid birth data for Bazi calculation.";
        }

        const inputPayload = {
            input: {
                text: `User's Bazi Chart/Info: ${baziContext}\n\nUser Question: ${question}`
            },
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
            // sessionId: response.sessionId // Optional: keep session for follow-up
        });

    } catch (error) {
        console.error("Error in RAG chat:", error);
        res.status(500).json({ error: error.message });
    }
});

// Start server
app.listen(port, () => {
    console.log(`Backend server running on port ${port}`);
});