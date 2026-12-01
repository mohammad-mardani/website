'use strict';
/** Tiny HTTP helpers on top of node:http — cookies, bodies, multipart, responses. */

function parseCookies(req) {
  const raw = req.headers.cookie || '';
  const out = {};
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    if (!k) continue;
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

function serializeCookie(name, value, { maxAge, httpOnly = true, sameSite = 'Lax', path = '/', secure } = {}) {
  const bits = [`${name}=${encodeURIComponent(value)}`, `Path=${path}`, `SameSite=${sameSite}`];
  if (maxAge !== undefined) bits.push(`Max-Age=${Math.floor(maxAge)}`);
  if (httpOnly) bits.push('HttpOnly');
  if (secure) bits.push('Secure');
  return bits.join('; ');
}

function readBody(req, limit = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(Object.assign(new Error('Payload too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readForm(req, limit = 512 * 1024) {
  const buf = await readBody(req, limit);
  const type = (req.headers['content-type'] || '').split(';')[0].trim();
  if (type === 'application/json') {
    try {
      const obj = JSON.parse(buf.toString('utf8') || '{}');
      const out = {};
      for (const [k, v] of Object.entries(obj)) out[k] = Array.isArray(v) ? v : String(v);
      return out;
    } catch {
      return {};
    }
  }
  const params = new URLSearchParams(buf.toString('utf8'));
  const form = {};
  for (const key of new Set(params.keys())) {
    const all = params.getAll(key);
    form[key] = all.length > 1 ? all : all[0];
  }
  return form;
}

/** Minimal multipart/form-data parser (single-file uploads + text fields). */
async function readMultipart(req, { limit = 12 * 1024 * 1024 } = {}) {
  const buf = await readBody(req, limit);
  const type = req.headers['content-type'] || '';
  const m = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(type);
  if (!m) return { fields: {}, files: {} };
  const boundary = Buffer.from('--' + (m[1] || m[2]).trim());
  const fields = {};
  const files = {};

  let start = buf.indexOf(boundary);
  while (start !== -1) {
    start += boundary.length;
    if (buf.slice(start, start + 2).toString() === '--') break;
    if (buf.slice(start, start + 2).toString() === '\r\n') start += 2;
    const headerEnd = buf.indexOf('\r\n\r\n', start);
    if (headerEnd === -1) break;
    const rawHeaders = buf.slice(start, headerEnd).toString('utf8');
    const bodyStart = headerEnd + 4;
    const nextBoundary = buf.indexOf(boundary, bodyStart);
    if (nextBoundary === -1) break;
    const bodyEnd = nextBoundary - 2; // strip trailing CRLF
    const body = buf.slice(bodyStart, Math.max(bodyStart, bodyEnd));
    const nameM = /name="([^"]*)"/i.exec(rawHeaders);
    const fileM = /filename="([^"]*)"/i.exec(rawHeaders);
    const typeM = /Content-Type:\s*([^\r\n]+)/i.exec(rawHeaders);
    if (nameM) {
      if (fileM && fileM[1]) {
        files[nameM[1]] = { filename: fileM[1], contentType: (typeM && typeM[1].trim()) || 'application/octet-stream', data: body };
      } else {
        fields[nameM[1]] = body.toString('utf8');
      }
    }
    start = nextBoundary;
  }
  return { fields, files };
}

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return String(fwd).split(',')[0].trim();
  return (req.socket && req.socket.remoteAddress) || '';
}

function send(res, status, body, headers = {}) {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body ?? ''), 'utf8');
  res.writeHead(status, {
    'Content-Length': buf.length,
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  });
  res.end(buf);
}

const sendHtml = (res, html, status = 200, headers = {}) =>
  send(res, status, html, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', ...headers });

const sendJson = (res, data, status = 200, headers = {}) =>
  send(res, status, JSON.stringify(data, null, 2), {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  });

const sendText = (res, text, status = 200, headers = {}) =>
  send(res, status, text, { 'Content-Type': 'text/plain; charset=utf-8', ...headers });

function redirect(res, location, status = 303, cookies = []) {
  const headers = { Location: location, 'Cache-Control': 'no-store' };
  if (cookies.length) headers['Set-Cookie'] = cookies;
  res.writeHead(status, headers);
  res.end();
}

module.exports = { parseCookies, serializeCookie, readBody, readForm, readMultipart, clientIp, send, sendHtml, sendJson, sendText, redirect };
