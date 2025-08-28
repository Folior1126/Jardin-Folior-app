
import React from 'react'
import { uid } from './helpers'

export default function Parcellaire({client, setClients}){
  const parcels = client.parcels||[]
  const [name,setName] = React.useState('Planche A1')
  const [year,setYear] = React.useState(new Date().getFullYear())
  const [crop,setCrop] = React.useState('Tomate')
  const [family,setFamily] = React.useState('Solanacées')

  function add(){
    const rec = {id:uid(), name, year, crop, family}
    setClients(prev=> prev.map(c=> c.id!==client.id? c : {...c, parcels:[rec, ...parcels]}))
  }
  function remove(id){ setClients(prev=> prev.map(c=> c.id!==client.id? c : {...c, parcels: parcels.filter(p=>p.id!==id)})) }

  function lastYearsWarning(p){
    const hist = parcels.filter(x=>x.name===p.name && x.family===p.family && x.id!==p.id).sort((a,b)=>b.year-a.year)
    if(hist.length===0) return null
    const diff = p.year - hist[0].year
    if(diff<3) return `Rotation courte (${diff} ans)`
    return null
  }

  return (
    <div className="grid">
      <div className="card">
        <h3>Parcellaire & rotation (liste)</h3>
        <div className="tablewrap" style={{marginTop:8}}>
          <table className="table">
            <thead><tr><th>Planche</th><th>Année</th><th>Culture</th><th>Famille</th><th>Alerte</th><th></th></tr></thead>
            <tbody>
              {parcels.map(p=>(
                <tr key={p.id}>
                  <td>{p.name}</td><td>{p.year}</td><td>{p.crop}</td><td>{p.family}</td>
                  <td className="small">{lastYearsWarning(p)||''}</td>
                  <td><button className="btn" onClick={()=>remove(p.id)}>Suppr.</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3>Placer une culture</h3>
        <div className="grid" style={{gridTemplateColumns:'repeat(2,1fr)'}}>
          <label>Planche <input className="input" value={name} onChange={e=>setName(e.target.value)}/></label>
          <label>Année <input className="input" type="number" value={year} onChange={e=>setYear(+e.target.value)}/></label>
          <label>Culture <input className="input" value={crop} onChange={e=>setCrop(e.target.value)}/></label>
          <label>Famille <input className="input" value={family} onChange={e=>setFamily(e.target.value)}/></label>
        </div>
        <button className="btn pri" onClick={add}>Ajouter</button>
      </div>
    </div>
  )
}
