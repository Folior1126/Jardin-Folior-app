
import React from 'react'

export default function Templates({client, setClients, catalogue}){
  const [templates,setTemplates] = React.useState(()=>{ try{ return JSON.parse(localStorage.getItem('templates')||'[]') }catch{return []} })
  const [name,setName] = React.useState('Template salade de printemps')
  const [tpl,setTpl] = React.useState({veg:'Laitue / Salade', variete:'', lieu:'Extérieur', start:2, end:5, surface:10, espL:0.3, espP:0.3, prix:0.35})

  function save(){
    const next = [{id:crypto.randomUUID(), name, ...tpl}, ...templates]
    setTemplates(next); localStorage.setItem('templates', JSON.stringify(next))
  }
  function del(id){ const next = templates.filter(t=>t.id!==id); setTemplates(next); localStorage.setItem('templates', JSON.stringify(next)) }
  function apply(t){
    setClients(prev=> prev.map(c=> c.id!==client.id? c : {...c, series:[{id:crypto.randomUUID(), ...t}, ...(c.series||[])]}))
  }

  return (
    <div className="grid">
      <div className="card">
        <h3>Nouveau template</h3>
        <div className="grid" style={{gridTemplateColumns:'repeat(2,1fr)'}}>
          <label>Nom <input className="input" value={name} onChange={e=>setName(e.target.value)}/></label>
          <label>Culture
            <input list="veg" className="input" value={tpl.veg} onChange={e=>setTpl({...tpl, veg:e.target.value})}/>
            <datalist id="veg">{catalogue.map((v,i)=>(<option key={i} value={v.nom}/>))}</datalist>
          </label>
          <label>Variété <input className="input" value={tpl.variete} onChange={e=>setTpl({...tpl, variete:e.target.value})}/></label>
          <label>Lieu <select className="input" value={tpl.lieu} onChange={e=>setTpl({...tpl, lieu:e.target.value})}><option>Extérieur</option><option>Serre</option></select></label>
          <label>Début <input className="input" type="number" min="0" max="11" value={tpl.start} onChange={e=>setTpl({...tpl, start:+e.target.value})}/></label>
          <label>Fin <input className="input" type="number" min="0" max="11" value={tpl.end} onChange={e=>setTpl({...tpl, end:+e.target.value})}/></label>
          <label>Surface (m²) <input className="input" type="number" step="0.1" value={tpl.surface} onChange={e=>setTpl({...tpl, surface:+e.target.value})}/></label>
          <label>Prix (€) <input className="input" type="number" step="0.01" value={tpl.prix} onChange={e=>setTpl({...tpl, prix:+e.target.value})}/></label>
          <label>Esp. lignes (m) <input className="input" type="number" step="0.01" value={tpl.espL} onChange={e=>setTpl({...tpl, espL:+e.target.value})}/></label>
          <label>Esp. pieds (m) <input className="input" type="number" step="0.01" value={tpl.espP} onChange={e=>setTpl({...tpl, espP:+e.target.value})}/></label>
        </div>
        <button className="btn pri" onClick={save}>Enregistrer le template</button>
      </div>

      <div className="card">
        <h3>Templates enregistrés</h3>
        <div className="tablewrap">
          <table className="table">
            <thead><tr><th>Nom</th><th>Culture</th><th>Période</th><th>Esp.</th><th>Surface</th><th>Prix</th><th></th></tr></thead>
            <tbody>
              {templates.map(t=>(
                <tr key={t.id}><td>{t.name}</td><td>{t.veg}{t.variete?` (${t.variete})`:''}</td><td>{t.start}→{t.end}</td><td>{t.espL}×{t.espP}</td><td>{t.surface}</td><td>{t.prix}€</td>
                  <td><div className="flex"><button className="btn" onClick={()=>apply(t)}>Appliquer</button><button className="btn" onClick={()=>del(t.id)}>Suppr.</button></div></td>
                </tr>
              ))}
              {templates.length===0 && <tr><td colSpan="7" className="small">Aucun template pour l’instant.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
