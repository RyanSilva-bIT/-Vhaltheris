import {CLASSES} from "../data/characters.js";
import {sets,setProgress,slots} from "../data/armor.js";
import {ITEMS,canEquip} from "../data/items.js";
import {getStats} from "../engine/state.js";
import {itemIcon,bonuses,btn} from "./components.js";

function progress(p,id){
 const {count,forged,tiers}=setProgress(p.equipment,id);
 return `<div class="set-note"><strong>${sets[id].name} · ${count}/3</strong>
 <small>${forged} de 3 forjadas · As duas versões podem ser combinadas.</small>
 ${tiers.map(t=>`<div class="set-tier ${t.active?'lit':''}"><span>${t.active?'✓ ':''}${t.label}</span><div>${bonuses(t.bonus)}</div></div>`).join("")}</div>`;
}
export function compare(p,id){
 const item=ITEMS[id];
 if(!item?.slot)return "";
 const label=item.classId?"Exclusivo de "+CLASSES[item.classId].name:"Todas as classes";
 if(!canEquip(p,id))return '<p class="red">'+label+' · Incompatível</p>';
 const before=getStats(p),after=getStats({...p,equipment:{...p.equipment,[item.slot]:id}});
 const diff=Object.keys(after).filter(k=>after[k]!==before[k]).map(k=>{
  const label={attack:"Ataque",defense:"Defesa",hp:"PV",mana:"Mana"}[k]||k;
  return `<span class="${after[k]>before[k]?'green':'red'}">${label} ${before[k]} → ${after[k]}</span>`;
 });
 return `<p class="gold">${label}</p>${item.setId?progress(p,item.setId):""}<div class="gear-change"><small>Ao equipar no lugar de ${ITEMS[p.equipment[item.slot]]?.name||"espaço vazio"}</small>${diff.join("")||"Sem mudança nos atributos"}</div>`;
}
export function wardrobe(p,locked){
 const rows=Object.entries(slots).filter(([slot])=>slot!=="shield"||p.classId==="warrior").map(([slot,label])=>{
  const id=p.equipment[slot],item=ITEMS[id];
  return `<div class="equipped-item">${item?itemIcon(id):'<span class="empty-equip">+</span>'}
   <div><small>${label}</small><b>${item?.name||"Vazio"}</b>
   ${item?bonuses(item.bonus)+btn("Retirar","removeGear",slot,locked,"quiet"):""}</div></div>`;
 });
 return `<div class="equipped-grid">${rows.join("")}</div>`+Object.keys(sets).filter(id=>setProgress(p.equipment,id).count).map(id=>progress(p,id)).join("");
}
export function armorPreview(enemy){
 const drops=enemy.loot.filter(d=>ITEMS[d.item].setId);
 if(!drops.length)return "";
 return `<div class="set-note"><strong>${sets[ITEMS[drops[0].item].setId].name}</strong>
 <small>Chances independentes por vitória</small>${drops.map(d=>`<div class="set-tier"><span>${ITEMS[d.item].name}</span><b>${Math.round(d.chance*100)}%</b></div>`).join("")}</div>`;
}
