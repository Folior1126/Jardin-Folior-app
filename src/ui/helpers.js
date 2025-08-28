import React from 'react'

export const MONTHS = ["Jan","Fév","Mars","Avr","Mai","Juin","Juil","Août","Sept","Oct","Nov","Déc"];
export const M_FULL = {"Janvier":0,"Février":1,"Mars":2,"Avril":3,"Mai":4,"Juin":5,"Juillet":6,"Août":7,"Septembre":8,"Octobre":9,"Novembre":10,"Décembre":11};
export function clampMonth(m){ while(m<0) m+=12; while(m>11) m-=12; return m; }
export function spanFrom(list, offset=0){
  const idxs = (list||[]).map(x=>M_FULL[x]).map(i=>clampMonth(i+offset)).sort((a,b)=>a-b);
  if(idxs.length===0) return null;
  return {start: idxs[0], end: idxs[idxs.length-1]};
}
export function useLocal(key, initial){
  const [v,setV] = React.useState(()=>{try{const x=localStorage.getItem(key);return x?JSON.parse(x):initial}catch{return initial}});
  React.useEffect(()=>{localStorage.setItem(key, JSON.stringify(v))},[key,v]);
  return [v,setV];
}
export function uid(){return crypto.randomUUID()}
export function downloadJSON(filename, data){
  const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); URL.revokeObjectURL(a.href);
}
