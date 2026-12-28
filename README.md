<div align="center">

# ChromaCore

**Discord botun için HTML/CSS ile tasarlanmış, yüksek kaliteli kartlar**

[![npm](https://img.shields.io/npm/v/chromacore?color=6366f1)](https://www.npmjs.com/package/chromacore)
[![lisans](https://img.shields.io/badge/lisans-MIT-22c55e)](LICENSE)

[Kurulum](#kurulum) · [Hızlı Başlangıç](#hızlı-başlangıç) · [Kart Türleri](#kart-türleri) · [Özel Tasarım](#özel-tasarım)

</div>

---

ChromaCore, **Puppeteer** ve **EJS** kullanarak hoş geldin, rank ve daha birçok kartı **PNG, JPEG veya WebP** olarak üretir. TypeScript ile yazılmıştır.

## Özellikler

- **9 hazır kart:** Welcome, Rank, Leaderboard, Server Stats, Announcement, Giveaway, Level Up, Ticket ve Moderation
- **Tam özgürlük:** kendi HTML/CSS şablonunla istediğin kartı üret
- **Kişiselleştirme:** koyu/açık tema, özel arka plan, font ve CSS
- **Net çıktı:** 1x, 2x ve 3x çözünürlük
- **Hafif çalışma:** tüm kartlar tek bir Chromium oturumunu paylaşır

## Kurulum

```bash
npm install chromacore
```

Windows'ta yüklü Chrome veya Edge otomatik bulunur. Bulunamazsa Puppeteer'ın indirdiği Chromium kullanılır. Farklı bir tarayıcı için `CHROMACORE_EXECUTABLE_PATH` değişkenini ayarla:

```bash
# Linux / macOS
CHROMACORE_EXECUTABLE_PATH="/usr/bin/chromium" node app.js
```

```powershell
# Windows (PowerShell)
$env:CHROMACORE_EXECUTABLE_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"; node app.js
```

> Varsayılan arka planlar ve fontlar internetten yüklenir.

## Hızlı Başlangıç

```ts
import fs from 'node:fs/promises';
import { generateWelcomeCard, generateRankCard, closeEngine } from 'chromacore';

const avatar = 'https://cdn.discordapp.com/embed/avatars/0.png';

const welcome = await generateWelcomeCard({
    username: 'Furkan',
    avatar,
    memberCount: 1542,
    scaleFactor: 2
});
await fs.writeFile('welcome.png', welcome);

const rank = await generateRankCard({
    username: 'Furkan',
    avatar,
    currentXp: 850,
    requiredXp: 1000,
    level: 15,
    rank: 3,
    accentColor: '#6366f1',
    format: 'jpeg',
    quality: 92
});
await fs.writeFile('rank.jpg', rank);

await closeEngine();
```

Her fonksiyon bir `Buffer` döndürür; discord.js ile doğrudan gönderebilirsin:

```ts
await channel.send({ files: [{ attachment: welcome, name: 'welcome.png' }] });
```

## Ortak Seçenekler

Tüm kartlarda kullanılabilir:

| Seçenek | Tip | Varsayılan | Açıklama |
|---|---|---|---|
| `format` | `'png' \| 'jpeg' \| 'webp'` | `'png'` | Çıktı formatı |
| `quality` | `number` | `90` | JPEG/WebP kalitesi (1-100) |
| `scaleFactor` | `1 \| 2 \| 3` | `1` | Çözünürlük çarpanı |
| `customFontUrl` | `string` | - | Harici font stil dosyası |

Özel şablon dışındaki tüm kartlarda ayrıca:

| Seçenek | Tip | Varsayılan | Açıklama |
|---|---|---|---|
| `theme` | `'dark' \| 'light'` | `'dark'` | Kart teması |
| `backgroundImage` | `string` | Karta özel görsel | Arka plan URL'si |
| `fontFamily` | `string` | `Inter` | CSS font ailesi |
| `customCSS` | `string` | - | Ek CSS kuralları |

`accentColor` (HEX veya RGB/RGBA, varsayılan `#6366f1`) Welcome ve Ticket dışındaki hazır kartlarda kullanılabilir.

## Kart Türleri

**Kalın** yazılan seçenekler zorunludur.

| Fonksiyon | Boyut | Karta özel seçenekler |
|---|---|---|
| `generateWelcomeCard` | 800×300 | **`username`**, **`avatar`**, `title`, `message`, `memberCount` |
| `generateRankCard` | 850×260 | **`username`**, **`avatar`**, **`currentXp`**, **`requiredXp`** (en az 1), **`level`**, `rank`, `status` |
| `generateLeaderboardCard` | 900×520 | **`entries`**, `title` |
| `generateServerStatsCard` | 850×400 | **`serverName`**, **`memberCount`**, **`onlineCount`**, **`channelCount`**, **`roleCount`**, `botCount`, `serverIcon` |
| `generateAnnouncementCard` | 900×500 | **`title`**, **`message`**, `author`, `authorAvatar`, `badge` |
| `generateGiveawayCard` | 900×500 | **`title`**, **`prize`**, `description`, `host`, `hostAvatar`, `winnerCount`, `entrants`, `endsAt` |
| `generateLevelUpCard` | 800×300 | **`username`**, **`avatar`**, **`level`**, `previousLevel`, `message` |
| `generateTicketCard` | 900×450 | **`ticketId`**, **`username`**, **`subject`**, `avatar`, `reason`, `status`, `openedAt`, `staffName` |
| `generateModerationCard` | 900×420 | **`username`**, **`moderator`**, **`action`**, **`reason`**, `avatar`, `duration`, `caseId`, `timestamp` |

- Rank `status`: `online`, `idle`, `dnd`, `offline`
- Ticket `status`: `open`, `pending`, `closed`
- Moderation `action`: `ban`, `kick`, `mute`, `warn`, `timeout`, `unban`

## Örnekler

<details>
<summary><b>Leaderboard</b></summary>

```ts
await generateLeaderboardCard({
    title: 'HAFTANIN LİDERLERİ',
    entries: [
        { username: 'Furkan', avatar: 'https://example.com/a.png', xp: 9800, level: 42 },
        { username: 'Aiko', avatar: 'https://example.com/b.png', xp: 8600, level: 39 }
    ],
    accentColor: '#8b5cf6'
});
```

Varsayılan tasarıma en iyi 5 kişiye kadar liste sığar.
</details>

<details>
<summary><b>Server Stats</b></summary>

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
</details>

<details>
<summary><b>Announcement</b></summary>

```ts
await generateAnnouncementCard({
    title: 'Yeni Bakım',
    message: 'Sunucularımız bugün 22:00\'de yenilenecek.',
    author: 'Furkan',
    badge: 'DUYURU'
});
```
</details>

<details>
<summary><b>Giveaway</b></summary>

```ts
await generateGiveawayCard({
    title: 'ÇEKİLİŞ',
    prize: 'Discord Nitro',
    host: 'Aiko',
    winnerCount: 2,
    entrants: 124,
    endsAt: '31 Aralık'
});
```
</details>

<details>
<summary><b>Level Up</b></summary>

```ts
await generateLevelUpCard({
    username: 'Furkan',
    avatar: 'https://example.com/avatar.png',
    previousLevel: 14,
    level: 15,
    accentColor: '#22c55e'
});
```
</details>

<details>
<summary><b>Ticket</b></summary>

```ts
await generateTicketCard({
    ticketId: 'TCK-1042',
    username: 'Furkan',
    subject: 'Destek Talebi',
    reason: 'Bot kurulumunda yardım gerekiyor.',
    status: 'open',
    staffName: 'Aiko'
});
```
</details>

<details>
<summary><b>Moderation</b></summary>

```ts
await generateModerationCard({
    username: 'Kullanıcı',
    moderator: 'Furkan',
    action: 'timeout',
    reason: 'Kurallara aykırı davranış',
    duration: '24 saat',
    caseId: 42
});
```
</details>

## Özel Tasarım

### Hazır kartı CSS ile değiştir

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

> `.glass-card` Welcome ve Rank kartlarında bulunur; diğer hazır kartlarda ana kutu `.card` sınıfıdır.

### Kendi şablonunu kullan

```ts
await generateCustomTemplate({
    html: '<main><h1>Özel Kart</h1></main>',
    css: 'main { font: 900 60px sans-serif; color: white; padding: 80px; }',
    width: 900,
    height: 500,
    backgroundColor: '#111827'
});
```

`width` ve `height` 200 ile 3840 arasında tam sayı olmalıdır.

> **Güvenlik:** `html`, `css` ve `customCSS` filtrelenmeden işlenir. Bu alanlara Discord kullanıcılarından gelen metni doğrudan koyma.

## Motoru Kapatma

Chromium ilk kartta başlar ve açık kalır. Bot kapanırken kapat:

```ts
process.on('SIGINT', async () => {
    await closeEngine();
    process.exit(0);
});
```

## Hata Yönetimi

Geçersiz değerlerde `TypeError` veya `RangeError`, çizim sırasındaki sorunlarda şablon adını içeren `ChromaCore Error` fırlatılır.

```ts
try {
    const card = await generateRankCard(options);
} catch (error) {
    console.error(error);
}
```

## Geliştirme

```bash
npm install
npm run build
```

Çıktı `dist/` klasörüne yazılır, şablonlar otomatik kopyalanır.

## Lisans

[MIT](LICENSE) © Furkan Gören
