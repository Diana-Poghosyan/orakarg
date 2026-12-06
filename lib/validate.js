export const STATUSES = ['todo', 'in_progress', 'done'];
export const PRIORITIES = ['low', 'medium', 'high'];

// Վերադարձնում է { error } կամ { value }։ partial=true՝ միայն փոխվող դաշտերի համար
export function validateTask(b, partial = false) {
  const v = {};
  if (!partial || 'title' in b) {
    const t = String(b.title ?? '').trim();
    if (!t || t.length > 150) return { error: 'Վերնագիրը պարտադիր է (մինչև 150 նիշ)' };
    v.title = t;
  }
  if (!partial || 'description' in b) {
    const d = String(b.description ?? '').trim();
    if (d.length > 2000) return { error: 'Նկարագրությունը չափազանց երկար է' };
    v.description = d || null;
  }
  if (!partial || 'status' in b) {
    const s = b.status ?? 'todo';
    if (!STATUSES.includes(s)) return { error: 'Սխալ կարգավիճակ' };
    v.status = s;
  }
  if (!partial || 'priority' in b) {
    const p = b.priority ?? 'medium';
    if (!PRIORITIES.includes(p)) return { error: 'Սխալ կարևորություն' };
    v.priority = p;
  }
  if (!partial || 'due_date' in b) {
    const d = String(b.due_date ?? '').trim();
    if (d && !/^\d{4}-\d{2}-\d{2}$/.test(d)) return { error: 'Ամսաթիվը սխալ է' };
    v.due_date = d || null;
  }
  return { value: v };
}
