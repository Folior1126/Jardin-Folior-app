
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './ui/App'
import './styles.css'

// === DIAGNOSTIC HOOKS ===
window.addEventListener('error', (e)=>{
  console.error('[WindowError]', e.error || e.message);
});
window.addEventListener('unhandledrejection', (e)=>{
  console.error('[PromiseRejection]', e.reason);
});
function showFatal(err){
  const el = document.createElement('pre');
  el.style.cssText='white-space:pre-wrap;padding:16px;margin:16px;border:1px solid #f00;background:#1a1a1a;color:#ff6b6b;border-radius:8px;';
  el.textContent = 'Erreur critique lors du rendu :\n\n' + (err?.stack || err);
  document.body.prepend(el);
}


// apply saved theme
const saved = localStorage.getItem('theme')
if(saved){ document.documentElement.setAttribute('data-theme', saved==='auto'?'':saved) }

try{
ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>)
}catch(e){ console.error(e); showFatal(e); }


if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(()=>{});
  });
}


// Enregistrer le Service Worker uniquement en production
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
