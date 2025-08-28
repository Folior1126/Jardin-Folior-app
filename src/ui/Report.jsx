
import React from 'react'
import { MONTHS } from './helpers'

export default function Report({client, onClose}){
  const series = client.series||[]
  const tasks = client.tasks||[]
  const orders = (()=>{
    const grouped = {}
    for(const s of series){
      const nb = Math.max(0, Math.floor(s.surface/(s.espL*s.espP)))
      grouped[s.veg] = grouped[s.veg] || {plants:0, price:0}
      grouped[s.veg].plants += nb
      grouped[s.veg].price += nb * (s.prix||0)
    }
    return Object.entries(grouped).map(([veg,vals])=>({veg, plants:vals.plants, total:+vals.price.toFixed(2)}))
  })()

  React.useEffect(()=>{
    // auto print when opened
    setTimeout(()=>{ window.print(); }, 300)
  },[])

  return (
    <div style={{padding:24, maxWidth:1100, margin:'0 auto'}}>
      <h1 style={{margin:'0 0 8px'}}>Plan annuel — {client.nom}</h1>
      <div style={{display:'flex',gap:16,flexWrap:'wrap',marginBottom:12}}>
        <div><b>Séries</b>: {series.length}</div>
        <div><b>Tâches</b>: {tasks.length}</div>
        <div><b>Commandes (cultures)</b>: {orders.length}</div>
      </div>

      <h2>1. Séries & Gantt (résumé)</h2>
      <table className="table" style={{width:'100%'}}>
        <thead><tr><th>Culture</th><th>Lieu</th><th>Période</th><th>Surface</th><th>Espacements</th><th>Nb plants</th><th>Coût</th></tr></thead>
        <tbody>
          {series.map(s=>{
            const nb = Math.max(0, Math.floor(s.surface/(s.espL*s.espP))); const cout = (nb*s.prix).toFixed(2)
            return (<tr key={s.id}><td>{s.veg}{s.variete?` (${s.variete})`:''}</td><td>{s.lieu}</td><td>{MONTHS[s.start]} → {MONTHS[s.end]}</td><td>{s.surface} m²</td><td>{s.espL}×{s.espP}</td><td>{nb}</td><td>{cout} €</td></tr>)
          })}
        </tbody>
      </table>

      <div style={{height:24}}/>
      <h2>2. Tâches (extrait)</h2>
      <table className="table" style={{width:'100%'}}>
        <thead><tr><th>Tâche</th><th>Type</th><th>Semaine</th><th>Heures</th><th>Coût</th><th>Statut</th></tr></thead>
        <tbody>
          {tasks.slice(0,60).map(t=>(<tr key={t.id}><td>{t.label}</td><td>{t.type||''}</td><td>S{t.week}</td><td>{t.hours||0}</td><td>{t.cost||0} €</td><td>{t.status}</td></tr>))}
        </tbody>
      </table>

      <div style={{height:24}}/>
      <h2>3. Commandes (à transmettre)</h2>
      <table className="table" style={{width:'100%'}}>
        <thead><tr><th>Culture</th><th>Nb plants</th><th>Coût estimé</th></tr></thead>
        <tbody>
          {orders.map((r,i)=>(<tr key={i}><td>{r.veg}</td><td>{r.plants}</td><td>{r.total} €</td></tr>))}
        </tbody>
      </table>

      <div style={{height:24}}/>
      <div style={{display:'flex',justifyContent:'space-between'}}>
        <div className="small">Généré avec Jardin Suite — {new Date().toLocaleString()}</div>
        <button className="btn" onClick={onClose}>Fermer</button>
      </div>
    </div>
  )
}
