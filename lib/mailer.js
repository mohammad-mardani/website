'use strict';
/**
 * Newsletter mail engine.
 *
 * Design goals from the brief:
 *  - provider-independent  (swap SMTP / API provider without touching app code)
 *  - queued + retried      (never send synchronously inside a web request)
 *  - rate limited          (protects sender reputation)
 *  - recorded              (every attempt, error and provider id is stored)
 *
 * Providers
 *   outbox  — development: writes .html/.txt into data/outbox and marks as sent
 *   resend  — HTTPS API (RESEND_API_KEY)
 *   smtp    — any SMTP relay (SMTP_URL), via the built-in client in lib/smtp.js
 *             (Gmail: smtps://you@gmail.com:app-password@smtp.gmail.com:465)
 */
const fs = require('fs');
const path = require('path');
const config = require('./config');
const smtp = require('./smtp');
const mime = require('./mime');
const { db, nowIso } = require('./db');

/* --------------------------------------------------------------- enqueue API */

function enqueue({ to, subject, html, text, kind = 'transactional', scheduledAt = null, subscriberId = null, postId = null }) {
  const info = db
    .prepare(
      `INSERT INTO email_queue (to_email, subject, html, text, kind, status, scheduled_at, subscriber_id, post_id)
       VALUES (?,?,?,?,?,'queued',COALESCE(?, datetime('now')),?,?)`
    )
    .run(to, subject, html, text || '', kind, scheduledAt, subscriberId, postId);
  return info.lastInsertRowid;
}

/* -------------------------------------------------------------- providers */

