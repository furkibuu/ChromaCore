# ChromaCore

Discord botlari icin HTML/CSS tabanli, modern ve yuksek kaliteli kart ureten TypeScript kutuphanesi. ChromaCore Puppeteer ve EJS kullanarak Welcome ve Rank kartlarini PNG, JPEG veya WebP olarak olusturur.

## Ozellikler

- Welcome ve Rank kartlari
- Leaderboard, Server Stats, Announcement ve Giveaway kartlari
- Level Up, Ticket ve Moderation kartlari
- Full custom HTML/CSS template destegi
- Dark ve Light tema
- PNG, JPEG ve WebP cikti
- 1x, 2x ve 3x resolution scale
- Durum gostergesi ve XP ilerleme cubugu
- Google Fonts veya ozel font destegi
- Ozel arka plan ve custom CSS
- Ortak Chromium oturumuyla dusuk isletim maliyeti
- TypeScript API ve calisma zamani dogrulamasi

## Kurulum

```bash
npm install chromacore
```

ChromaCore Chrome/Chromium arar. Ortamda uygun bir tarayici yoksa Puppeteer'nin indirildigi Chromium kullanilir.

Belirli bir Chromium/Chrome binary'si kullanmak icin:

```bash
CHROMACORE_EXECUTABLE_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe" node app.js
```

## Hizli Baslangic

```ts
import fs from 'node:fs/promises';
import {
    generateWelcomeCard,
    generateRankCard,
    closeEngine
} from 'chromacore';

const welcome = await generateWelcomeCard({
    username: 'Furkan',
    avatar: 'https://cdn.discordapp.com/embed/avatars/0.png',
    title: 'SUNUCUYA HOS GELDIN',
    message: 'Macera burada basliyor.',
    memberCount: 1542,
    theme: 'dark',
    backgroundImage: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809',
    format: 'png',
    scaleFactor: 2
});

await fs.writeFile('welcome.png', welcome);

const rank = await generateRankCard({
    username: 'Furkan',
    avatar: 'https://cdn.discordapp.com/embed/avatars/0.png',
    currentXp: 850,
    requiredXp: 1000,
    level: 15,
    rank: 3,
    status: 'online',
    theme: 'dark',
    accentColor: '#6366f1',
    format: 'jpeg',
    quality: 92
});

await fs.writeFile('rank.jpg', rank);
await closeEngine();
```

## WelcomeCardOptions

| Parametre | Tip | Varsayilan | Aciklama |
|---|---|---|---|
| `username` | `string` | - | Zorunlu kullanici adi |
| `avatar` | `string` | - | Zorunlu avatar URL'si |
| `title` | `string` | `HOS GELDIN` | Kart ust basligi |
| `message` | `string` | Dinamik mesaj | Kart alt metni |
| `memberCount` | `number` | - | Uyelik sayisi |
| `theme` | `dark \| light` | `dark` | Kart temasi |
| `backgroundImage` | `string` | Yerel varsayilan resim | Arka plan URL'si |
| `customCSS` | `string` | - | Karteki secicilere uygulanacak CSS |
| `customFontUrl` | `string` | - | Harici font stil URL'si |
| `fontFamily` | `string` | `Inter` | CSS font ailesi |
| `format` | `png \| jpeg \| webp` | `png` | Cikti format |
| `quality` | `number` | `90` | JPEG/WebP kalitesi, 1-100 |
| `scaleFactor` | `number` | `1` | 1, 2 veya 3 |

## RankCardOptions

Welcome seceneklerinin tamamina ek olarak:

| Parametre | Tip | Varsayilan | Aciklama |
|---|---|---|---|
| `currentXp` | `number` | - | Zorunlu mevcut XP |
| `requiredXp` | `number` | - | Zorunlu hedef XP; 0 olamaz |
| `level` | `number` | - | Zorunlu seviye |
| `rank` | `number` | - | Sunucu siralamasi |
| `status` | `online \| idle \| dnd \| offline` | `online` | Durum noktasi |
| `accentColor` | `string` | `#6366f1` | HEX veya RGB/RGBA vurgu rengi |

