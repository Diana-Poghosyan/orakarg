import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { sql } from '@/lib/db';
import { createSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const name = String(b.name ?? '').trim();
  const email = String(b.email ?? '').trim().toLowerCase();
  const password = String(b.password ?? '');

  if (!name || name.length > 80) return NextResponse.json({ error: 'Մուտքագրիր անունդ' }, { status: 422 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'Էլ. հասցեն սխալ է' }, { status: 422 });
  if (password.length < 6) return NextResponse.json({ error: 'Գաղտնաբառը պետք է լինի առնվազն 6 նիշ' }, { status: 422 });

  try {
    const hash = await bcrypt.hash(password, 10);
    const rows = await sql`INSERT INTO users (name, email, password_hash) VALUES (${name}, ${email}, ${hash}) RETURNING id, name`;
    await createSession(rows[0]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e?.code === '23505') return NextResponse.json({ error: 'Այս էլ. հասցեով հաշիվ արդեն կա' }, { status: 409 });
    return NextResponse.json({ error: 'Սերվերի սխալ' }, { status: 500 });
  }
}
