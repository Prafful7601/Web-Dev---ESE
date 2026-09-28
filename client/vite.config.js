// vite.config.js - tells Vite (the dev server) that we are using React
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],        // lets Vite understand JSX (HTML-like code inside JavaScript)
  server: { port: 5173 },    // the frontend runs at http://localhost:5173
});
