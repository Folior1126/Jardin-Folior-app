
export const RULES = {
  'Tomate': { fam:'Solanacées', spacing:{ext:{row:0.9, plant:0.6}, serre:{row:0.7, plant:0.5}}, feeder:'heavy', price:0.9, trayCells:84, seedPerCell:1, germ:0.9 },
  'Poivron': { fam:'Solanacées', spacing:{ext:{row:0.6, plant:0.4}, serre:{row:0.5, plant:0.35}}, feeder:'heavy', price:0.8, trayCells:84, seedPerCell:1, germ:0.9 },
  'Courgette': { fam:'Cucurbitacées', spacing:{ext:{row:1.2, plant:1.2}, serre:{row:1.0, plant:1.0}}, feeder:'heavy', price:0.9, trayCells:40, seedPerCell:1, germ:0.9 },
  'Laitue / Salade': { fam:'Astéracées', spacing:{ext:{row:0.30, plant:0.30}, serre:{row:0.25, plant:0.25}}, feeder:'medium', price:0.35, trayCells:150, seedPerCell:1, germ:0.95 },
  'Épinard': { fam:'Chénopodiacées', spacing:{ext:{row:0.30, plant:0.10}, serre:{row:0.25, plant:0.08}}, feeder:'light', price:0.05, trayCells:200, seedPerCell:1, germ:0.9 },
  'Carotte': { fam:'Apiacées', spacing:{ext:{row:0.25, plant:0.05}, serre:{row:0.20, plant:0.04}}, feeder:'light', price:0.02, trayCells:0, seedPerCell:1, germ:0.8 },
  'Oignon': { fam:'Alliacées', spacing:{ext:{row:0.30, plant:0.08}, serre:{row:0.25, plant:0.06}}, feeder:'light', price:0.08, trayCells:200, seedPerCell:1, germ:0.9 },
  'Poireau': { fam:'Alliacées', spacing:{ext:{row:0.30, plant:0.10}, serre:{row:0.25, plant:0.08}}, feeder:'heavy', price:0.25, trayCells:200, seedPerCell:1, germ:0.9 },
  'Brocoli': { fam:'Brassicacées', spacing:{ext:{row:0.60, plant:0.50}, serre:{row:0.50, plant:0.45}}, feeder:'heavy', price:0.7, trayCells:84, seedPerCell:1, germ:0.9 },
  'Basilic': { fam:'Lamiacées', spacing:{ext:{row:0.40, plant:0.30}, serre:{row:0.35, plant:0.25}}, feeder:'medium', price:0.4, trayCells:150, seedPerCell:1, germ:0.95 }
};

export function recommend(vegName, lieu='ext', climate='tempere'){
  const r = RULES[vegName];
  const base = { row:0.5, plant:0.4, feeder:'medium', price:0.5, fam:'Divers', trayCells:104, seedPerCell:1, germ:0.9, monthOffset:0 };
  if(!r){ return base; }
  const s = (lieu==='serre' ? r.spacing.serre : r.spacing.ext);
  let monthOffset = 0;
  if(climate==='mediterraneen') monthOffset = -1;
  if(climate==='montagne') monthOffset = +1;
  return { row:s.row, plant:s.plant, feeder:r.feeder, price:r.price, fam:r.fam, trayCells:r.trayCells, seedPerCell:r.seedPerCell, germ:r.germ, monthOffset };
}
