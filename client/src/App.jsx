// App.jsx - decides which page to show: Login or Tasks
import { useState } from 'react';
import Login from './Login.jsx';
import Tasks from './Tasks.jsx';

export default function App() {
  // Start with whatever token is saved in the browser (null if never logged in)
  const [token, setToken] = useState(localStorage.getItem('token'));

  // Called by the Login page after a successful login/register
  function handleLogin(newToken) {
    localStorage.setItem('token', newToken); // save it so a page refresh keeps us logged in
    setToken(newToken);                      // update state -> React re-draws and shows Tasks
  }

  // Called by the Tasks page when "Logout" is clicked
  function handleLogout() {
    localStorage.removeItem('token'); // forget the token
    setToken(null);                   // React re-draws and shows Login
  }

  // If we have a token show Tasks, otherwise show Login
  return token ? <Tasks onLogout={handleLogout} /> : <Login onLogin={handleLogin} />;
}
