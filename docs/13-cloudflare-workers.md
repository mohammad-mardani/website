# دیپلوی روی Cloudflare Workers + D1

فایل‌های آمادهٔ دیپلوی روی کلادفلر ورکر اضافه شدند:
- `wrangler.toml` (تنظیمات Worker + Static Assets + D1 + `nodejs_compat`)
- `worker.js` (نقطهٔ ورود Worker برای SSR، APIهای `/api/subscribe` و `/api/contact`، `/healthz`، `sitemap.xml`، `robots.txt` و فایل‌های استاتیک)
- `deploy/d1-schema.sql` (اسکیمای دیتابیس Cloudflare D1)

## مراحل دیپلوی با Wrangler

۱. نصب و لاگین در Wrangler:
```bash
npm install -g wrangler
wrangler login
```

۲. ساخت دیتابیس D1 و اجرای اسکیما:
```bash
wrangler d1 create mmardani-db
# مقدار database_id خروجی را داخل wrangler.toml جایگزین REPLACE_WITH_YOUR_D1_DATABASE_ID کنید
wrangler d1 execute mmardani-db --remote --file=./deploy/d1-schema.sql
```

۳. دیپلوی نهایی:
```bash
wrangler deploy
```

۴. اتصال دامنهٔ `mmardani.ir` در پنل کلادفلر:
- در بخش **Workers & Pages → mmardani → Settings → Domains & Routes** دامنهٔ `mmardani.ir` و `www.mmardani.ir` را اضافه کنید.
