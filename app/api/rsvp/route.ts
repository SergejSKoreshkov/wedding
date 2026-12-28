import { parseReply, saveReply } from '@/lib/replies';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  // Guests never see the "website" field, so only bots fill it in.
  if (body?.website) return Response.json({ ok: true });

  const reply = parseReply(body);
  if (!reply) return Response.json({ ok: false }, { status: 400 });

  try {
    await saveReply(reply);
  } catch (error) {
    console.error('Reply was not saved', error);
    return Response.json({ ok: false }, { status: 502 });
  }
  return Response.json({ ok: true });
}
