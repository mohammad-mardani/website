'use strict';
/**
 * Build an RFC 5322 message the boring, correct way.
 *
 * Three things go wrong in hand-built email and all three are invisible until a
 * subscriber complains:
 *   1. a Persian subject sent as raw UTF-8 (shown as mojibake) → RFC 2047 encoding
 *   2. long lines without folding → rejected by strict relays
 *   3. HTML without a text alternative → deliverability penalty and no readable
 *      version in text-only clients → multipart/alternative
 */
const crypto = require('crypto');

const CRLF = '\r\n';
const NON_ASCII = /[^\x20-\x7E]/;

/** RFC 2047 encoded-word for header values that are not plain ASCII. */
function encodeHeader(value) {
  const text = String(value == null ? '' : value).replace(/[\r\n]+/g, ' ');
  if (!NON_ASCII.test(text)) return text;
  const b64 = Buffer.from(text, 'utf8').toString('base64');
  /* 75 chars per encoded word is the limit; split on char boundaries is not
     needed because we split the base64, which decodes back to whole chars. */
  const chunks = b64.match(/.{1,60}/g) || [b64];
  return chunks.map((c) => `=?UTF-8?B?${c}?=`).join(`${CRLF} `);
}

/** Base64 body, wrapped at 76 characters as the specs require. */
function encodeBody(text) {
  return (Buffer.from(String(text || ''), 'utf8').toString('base64').match(/.{1,76}/g) || ['']).join(CRLF);
}

/** "Name <addr@host>" → "addr@host" (for the SMTP envelope). */
function bareAddress(value) {
  const m = /<([^>]+)>/.exec(String(value || ''));
  return (m ? m[1] : String(value || '')).trim();
}

/** Domain used for Message-ID — must be the sender's own domain. */
function messageIdDomain(from) {
  const addr = bareAddress(from);
  const at = addr.lastIndexOf('@');
  return at > -1 ? addr.slice(at + 1) : 'localhost';
}

/**
 * @param {object} opts
 * @param {string} opts.from        full From header, e.g. "Name <a@b.c>"
 * @param {string} opts.to
 * @param {string} opts.subject
 * @param {string} opts.html
 * @param {string} [opts.text]      auto-derived from html when absent
 * @param {string} [opts.replyTo]
 * @param {string} [opts.unsubscribeUrl]
 * @param {object} [opts.extraHeaders]
 * @returns {{message:string, messageId:string}}
 */
function build({ from, to, subject, html, text, replyTo, unsubscribeUrl, extraHeaders = {} }) {
  const boundary = `mm-${crypto.randomBytes(12).toString('hex')}`;
  const messageId = `<${crypto.randomUUID()}@${messageIdDomain(from)}>`;
  const date = new Date().toUTCString();

  const plain = text || htmlToText(html);

  const headers = [
    `From: ${encodeHeaderAddress(from)}`,
    `To: ${encodeHeaderAddress(to)}`,
    `Subject: ${encodeHeader(subject)}`,
    `Date: ${date}`,
    `Message-ID: ${messageId}`,
    `MIME-Version: 1.0`,
  ];
  if (replyTo) headers.push(`Reply-To: ${encodeHeaderAddress(replyTo)}`);
  if (unsubscribeUrl) {
    headers.push(`List-Unsubscribe: <${unsubscribeUrl}>`);
    headers.push('List-Unsubscribe-Post: List-Unsubscribe=One-Click');
  }
  for (const [k, v] of Object.entries(extraHeaders)) {
    if (v != null && v !== '') headers.push(`${k}: ${String(v).replace(/[\r\n]+/g, ' ')}`);
  }
  headers.push(`Content-Type: multipart/alternative; boundary="${boundary}"`);

  const body = [
    `--${boundary}`,
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    encodeBody(plain),
    `--${boundary}`,
    'Content-Type: text/html; charset=utf-8',
    'Content-Transfer-Encoding: base64',
    '',
    encodeBody(html),
    `--${boundary}--`,
    '',
  ].join(CRLF);

  return { message: headers.join(CRLF) + CRLF + CRLF + body, messageId };
}

/** "Name <a@b>" keeps the display name encoded, the address untouched. */
function encodeHeaderAddress(value) {
  const m = /^\s*(.*?)\s*<([^>]+)>\s*$/.exec(String(value || ''));
  if (!m) return String(value || '').trim();
  const [, name, addr] = m;
  return name ? `${encodeHeader(name)} <${addr}>` : `<${addr}>`;
}

/** Crude but safe HTML → text, for the plain-text alternative. */
function htmlToText(html) {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<head[\s\S]*?<\/head>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|tr|li)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '· ')
    .replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, '$2 ($1)')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

module.exports = { build, encodeHeader, encodeBody, htmlToText, bareAddress };