async function sendViaOutbox(msg) {
  fs.mkdirSync(config.outboxDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const base = path.join(config.outboxDir, `${stamp}-${msg.id}`);
  fs.writeFileSync(`${base}.html`, msg.html, 'utf8');
  fs.writeFileSync(
    `${base}.eml`,
    [
      `From: ${config.mail.from}`,
      `To: ${msg.to}`,
      `Subject: ${msg.subject}`,
      `Date: ${new Date().toUTCString()}`,
      `X-Queue-Id: ${msg.id}`,
      'MIME-Version: 1.0',
      'Content-Type: text/html; charset=utf-8',
      '',
      msg.html,
    ].join('\r\n'),
    'utf8'
  );
  return { id: `outbox-${msg.id}`, provider: 'outbox' };
}

async function sendViaResend(msg) {
  if (!config.mail.resendKey) throw new Error('RESEND_API_KEY is not configured');
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.mail.resendKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: config.mail.from,
      to: [msg.to],
      reply_to: config.mail.replyTo,
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Resend ${res.status}: ${data.message || 'send failed'}`);
  return { id: data.id || null, provider: 'resend' };
}

async function sendViaSmtp(msg) {
  if (!config.mail.smtpUrl) throw new Error('SMTP_URL is not configured');

  /* Built-in client (lib/smtp.js): no nodemailer, no dependency. */
  const { message, messageId } = mime.build({
    from: config.mail.from,
    to: msg.to,
    subject: msg.subject,
    html: msg.html,
    text: msg.text,
    replyTo: config.mail.replyTo,
    unsubscribeUrl: msg.unsubscribeUrl || `${config.siteUrl}/en/newsletter/unsubscribe/`,
  });

  await smtp.sendMail({
    url: config.mail.smtpUrl,
    from: mime.bareAddress(config.mail.from),
    to: msg.to,
    message,
    name: new URL(config.siteUrl).hostname,
    insecureAuth: config.mail.smtpInsecureAuth,
  });

  return { id: messageId, provider: 'smtp' };
}

function providerFor() {
  switch (config.mail.provider) {
    case 'resend':
      return sendViaResend;
    case 'smtp':
      return sendViaSmtp;
    default:
      return sendViaOutbox;
  }
}

/**
 * Send one message immediately, outside the queue.
 *
 * Used by `tools/mail-test.js` to prove the credentials and the From address
 * work before a newsletter is ever announced. It deliberately writes nothing to
 * email_queue and touches no campaign state.
 */
async function sendNow({ to, subject, html, text }) {
  const transport = providerFor();
  return transport({ id: 'test', to, subject, html, text, unsubscribeUrl: null, subscriber_id: null });
}

/* ------------------------------------------------------------------- worker */

let timer = null;
let running = false;

function sentLastDay() {
  const row = db
    .prepare("SELECT COUNT(*) AS n FROM email_queue WHERE status = 'sent' AND sent_at >= datetime('now','-1 day')")
    .get();
  return row.n;
}

function sentLastMinute() {
  const row = db
    .prepare("SELECT COUNT(*) AS n FROM email_queue WHERE status = 'sent' AND sent_at >= datetime('now','-1 minute')")
    .get();
  return row.n;
}

async function processQueue({ force = false } = {}) {
  if (running) return { skipped: true };
  running = true;
  const transport = providerFor();
  const result = { sent: 0, failed: 0, deferred: 0 };

  try {
    if (!force && sentLastMinute() >= config.mail.ratePerMinute) return { ...result, rateLimited: true };

    /* Daily ceiling: the provider (Gmail especially) counts recipients per
       rolling 24h. Stopping here keeps the account alive; the queue simply
       resumes tomorrow instead of hammering and getting suspended. */
    if (config.mail.dailyCap > 0 && sentLastDay() >= config.mail.dailyCap) {
      return { ...result, dailyCapReached: true, sentToday: sentLastDay(), cap: config.mail.dailyCap };
    }

    const due = db
      .prepare(
        `SELECT * FROM email_queue
          WHERE status = 'queued' AND scheduled_at <= datetime('now')
          ORDER BY scheduled_at ASC LIMIT 20`
      )
      .all();

    for (const msg of due) {
      if (sentLastMinute() >= config.mail.ratePerMinute && !force) {
        result.deferred++;
        continue;
      }
      if (config.mail.dailyCap > 0 && sentLastDay() >= config.mail.dailyCap && !force) {
        result.deferred++;
        continue;
      }
      db.prepare("UPDATE email_queue SET status='sending', attempts = attempts + 1 WHERE id = ?").run(msg.id);
      const sub = msg.subscriber_id ? db.prepare('SELECT token FROM subscribers WHERE id = ?').get(msg.subscriber_id) : null;
      try {
        const out = await transport({
          ...msg,
          to: msg.to_email,
          unsubscribeUrl: sub ? unsubscribeUrl(sub.token, 'en') : null,
        });
        db.prepare(
          "UPDATE email_queue SET status='sent', sent_at=datetime('now'), provider=?, provider_id=?, last_error=NULL WHERE id=?"
        ).run(out.provider, out.id, msg.id);
        result.sent++;
      } catch (err) {
        const attempts = msg.attempts + 1;
        const giveUp = attempts >= msg.max_attempts;
        const backoffMinutes = Math.min(60, Math.pow(2, attempts));
        db.prepare(
          `UPDATE email_queue SET status=?, last_error=?, scheduled_at=datetime('now', ?) WHERE id=?`
        ).run(giveUp ? 'failed' : 'queued', String(err.message || err).slice(0, 500), `+${backoffMinutes} minutes`, msg.id);
        result.failed++;
      }
    }
  } finally {
    running = false;
  }
  return result;
}

function startWorker(intervalMs = 15000) {
  if (timer) clearInterval(timer);
  timer = setInterval(() => {
    processQueue().catch(() => {});
  }, intervalMs);
  timer.unref?.();
  return timer;
}

function stopWorker() {
  if (timer) clearInterval(timer);
  timer = null;
}

/* --------------------------------------------------------------- email views */

function shell({ lang, title, bodyHtml, preheader, footerExtra = '' }) {
  const dir = lang === 'fa' ? 'rtl' : 'ltr';
  const align = lang === 'fa' ? 'right' : 'left';
  const year = new Date().getFullYear();
  const site = config.siteUrl;
  return `<!doctype html>
<html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title></head>
<body style="margin:0;padding:0;background:#eef2f7;font-family:${lang === 'fa' ? "'Vazirmatn',Tahoma" : "-apple-system,'Segoe UI',Roboto,Helvetica,Arial"},sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${preheader || ''}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef2f7;padding:28px 12px">
<tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 12px 32px rgba(9,20,38,.10)">
    <tr><td style="background:linear-gradient(135deg,#071120,#0d3346);padding:26px 30px">
      <a href="${site}/${lang}/" style="text-decoration:none;color:#ffffff;font-size:18px;font-weight:700;letter-spacing:.2px">
        ${lang === 'fa' ? 'محمد مردانی کرانی' : 'Mohammad Mardani Korani'}
      </a>
      <div style="color:#7ff3e0;font-size:12px;margin-top:6px;letter-spacing:.4px">
        ${lang === 'fa' ? 'مهندس برق · مدیر فناوری اطلاعات' : 'Electrical Engineer · IT Manager'}
      </div>
    </td></tr>
    <tr><td style="padding:30px;text-align:${align};color:#14202e;font-size:16px;line-height:1.8">
      ${bodyHtml}
    </td></tr>
    <tr><td style="padding:22px 30px;background:#f6f9fc;border-top:1px solid #e4ebf3;text-align:${align};color:#5b6b7f;font-size:12px;line-height:1.7">
      ${footerExtra}
      <p style="margin:8px 0 0">${lang === 'fa' ? 'این ایمیل را دریافت کردید چون در خبرنامهٔ سایت ثبت‌نام کرده‌اید.' : 'You are receiving this because you subscribed at'} <a href="${site}/${lang}/" style="color:#0f766e">mmardani.ir</a>.</p>
      <p style="margin:6px 0 0">© ${year} ${lang === 'fa' ? 'محمد مردانی کرانی' : 'Mohammad Mardani Korani'} · <a href="${site}/${lang}/newsletter/" style="color:#0f766e">${lang === 'fa' ? 'تنظیمات خبرنامه' : 'Newsletter settings'}</a></p>
    </td></tr>
  </table>
</td></tr></table>
</body></html>`;
}

const btn = (href, label) =>
  `<p style="margin:26px 0"><a href="${href}" style="display:inline-block;background:linear-gradient(135deg,#0d9488,#0284c7);color:#ffffff;text-decoration:none;padding:13px 26px;border-radius:999px;font-weight:600">${label}</a></p>`;

function confirmUrl(token, lang = 'en') {
  return `${config.siteUrl}/${lang}/newsletter/confirm/?token=${token}`;
}
function unsubscribeUrl(token, lang = 'en') {
  return `${config.siteUrl}/${lang}/newsletter/unsubscribe/?token=${token}`;
}

/** Double opt-in confirmation email (transactional, must be sent immediately). */
function confirmationEmail(sub, lang) {
  const url = confirmUrl(sub.token, lang);
  const name = sub.first_name ? `${sub.first_name}` : '';
  const isFa = lang === 'fa';
  const subject = isFa ? 'تأیید عضویت در خبرنامه — محمد مردانی کرانی' : 'Confirm your subscription — Mohammad Mardani Korani';
  const body = isFa
    ? `<p style="margin:0 0 14px">${name ? `${name} عزیز، سلام` : 'سلام'}</p>
       <p style="margin:0 0 14px">ممنون که خواستید در خبرنامه همراه باشید. برای فعال‌سازی عضویت، یک قدم مانده:</p>
       ${btn(url, 'تأیید عضویت')}
       <p style="margin:0 0 10px;color:#3b4a5c;font-size:14px">اگر دکمه کار نکرد، این نشانی را در مرورگر باز کنید:<br><span style="color:#0f766e;word-break:break-all">${url}</span></p>
       <p style="margin:18px 0 0;color:#5b6b7f;font-size:13px">اگر شما این درخواست را نداده‌اید، این ایمیل را نادیده بگیرید؛ نشانی شما ذخیره نمی‌شود.</p>`
    : `<p style="margin:0 0 14px">${name ? `Hi ${name},` : 'Hello,'}</p>
       <p style="margin:0 0 14px">Thanks for wanting to stay in touch. One step left to activate your subscription:</p>
       ${btn(url, 'Confirm subscription')}
       <p style="margin:0 0 10px;color:#3b4a5c;font-size:14px">If the button does not work, open this link:<br><span style="color:#0f766e;word-break:break-all">${url}</span></p>
       <p style="margin:18px 0 0;color:#5b6b7f;font-size:13px">If you did not request this, ignore this email — your address will not be stored.</p>`;
  const text = isFa
    ? `تأیید عضویت در خبرنامه محمد مردانی کرانی\n\nبرای فعال‌سازی، این نشانی را باز کنید:\n${url}\n\nاگر شما درخواست نداده‌اید، این ایمیل را نادیده بگیرید.`
    : `Confirm your subscription to Mohammad Mardani Korani's newsletter\n\nOpen this link to activate:\n${url}\n\nIf you did not request this, ignore this email.`;
  const unsub = `<p style="margin:0 0 6px"><a href="${unsubscribeUrl(sub.token, lang)}" style="color:#0f766e">${isFa ? 'لغو عضویت' : 'Unsubscribe'}</a></p>`;
  return {
    subject,
    html: shell({
      lang,
      title: subject,
      bodyHtml: body,
      preheader: isFa ? 'یک قدم تا فعال‌سازی خبرنامه' : 'One step to activate your subscription',
      footerExtra: unsub,
    }),
    text: `${text}\n\n${isFa ? 'لغو عضویت' : 'Unsubscribe'}: ${unsubscribeUrl(sub.token, lang)}`,
  };
}

function welcomeEmail(sub, lang) {
  const isFa = lang === 'fa';
  const subject = isFa ? 'خوش آمدید — در ارتباط بمانیم' : 'Welcome — let’s stay connected';
  const body = isFa
    ? `<p style="margin:0 0 14px">عضویت شما تأیید شد. خوشحالم که همراه هستید.</p>
       <p style="margin:0 0 14px">هر چند وقت یک‌بار دربارهٔ مهندسی، فناوری، کسب‌وکار، کتاب‌ها و ایده‌هایی که دنبال می‌کنم می‌نویسم. بی‌شلوغی، فقط چیزهایی که ارزش خواندن دارند.</p>
       <p style="margin:0 0 14px">در این فاصله، شاید این‌ها برایتان جالب باشد:</p>
       ${btn(`${config.siteUrl}/fa/blog/`, 'خواندن یادداشت‌ها')}
       <p style="margin:0;color:#5b6b7f;font-size:13px">هر زمان خواستید، از لینک پایین هر ایمیل، عضویت را لغو کنید.</p>`
    : `<p style="margin:0 0 14px">Your subscription is confirmed. Glad to have you here.</p>
       <p style="margin:0 0 14px">Every so often I write about engineering, technology, business, books and the ideas I am exploring. No noise — only things worth sharing.</p>
       <p style="margin:0 0 14px">In the meantime, these might be a good place to start:</p>
       ${btn(`${config.siteUrl}/en/blog/`, 'Read the notes')}
       <p style="margin:0;color:#5b6b7f;font-size:13px">You can unsubscribe any time from the link in every email.</p>`;
  const unsub = `<p style="margin:0 0 6px"><a href="${unsubscribeUrl(sub.token, lang)}" style="color:#0f766e">${isFa ? 'لغو عضویت' : 'Unsubscribe'}</a></p>`;
  return {
    subject,
    html: shell({ lang, title: subject, bodyHtml: body, footerExtra: unsub }),
    text: `${subject}\n\n${isFa ? 'لغو عضویت' : 'Unsubscribe'}: ${unsubscribeUrl(sub.token, lang)}`,
  };
}

function postAnnouncementEmail({ post, lang, excerpt, url, unsubscribe = null }) {
  const isFa = lang === 'fa';
  const subject = isFa ? `یادداشت تازه: ${post.title}` : `New note: ${post.title}`;
  const body = isFa
    ? `<p style="margin:0 0 6px;color:#0f766e;font-size:12px;letter-spacing:.6px">یادداشت تازه</p>
       <h1 style="margin:0 0 12px;font-size:24px;line-height:1.5;color:#0b1622">${post.title}</h1>
       ${post.subtitle ? `<p style="margin:0 0 14px;color:#41556b">${post.subtitle}</p>` : ''}
       <p style="margin:0 0 14px">${excerpt || ''}</p>
       ${btn(url, 'خواندن یادداشت')}
       <p style="margin:0;color:#5b6b7f;font-size:13px">زمان تقریبی مطالعه: ${post.reading_time} دقیقه</p>`
    : `<p style="margin:0 0 6px;color:#0f766e;font-size:12px;letter-spacing:.6px">NEW NOTE</p>
       <h1 style="margin:0 0 12px;font-size:24px;line-height:1.4;color:#0b1622">${post.title}</h1>
       ${post.subtitle ? `<p style="margin:0 0 14px;color:#41556b">${post.subtitle}</p>` : ''}
       <p style="margin:0 0 14px">${excerpt || ''}</p>
       ${btn(url, 'Read the note')}
       <p style="margin:0;color:#5b6b7f;font-size:13px">Reading time: about ${post.reading_time} min</p>`;
  const footerExtra = unsubscribe
    ? `<p style="margin:0 0 6px"><a href="${unsubscribe}" style="color:#0f766e">${isFa ? 'لغو عضویت' : 'Unsubscribe'}</a></p>`
    : '';
  return {
    subject,
    html: shell({ lang, title: subject, bodyHtml: body, preheader: excerpt || '', footerExtra }),
    text: `${subject}\n\n${excerpt || ''}\n\n${url}${unsubscribe ? `\n\n${isFa ? 'لغو عضویت' : 'Unsubscribe'}: ${unsubscribe}` : ''}`,
  };
}

function contactNotificationEmail(msg) {
  const subject = `Contact form: ${msg.subject || 'New message'}`;
  const body = `<p style="margin:0 0 10px"><strong>${msg.name}</strong> &lt;${msg.email}&gt;</p>
    <p style="margin:0 0 10px;color:#41556b">${msg.subject || ''}</p>
    <div style="white-space:pre-wrap;border-inline-start:3px solid #0d9488;padding-inline-start:14px">${String(msg.message).replace(/[<>]/g, '')}</div>
    <p style="margin:18px 0 0;color:#5b6b7f;font-size:12px">Sent from mmardani.ir · lang=${msg.lang || 'n/a'} · ip=${msg.ip || 'n/a'}</p>`;
  return { subject, html: shell({ lang: 'en', title: subject, bodyHtml: body }), text: `${msg.name} <${msg.email}>\n${msg.subject}\n\n${msg.message}` };
}

module.exports = {
  enqueue,
  sendNow,
  processQueue,
  startWorker,
  stopWorker,
  confirmationEmail,
  welcomeEmail,
  postAnnouncementEmail,
  contactNotificationEmail,
  confirmUrl,
  unsubscribeUrl,
  shell,
};
