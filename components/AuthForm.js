'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const data = Object.fromEntries(new FormData(e.target));
    try {
      const r = await fetch('/api/auth/' + mode, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Սխալ');
      router.push('/');
      router.refresh();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const isReg = mode === 'register';
  return (
    <main className="auth">
      <div className="auth-hero">
        <h1>Օրակարգ</h1>
        <p>Երեք սյունակ՝ սպասվող, ընթացքում, կատարված։ Քաշիր քարտերը և տես, թե որքան ես առաջացել։</p>
        <div className="mini" aria-hidden="true">
          <span className="mc todo">Գրել հաշվետվություն</span>
          <span className="mc prog">Պատրաստել շնորհանդես</span>
          <span className="mc done">Ուղարկել նամակը</span>
        </div>
      </div>
      <form className="auth-card" onSubmit={submit}>
        <h2>{isReg ? 'Ստեղծել հաշիվ' : 'Մուտք'}</h2>
        {error && <p className="alert" role="alert">{error}</p>}
        {isReg && (
          <label>Անուն<input name="name" required maxLength={80} autoComplete="name" /></label>
        )}
        <label>Էլ. հասցե<input type="email" name="email" required autoComplete="email" /></label>
        <label>Գաղտնաբառ
          <input type="password" name="password" required minLength={isReg ? 6 : undefined}
                 autoComplete={isReg ? 'new-password' : 'current-password'} />
        </label>
        <button className="btn primary wide" disabled={busy}>
          {busy ? 'Սպասիր…' : isReg ? 'Ստեղծել հաշիվ' : 'Մուտք գործել'}
        </button>
        <p className="switch">
          {isReg ? 'Արդեն հաշիվ ունե՞ս։ ' : 'Հաշիվ չունե՞ս։ '}
          <button type="button" className="link" onClick={() => { setMode(isReg ? 'login' : 'register'); setError(''); }}>
            {isReg ? 'Մուտք գործել' : 'Գրանցվել'}
          </button>
        </p>
      </form>
    </main>
  );
}
