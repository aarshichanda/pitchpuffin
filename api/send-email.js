// Email relay (Vercel serverless function): POST /api/send-email
//
// Render's free plan blocks outgoing mail ports 465 and 587. The backend hands each email
// to this function over HTTPS, and this function sends it through SMTP (Titan).
//
// Vercel environment variables (server-side; NOT prefixed with VITE_):
//   EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS  mail server login
//   EMAIL_RELAY_SECRET                              shared secret; the backend sends it
//                                                   in the x-relay-secret header
// Request body limit on Vercel is about 4.5 MB, so PDF attachments must stay under roughly 3 MB.
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';

export const config = { maxDuration: 60 };

const EMAIL_RE = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;
let transport = null;

function getTransport() {
  if (!transport) {
    const port = Number(process.env.EMAIL_PORT || 465);
    transport = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port,
      secure: port === 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: String(process.env.EMAIL_PASS || '').replace(/\s/g, ''),
      },
      connectionTimeout: 30000,
      greetingTimeout: 30000,
      socketTimeout: 45000,
    });
  }
  return transport;
}

function sameSecret(given, expected) {
  const a = Buffer.from(String(given));
  const b = Buffer.from(String(expected));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  const secret = process.env.EMAIL_RELAY_SECRET;
  if (!secret) return res.status(503).json({ ok: false, error: 'Email relay not configured: EMAIL_RELAY_SECRET is missing on Vercel' });
  if (!sameSecret(req.headers['x-relay-secret'] || '', secret)) return res.status(401).json({ ok: false, error: 'Unauthorized' });
  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return res.status(503).json({ ok: false, error: 'Email relay not configured: EMAIL_HOST, EMAIL_USER or EMAIL_PASS is missing on Vercel' });
  }

  const { to, subject, text, html, replyTo, fromName, attachments } = req.body || {};
  if (typeof to !== 'string' || !EMAIL_RE.test(to.trim())) return res.status(400).json({ ok: false, error: 'Invalid "to" address' });
  if (typeof subject !== 'string' || !subject.trim() || subject.length > 300) return res.status(400).json({ ok: false, error: 'Invalid subject' });
  if (!text && !html) return res.status(400).json({ ok: false, error: 'Email body is empty' });
  if (replyTo && (typeof replyTo !== 'string' || !EMAIL_RE.test(replyTo.trim()))) return res.status(400).json({ ok: false, error: 'Invalid replyTo address' });

  let files = [];
  if (attachments !== undefined) {
    if (!Array.isArray(attachments) || attachments.length > 5) return res.status(400).json({ ok: false, error: 'Invalid attachments' });
    for (const a of attachments) {
      if (!a || typeof a.filename !== 'string' || typeof a.content !== 'string' || !a.filename.trim()) {
        return res.status(400).json({ ok: false, error: 'Invalid attachment' });
      }
      files.push({ filename: a.filename.replace(/[\\/]/g, '_'), content: Buffer.from(a.content, 'base64') });
    }
  }

  const from = typeof fromName === 'string' && fromName.trim()
    ? { name: fromName.replace(/["<>\r\n]/g, '').slice(0, 80), address: process.env.EMAIL_USER }
    : process.env.EMAIL_USER;

  try {
    const info = await getTransport().sendMail({
      from,
      to: to.trim(),
      subject,
      text: text || undefined,
      html: html || undefined,
      replyTo: replyTo ? replyTo.trim() : undefined,
      attachments: files.length ? files : undefined,
    });
    return res.status(200).json({ ok: true, messageId: info.messageId || null });
  } catch (e) {
    transport = null;
    return res.status(502).json({ ok: false, error: e.message, code: e.code || e.responseCode || null });
  }
}
