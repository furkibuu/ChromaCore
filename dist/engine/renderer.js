"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateWelcomeCard = generateWelcomeCard;
exports.generateRankCard = generateRankCard;
exports.closeEngine = closeEngine;
const puppeteer_1 = __importDefault(require("puppeteer"));
const ejs_1 = __importDefault(require("ejs"));
const path_1 = __importDefault(require("path"));
let browserInstance = null;
async function getBrowser() {
    if (!browserInstance) {
        browserInstance = await puppeteer_1.default.launch({
            headless: true,
            channel: 'chrome',
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-gpu',
                '--no-first-run',
                '--no-zygote',
                '--single-process'
            ]
        });
    }
    return browserInstance;
}
async function renderTemplate(templateName, data, width, height) {
    let page = null;
    try {
        const templatePath = path_1.default.join(__dirname, `../templates/${templateName}/index.ejs`);
        const html = await ejs_1.default.renderFile(templatePath, data);
        const browser = await getBrowser();
        page = await browser.newPage();
        await page.setViewport({ width, height });
        await page.setContent(html, { waitUntil: 'networkidle0', timeout: 15000 });
        const buffer = await page.screenshot({ type: 'png', omitBackground: true });
        return buffer;
    }
    catch (error) {
        throw new Error(`ChromaCore Error [${templateName}]: ${error}`);
    }
    finally {
        if (page)
            await page.close();
    }
}
async function generateWelcomeCard(options) {
    const data = {
        username: options.username,
        avatar: options.avatar,
        title: options.title || "HOŞ GELDİN",
        message: options.message || (options.memberCount ? `Seninle birlikte ${options.memberCount}. kişiyiz!` : "Sunucumuza katıldın!"),
        theme: options.theme || "dark",
        backgroundImage: options.backgroundImage || "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=800&auto=format&fit=crop",
        customCSS: options.customCSS,
        customFontUrl: options.customFontUrl,
        fontFamily: options.fontFamily
    };
    return renderTemplate('welcome', data, 800, 300);
}
async function generateRankCard(options) {
    const rawProgress = Math.round((options.currentXp / options.requiredXp) * 100);
    const progress = Math.min(Math.max(rawProgress, 0), 100);
    const data = {
        username: options.username,
        avatar: options.avatar,
        currentXp: options.currentXp,
        requiredXp: options.requiredXp,
        level: options.level,
        rank: options.rank,
        status: options.status || 'online',
        progress: progress,
        theme: options.theme || 'dark',
        accentColor: options.accentColor || '#6366f1',
        backgroundImage: options.backgroundImage || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=850&auto=format&fit=crop",
        customCSS: options.customCSS,
        customFontUrl: options.customFontUrl,
        fontFamily: options.fontFamily
    };
    return renderTemplate('rank', data, 850, 260);
}
async function closeEngine() {
    if (browserInstance) {
        await browserInstance.close();
        browserInstance = null;
    }
}
