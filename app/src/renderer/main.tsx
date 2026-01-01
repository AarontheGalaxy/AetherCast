/**
 * 🐢 AetherCast - React Entry Point
 * 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
 * 🐢
 * 🐢 Application bootstrap file that mounts the React application
 * 🐢 to the DOM and enables React Strict Mode for development.
 * 🐢
 * 🐢 @module main
 * 🐢 @author Eren (@AarontheGalaxy)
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
