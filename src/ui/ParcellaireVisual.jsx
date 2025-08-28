
import React from 'react'
import { uid } from './helpers'
import { RULES } from './aiRules'

export default function ParcellaireVisual({client, setClients}){
  const [rows,setRows] = React.useState(4)
  const [cols,setCols] = React.useState(6)
  const [year,setYear] = React.useState(new Date().getFullYear())
  const series = client.series||[]
  const parcels = client.parcels||[]

  function bedId(r,c){ return `R${r+1}C${c+1}` }
  function assign(bed, crop, seriesId){
    const fam = (RULES[crop]?.fam)||'Divers'
    const rec = {id:uid(), name:bed, year, crop, family:fam, seriesId: seriesId||null}
    setClients(prev=> prev.map(c=> c.id!==client.id? c : {...c, parcels:[rec, ...parcels]}))
  }
  function onDrop(e, bed){ try{ const obj = JSON.parse(e.dataTransfer.getData('text/plain')); if(obj?.crop){ assign(bed,obj.crop, obj.seriesId) } }catch{ const crop = e.dataTransfer.getData('text/plain'); if(crop) assign(bed,crop) } }
  function onDrag(e, crop, id){ e.dataTransfer.setData('text/plain', JSON.stringify({crop, seriesId:id})) }

  function warn(bed, fam){
    const hist = parcels.filter(x=>x.name===bed && x.family===fam).sort((a,b)=>b.year-a.year)
    if(hist.length===0) return null
    const diff = year - hist[0].year
    if(diff<3) return `Rotation ${fam}: ${diff} ans`
    return null
  }

  return (
    <div className="grid">
      <div className="card">
        <h3>Parcellaire (drag & drop)</h3>
        <div className="flex">
          <label>Année <input className="input" type="number" value={year} onChange={e=>setYear(+e.target.value)}/></label>
          <label>Rangées <input className="input" type="number" value={rows} onChange={e=>setRows(+e.target.value)}/></label>
          <label>Colonnes <input className="input" type="number" value={cols} onChange={e=>setCols(+e.target.value)}/></label>
        </div>
        <div style={{display:'grid',gridTemplateColumns:`repeat(${cols}, minmax(100px,1fr))`, gap:8, marginTop:12}}>
          {Array.from({length:rows}).map((_,r)=>(
            Array.from({length:cols}).map((_,c)=>{
              const id = bedId(r,c)
              const items = parcels.filter(p=>p.name===id && p.year===year)
              const fam = items[0]?.family
              const rot = fam? warn(id, fam) : null
              return (
                <div key={id} onDragOver={e=>e.preventDefault()} onDrop={e=>onDrop(e,id)} style={{border:'1px dashed var(--border)',borderRadius:10,padding:8,minHeight:80,background:'#0c1728'}}>
                  <div className="small"><b>{id}</b> {rot && <span style={{color:'#f59e0b'}}> — {rot}</span>}</div>
                  <div className="kit" style={{marginTop:6}}>
                    {items.map(it=>(<span key={it.id} className="chip">{it.crop}</span>))}
                  </div>
                </div>
              )
            })
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Séries à placer</h3>
        <div className="kit">
          {series.map(s=>(
            <div key={s.id} draggable onDragStart={e=>onDrag(e,s.veg,s.id)} className="chip" title="Glisser vers une planche">{s.veg}{s.variete?` (${s.variete})`:''}</div>
          ))}
          {series.length===0 && <p className="small">Aucune série (va dans 📊 pour en créer).</p>}
        </div>
      </div>
    </div>
  )
}
