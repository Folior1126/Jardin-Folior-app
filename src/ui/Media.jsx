
import React from 'react'
import { uid } from './helpers'

export default function Media({client, setClients}){
  const media = client.media||[]
  const series = client.series||[]
  const [txt,setTxt] = React.useState('')
  const [seriesId,setSeriesId] = React.useState(series[0]?.id||null)

  function addNote(){
    if(!txt.trim()) return
    const m = {id:uid(), type:'note', date:new Date().toISOString(), text:txt, seriesId}
    setClients(prev=> prev.map(c=> c.id!==client.id? c : {...c, media:[m, ...media]}))
    setTxt('')
  }
  function addPhoto(e){
    const f = e.target.files?.[0]; if(!f) return
    const fr = new FileReader()
    fr.onload = () => {
      const m = {id:uid(), type:'photo', date:new Date().toISOString(), data: fr.result, seriesId}
      setClients(prev=> prev.map(c=> c.id!==client.id? c : {...c, media:[m, ...media]}))
    }
    fr.readAsDataURL(f)
  }
  function remove(id){ setClients(prev=> prev.map(c=> c.id!==client.id? c : {...c, media: media.filter(m=>m.id!==id)})) }

  // Harvest logging
  const harvests = client.harvests||[]
  const [veg,setVeg] = React.useState('Tomate')
  const [qty,setQty] = React.useState(5)
  function addHarvest(){
    const h = {id:uid(), date:new Date().toISOString(), veg, qty:+qty, seriesId}
    setClients(prev=> prev.map(c=> c.id!==client.id? c : {...c, harvests:[h, ...harvests]}))
  }

  return (
    <div className="grid">
      <div className="card">
        <h3>Notes & photos</h3>
        <div className="grid" style={{gridTemplateColumns:'2fr 1fr'}}>
          <textarea className="input" value={txt} onChange={e=>setTxt(e.target.value)} placeholder="Note liée à une série, une tâche ou un emplacement..."/>
          <div className="grid">
            <label>Série liée
              <select className="input" value={seriesId||''} onChange={e=>setSeriesId(e.target.value||null)}>
                <option value="">— (aucune) —</option>
                {series.map(s=><option key={s.id} value={s.id}>{s.veg}{s.variete?` (${s.variete})`:''}</option>)}
              </select>
            </label>
            <button className="btn pri" onClick={addNote}>Ajouter la note</button>
            <label className="btn">Ajouter une photo<input type="file" accept="image/*" onChange={addPhoto} style={{display:'none'}}/></label>
          </div>
        </div>
        <div className="gallery" style={{marginTop:10}}>
          {media.map(m=> m.type==='photo'
            ? <div key={m.id} className="imgcard"><img src={m.data}/><div className="small" style={{padding:6}}>{new Date(m.date).toLocaleString()} {m.seriesId?'· lié à série':''} <button className="btn" onClick={()=>remove(m.id)}>Suppr.</button></div></div>
            : <div key={m.id} className="card" style={{padding:10}}><div className="small">{new Date(m.date).toLocaleString()} {m.seriesId?'· lié à série':''}</div><div style={{marginTop:6}}>{m.text}</div><button className="btn" onClick={()=>remove(m.id)}>Suppr.</button></div>
          )}
          {media.length===0 && <p className="small">Aucun média pour l’instant.</p>}
        </div>
      </div>

      <div className="card">
        <h3>Saisie de récolte</h3>
        <div className="grid" style={{gridTemplateColumns:'repeat(2,1fr)'}}>
          <label>Série (optionnel)
            <select className="input" value={seriesId||''} onChange={e=>setSeriesId(e.target.value||null)}>
              <option value="">— (aucune) —</option>
              {series.map(s=><option key={s.id} value={s.id}>{s.veg}{s.variete?` (${s.variete})`:''}</option>)}
            </select>
          </label>
          <label>Culture <input className="input" value={veg} onChange={e=>setVeg(e.target.value)}/></label>
          <label>Quantité (kg) <input className="input" type="number" step="0.1" value={qty} onChange={e=>setQty(+e.target.value)}/></label>
        </div>
        <button className="btn pri" onClick={addHarvest}>Ajouter</button>
      </div>
    </div>
  )
}
