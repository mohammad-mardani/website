'use strict';
/**
 * A small SMTP client — enough to deliver the newsletter, with no dependencies.
 *
 * Why hand-rolled instead of nodemailer: the whole project has exactly one
 * runtime dependency (better-sqlite3) and that is deliberate. The subset of
 * SMTP a newsletter actually needs is small: connect, greet, STARTTLS, AUTH,
 * one envelope, one message, quit.
 *
 * Supports:
 *   · implicit TLS (port 465) and STARTTLS (port 587)
 *   · AUTH PLAIN and AUTH LOGIN
 *   · multi-line server replies, dot-stuffing, per-command timeouts
 *
 * Deliberately not supported: pipelining, DSN, SMTPUTF8 envelope addresses,
 * multiple messages per connection (a queue worker opens one connection per
 * message — slower, but nothing breaks when a provider drops idle connections).
 */
const net = require('net');
const tls = require('tls');

const CRLF = '\r\n';
const DEFAULT_TIMEOUT = 25000;

class SmtpError extends Error {
  constructor(message, { code = null, reply = null, command = null } = {}) {
    super(message);
    this.name = 'SmtpError';
    this.code = code;
    this.reply = reply;
    this.command = command;
  }
}

class SmtpClient {
  constructor({
    host,
    port,
    secure = false,
    user = null,
    pass = null,
    timeout = DEFAULT_TIMEOUT,
    name = 'localhost',
    /* Only for local development relays (MailHog, Mailpit) and the test suite.
       Never enable this against a real provider: credentials would travel in
       the clear. Production providers offer TLS on 465 or STARTTLS on 587. */
    insecureAuth = false,
  }) {
    this.host = host;
    this.port = port;
    this.secure = secure;
    this.user = user;
    this.pass = pass;
    this.timeout = timeout;
    this.name = name;
    this.insecureAuth = insecureAuth;
    this.socket = null;
    this.buffer = '';
    this.waiters = [];
  }

  /* ------------------------------------------------------------- transport */

  _attach(socket) {
    this.socket = socket;
    socket.setTimeout(this.timeout);
    socket.on('data', (chunk) => {
      this.buffer += chunk.toString('utf8');
      this._drain();
    });
    socket.on('timeout', () => this._fail(new SmtpError('SMTP connection timed out', { code: 'ETIMEDOUT' })));
    socket.on('error', (err) => this._fail(new SmtpError(`SMTP connection error: ${err.message}`, { code: err.code })));
    socket.on('close', () => this._fail(new SmtpError('SMTP connection closed unexpectedly', { code: 'ECONNCLOSED' })));
  }

  _drain() {
    /* A reply is complete when the last line starts with "<code><space>". */
    while (this.waiters.length) {
      const idx = this._replyEnd(this.buffer);
      if (idx === -1) return;
      const raw = this.buffer.slice(0, idx);
      this.buffer = this.buffer.slice(idx);
      const { resolve } = this.waiters.shift();
      resolve(raw);
    }
  }

  _replyEnd(buffer) {
    const lines = buffer.split(CRLF);
    for (let i = 0; i < lines.length; i += 1) {
      if (/^\d{3} /.test(lines[i])) {
        /* everything up to and including this line is one reply */
        return lines.slice(0, i + 1).join(CRLF).length + CRLF.length;
      }
    }
    return -1;
  }

  _fail(err) {
    const waiters = this.waiters.splice(0);
    waiters.forEach((w) => w.reject(err));
    if (this.socket && !this.socket.destroyed) this.socket.destroy();
  }

