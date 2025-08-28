
import React from 'react'

export default function Orders({client, catalogue}){
  const series = client.series||[]
  const grouped = {}
  for(const s of series){
    const nb = Math.max(0, Math.floor(s.surface/(s.espL*s.espP)))
    grouped[s.veg] = grouped[s.veg] || {plants:0, price:0}
    grouped[s.veg].plants += nb
    grouped[s.veg].price += nb * (s.prix||0)
  }
  const rows = Object.entries(grouped).map(([veg,vals])=>({veg, plants:vals.plants, total:+vals.price.toFixed(2)}))

  function exportCSV(){
    let csv = 'Culture;Nombre de plants;Coût total (€)\n'
    for(const r of rows){ csv += `${r.veg};${r.plants};${r.total}\n` }
    const blob = new Blob([csv],{type:'text/csv'}); const a = document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='liste_commandes.csv'; a.click(); URL.revokeObjectURL(a.href)
  }

  return (
    <div className="card">
      <h3>Liste de semences & plants à commander</h3>
      <div className="tablewrap" style={{marginTop:8}}>
        <table className="table">
          <thead><tr><th>Culture</th><th>Nb de plants</th><th>Coût estimé</th></tr></thead>
          <tbody>
            {rows.map((r,i)=>(<tr key={i}><td>{r.veg}</td><td>{r.plants}</td><td>{r.total} €</td></tr>))}
            {rows.length===0 && <tr><td colSpan="3" className="small">Aucune série. Ajoute des séries dans l’onglet 📊.</td></tr>}
          </tbody>
        </table>
      </div>
      <button className="btn pri" onClick={exportCSV}>Exporter en CSV</button>
    </div>
  )
}
