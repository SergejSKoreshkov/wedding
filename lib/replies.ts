import { randomUUID } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { get, list, put } from '@vercel/blob';

export type Reply = {
  name: string;
  coming: boolean;
  people: number;
  note: string;
  at: string;
};

const FOLDER = 'replies/';
// `npm run dev` without a Blob store keeps replies in this folder. Never used in production.
const LOCAL = '.data/replies';
const local =
  process.env.NODE_ENV === 'development' &&
  !process.env.BLOB_READ_WRITE_TOKEN &&
  !process.env.BLOB_STORE_ID;

/** Checks what the form sent. Returns null when it is not a valid reply. */
export function parseReply(body: unknown): Reply | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

  const name = text(b.name, 120);
  if (!name || typeof b.coming !== 'boolean') return null;
  const people = b.coming ? Number(b.people) : 0;
  if (b.coming && !(Number.isInteger(people) && people >= 1 && people <= 6)) return null;

  return { name, coming: b.coming, people, note: text(b.note, 1000), at: new Date().toISOString() };
}

/** One private file per reply, so two guests answering at once never overwrite each other. */
export async function saveReply(reply: Reply) {
  const file = `${reply.at.replace(/[:.]/g, '-')}-${randomUUID()}.json`;
  const json = JSON.stringify(reply);
  if (local) {
    await mkdir(LOCAL, { recursive: true });
    await writeFile(`${LOCAL}/${file}`, json);
    return;
  }
  await put(FOLDER + file, json, { access: 'private', contentType: 'application/json' });
}

/** All replies, newest first. */
export async function readReplies(): Promise<Reply[]> {
  const replies: Reply[] = [];
  if (local) {
    const files = await readdir(LOCAL).catch(() => []);
    for (const f of files) replies.push(JSON.parse(await readFile(`${LOCAL}/${f}`, 'utf8')));
  } else {
    let cursor: string | undefined;
    do {
      const page = await list({ prefix: FOLDER, cursor });
      replies.push(
        ...(await Promise.all(
          page.blobs.map(async ({ pathname }) => {
            const blob = await get(pathname, { access: 'private' });
            if (blob?.statusCode !== 200) throw new Error(`Could not read ${pathname}`);
            return (await new Response(blob.stream).json()) as Reply;
          }),
        )),
      );
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
  }
  return replies.sort((a, b) => b.at.localeCompare(a.at));
}
