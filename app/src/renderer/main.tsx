/**
 * 🐢 AetherCast - React Entry Point
 * 🐢
 * 🐢 Application bootstrap file that mounts the React application
 * 🐢 to the DOM and enables React Strict Mode for development.
 * 🐢
 * 🐢 @module main
 * 🐢 @author AetherCast Team
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/globals.css';

// 🐢 Mount the React application with StrictMode enabled
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
