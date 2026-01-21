const Lib = require('lunar-javascript');
console.log("Exports:", Object.keys(Lib));

// Implement with Manual Map as potential fallback
const GAN = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const ZHI = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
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

try {
    const { Solar } = Lib;
    const solar = Solar.fromYmdHms(1990, 5, 15, 10, 30, 0);
    const lunar = solar.getLunar();
    const eightChar = lunar.getEightChar();

    const bazi = [
        eightChar.getYear(), eightChar.getMonth(), eightChar.getDay(), eightChar.getTime()
    ];
    console.log("Bazi:", bazi);

    // Calculate Stats manually
    const wuxingStats = { "Wood": 0, "Fire": 0, "Earth": 0, "Metal": 0, "Water": 0 };

    // Process each pillar (e.g. "庚午")
    // Note: getYear() returns the Pillar string (Gan+Zhi)
    // Does it? My previous logs said [ '庚午', '辛巳', '庚辰', '辛巳' ]. Yes.

    bazi.forEach(pillar => {
        const ganChar = pillar[0]; // 1st char
        const zhiChar = pillar[1]; // 2nd char

        const wGan = WUXING_GAN[ganChar];
        if (wGan) wuxingStats[wGan]++;

        const wZhi = WUXING_ZHI[zhiChar];
        if (wZhi) wuxingStats[wZhi]++;
    });

    console.log("Stats:", wuxingStats);

    // Day Master
    const dayGanChar = eightChar.getDayGan(); // String
    const dayMaster = {
        stem: dayGanChar, // Need English mapping for frontend?
        // Frontend uses: `result.dayMaster.stem`. 
        // Example: "Ren". Frontend shows in serif font.
        // Wait, if frontend showed "Ren" (English) in my thought, I should check if it needs Translation.
        // My thought was based on my own memory/assumption.
        // Let's check `web/src/app/oracle/page.tsx` display again.
        // <span className="text-2xl font-bold font-serif">{result.dayMaster.stem}</span>
        // If I send "壬", it displays "壬". That's fine for OrientalMeme.
        // But `result.dayMaster.element` is in `text-subtext`. ex: `(Water)`.

        element: WUXING_GAN[dayGanChar]
    };

    console.log("DayMaster:", dayMaster);

} catch (e) {
    console.error(e);
}
