
import { createClient } from '@supabase/supabase-js'

export class DataSync {
  constructor({mode='none', supabaseUrl='', supabaseKey='', apiUrl=''}){
    this.mode = mode; this.supabaseUrl=supabaseUrl; this.supabaseKey=supabaseKey; this.apiUrl=apiUrl;
    if(mode==='supabase' && supabaseUrl && supabaseKey){
      this.sb = createClient(supabaseUrl, supabaseKey);
    }
  }
  async save(userId, payload){
    if(this.mode==='supabase' && this.sb){
      const { error } = await this.sb.from('jardin_clients').upsert({ user_id:userId, data: payload }, { onConflict: 'user_id' });
      if(error) throw error; return true;
    }
    if(this.mode==='api' && this.apiUrl){
      const r = await fetch(this.apiUrl+'/data/'+encodeURIComponent(userId), {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)});
      if(!r.ok) throw new Error('API error');
      return true;
    }
    // none: no-op
    return false;
  }
  async load(userId){
    if(this.mode==='supabase' && this.sb){
      const { data, error } = await this.sb.from('jardin_clients').select('data').eq('user_id', userId).maybeSingle();
      if(error) throw error; return data?.data || null;
    }
    if(this.mode==='api' && this.apiUrl){
      const r = await fetch(this.apiUrl+'/data/'+encodeURIComponent(userId));
      if(!r.ok) return null; return await r.json();
    }
    return null;
  }
}
