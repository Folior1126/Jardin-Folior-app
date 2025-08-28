
import React from 'react'

export default function Analytics({client}){
  const series = client.series||[]
  const harvests = client.harvests||[]
  const tasks = client.tasks||[]

  const plannedPlants = series.reduce((a,s)=>a+Math.max(0, Math.floor(s.surface/(s.espL*s.espP))),0)
  const plannedCost = series.reduce((a,s)=>a+Math.max(0, Math.floor(s.surface/(s.espL*s.espP)))*(s.prix||0),0)
  const laborCost = tasks.reduce((a,t)=>a+(+t.cost||0),0)
  const harvestedKg = harvests.reduce((a,h)=>a+(+h.qty||0),0)

  // Rendements par culture (générique)
  const byVeg = {}
  for(const h of harvests){
    if(h.seriesId){
      const s = series.find(x=>x.id===h.seriesId)
      const key = s ? (s.veg+(s.variete?` (${s.variete})`:'')) : (h.veg||'Divers')
      byVeg[key] = (byVeg[key]||0) + (+h.qty||0)
    }else{
      byVeg[h.veg||'Divers'] = (byVeg[h.veg||'Divers']||0) + (+h.qty||0)
    }
  }
  const rows = Object.entries(byVeg).map(([veg,kg])=>({veg,kg}))

  // Rendements par variété (clé déjà culture+variété ci‑dessus)
  const rowsVariete = rows

  // Rendements par parcelle (via seriesId lié à ParcellaireVisual)
  const byParcel = {}
  for(const h of harvests){
    const s = series.find(x=>x.id===h.seriesId)
    const place = (client.parcels||[]).find(p=> p.seriesId && s && p.seriesId===s.id )
    const key = place ? `${place.name}|${place.year}` : 'Non placée|—'
    byParcel[key] = (byParcel[key]||0) + (+h.qty||0)
  }
  const rowsParcel = Object.entries(byParcel).map(([k,kg])=>{
    const [name,year] = k.split('|'); return {name, year, kg}
  })

  return (
    <div className="grid">
      <div className="card">
        <h3>Indicateurs</h3>
        <div className="kit">
          <span className="chip">Plants prévus: <b>{plannedPlants}</b></span>
          <span className="chip">Coût plants estimé: <b>{plannedCost.toFixed(2)} €</b></span>
          <span className="chip">Coût main-d’œuvre: <b>{laborCost.toFixed(2)} €</b></span>
          <span className="chip">Récolté (kg): <b>{harvestedKg}</b></span>
        </div>
      </div>

      <div className="card">
        <h3>Rendements par série/culture</h3>
        <div className="tablewrap" style={{marginTop:8}}>
          <table className="table"><thead><tr><th>Série / Culture</th><th>Kg récoltés</th></tr></thead><tbody>
            {rows.map((r,i)=>(<tr key={i}><td>{r.veg}</td><td>{r.kg}</td></tr>))}
            {rows.length===0 && <tr><td colSpan="2" className="small">Pas encore de saisies de récolte.</td></tr>}
          </tbody></table>
        </div>
      </div>

      <div className="card">
        <h3>Rendements par variété</h3>
        <div className="tablewrap" style={{marginTop:8}}>
          <table className="table"><thead><tr><th>Culture (variété)</th><th>Kg récoltés</th></tr></thead><tbody>
            {rowsVariete.map((r,i)=>(<tr key={i}><td>{r.veg}</td><td>{r.kg}</td></tr>))}
            {rowsVariete.length===0 && <tr><td colSpan="2" className="small">Aucune donnée.</td></tr>}
          </tbody></table>
        </div>
      </div>

      <div className="card">
        <h3>Rendements par parcelle</h3>
        <div className="tablewrap" style={{marginTop:8}}>
          <table className="table"><thead><tr><th>Parcelle</th><th>Année</th><th>Kg récoltés</th></tr></thead><tbody>
            {rowsParcel.map((r,i)=>(<tr key={i}><td>{r.name}</td><td>{r.year}</td><td>{r.kg}</td></tr>))}
            {rowsParcel.length===0 && <tr><td colSpan="3" className="small">Aucune donnée.</td></tr>}
          </tbody></table>
        </div>
      </div>
    </div>
  )
}
