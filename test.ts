import { generateWelcomeCard, generateRankCard, closeEngine } from './src/engine/renderer';
import fs from 'fs';

async function runTests() {
    console.log("🎨 ChromaCore Testleri Başlatılıyor...");

    try {
        // 1. Hoş geldin kartı testi
        const welcomeBuffer = await generateWelcomeCard({
            username: "Geliştirici",
            avatar: "https://i.imgur.com/V4RclNb.png",
            memberCount: 1234
        });
        fs.writeFileSync('welcome-test.png', welcomeBuffer);
        console.log("✅ 'welcome-test.png' oluşturuldu!");

        // 2. Rank kartı testi
        const rankBuffer = await generateRankCard({
            username: "Geliştirici",
            avatar: "https://i.imgur.com/V4RclNb.png",
            currentXp: 750,
            requiredXp: 1000,
            level: 14,
            rank: 3,
            status: 'online',
            accentColor: '#38bdf8' // Açık mavi neon tonu
        });
        fs.writeFileSync('rank-test.png', rankBuffer);
        console.log("✅ 'rank-test.png' oluşturuldu!");

    } catch (error) {
        console.error("Test hatası:", error);
    } finally {
        await closeEngine();
    }
}

runTests();