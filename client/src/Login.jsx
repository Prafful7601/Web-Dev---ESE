// Login.jsx - one screen that works for both Login and Register
import { useState } from 'react';
import { request } from './api.js';
import Logo from './Logo.jsx';

export default function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false); // false = Login mode, true = Register mode
  const [username, setUsername] = useState('');        // what the user types in the username box
  const [password, setPassword] = useState('');        // what the user types in the password box
  const [error, setError] = useState('');              // error message to show (if any)
  const [busy, setBusy] = useState(false);             // true while we wait for the backend

  // Runs when the form is submitted
  async function handleSubmit(e) {
    e.preventDefault(); // stop the browser from reloading the page
    setError('');
    setBusy(true);

    // Pick the right backend route based on the mode
    const path = isRegister ? '/auth/register' : '/auth/login';

    try {
      const data = await request(path, 'POST', { username, password });
      onLogin(data.token, username); // give the token (and name) to App.jsx
    } catch (err) {
      setError(err.message); // e.g. "Wrong username or password"
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <Logo />

      <div className="panel auth-card">
        <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
        <p className="muted">
          {isRegister ? 'Sign up to start tracking your tasks.' : 'Log in to see your tasks.'}
        </p>

        <form onSubmit={handleSubmit}>
          <label className="field">
            <span>Username</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoFocus
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
            />
          </label>

          {error && <p className="error">{error}</p>}

          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
          </button>
        </form>

        {/* Toggle between Login and Register */}
        <p className="muted auth-switch">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            className="link"
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
            }}
          >
            {isRegister ? 'Log in' : 'Sign up'}
          </button>
        </p>
      </div>
    </div>
  );
}
