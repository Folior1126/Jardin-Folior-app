
import React from 'react'
import QRCode from 'qrcode'
import jsQR from 'jsqr'
import { uid } from './helpers'

export default function Labels({client, setClients}){
  const series = client.series||[]
  const [seriesId,setSeriesId] = React.useState(series[0]?.id||'')
  const s = series.find(x=>x.id===seriesId)
  const [preview,setPreview] = React.useState([])
  const [date,setDate] = React.useState(()=> new Date().toISOString().slice(0,10))

  async function generate(){
    if(!s) return
    const nb = Math.max(0, Math.floor(s.surface/(s.espL*s.espP)))
    const trays = Math.max(1, Math.ceil(nb / 104))
    const out = []
    for(let i=1;i<=trays;i++){
      const payload = {type:'tray', clientId:client.id, seriesId:s.id, idx:i, total:trays, date}
      const text = JSON.stringify(payload)
      const url = await QRCode.toDataURL(text, {margin:1, scale:4})
      out.push({i, url, text})
    }
    setPreview(out)
  }

  function printLabels(){
    const html = `
      <html><head><title>Étiquettes</title></head><body style="font-family:Arial">
        ${preview.map(p => `
          <div style="border:1px solid #ccc; padding:8px; display:inline-block; margin:6px">
            <div><b>${s.veg}${s.variete?` (${s.variete})`:''}</b></div>
            <div>${date} — ${p.i}/${preview.length}</div>
            <img src="${p.url}" style="width:128px;height:128px"/>
          </div>
        `).join('')}
        <script>window.onload=()=>window.print()</script>
      </body></html>`
    const w = window.open('', '_blank'); w.document.write(html); w.document.close();
  }

  // Scanner
  const videoRef = React.useRef(null)
  const [scanning,setScanning] = React.useState(false)
  React.useEffect(()=>{
    let stream; let raf;
    async function start(){
      try{
        stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})
        videoRef.current.srcObject = stream; await videoRef.current.play()
        const canvas = document.createElement('canvas'); const ctx = canvas.getContext('2d')
        const loop = () => {
          if(!videoRef.current) return;
          const vw = videoRef.current.videoWidth, vh = videoRef.current.videoHeight
          if(vw && vh){
            canvas.width = vw; canvas.height=vh; ctx.drawImage(videoRef.current,0,0); 
            const img = ctx.getImageData(0,0,vw,vh); const code = jsQR(img.data, vw, vh)
            if(code){ handleScan(code.data) }
          }
          raf = requestAnimationFrame(loop)
        }
        loop()
      }catch(e){ console.error(e); setScanning(false) }
    }
    if(scanning) start()
    return ()=>{ cancelAnimationFrame(raf); if(stream) stream.getTracks().forEach(t=>t.stop()) }
  },[scanning])

  function handleScan(data){
    try{
      const obj = JSON.parse(data)
      if(obj.type==='tray' && obj.seriesId){
        // Mark semis task as done for this series if exists
        const tasks = client.tasks||[]
        const task = tasks.find(t=> t.type==='semis' && t.seriesId===obj.seriesId )
        // Fallback: mark first semis of the series
        const task2 = tasks.find(t=> t.type==='semis' && t.seriesId===(s?.id||'') )
        const toMark = task || task2
        if(toMark){
          const nextTasks = tasks.map(t=> t.id===toMark.id ? {...t, status:'done'} : t)
          setClients(prev=> prev.map(c=> c.id!==client.id? c : {...c, tasks: nextTasks}))
          alert('Tâche de semis validée ✔️')
        }else{
          alert('QR lu ✔️ (aucune tâche de semis trouvée)')
        }
        setScanning(false)
      }
    }catch(e){/* ignore */}
  }

  return (
    <div className="grid">
      <div className="card">
        <h3>Étiquettes de caisses (QR)</h3>
        <div className="grid" style={{gridTemplateColumns:'repeat(3,1fr)'}}>
          <label>Série
            <select className="input" value={seriesId} onChange={e=>setSeriesId(e.target.value)}>
              {series.map(x=>(<option key={x.id} value={x.id}>{x.veg}{x.variete?` (${x.variete})`:''}</option>))}
            </select>
          </label>
          <label>Date semis <input className="input" type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
          <div style={{display:'flex',alignItems:'end'}}>
            <button className="btn pri" onClick={generate}>Générer</button>
          </div>
        </div>
        <div className="kit" style={{marginTop:10}}>
          {preview.map(p=>(<img key={p.i} src={p.url} style={{width:120,height:120,border:'1px solid var(--border)',borderRadius:8}}/>))}
        </div>
        {preview.length>0 && <button className="btn" onClick={printLabels}>Imprimer</button>}
      </div>

      <div className="card">
        <h3>Scanner QR (valider semis)</h3>
        {!scanning && <button className="btn pri" onClick={()=>setScanning(true)}>Démarrer</button>}
        {scanning && <button className="btn" onClick={()=>setScanning(false)}>Arrêter</button>}
        <div style={{marginTop:8}}>
          <video ref={videoRef} style={{width:'100%',maxWidth:480,border:'1px solid var(--border)',borderRadius:10}} playsInline muted/>
        </div>
        <p className="small">Le scan marque la première tâche **Semis** de la série comme “Réalisée”.</p>
      </div>
    </div>
  )
}
