import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { validateTask } from '@/lib/validate';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Մուտք գործիր' }, { status: 401 });
  const q = (new URL(req.url).searchParams.get('q') || '').trim();
  const like = '%' + q.replace(/[\\%_]/g, '\\$&') + '%';
  try {
    const tasks = await sql`
      SELECT id, title, description, status, priority,
             to_char(due_date, 'YYYY-MM-DD') AS due_date
      FROM tasks
      WHERE user_id = ${user.id}
        AND (${q} = '' OR title ILIKE ${like} OR description ILIKE ${like})
      ORDER BY created_at DESC, id DESC`;
    return NextResponse.json({ tasks });
  } catch {
    return NextResponse.json({ error: 'Սերվերի սխալ' }, { status: 500 });
  }
}

export async function POST(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Մուտք գործիր' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const { error, value } = validateTask(body);
  if (error) return NextResponse.json({ error }, { status: 422 });
  try {
    const rows = await sql`
      INSERT INTO tasks (user_id, title, description, status, priority, due_date)
      VALUES (${user.id}, ${value.title}, ${value.description}, ${value.status}, ${value.priority}, ${value.due_date}::date)
      RETURNING id`;
    return NextResponse.json({ id: rows[0].id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Սերվերի սխալ' }, { status: 500 });
  }
}