  _read() {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new SmtpError('SMTP server did not answer in time', { code: 'ETIMEDOUT' }));
      }, this.timeout);
      this.waiters.push({
        resolve: (raw) => {
          clearTimeout(timer);
          resolve(raw);
        },
        reject: (err) => {
          clearTimeout(timer);
          reject(err);
        },
      });
      this._drain();
    });
  }

  async _command(line, { allow = [], mask = false } = {}) {
    const label = mask ? line.split(' ')[0] + ' <redacted>' : line;
    this.socket.write(line + CRLF);
    const raw = await this._read();
    const code = Number(raw.slice(0, 3));
    if (allow.length && !allow.includes(code)) {
      throw new SmtpError(`SMTP ${label} → ${code}: ${raw.trim().split(CRLF).pop()}`, { code, reply: raw, command: label });
    }
    return { code, raw };
  }

  /* ------------------------------------------------------------------ steps */

  async connect() {
    const isIp = /^[\d.]+$/.test(this.host) || this.host.includes(':');
    const socket = this.secure
      ? tls.connect({
          host: this.host,
          port: this.port,
          ...(isIp ? {} : { servername: this.host }),
          rejectUnauthorized: !this.insecureAuth,
        })
      : net.connect({ host: this.host, port: this.port });

    this._attach(socket);
    await new Promise((resolve, reject) => {
      socket.once('connect', resolve);
      socket.once('secureConnect', resolve);
      socket.once('error', reject);
      socket.once('timeout', () => reject(new SmtpError('SMTP connect timed out', { code: 'ETIMEDOUT' })));
    });

    const greeting = await this._read();
    if (Number(greeting.slice(0, 3)) !== 220) {
      throw new SmtpError(`Server refused the connection: ${greeting.trim()}`, { code: Number(greeting.slice(0, 3)), reply: greeting });
    }

    let ehlo = await this._command(`EHLO ${this.name}`, { allow: [250] });

    if (!this.secure && /STARTTLS/i.test(ehlo.raw)) {
      try {
        await this._command('STARTTLS', { allow: [220] });
      } catch (err) {
        if (!this.insecureAuth) throw err;
        if (this.user) await this._authenticate(ehlo.raw);
        return this;
      }
      const plain = this.socket;
      this.buffer = '';
      plain.removeAllListeners('data');
      plain.removeAllListeners('timeout');
      plain.removeAllListeners('error');
      plain.removeAllListeners('close');

      const secured = tls.connect({
        socket: plain,
        ...(isIp ? {} : { servername: this.host }),
        rejectUnauthorized: !this.insecureAuth,
      });
      await new Promise((resolve, reject) => {
        secured.once('secureConnect', resolve);
        secured.once('error', reject);
      });
      this._attach(secured);
      ehlo = await this._command(`EHLO ${this.name}`, { allow: [250] });
    } else if (!this.secure && !this.insecureAuth) {
      throw new SmtpError('Server does not offer STARTTLS — refusing to send credentials in the clear', { code: 'NOTLS' });
    }

    if (this.user) await this._authenticate(ehlo.raw);
    return this;
  }

  async _authenticate(capabilities) {
    if (!/AUTH\b/i.test(capabilities)) {
      /* Some relays accept mail without auth from allowlisted IPs. */
      return;
    }
    if (/\bAUTH\b[^\n]*\bPLAIN\b/i.test(capabilities)) {
      const token = Buffer.from(`\u0000${this.user}\u0000${this.pass}`, 'utf8').toString('base64');
      await this._command(`AUTH PLAIN ${token}`, { allow: [235], mask: true });
      return;
    }
    if (/\bAUTH\b[^\n]*\bLOGIN\b/i.test(capabilities)) {
      await this._command('AUTH LOGIN', { allow: [334] });
      await this._command(Buffer.from(this.user, 'utf8').toString('base64'), { allow: [334], mask: true });
      await this._command(Buffer.from(this.pass, 'utf8').toString('base64'), { allow: [235], mask: true });
      return;
    }
    throw new SmtpError('Server offers no supported AUTH mechanism (PLAIN/LOGIN)', { code: 'NOAUTH' });
  }

  /**
   * @param {{from:string, to:string|string[], message:string}} opts
   *   `message` is the full RFC 5322 message, CRLF line endings, not dot-stuffed.
   */
  async send({ from, to, message }) {
    const recipients = Array.isArray(to) ? to : [to];
    await this._command(`MAIL FROM:<${from}>`, { allow: [250] });
    for (const rcpt of recipients) {
      await this._command(`RCPT TO:<${rcpt}>`, { allow: [250, 251] });
    }
    await this._command('DATA', { allow: [354] });

    const stuffed = message
      .replace(/\r?\n/g, CRLF)
      .split(CRLF)
      .map((line) => (line.startsWith('.') ? `.${line}` : line))
      .join(CRLF);

    this.socket.write(stuffed + CRLF + '.' + CRLF);
    const done = await this._read();
    const code = Number(done.slice(0, 3));
    if (code !== 250) {
      throw new SmtpError(`Message rejected: ${done.trim()}`, { code, reply: done, command: 'DATA' });
    }
    return { code, response: done.trim() };
  }

  async quit() {
    try {
      await this._command('QUIT', { allow: [221] });
    } catch {
      /* the message is already accepted; a failed QUIT must not fail the send */
    }
    if (this.socket && !this.socket.destroyed) this.socket.destroy();
  }

  /* ---------------------------------------------------------------- helper */

  /** Parse `smtp://user:pass@host:587` and `smtps://user:pass@host:465`. */
  static parseUrl(raw) {
    if (!raw) throw new SmtpError('SMTP_URL is not configured');
    let url;
    try {
      url = new URL(raw);
    } catch {
      throw new SmtpError('SMTP_URL is not a valid URL (expected smtp://user:pass@host:port)');
    }
    if (!/^smtps?:$/.test(url.protocol)) {
      throw new SmtpError(`SMTP_URL must start with smtp:// or smtps:// — got ${url.protocol}`);
    }
    const secure = url.protocol === 'smtps:';
    const port = Number(url.port || (secure ? 465 : 587));
    if (!url.hostname) throw new SmtpError('SMTP_URL has no host');
    return {
      host: url.hostname,
      port,
      secure,
      user: url.username ? decodeURIComponent(url.username) : null,
      /* Gmail shows app passwords as four groups of four: strip the spaces. */
      pass: url.password ? decodeURIComponent(url.password).replace(/\s+/g, '') : null,
    };
  }
}

/** One-shot convenience: connect, authenticate, send one message, quit. */
async function sendMail({ url, from, to, message, timeout, name, insecureAuth = false }) {
  const opts = { ...SmtpClient.parseUrl(url), timeout, name, insecureAuth };
  const client = new SmtpClient(opts);
  await client.connect();
  try {
    const res = await client.send({ from, to, message });
    await client.quit();
    return res;
  } catch (err) {
    if (client.socket && !client.socket.destroyed) client.socket.destroy();
    throw err;
  }
}

module.exports = { SmtpClient, SmtpError, sendMail };
