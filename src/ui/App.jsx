
import React from 'react'
import Planner from './Planner'
import Tasks from './Tasks'
import Parcellaire from './Parcellaire'
import ParcellaireVisual from './ParcellaireVisual'
import Analytics from './Analytics'
import Orders from './Orders'
import Media from './Media'
import Settings from './Settings'
import Labels from './Labels'
import Templates from './Templates'
import AuthPanel from './Auth'
import Report from './Report'
import { useLocal, downloadJSON } from './helpers'
import { DataSync } from './DataSync'

export default function App(){
  const [tab,setTab] = useLocal('tab','planner')
  const [catalogue,setCatalogue] = useLocal('catalogue', [])
  const [clients,setClients] = useLocal('clients', [])
  const [active,setActive] = useLocal('activeClient', null)
  const [settings,setSettings] = useLocal('settings', {climate:'tempere', theme:'auto', sync:{mode:'none', supabaseUrl:'', supabaseKey:'', apiUrl:'', userId:'demo'}})

  React.useEffect(()=>{ if(catalogue.length===0){ fetch('/legumes.json').then(r=>r.json()).then(setCatalogue).catch(()=>{}) } },[])
  React.useEffect(()=>{ // apply theme
    const theme = settings.theme||'auto'; localStorage.setItem('theme', theme); document.documentElement.setAttribute('data-theme', theme==='auto'?'':theme);
  },[settings.theme])

  const client = clients.find(c=>c.id===active)||null
  const [showReport,setShowReport] = React.useState(false)

  function addClient(){
    const nom = prompt('Nom du client ?')
    if(!nom) return
    const c = {id:crypto.randomUUID(), nom, legumes:[], series:[], tasks:[], parcels:[], media:[], harvests:[]}
    setClients([c, ...clients]); setActive(c.id)
  }
  function renameClient(){
    if(!client) return
    const nom = prompt('Nouveau nom ?', client.nom); if(!nom) return
    setClients(clients.map(c=> c.id===client.id? {...c, nom} : c))
  }
  function removeClient(){
    if(!client) return; if(!confirm('Supprimer ce client ?')) return
    setClients(clients.filter(c=>c.id!==client.id)); setActive(null)
  }

  function exportData(){
    downloadJSON('jardin_suite_export.json', {clients, settings})
  }
  function importData(e){
    const f = e.target.files?.[0]; if(!f) return
    const fr = new FileReader(); fr.onload = () => {
      try{ const parsed = JSON.parse(fr.result); setClients(parsed.clients||[]); setSettings(parsed.settings||settings); alert('Import réussi ✔️') }catch{ alert('Fichier invalide') }
    }; fr.readAsText(f)
  }

  async function syncSave(){
    try{
      const ds = new DataSync(settings.sync||{});
      const ok = await ds.save((settings.sync?.userId)||'demo', {clients, settings});
      alert(ok? 'Synchronisé (upload) ✔️' : 'Sync désactivée');
    }catch(e){ alert('Erreur sync: '+e.message) }
  }
  async function syncLoad(){
    try{
      const ds = new DataSync(settings.sync||{});
      const data = await ds.load((settings.sync?.userId)||'demo');
      if(data){ setClients(data.clients||[]); setSettings(data.settings||settings); alert('Synchronisé (download) ✔️') } else { alert('Aucune donnée distante') }
    }catch(e){ alert('Erreur sync: '+e.message) }
  }

  const Tabs = [
    ['planner','📊', 'Plan de culture (Gantt)'],
    ['tasks','✅', 'Tâches & hebdo'],
    ['parcels','🗺️', 'Parcellaire (liste)'],
    ['parcelsVisual','🧩', 'Parcellaire (drag & drop)'],
    ['orders','🧾', 'Commandes semences/plants'],
    ['analytics','📈', 'Analyses & rendements'],
    ['media','📷', 'Notes & photos'],
    ['labels','🧾', 'Étiquettes & QR'],
    ['templates','📚', 'Templates'],
    ['auth','👥', 'Multi-utilisateur'],
    ['settings','⚙️', 'Paramètres']
  ]

  return (
    <div className="layout">
      <aside className="side">
        {Tabs.map(([k,icon,label])=>(
          <button key={k} className={'iconbtn '+(tab===k?'active':'')} title={label} onClick={()=>setTab(k)}>{icon}</button>
        ))}
        <div style={{height:10}}/>
        <button className="iconbtn" title="Nouveau client" onClick={addClient}>➕</button>
      </aside>

      <div>
        <div className="top">
          <div className="wrap">
            <div className="brand"><div className="badge">🌱</div><div>Jardin Suite+</div></div>
            <div className="flex">
              <select className="input" value={active||''} onChange={e=>setActive(e.target.value||null)}>
                <option value="">— Client —</option>
                {clients.map(c=><option key={c.id} value={c.id}>{c.nom}</option>)}
              </select>
              {client && <button className="btn" onClick={renameClient}>Renommer</button>}
              {client && <button className="btn" onClick={removeClient}>Supprimer</button>}
              <button className="btn" onClick={()=>window.print()}>Exporter PDF</button>
              {client && <button className="btn" onClick={()=>setShowReport(true)}>Rapport PDF</button>}
              <button className="btn" onClick={exportData}>Exporter JSON</button>
              <label className="btn">Importer JSON<input type="file" accept="application/json" onChange={importData} style={{display:'none'}}/></label>
              <button className="btn" onClick={syncSave}>Sync ↥</button>
              <button className="btn" onClick={syncLoad}>Sync ↧</button>
            </div>
          </div>
        </div>

        <div className="container">
          {!client && <p className="small">Ajoute un client (➕) puis sélectionne-le dans la liste.</p>}
          {client && tab==='planner' && <Planner client={client} setClients={setClients} catalogue={catalogue} settings={settings}/>}
          {client && tab==='tasks' && <Tasks client={client} setClients={setClients} catalogue={catalogue} settings={settings}/>}
          {client && tab==='parcels' && <Parcellaire client={client} setClients={setClients}/>}
          {client && tab==='parcelsVisual' && <ParcellaireVisual client={client} setClients={setClients}/>}
          {client && tab==='orders' && <Orders client={client} catalogue={catalogue}/>}
          {client && tab==='analytics' && <Analytics client={client}/>}
          {client && tab==='media' && <Media client={client} setClients={setClients}/>}
          {client && tab==='labels' && <Labels client={client} setClients={setClients}/>}
          {client && tab==='templates' && <Templates client={client} setClients={setClients} catalogue={catalogue}/>}
          {tab==='auth' && <AuthPanel settings={settings} setSettings={setSettings}/>}
          {tab==='settings' && <Settings settings={settings} setSettings={setSettings}/>}
        
      {showReport && client && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,.4)',zIndex:9999,display:'grid',placeItems:'center'}}>
          <div style={{background:'var(--panel)',border:'1px solid var(--border)',borderRadius:12, overflow:'auto', maxHeight:'90vh', width:'min(1200px, 96vw)'}}>
            <Report client={client} onClose={()=>setShowReport(false)}/>
          </div>
        </div>
      )}
</div>
      </div>
    </div>
  )
}
