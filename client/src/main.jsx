// main.jsx - the starting point of the React app
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css'; // our one and only CSS file

// Find <div id="root"> in index.html and draw the <App /> component inside it
createRoot(document.getElementById('root')).render(<App />);
