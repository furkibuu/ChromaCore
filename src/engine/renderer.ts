import puppeteer, { Browser, Page } from 'puppeteer';
import ejs from 'ejs';
import path from 'path';

export interface WelcomeCardOptions {
    username: string;
    avatar: string;
    title?: string;
    message?: string;
    memberCount?: number;   
    theme?: 'dark' | 'light';
    backgroundImage?: string;
    customCSS?: string;
    customFontUrl?: string;
    fontFamily?: string;
}

export interface RankCardOptions {
    username: string;
    avatar: string;
    currentXp: number;
    requiredXp: number;
    level: number;
    rank?: number;
    status?: 'online' | 'idle' | 'dnd' | 'offline';
    theme?: 'dark' | 'light';
    accentColor?: string;
    backgroundImage?: string;
    customCSS?: string;
    customFontUrl?: string;
    fontFamily?: string;
}

let browserInstance: Browser | null = null;

async function getBrowser(): Promise<Browser> {
    if (!browserInstance) {
        browserInstance = await puppeteer.launch({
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

async function renderTemplate(templateName: string, data: any, width: number, height: number): Promise<Buffer> {
    let page: Page | null = null;
    try {
        const templatePath = path.join(__dirname, `../templates/${templateName}/index.ejs`);
        const html = await ejs.renderFile(templatePath, data);

        const browser = await getBrowser();
        page = await browser.newPage();
        
        await page.setViewport({ width, height });
        await page.setContent(html, { waitUntil: 'networkidle0', timeout: 15000 });
        
        const buffer = await page.screenshot({ type: 'png', omitBackground: true });
        return buffer as Buffer;
    } catch (error) {
        throw new Error(`ChromaCore Error [${templateName}]: ${error}`);
    } finally {
        if (page) await page.close();
    }
}

export async function generateWelcomeCard(options: WelcomeCardOptions): Promise<Buffer> {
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

export async function generateRankCard(options: RankCardOptions): Promise<Buffer> {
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

export async function closeEngine(): Promise<void> {
    if (browserInstance) {
        await browserInstance.close();
        browserInstance = null;
    }
}