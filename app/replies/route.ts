import { createHash, timingSafeEqual } from 'node:crypto';
import { readReplies } from '@/lib/replies';

export const dynamic = 'force-dynamic';

const hash = (s: string) => createHash('sha256').update(s).digest();
const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const plain = { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' };

function allowed(request: Request, password: string) {
  const [scheme, value] = (request.headers.get('authorization') ?? '').split(' ');
  if (scheme !== 'Basic' || !value) return false;
  const sent = Buffer.from(value, 'base64').toString();
  // Any user name works, only the password counts.
  return timingSafeEqual(hash(sent.slice(sent.indexOf(':') + 1)), hash(password));
}

export async function GET(request: Request) {
  const password = process.env.REPLIES_PASSWORD;
  if (!password) return new Response('REPLIES_PASSWORD is not set', { status: 503, headers: plain });
  if (!allowed(request, password)) {
    return new Response('Нужен пароль', {
      status: 401,
      headers: { ...plain, 'WWW-Authenticate': 'Basic realm="Replies", charset="UTF-8"' },
    });
  }

  const replies = await readReplies();
  // When someone answers twice, only the latest reply counts. The earlier one stays visible.
  const seen = new Set<string>();
  const rows = replies.map(r => {
    const key = r.name.toLowerCase().replace(/\s+/g, ' ');
    const old = seen.has(key);
    seen.add(key);
    return { ...r, old };
  });
  const current = rows.filter(r => !r.old);
  const people = current.reduce((sum, r) => sum + r.people, 0);
  const no = current.filter(r => !r.coming).length;
  const when = new Intl.DateTimeFormat('ru', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Riga' });

  const html = `<!DOCTYPE html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ответы гостей</title>
<style>body{font:17px/1.5 system-ui,sans-serif;color:#333;max-width:760px;margin:auto;padding:24px 16px}h1{color:#3e634d}li{border-top:1px solid #ccd8d0;padding:14px 0}ul{list-style:none;padding:0}.old{opacity:.55}p{margin:4px 0;overflow-wrap:anywhere;white-space:pre-line}small{color:#666}</style>
<h1>Ответы гостей</h1><p><b>Приедут: ${people} чел.</b> Не смогут: ${no}</p><ul>${rows
    .map(
      r => `<li${r.old ? ' class="old"' : ''}><b>${esc(r.name)}</b>: ${r.coming ? `приедут, ${r.people} чел.` : 'не смогут'}${r.old ? ' (старый ответ, не считается)' : ''}${r.note ? `<p>${esc(r.note)}</p>` : ''}<br><small>${when.format(new Date(r.at))}</small></li>`,
    )
    .join('')}</ul>${rows.length ? '' : '<p>Пока никто не ответил.</p>'}</html>`;
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
