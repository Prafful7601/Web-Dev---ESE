// Login.jsx - one screen that works for both Login and Register
import { useState } from 'react';
import { request } from './api.js';

export default function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false); // false = Login mode, true = Register mode
  const [username, setUsername] = useState('');        // what the user types in the username box
  const [password, setPassword] = useState('');        // what the user types in the password box
  const [error, setError] = useState('');              // error message to show (if any)

  // Runs when the form is submitted
  async function handleSubmit(e) {
    e.preventDefault(); // stop the browser from reloading the page
    setError('');

    // Pick the right backend route based on the mode
    const path = isRegister ? '/auth/register' : '/auth/login';

    try {
      const data = await request(path, 'POST', { username, password });
      onLogin(data.token); // give the token to App.jsx
    } catch (err) {
      setError(err.message); // e.g. "Wrong username or password"
    }
  }

  return (
    <div className="card">
      <h1>{isRegister ? 'Register' : 'Login'}</h1>

      <form onSubmit={handleSubmit}>
        <input
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">{isRegister ? 'Register' : 'Login'}</button>
      </form>

      {error && <p className="error">{error}</p>}

      {/* Toggle between Login and Register */}
      <p>
        {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
        <button className="link" onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? 'Login' : 'Register'}
        </button>
      </p>
    </div>
  );
}