## Ozel Tasarim

```ts
await generateWelcomeCard({
    username: 'Anime Sever',
    avatar: 'https://example.com/avatar.png',
    customFontUrl: 'https://fonts.googleapis.com/css2?family=Oswald:wght@700&display=swap',
    fontFamily: "'Oswald', sans-serif",
    customCSS: `
        .glass-card {
            border: 2px solid #ff0055 !important;
            box-shadow: 0 0 35px rgba(255, 0, 85, 0.45) !important;
        }
        .username { color: #ff0055 !important; }
    `
});
```

## Ek Kart Modulleri

### Leaderboard

```ts
await generateLeaderboardCard({
    title: 'HAFTANIN LIDERLERI',
    entries: [
        { username: 'Furkan', avatar: 'https://example.com/a.png', xp: 9800, level: 42 },
        { username: 'Aiko', avatar: 'https://example.com/b.png', xp: 8600, level: 39 }
    ],
    accentColor: '#8b5cf6'
});
```

### Server Stats

```ts
await generateServerStatsCard({
    serverName: 'Aiko Development',
    memberCount: 1542,
    onlineCount: 328,
    channelCount: 46,
    roleCount: 18,
    botCount: 5
});
```

### Announcement

```ts
await generateAnnouncementCard({
    title: 'Yeni Bakim',
    message: 'Sunucularimiz bugun 22:00 saatinde yenilenecek.',
    author: 'Furkan',
    badge: 'DUYURU'
});
```

### Giveaway

```ts
await generateGiveawayCard({
    title: 'CEKILIS',
    prize: 'Discord Nitro',
    host: 'Aiko',
    winnerCount: 2,
    entrants: 124,
    endsAt: '31 Aralik'
});
```

### Level Up

```ts
await generateLevelUpCard({
    username: 'Furkan',
    avatar: 'https://example.com/avatar.png',
    previousLevel: 14,
    level: 15,
    accentColor: '#22c55e'
});
```

### Ticket

```ts
await generateTicketCard({
    ticketId: 'TCK-1042',
    username: 'Furkan',
    subject: 'Destek Talebi',
    reason: 'Bot kurulumunda yardim gerekiyor.',
    status: 'open',
    staffName: 'Aiko'
});
```

### Moderation

```ts
await generateModerationCard({
    username: 'Kullanici',
    moderator: 'Furkan',
    action: 'timeout',
    reason: 'Kurallara aykiri davranis',
    duration: '24 saat',
    caseId: 42
});
```

### Custom HTML Template

```ts
await generateCustomTemplate({
    html: '<main><h1>Ozel Kart</h1></main>',
    css: 'main { font: 900 60px Inter; color: white; padding: 80px; }',
    width: 900,
    height: 500,
    format: 'png'
});
```

## Motor Yasam Dongusu

Chromium ilk kart olusturma isteginde baslatilir ve tum kartlar tarafindan ortak kullanilir. Kapanis:

```ts
await closeEngine();
```

Discord botunda `process.on('SIGINT'...)`, `SIGTERM` veya shutdown akisinin sonunda bu fonksiyonun cagrilmasi onerilir.

## Hata Yonetimi

Gecersiz zorunlu alanlar, XP degerleri, format ve quality secenekleri icin acik `TypeError`/`RangeError` hatasi doner. Render hatalari template adini iceren bir `ChromaCore Error` ile sarilir.

```ts
try {
    const card = await generateRankCard(options);
} catch (error) {
    console.error(error);
}
```

## Gelistirme

```bash
npm install
npm run build
```

Derleme sonucu `dist/` klasorune cikar. Template dosyalari derleme sonunda otomatik olarak kopyalanir.

## Lisans

MIT License. Ayrintilar icin [LICENSE](LICENSE) dosyasina bakin.
