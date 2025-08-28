
import React from 'react'
import { setCustomIcon, resetCustomIcons } from './icons'

export default function Settings({settings, setSettings}){
  const [name,setName] = React.useState('Tomate')
  function onIconFile(e){
    const f = e.target.files?.[0]; if(!f) return;
    const fr = new FileReader(); fr.onload = () => { setCustomIcon(name, fr.result); alert('Icône enregistrée ✔️'); }; fr.readAsDataURL(f);
  }
  return (
    <div className="grid">
      <div className="card">
        <h3>Paramètres généraux</h3>
        <div className="grid" style={{gridTemplateColumns:'repeat(3,1fr)'}}>
          <label>Thème
            <select className="input" value={settings.theme||'auto'} onChange={e=>setSettings({...settings, theme:e.target.value})}>
              <option value="auto">Auto (suivre système)</option>
              <option value="light">Clair</option>
              <option value="dark">Sombre</option>
            </select>
          </label>
          <label>Climat
            <select className="input" value={settings.climate||'tempere'} onChange={e=>setSettings({...settings, climate:e.target.value})}>
              <option value="tempere">Tempéré</option>
              <option value="mediterraneen">Méditerranéen (dates + tôt)</option>
              <option value="montagne">Montagne (dates + tard)</option>
            </select>
          </label>
          <div className="small" style={{gridColumn:'1/-1'}}>Le thème s’applique immédiatement. Le climat décale les mois dans les calculs IA.</div>
        </div>
      </div>

      <div className="card">
        <h3>Icônes personnalisées</h3>
        <div className="grid" style={{gridTemplateColumns:'repeat(3,1fr)'}}>
          <label>Culture <input className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="ex: Tomate"/></label>
          <label className="btn">Téléverser PNG/SVG<input type="file" accept="image/*" onChange={onIconFile} style={{display:'none'}}/></label>
          <button className="btn" onClick={()=>{resetCustomIcons(); alert('Icônes personnalisées réinitialisées')}}>Réinitialiser</button>
        </div>

        <h4 style={{marginTop:12}}>Bibliothèque d’icônes (par défaut)</h4>
        <div className="kit">
          {['tomato','carrot','lettuce','onion','pepper'].map(n => (
            <button key={n} className="btn" onClick={async()=>{
              const res = await fetch('/icons/'+n+'.svg'); const txt = await res.text();
              const dataUrl = 'data:image/svg+xml;base64,'+btoa(txt);
              const nameInput = document.querySelector('input[placeholder="ex: Tomate"]');
              const nameVal = (nameInput && nameInput.value) || 'Tomate';
              const map = JSON.parse(localStorage.getItem('customIcons')||'{}'); map[nameVal]=dataUrl; localStorage.setItem('customIcons', JSON.stringify(map));
              alert('Icône '+n+' appliquée à '+nameVal);
            }}>{n}.svg</button>
          ))}
        </div>
        <p className="small">Tu peux charger une image qui sera affichée à la place de l’emoji pour cette culture.</p>
      </div>

      <div className="card">
        <h3>Synchronisation (backend)</h3>
        <div className="grid" style={{gridTemplateColumns:'repeat(2,1fr)'}}>
          <label>Mode
            <select className="input" value={settings.sync?.mode||'none'} onChange={e=>setSettings({...settings, sync:{...settings.sync, mode:e.target.value}})}>
              <option value="none">Aucun (local)</option>
              <option value="supabase">Supabase (recommandé)</option>
              <option value="api">API Express</option>
            </select>
          </label>
          <label>Identifiant utilisateur <input className="input" value={settings.sync?.userId||''} onChange={e=>setSettings({...settings, sync:{...settings.sync, userId:e.target.value}})}/></label>
          <label>Supabase URL <input className="input" value={settings.sync?.supabaseUrl||''} onChange={e=>setSettings({...settings, sync:{...settings.sync, supabaseUrl:e.target.value}})}/></label>
          <label>Supabase Anon Key <input className="input" value={settings.sync?.supabaseKey||''} onChange={e=>setSettings({...settings, sync:{...settings.sync, supabaseKey:e.target.value}})}/></label>
          <label>API URL (Express) <input className="input" value={settings.sync?.apiUrl||''} onChange={e=>setSettings({...settings, sync:{...settings.sync, apiUrl:e.target.value}})}/></label>
        </div>
        <p className="small">Supabase : crée la table <code>jardin_clients</code> (user_id + data) puis utilise les boutons Sync ↥/↧.</p>
      </div>
    </div>
  )
}

<div className="card">
  <h3>Maintenance PWA</h3>
  <div className="flex">
    <button className="btn" onClick={async ()=>{
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map(r=>r.unregister()));
      }
      if (caches && caches.keys) {
        const keys = await caches.keys();
        await Promise.all(keys.map(k=>caches.delete(k)));
      }
      localStorage.removeItem('vite-plugin-pwa:manifest');
      alert('Cache PWA vidé. Recharge la page (Ctrl+F5).');
    }}>Purger le cache PWA</button>
  </div>
  <p className="small">Si une page reste blanche en dev, purge le cache puis recharge.</p>
</div>

