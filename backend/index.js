const express = require('express');
const cors = require('cors');
const { Solar } = require('lunar-javascript');

const app = express();
const port = process.env.PORT || 3001;

// Enable CORS for all routes
app.use(cors());
// Parse JSON bodies
app.use(express.json());

// --- 五行對照字典 ---
const WUXING_MAP = {
    '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土', '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水',
    '寅': '木', '卯': '木', '巳': '火', '午': '火', '辰': '土', '戌': '土', '丑': '土', '未': '土', '申': '金', '酉': '金', '亥': '水', '子': '水'
};

// API Endpoint
app.post('/api/bazi', (req, res) => {
    try {
        const { year, month, day, hour, minute } = req.body;

        if (!year || !month || !day) {
            return res.status(400).json({ error: "缺少必要的日期參數" });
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

        // 回傳結果
        res.json({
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
        });

    } catch (error) {
        console.error("Error calculating Bazi:", error);
        res.status(500).json({ error: error.message });
    }
});

// Start server
app.listen(port, () => {
    console.log(`Backend server running on port ${port}`);
});