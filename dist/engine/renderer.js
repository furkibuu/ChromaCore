"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateWelcomeCard = generateWelcomeCard;
exports.generateRankCard = generateRankCard;
exports.generateLeaderboardCard = generateLeaderboardCard;
exports.generateServerStatsCard = generateServerStatsCard;
exports.generateAnnouncementCard = generateAnnouncementCard;
exports.generateGiveawayCard = generateGiveawayCard;
exports.generateLevelUpCard = generateLevelUpCard;
exports.generateTicketCard = generateTicketCard;
exports.generateModerationCard = generateModerationCard;
exports.generateCustomTemplate = generateCustomTemplate;
exports.closeEngine = closeEngine;
const puppeteer_1 = __importDefault(require("puppeteer"));
const ejs_1 = __importDefault(require("ejs"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
let browserInstance = null;
let browserPromise = null;
function assertFiniteNumber(value, name, minimum = 0) {
    if (!Number.isFinite(value) || value < minimum) {
        throw new TypeError(`${name} sonlu bir sayı ve en az ${minimum} olmalıdır.`);
    }
}
function assertRequiredString(value, name) {
    if (typeof value !== 'string' || !value.trim()) {
        throw new TypeError(`${name} boş olmayan bir metin olmalıdır.`);
    }
}
function normalizeColor(value) {
    const color = (value || '#6366f1').trim();
    if (!/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(color) && !/^rgba?\(.+\)$/i.test(color)) {
        throw new TypeError('accentColor geçerli bir HEX veya RGB/RGBA değeri olmalıdır.');
    }
    return color;
}
function validateRenderOptions(options) {
    if (options.format && !['png', 'jpeg', 'webp'].includes(options.format)) {
        throw new TypeError('format png, jpeg veya webp olmalıdır.');
    }
    if (options.quality !== undefined) {
        assertFiniteNumber(options.quality, 'quality', 1);
        if (options.quality > 100) {
            throw new RangeError('quality 1 ile 100 arasında olmalıdır.');
        }
    }
    if (options.scaleFactor !== undefined) {
        assertFiniteNumber(options.scaleFactor, 'scaleFactor', 1);
        if (!Number.isInteger(options.scaleFactor) || options.scaleFactor > 3) {
            throw new RangeError('scaleFactor 1, 2 veya 3 olmalıdır.');
        }
    }
}
function validateDimensions(width, height) {
    for (const [value, name] of [[width, 'width'], [height, 'height']]) {
        assertFiniteNumber(value, name, 200);
        if (!Number.isInteger(value) || value > 3840) {
            throw new RangeError(`${name} 200 ile 3840 arasında bir tam sayı olmalıdır.`);
        }
    }
}
async function getBrowser() {
    if (browserInstance?.connected)
        return browserInstance;
    if (!browserPromise) {
        const executablePath = process.env.CHROMACORE_EXECUTABLE_PATH
            || [
                process.env.PROGRAMFILES && path_1.default.join(process.env.PROGRAMFILES, 'Google', 'Chrome', 'Application', 'chrome.exe'),
                process.env['PROGRAMFILES(X86)'] && path_1.default.join(process.env['PROGRAMFILES(X86)'], 'Google', 'Chrome', 'Application', 'chrome.exe'),
                process.env.LOCALAPPDATA && path_1.default.join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe'),
                process.env['PROGRAMFILES'] && path_1.default.join(process.env['PROGRAMFILES'], 'Microsoft', 'Edge', 'Application', 'msedge.exe')
            ].find(candidate => candidate && fs_1.default.existsSync(candidate));
        browserPromise = puppeteer_1.default.launch({
            headless: true,
            ...(executablePath ? { executablePath } : {}),
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-gpu',
                '--no-first-run'
            ]
        }).then(browser => {
            browserInstance = browser;
            browserPromise = null;
            browser.once('disconnected', () => {
                if (browserInstance === browser)
                    browserInstance = null;
            });
            return browser;
        }).catch(error => {
            browserPromise = null;
            throw new Error(`ChromaCore Chromium başlatılamadı: ${error instanceof Error ? error.message : String(error)}`);
        });
    }
    return browserPromise;
}
async function renderTemplate(templateName, data, width, height) {
    let page = null;
    try {
        const templatePath = path_1.default.join(__dirname, `../templates/${templateName}/index.ejs`);
        const html = await ejs_1.default.renderFile(templatePath, data);
        const browser = await getBrowser();
        page = await browser.newPage();
        await page.setViewport({
            width,
            height,
            deviceScaleFactor: data.scaleFactor || 1
        });
        await page.setContent(html, { waitUntil: 'load', timeout: 15000 });
        await page.waitForNetworkIdle({ idleTime: 500, timeout: 5000 }).catch(() => undefined);
        await page.evaluate(() => document.fonts?.ready);
        const buffer = await page.screenshot({
            type: data.format,
            quality: data.format === 'png' ? undefined : data.quality,
            omitBackground: data.format === 'png'
        });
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
    assertRequiredString(options.username, 'username');
    assertRequiredString(options.avatar, 'avatar');
    validateRenderOptions(options);
    if (options.memberCount !== undefined)
        assertFiniteNumber(options.memberCount, 'memberCount');
    const data = {
        username: options.username,
        avatar: options.avatar,
        title: options.title || "HOŞ GELDİN",
        message: options.message || (options.memberCount ? `Seninle birlikte ${options.memberCount}. kişiyiz!` : "Sunucumuza katıldın!"),
        theme: options.theme || "dark",
        backgroundImage: options.backgroundImage || "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=800&auto=format&fit=crop",
        customCSS: options.customCSS,
        customFontUrl: options.customFontUrl,
        fontFamily: options.fontFamily,
        format: options.format || 'png',
        quality: options.quality || 90,
        scaleFactor: options.scaleFactor || 1
    };
    return renderTemplate('welcome', data, 800, 300);
}
async function generateRankCard(options) {
    assertRequiredString(options.username, 'username');
    assertRequiredString(options.avatar, 'avatar');
    assertFiniteNumber(options.currentXp, 'currentXp');
    assertFiniteNumber(options.requiredXp, 'requiredXp', 1);
    assertFiniteNumber(options.level, 'level');
    validateRenderOptions(options);
    if (options.rank !== undefined)
        assertFiniteNumber(options.rank, 'rank');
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
        accentColor: normalizeColor(options.accentColor),
        backgroundImage: options.backgroundImage || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=850&auto=format&fit=crop",
        customCSS: options.customCSS,
        customFontUrl: options.customFontUrl,
        fontFamily: options.fontFamily,
        format: options.format || 'png',
        quality: options.quality || 90,
        scaleFactor: options.scaleFactor || 1
    };
    return renderTemplate('rank', data, 850, 260);
}
async function generateLeaderboardCard(options) {
    validateRenderOptions(options);
    if (!Array.isArray(options.entries) || options.entries.length === 0) {
        throw new TypeError('entries en az bir kullanıcı içermelidir.');
    }
    const entries = options.entries.slice(0, 10).map((entry, index) => {
        assertRequiredString(entry.username, `entries[${index}].username`);
        assertRequiredString(entry.avatar, `entries[${index}].avatar`);
        assertFiniteNumber(entry.xp, `entries[${index}].xp`);
        if (entry.level !== undefined)
            assertFiniteNumber(entry.level, `entries[${index}].level`);
        return entry;
    });
    return renderTemplate('leaderboard', {
        title: options.title || 'LIDERLIK TABLOSU',
        entries,
        theme: options.theme || 'dark',
        accentColor: normalizeColor(options.accentColor),
        backgroundImage: options.backgroundImage || 'https://images.unsplash.com/photo-1557683316-973673baf926',
        customCSS: options.customCSS || '',
        customFontUrl: options.customFontUrl || '',
        fontFamily: options.fontFamily || '',
        format: options.format || 'png',
        quality: options.quality || 90,
        scaleFactor: options.scaleFactor || 1
    }, 900, 520);
}
async function generateServerStatsCard(options) {
    assertRequiredString(options.serverName, 'serverName');
    validateRenderOptions(options);
    for (const [value, name] of [
        [options.memberCount, 'memberCount'],
        [options.onlineCount, 'onlineCount'],
        [options.channelCount, 'channelCount'],
        [options.roleCount, 'roleCount']
    ])
        assertFiniteNumber(value, name);
    if (options.botCount !== undefined)
        assertFiniteNumber(options.botCount, 'botCount');
    return renderTemplate('server-stats', {
        ...options,
        serverIcon: options.serverIcon || '',
        botCount: options.botCount || 0,
        theme: options.theme || 'dark',
        accentColor: normalizeColor(options.accentColor),
        backgroundImage: options.backgroundImage || 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31',
        customCSS: options.customCSS || '',
        customFontUrl: options.customFontUrl || '',
        fontFamily: options.fontFamily || '',
        format: options.format || 'png',
        quality: options.quality || 90,
        scaleFactor: options.scaleFactor || 1
    }, 850, 400);
}
async function generateAnnouncementCard(options) {
    assertRequiredString(options.title, 'title');
    assertRequiredString(options.message, 'message');
    validateRenderOptions(options);
    return renderTemplate('announcement', {
        ...options,
        badge: options.badge || 'DUYURU',
        author: options.author || '',
        authorAvatar: options.authorAvatar || '',
        theme: options.theme || 'dark',
        accentColor: normalizeColor(options.accentColor),
        backgroundImage: options.backgroundImage || 'https://images.unsplash.com/photo-1557682250-33bd709cbe85',
        customCSS: options.customCSS || '',
        customFontUrl: options.customFontUrl || '',
        fontFamily: options.fontFamily || '',
        format: options.format || 'png',
        quality: options.quality || 90,
        scaleFactor: options.scaleFactor || 1
    }, 900, 500);
}
async function generateGiveawayCard(options) {
    assertRequiredString(options.title, 'title');
    assertRequiredString(options.prize, 'prize');
    validateRenderOptions(options);
    if (options.winnerCount !== undefined)
        assertFiniteNumber(options.winnerCount, 'winnerCount');
    if (options.entrants !== undefined)
        assertFiniteNumber(options.entrants, 'entrants');
    return renderTemplate('giveaway', {
        ...options,
        winnerCount: options.winnerCount || 1,
        entrants: options.entrants || 0,
        description: options.description || '',
        host: options.host || '',
        hostAvatar: options.hostAvatar || '',
        endsAt: options.endsAt || '',
        theme: options.theme || 'dark',
        accentColor: normalizeColor(options.accentColor),
        backgroundImage: options.backgroundImage || 'https://images.unsplash.com/photo-1513151233558-d860c5398176',
        customCSS: options.customCSS || '',
        customFontUrl: options.customFontUrl || '',
        fontFamily: options.fontFamily || '',
        format: options.format || 'png',
        quality: options.quality || 90,
        scaleFactor: options.scaleFactor || 1
    }, 900, 500);
}
async function generateLevelUpCard(options) {
    assertRequiredString(options.username, 'username');
    assertRequiredString(options.avatar, 'avatar');
    assertFiniteNumber(options.level, 'level');
    validateRenderOptions(options);
    if (options.previousLevel !== undefined)
        assertFiniteNumber(options.previousLevel, 'previousLevel');
    return renderTemplate('level-up', {
        ...options,
        message: options.message || 'Yeni bir seviyeye ulaştın!',
        previousLevel: options.previousLevel,
        theme: options.theme || 'dark',
        accentColor: normalizeColor(options.accentColor),
        backgroundImage: options.backgroundImage || 'https://images.unsplash.com/photo-1519608487953-e999c86e7455',
        customCSS: options.customCSS || '',
        customFontUrl: options.customFontUrl || '',
        fontFamily: options.fontFamily || '',
        format: options.format || 'png',
        quality: options.quality || 90,
        scaleFactor: options.scaleFactor || 1
    }, 800, 300);
}
async function generateTicketCard(options) {
    assertRequiredString(options.subject, 'subject');
    assertRequiredString(options.username, 'username');
    validateRenderOptions(options);
    return renderTemplate('ticket', {
        ...options,
        status: options.status || 'open',
        reason: options.reason || 'Detay belirtilmedi',
        openedAt: options.openedAt || 'Şimdi',
        avatar: options.avatar || '',
        staffName: options.staffName || '',
        theme: options.theme || 'dark',
        accentColor: normalizeColor(options.accentColor),
        backgroundImage: options.backgroundImage || 'https://images.unsplash.com/photo-1557683311-eac922347aa1',
        customCSS: options.customCSS || '',
        customFontUrl: options.customFontUrl || '',
        fontFamily: options.fontFamily || '',
        format: options.format || 'png',
        quality: options.quality || 90,
        scaleFactor: options.scaleFactor || 1
    }, 900, 450);
}
async function generateModerationCard(options) {
    assertRequiredString(options.username, 'username');
    assertRequiredString(options.moderator, 'moderator');
    assertRequiredString(options.reason, 'reason');
    validateRenderOptions(options);
    const actions = ['ban', 'kick', 'mute', 'warn', 'timeout', 'unban'];
    if (!actions.includes(options.action))
        throw new TypeError('Geçersiz moderation action değeri.');
    return renderTemplate('moderation', {
        ...options,
        timestamp: options.timestamp || new Date().toLocaleString('tr-TR'),
        avatar: options.avatar || '',
        duration: options.duration || '',
        caseId: options.caseId,
        theme: options.theme || 'dark',
        accentColor: normalizeColor(options.accentColor),
        backgroundImage: options.backgroundImage || 'https://images.unsplash.com/photo-1519608487953-e999c86e7455',
        customCSS: options.customCSS || '',
        customFontUrl: options.customFontUrl || '',
        fontFamily: options.fontFamily || '',
        format: options.format || 'png',
        quality: options.quality || 90,
        scaleFactor: options.scaleFactor || 1
    }, 900, 420);
}
async function generateCustomTemplate(options) {
    assertRequiredString(options.html, 'html');
    validateRenderOptions(options);
    validateDimensions(options.width, options.height);
    return renderTemplate('custom', {
        html: options.html,
        css: options.css || '',
        backgroundColor: options.backgroundColor || '#111827',
        customFontUrl: options.customFontUrl,
        format: options.format || 'png',
        quality: options.quality || 90,
        scaleFactor: options.scaleFactor || 1
    }, options.width, options.height);
}
async function closeEngine() {
    if (browserInstance) {
        await browserInstance.close();
        browserInstance = null;
    }
}
