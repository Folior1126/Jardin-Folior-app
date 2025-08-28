
import React from 'react'
import { MONTHS } from './helpers'
import { recommend } from './aiRules'
import { iconFor } from './icons'

export default function Planner({client, setClients, catalogue, settings}){
  const [selectVeg,setSelectVeg] = React.useState('')
  const [variety,setVariety] = React.useState('')
  const [lieu,setLieu] = React.useState('Extérieur')
  const [start,setStart] = React.useState(3)
  const [end,setEnd] = React.useState(9)
  const [surface,setSurface] = React.useState(10)
  const [espL,setEspL] = React.useState(0.5)
  const [espP,setEspP] = React.useState(0.4)
  const [prix,setPrix] = React.useState(0.5)

  const series = client.series||[]

  function addSeries(){
    if(!selectVeg) return
    const id = crypto.randomUUID()
    const rec = {id, veg:selectVeg, variete:variety||null, lieu, start, end, surface:+surface, espL:+espL, espP:+espP, prix:+prix}
    setClients(prev => prev.map(c=> c.id!==client.id? c : {...c, series:[...series, rec]}))
  }
  function remove(id){
    setClients(prev => prev.map(c=> c.id!==client.id? c : {...c, series: series.filter(s=>s.id!==id)}))
  }
  function duplicate(id){
    const s = series.find(x=>x.id===id); if(!s) return
    const n = {...s, id:crypto.randomUUID()}
    setClients(prev=> prev.map(c=> c.id!==client.id? c : {...c, series:[n, ...series]}))
  }
  function ai(){
    if(!selectVeg) return
    const rec = recommend(selectVeg, (lieu==='Serre'?'serre':'ext'), settings.climate||'tempere')
    setEspL(rec.row); setEspP(rec.plant); setPrix(rec.price)
  }

  const [sortBy,setSortBy] = React.useState('start')
  const sorted = [...series].sort((a,b)=> sortBy==='start' ? (a.start-b.start) : (a.veg.localeCompare(b.veg)) )

  // Selection for bulk edit
  const [selectedIds,setSelectedIds] = React.useState([])
  function toggleSel(id, v){ setSelectedIds(v ? [...selectedIds, id] : selectedIds.filter(x=>x!==id)) }
  function setAll(v){ setSelectedIds(v ? series.map(s=>s.id) : []) }

  return (
    <div className="grid grid-2">
      <div className="card">
        <h3>Plan de culture (séries)</h3>
        <BulkToolbar selectedIds={selectedIds} client={client} setClients={setClients}/>
        <div className="flex">
          <label>Tri <select className="input" value={sortBy} onChange={e=>setSortBy(e.target.value)}><option value="start">Par début</option><option value="veg">Par culture</option></select></label>
        </div>
        <div className="tablewrap" style={{marginTop:8}}>
          <table className="table">
            <thead><tr><th><input type="checkbox" onChange={e=>setAll(e.target.checked)}/></th><th></th><th>Culture</th><th>Lieu</th><th>Période</th><th>Surface</th><th>Espacements</th><th>Nb plants</th><th>Coût</th><th></th></tr></thead>
            <tbody>
              {sorted.map((s)=>{
                const nb = Math.max(0, Math.floor(s.surface/(s.espL*s.espP))); const cout = (nb*(s.prix||0)).toFixed(2)
                const ic = iconFor(s.veg)
                return (
                  <tr key={s.id}>
                    <td><input type="checkbox" checked={selectedIds.includes(s.id)} onChange={e=>toggleSel(s.id, e.target.checked)}/></td>
                    <td>{ic.type==='img'? <img src={ic.value} alt="" style={{width:22,height:22,borderRadius:6}}/> : ic.value}</td>
                    <td>{s.veg}{s.variete?` (${s.variete})`:''}</td><td>{s.lieu}</td><td>{MONTHS[s.start]} → {MONTHS[s.end]}</td><td>{s.surface} m²</td><td>{s.espL}×{s.espP} m</td><td>{nb}</td><td>{cout} €</td>
                    <td><div className="flex"><button className="btn" onClick={()=>duplicate(s.id)}>Dupliquer</button><button className="btn" onClick={()=>remove(s.id)}>Suppr.</button></div></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3>Nouvelle série</h3>
        <div className="grid" style={{gridTemplateColumns:'repeat(2,1fr)'}}>
          <label>Culture
            <input list="veg" className="input" value={selectVeg} onChange={e=>setSelectVeg(e.target.value)}/>
            <datalist id="veg">{catalogue.map((v,i)=>(<option key={i} value={v.nom}/>))}</datalist>
          </label>
          <label>Variété
            <input list="var" className="input" value={variety} onChange={e=>setVariety(e.target.value)}/>
            <datalist id="var">{catalogue.flatMap(v=>v.varietes).map((x,i)=>(<option key={i} value={x}/>))}</datalist>
          </label>
          <label>Lieu
            <select className="input" value={lieu} onChange={e=>setLieu(e.target.value)}><option>Extérieur</option><option>Serre</option></select>
          </label>
          <div className="flex">
            <label>Début <input type="number" className="input" min="0" max="11" value={start} onChange={e=>setStart(+e.target.value)}/></label>
            <label>Fin <input type="number" className="input" min="0" max="11" value={end} onChange={e=>setEnd(+e.target.value)}/></label>
          </div>
          <label>Surface (m²) <input type="number" className="input" step="0.1" value={surface} onChange={e=>setSurface(+e.target.value)}/></label>
          <label>Prix unitaire (€) <input type="number" className="input" step="0.01" value={prix} onChange={e=>setPrix(+e.target.value)}/></label>
          <label>Espacement lignes (m) <input type="number" className="input" step="0.01" value={espL} onChange={e=>setEspL(+e.target.value)}/></label>
          <label>Espacement pieds (m) <input type="number" className="input" step="0.01" value={espP} onChange={e=>setEspP(+e.target.value)}/></label>
        </div>
        <div className="flex">
          <button className="btn" onClick={ai}>Conseil IA</button>
          <button className="btn pri" onClick={addSeries}>Ajouter</button>
        </div>
      </div>

      <div className="card" style={{gridColumn:'1/-1'}}>
        <h3>Gantt (aperçu impression)</h3>
        <div className="tablewrap">
          <div className="monthgrid">
            <div className="head">Culture</div>
            <div className="monthsHeader">{MONTHS.map(m=><div key={m} className="head">{m}</div>)}</div>
            {series.map(s=>(
              <React.Fragment key={s.id}>
                <div className="labelCell"><b>{s.veg}{s.variete?` (${s.variete})`:''}</b><div className="small">{s.lieu}</div></div>
                <div className="monthsRow">
                  <div className="bar blue" style={{gridColumn:`${s.start+1} / ${s.end+2}`}}>Culture</div>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function BulkToolbar({selectedIds, client, setClients}){
  const [loc,setLoc] = React.useState('')
  const [shift,setShift] = React.useState(0)
  const [espL,setEspL] = React.useState('')
  const [espP,setEspP] = React.useState('')
  const [prix,setPrix] = React.useState('')

  function apply(){
    if(!selectedIds || selectedIds.length===0){ alert('Sélectionne d’abord des séries.'); return }
    setClients(prev=> prev.map(c=> c.id!==client.id? c : {
      ...c,
      series: (c.series||[]).map(s=> selectedIds.includes(s.id) ? {
        ...s,
        lieu: loc || s.lieu,
        start: Math.max(0, Math.min(11, s.start + (+shift||0))),
        end: Math.max(0, Math.min(11, s.end + (+shift||0))),
        espL: espL!=='' ? +espL : s.espL,
        espP: espP!=='' ? +espP : s.espP,
        prix: prix!=='' ? +prix : s.prix
      } : s)
    }))
    alert('Modifications par lot appliquées ✔️')
  }

  return (
    <div className="flex" style={{margin:'6px 0'}}>
      <span className="small">Modif par lot :</span>
      <label>Lieu <select className="input" value={loc} onChange={e=>setLoc(e.target.value)}><option value="">(inchangé)</option><option>Extérieur</option><option>Serre</option></select></label>
      <label>Décalage mois <input className="input" type="number" value={shift} onChange={e=>setShift(+e.target.value)}/></label>
      <label>Esp. lignes <input className="input" type="number" step="0.01" value={espL} onChange={e=>setEspL(e.target.value)}/></label>
      <label>Esp. pieds <input className="input" type="number" step="0.01" value={espP} onChange={e=>setEspP(e.target.value)}/></label>
      <label>Prix <input className="input" type="number" step="0.01" value={prix} onChange={e=>setPrix(e.target.value)}/></label>
      <button className="btn" onClick={apply}>Appliquer</button>
    </div>
  )
}
