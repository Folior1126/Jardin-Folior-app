
import React from 'react'
import { createClient } from '@supabase/supabase-js'

export default function AuthPanel({settings, setSettings}){
  const [email,setEmail] = React.useState('')
  const [status,setStatus] = React.useState('')
  const sb = React.useMemo(()=>{
    const {supabaseUrl, supabaseKey} = settings.sync||{}
    if(supabaseUrl && supabaseKey) return createClient(supabaseUrl, supabaseKey)
    return null
  },[settings.sync?.supabaseUrl, settings.sync?.supabaseKey])

  async function sendMagic(){
    if(!sb){ alert('Configure Supabase dans ⚙️ Synchronisation'); return }
    setStatus('Envoi du lien...')
    const { error } = await sb.auth.signInWithOtp({ email, options:{ emailRedirectTo: window.location.origin } })
    setStatus(error? ('Erreur: '+error.message) : 'Lien envoyé, vérifie ta boîte mail.')
  }
  async function getUser(){
    if(!sb) return
    const { data } = await sb.auth.getUser()
    if(data?.user){
      setSettings({...settings, sync:{...settings.sync, mode:'supabase', userId:data.user.id}})
      setStatus('Connecté ✔️ ('+data.user.email+')')
    }else{
      setStatus('Non connecté')
    }
  }
  React.useEffect(()=>{ getUser() },[sb])

  return (
    <div className="card">
      <h3>Multi-utilisateur (Connexion Supabase)</h3>
      <div className="grid" style={{gridTemplateColumns:'repeat(2,1fr)'}}>
        <label>Email <input className="input" value={email} onChange={e=>setEmail(e.target.value)} placeholder="votre@email.fr"/></label>
        <div style={{display:'flex',alignItems:'end'}}>
          <button className="btn pri" onClick={sendMagic}>Recevoir un lien de connexion</button>
        </div>
        <div className="small" style={{gridColumn:'1/-1'}}>{status}</div>
      </div>
      <p className="small">Après connexion, **Sync ↥/↧** utilisera automatiquement votre **userId**.</p>
    </div>
  )
}
