
const DEFAULT_ICONS = {
  'Tomate':'🍅','Poivron':'🫑','Piment':'🌶️','Aubergine':'🍆','Courgette':'🥒','Concombre':'🥒','Maïs':'🌽',
  'Carotte':'🥕','Betterave':'🫐','Pomme de terre':'🥔','Oignon':'🧅','Ail':'🧄','Poireau':'🧅',
  'Laitue / Salade':'🥬','Épinard':'🥬','Blette / Bette':'🥬','Chou-fleur':'🥦','Brocoli':'🥦',
  'Melon':'🍈','Pastèque':'🍉','Basilic':'🌿','Menthe':'🌿','Thym':'🌿','Romarin':'🌿','Coriandre':'🌿'
};

export function getCustomIcons(){
  try{ return JSON.parse(localStorage.getItem('customIcons')||'{}'); }catch{return {}}
}
export function setCustomIcon(name, dataUrl){
  const map = getCustomIcons(); map[name]=dataUrl; localStorage.setItem('customIcons', JSON.stringify(map));
}
export function resetCustomIcons(){
  localStorage.removeItem('customIcons');
}

export function iconFor(name){
  const custom = getCustomIcons()[name];
  if(custom) return {type:'img', value:custom};
  const emoji = DEFAULT_ICONS[name] || '🌱';
  return {type:'emoji', value:emoji};
}
