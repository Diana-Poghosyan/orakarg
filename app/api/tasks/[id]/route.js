import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { validateTask } from '@/lib/validate';

export const dynamic = 'force-dynamic';

export async function PUT(req, { params }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Մուտք գործիր' }, { status: 401 });
  const id = Number(params.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: 'Սխալ id' }, { status: 422 });

  const body = await req.json().catch(() => ({}));
  const { error, value } = validateTask(body, true);
  if (error) return NextResponse.json({ error }, { status: 422 });

  try {
    const rows = await sql`
      SELECT title, description, status, priority, to_char(due_date, 'YYYY-MM-DD') AS due_date
      FROM tasks WHERE id = ${id} AND user_id = ${user.id}`;
    if (!rows[0]) return NextResponse.json({ error: 'Չգտնվեց' }, { status: 404 });
    const n = { ...rows[0], ...value };
    await sql`
      UPDATE tasks SET title = ${n.title}, description = ${n.description}, status = ${n.status},
        priority = ${n.priority}, due_date = ${n.due_date}::date
      WHERE id = ${id} AND user_id = ${user.id}`;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Սերվերի սխալ' }, { status: 500 });
  }
}

export async function DELETE(_req, { params }) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Մուտք գործիր' }, { status: 401 });
  const id = Number(params.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: 'Սխալ id' }, { status: 422 });
  try {
    await sql`DELETE FROM tasks WHERE id = ${id} AND user_id = ${user.id}`;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Սերվերի սխալ' }, { status: 500 });
  }
}
