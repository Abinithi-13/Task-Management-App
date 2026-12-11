import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './useAuth.js';

export default function AuthForm({ mode }) {
  const registerMode = mode === 'register';
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function update(event) {
    setForm((value) => ({ ...value, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (registerMode) await signUp({ ...form, name: form.name.trim(), email: form.email.trim() });
      else await signIn({ email: form.email.trim(), password: form.password });
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-logo" aria-hidden="true">T</div>
        <p className="auth-kicker">TASKFLOW</p>
        <h1>{registerMode ? 'Create your account' : 'Welcome back'}</h1>
        <p className="auth-description">
          {registerMode ? 'Organize your work, one task at a time.' : 'Sign in to pick up where you left off.'}
        </p>
        <form onSubmit={submit}>
          {registerMode && (
            <label>Name
              <input autoComplete="name" maxLength={80} name="name" onChange={update} required value={form.name} />
            </label>
          )}
          <label>Email
            <input autoComplete="email" name="email" onChange={update} required type="email" value={form.email} />
          </label>
          <label>Password
            <input
              autoComplete={registerMode ? 'new-password' : 'current-password'}
              minLength={registerMode ? 8 : undefined}
              name="password"
              onChange={update}
              required
              type="password"
              value={form.password}
            />
            {registerMode && <small>Use at least 8 characters.</small>}
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" disabled={busy} type="submit">
            {busy ? 'Please wait…' : registerMode ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <p className="auth-switch">
          {registerMode ? 'Already have an account?' : 'New to Taskflow?'}{' '}
          <Link to={registerMode ? '/login' : '/register'}>{registerMode ? 'Sign in' : 'Create an account'}</Link>
        </p>
      </section>
    </main>
  );
}
