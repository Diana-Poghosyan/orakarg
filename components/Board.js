'use client';
import { useEffect, useState, useCallback } from 'react';

const COLS = [
  { key: 'todo', title: 'Սպասվող', hint: 'Դեռ չսկսված' },
  { key: 'in_progress', title: 'Ընթացքում', hint: 'Հիմա աշխատում ես' },
  { key: 'done', title: 'Կատարված', hint: 'Պատրաստ է' },
];
const PRIO = { low: 'Ցածր', medium: 'Միջին', high: 'Բարձր' };
const EMPTY = { title: '', description: '', priority: 'medium', due_date: '' };

async function call(url, method = 'GET', body) {
  const r = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (r.status === 401) { window.location.href = '/login'; throw new Error('401'); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Սխալ');
  return d;
}

export default function Board({ user }) {
  const [tasks, setTasks] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [edit, setEdit] = useState(null);
  const [over, setOver] = useState(null);
  const today = new Date().toLocaleDateString('en-CA');

  const load = useCallback(async (query) => {
    try {
      const d = await call('/api/tasks?q=' + encodeURIComponent(query));
      setTasks(d.tasks);
      setError('');
    } catch (e) {
      if (e.message !== '401') setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(q.trim()), 250);
    return () => clearTimeout(t);
  }, [q, load]);

  async function add(e) {
    e.preventDefault();
    try {
      await call('/api/tasks', 'POST', form);
      setForm(EMPTY);
      load(q.trim());
    } catch (err) { setError(err.message); }
  }

  async function move(id, status) {
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, status } : t)));
    try { await call('/api/tasks/' + id, 'PUT', { status }); }
    catch (err) { setError(err.message); load(q.trim()); }
  }

  async function remove(t) {
    if (!confirm('Ջնջե՞լ «' + t.title + '» առաջադրանքը։')) return;
    setTasks((ts) => ts.filter((x) => x.id !== t.id));
    try { await call('/api/tasks/' + t.id, 'DELETE'); }
    catch (err) { setError(err.message); load(q.trim()); }
  }

  async function saveEdit(e) {
    e.preventDefault();
    try {
      await call('/api/tasks/' + edit.id, 'PUT', {
        title: edit.title, description: edit.description || '',
        priority: edit.priority, status: edit.status, due_date: edit.due_date || '',
      });
      setEdit(null);
      load(q.trim());
    } catch (err) { setError(err.message); }
  }

  async function logout() {
    await call('/api/auth/logout', 'POST');
    window.location.href = '/login';
  }

  const done = tasks.filter((t) => t.status === 'done').length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  return (
    <div className="app">
      <header className="top">
        <div>
          <h1>Օրակարգ</h1>
          <p className="muted">Բարև, {user.name}</p>
        </div>
        <button className="btn" onClick={logout}>Դուրս գալ</button>
      </header>

      <section className="progress" aria-label="Առաջընթաց">
        <div className="bar"><div className="fill" style={{ width: pct + '%' }} /></div>
        <p><b>{pct}%</b> կատարված · {done} {tasks.length} առաջադրանքից</p>
      </section>

      <form className="add" onSubmit={add}>
        <input placeholder="Նոր առաջադրանք…" value={form.title} maxLength={150} required
               onChange={(e) => setForm({ ...form, title: e.target.value })} aria-label="Վերնագիր" />
        <input placeholder="Մանրամասներ (ըստ ցանկության)" value={form.description}
               onChange={(e) => setForm({ ...form, description: e.target.value })} aria-label="Նկարագրություն" />
        <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} aria-label="Կարևորություն">
          <option value="low">Ցածր</option><option value="medium">Միջին</option><option value="high">Բարձր</option>
        </select>
        <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} aria-label="Վերջնաժամկետ" />
        <button className="btn primary">Ավելացնել</button>
      </form>

      <input className="search" type="search" placeholder="Որոնել առաջադրանքներում…" value={q}
             onChange={(e) => setQ(e.target.value)} aria-label="Որոնում" />

      {error && <p className="alert" role="alert">{error}</p>}
      {loading && <p className="muted">Բեռնվում է…</p>}

      <div className="board">
        {COLS.map((col, ci) => {
          const items = tasks.filter((t) => t.status === col.key);
          return (
            <section key={col.key}
                     className={'col ' + col.key + (over === col.key ? ' over' : '')}
                     onDragOver={(e) => { e.preventDefault(); setOver(col.key); }}
                     onDragLeave={() => setOver(null)}
                     onDrop={(e) => {
                       e.preventDefault(); setOver(null);
                       const id = Number(e.dataTransfer.getData('text/plain'));
                       const t = tasks.find((x) => x.id === id);
                       if (t && t.status !== col.key) move(id, col.key);
                     }}>
              <h2>{col.title} <span className="count">{items.length}</span></h2>
              <p className="muted small">{col.hint}</p>
              {items.length === 0 && !loading && <p className="empty">Քաշիր քարտ այստեղ</p>}
              {items.map((t) => (
                <article key={t.id} className={'card p-' + t.priority} draggable
                         onDragStart={(e) => e.dataTransfer.setData('text/plain', String(t.id))}>
                  <h3>{t.title}</h3>
                  {t.description && <p className="desc">{t.description}</p>}
                  <div className="meta">
                    <span className="prio">{PRIO[t.priority]}</span>
                    {t.due_date && (
                      <span className={t.status !== 'done' && t.due_date < today ? 'late' : ''}>
                        {t.due_date}{t.status !== 'done' && t.due_date < today ? ' · ուշացած' : ''}
                      </span>
                    )}
                  </div>
                  <div className="actions">
                    <button className="btn tiny" disabled={ci === 0} onClick={() => move(t.id, COLS[ci - 1].key)} aria-label="Տեղափոխել ձախ">←</button>
                    <button className="btn tiny" disabled={ci === 2} onClick={() => move(t.id, COLS[ci + 1].key)} aria-label="Տեղափոխել աջ">→</button>
                    <button className="btn tiny" onClick={() => setEdit({ ...t })}>Խմբագրել</button>
                    <button className="btn tiny danger" onClick={() => remove(t)}>Ջնջել</button>
                  </div>
                </article>
              ))}
            </section>
          );
        })}
      </div>

      {edit && (
        <div className="modal" onClick={(e) => e.target === e.currentTarget && setEdit(null)}>
          <form className="sheet" onSubmit={saveEdit}>
            <h2>Խմբագրել առաջադրանքը</h2>
            <label>Վերնագիր<input value={edit.title} required maxLength={150} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></label>
            <label>Նկարագրություն<textarea rows={3} value={edit.description || ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></label>
            <div className="two">
              <label>Կարևորություն
                <select value={edit.priority} onChange={(e) => setEdit({ ...edit, priority: e.target.value })}>
                  <option value="low">Ցածր</option><option value="medium">Միջին</option><option value="high">Բարձր</option>
                </select>
              </label>
              <label>Կարգավիճակ
                <select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>
                  <option value="todo">Սպասվող</option><option value="in_progress">Ընթացքում</option><option value="done">Կատարված</option>
                </select>
              </label>
            </div>
            <label>Վերջնաժամկետ<input type="date" value={edit.due_date || ''} onChange={(e) => setEdit({ ...edit, due_date: e.target.value })} /></label>
            <div className="two">
              <button type="button" className="btn" onClick={() => setEdit(null)}>Չեղարկել</button>
              <button className="btn primary">Պահպանել</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
