/**
 * Minimal, dependency-free RFC 5322 + MIME UTF-8 email builder for Cloudflare Email Routing.
 * Strips CR/LF from headers to prevent header injection, RFC-2047 encodes non-ASCII header
 * values (e.g. Portuguese accents), and Base64-encodes the UTF-8 body wrapped at 76 columns.
 */

const stripCtl = (value: string) => value.replace(/[\r\n]+/g, ' ').trim();

function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

/** RFC 2047 UTF-8 Q/B encoding when a header value contains non-ASCII characters. */
function encodeHeader(value: string): string {
  const clean = stripCtl(value);
  return /^[\x20-\x7e]*$/.test(clean) ? clean : `=?UTF-8?B?${toBase64(clean)}?=`;
}

function wrap76(b64: string): string {
  const lines: string[] = [];
  for (let i = 0; i < b64.length; i += 76) lines.push(b64.slice(i, i + 76));
  return lines.join('\r\n');
}

export interface ContactEmailInput {
  from: string;
  to: string;
  replyToEmail: string;
  replyToName?: string;
  topicLabel: string;
  message: string;
}

export function buildContactMime({ from, to, replyToEmail, replyToName, topicLabel, message }: ContactEmailInput): string {
  const safeFrom = stripCtl(from);
  const safeTo = stripCtl(to);
  const safeReplyEmail = stripCtl(replyToEmail);
  const safeName = replyToName ? stripCtl(replyToName) : '';
  const safeTopic = stripCtl(topicLabel);
  const domain = safeFrom.split('@')[1] || 'viviatechnologies.com';

  const subject = safeName ? `[ViVia] ${safeTopic} — ${safeName}` : `[ViVia] ${safeTopic}`;
  const replyTo = safeName ? `${encodeHeader(safeName.replace(/"/g, ''))} <${safeReplyEmail}>` : safeReplyEmail;

  const textBody = [
    message.replace(/\r\n/g, '\n').trim(),
    '',
    '—',
    `Topic: ${safeTopic}`,
    ...(safeName ? [`Name: ${safeName}`] : []),
    `Email: ${safeReplyEmail}`,
    'Sent via viviatechnologies.com/contact/',
  ].join('\n');

  const headers = [
    `From: ViVia Website <${safeFrom}>`,
    `To: ${safeTo}`,
    `Reply-To: ${replyTo}`,
    `Subject: ${encodeHeader(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    `MIME-Version: 1.0`,
    `Content-Type: text/plain; charset=utf-8`,
    `Content-Transfer-Encoding: base64`,
  ];

  return `${headers.join('\r\n')}\r\n\r\n${wrap76(toBase64(textBody))}\r\n`;
}
