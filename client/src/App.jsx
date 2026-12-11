// App.jsx - decides what to show: the Login page, or the app itself (Workspace)
import { useState } from 'react';
import Login from './Login.jsx';
import Workspace from './Workspace.jsx';

export default function App() {
  // Start with whatever is saved in the browser (null if never logged in)
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [username, setUsername] = useState(localStorage.getItem('username') || '');

  // Called by the Login page after a successful login/register
  function handleLogin(newToken, name) {
    localStorage.setItem('token', newToken); // save it so a page refresh keeps us logged in
    localStorage.setItem('username', name);  // remember the name to show in the top bar
    setToken(newToken);                      // update state -> React re-draws and shows the app
    setUsername(name);
  }

  // Called when "Log out" is clicked (or the token stops working)
  function handleLogout() {
    localStorage.removeItem('token'); // forget the token
    localStorage.removeItem('username');
    setToken(null);                   // React re-draws and shows Login
  }

  // If we have a token show the app, otherwise show Login
  return token ? (
    <Workspace username={username} onLogout={handleLogout} />
  ) : (
    <Login onLogin={handleLogin} />
  );
}
