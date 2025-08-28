
import React from 'react'
import { uid } from './helpers'
import { recommend } from './aiRules'

function weekOf(date){
  const d = new Date(date); d.setHours(0,0,0,0);
  const onejan = new Date(d.getFullYear(),0,1);
  return Math.ceil((((d - onejan) / 86400000) + onejan.getDay()+1)/7);
}

export default function Tasks({client, setClients, catalogue, settings}){
  const tasks = client.tasks||[]
  const [filter,setFilter] = React.useState('all')
  const [text,setText] = React.useState('')
  const [labor,setLabor] = React.useState({hours:1, rate:20})

  function addManual(){
    const t = {id:uid(), label:text||'Tâche', week:weekOf(new Date()), status:'todo', hours: labor.hours, rate: labor.rate, cost: +(labor.hours*labor.rate).toFixed(2)}
    setClients(prev=> prev.map(c=> c.id!==client.id? c : {...c, tasks:[t, ...tasks]}))
    setText('')
  }
  function setStatus(id, st){
    setClients(prev=> prev.map(c=> c.id!==client.id? c : {...c, tasks: tasks.map(t=> t.id===id? {...t, status:st} : t)}))
  }
  function remove(id){ setClients(prev=> prev.map(c=> c.id!==client.id? c : {...c, tasks: tasks.filter(t=>t.id!==id)})) }

  function generateFromSeries(){
    const series = client.series||[]
    const out = []
    for(const s of series){
      const rec = recommend(s.veg, s.lieu==='Serre'?'serre':'ext', settings.climate)
      const nb = Math.max(0, Math.floor((s.surface||0)/(s.espL*s.espP)))
      // Approx weeks from month indexes (+climate offset)
      const shift = rec.monthOffset||0
      const wSemis = ((s.start+shift)+1)*4-2
      const wPlant = ((s.start+shift)+2)*4-2
      const tray = rec.trayCells||104, seedPerCell = rec.seedPerCell||1, germ = rec.germ||0.9
      const trays = Math.ceil(nb / tray)
      const seeds = Math.ceil(nb * (1/germ) * seedPerCell)
      out.push(
        {id:uid(), seriesId:s.id, type:'semis', label:`Semis ${s.veg}${s.variete?` (${s.variete})`:''}`, week:wSemis, status:'todo', qtySeeds:seeds, trays, hours:1, rate: labor.rate, cost: labor.rate},
        {id:uid(), seriesId:s.id, type:'plantation', label:`Plantation ${s.veg}${s.variete?` (${s.variete})`:''}`, week:wPlant, status:'todo', qtyPlants:nb, hours:2, rate:labor.rate, cost: +(2*labor.rate).toFixed(2)}
      )
      // Maintenance: désherbage (toutes les 4 semaines) et irrigation (toutes les 2) pendant la période
      const startW = ((s.start+shift)+1)*4
      const endW = ((s.end+shift)+1)*4
      for(let w=startW; w<=endW; w+=4){
        out.push({id:uid(), seriesId:s.id, type:'desherbage', label:`Désherbage ${s.veg}`, week:w, status:'todo', hours:1, rate:labor.rate, cost: labor.rate})
      }
      for(let w=startW; w<=endW; w+=2){
        out.push({id:uid(), seriesId:s.id, type:'irrigation', label:`Irrigation ${s.veg}`, week:w, status:'todo', hours:0.5, rate:labor.rate, cost: +(0.5*labor.rate).toFixed(2)})
      }
      // Palissage pour cultures concernées
      if(['Tomate','Haricot à rames','Concombre','Poivron','Piment'].includes(s.veg)){
        for(let w=startW+2; w<=endW; w+=4){
          out.push({id:uid(), seriesId:s.id, type:'palissage', label:`Palissage ${s.veg}`, week:w, status:'todo', hours:1, rate:labor.rate, cost: labor.rate})
        }
      }
    }
    setClients(prev=> prev.map(c=> c.id!==client.id? c : {...c, tasks:[...out, ...tasks]}))
  }

  const filtered = tasks.filter(t => filter==='all' ? true : (filter==='todo'? t.status==='todo' : (filter==='done'? t.status==='done' : t.status==='late')))
  const totalCost = filtered.reduce((a,b)=>a+(+b.cost||0),0).toFixed(2)

  return (
    <div className="grid">
      <div className="card">
        <h3>Tâches hebdomadaires</h3>
        <div className="flex">
          <select className="input" value={filter} onChange={e=>setFilter(e.target.value)}>
            <option value="all">Toutes</option>
            <option value="todo">À faire</option>
            <option value="done">Réalisées</option>
            <option value="late">En retard</option>
          </select>
          <div className="small">Coût total (filtré) : {totalCost} €</div>
          <button className="btn" onClick={generateFromSeries}>Générer depuis les séries</button>
        </div>
        <div className="tablewrap" style={{marginTop:8}}>
          <table className="table">
            <thead><tr><th>Tâche</th><th>Type</th><th>Semaine</th><th>Détails</th><th>Heures</th><th>€/h</th><th>Coût</th><th>Statut</th><th></th></tr></thead>
            <tbody>
              {filtered.map(t=>(
                <tr key={t.id}>
                  <td>{t.label}</td>
                  <td className="small">{t.type||''}</td>
                  <td>S{t.week}</td>
                  <td className="small">{t.qtySeeds?`Semences: ${t.qtySeeds} graines; `:''}{t.trays?`Caisses: ${t.trays}; `:''}{t.qtyPlants?`Plants: ${t.qtyPlants}`:''}</td>
                  <td>{t.hours||0}</td>
                  <td>{t.rate||0}</td>
                  <td>{t.cost||0} €</td>
                  <td>
                    <select className="input" value={t.status} onChange={e=>setStatus(t.id, e.target.value)}>
                      <option value="todo">À faire</option><option value="done">Réalisée</option><option value="late">En retard</option>
                    </select>
                  </td>
                  <td><button className="btn" onClick={()=>remove(t.id)}>Suppr.</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small">Semences & caisses calculées depuis la densité (espacements) et un taux de germination par culture.</p>
      </div>

      <div className="card">
        <h3>Ajouter une tâche</h3>
        <div className="grid" style={{gridTemplateColumns:'repeat(2,1fr)'}}>
          <label>Tâche <input className="input" value={text} onChange={e=>setText(e.target.value)} placeholder="Désherbage planche A1"/></label>
          <label>Semaine (auto) <input className="input" disabled value={weekOf(new Date())}/></label>
          <label>Heures <input className="input" type="number" step="0.25" value={labor.hours} onChange={e=>setLabor({...labor, hours:+e.target.value})}/></label>
          <label>€/h <input className="input" type="number" step="0.5" value={labor.rate} onChange={e=>setLabor({...labor, rate:+e.target.value})}/></label>
        </div>
        <div className="flex"><button className="btn pri" onClick={addManual}>Ajouter</button></div>
      </div>
    </div>
  )
}
