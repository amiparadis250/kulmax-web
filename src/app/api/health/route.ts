export const dynamic = 'force-dynamic';

const health = () => Response.json({ ok: true });

export const GET = health;
export const POST = health;
