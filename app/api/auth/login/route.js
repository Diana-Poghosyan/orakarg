import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { sql } from '@/lib/db';
import { createSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const email = String(b.email ?? '').trim().toLowerCase();
  const password = String(b.password ?? '');
  try {
    const rows = await sql`SELECT id, name, password_hash FROM users WHERE email = ${email}`;
    const u = rows[0];
    if (!u || !(await bcrypt.compare(password, u.password_hash))) {
      return NextResponse.json({ error: 'Էլ. հասցեն կամ գաղտնաբառը սխալ է' }, { status: 401 });
    }
    await createSession(u);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Սերվերի սխալ' }, { status: 500 });
  }
}
