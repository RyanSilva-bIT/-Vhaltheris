import {heroId} from "../data/assets.js";
import {slots,sets,setProgress} from "../data/armor.js";
import {attributes} from "../data/balance.js";
import {ITEMS,canEquip,RECIPES} from "../data/items.js";
import {CLASSES,RACES} from "../data/characters.js";
import {getStats} from "../engine/state.js";
import {compare,progress} from "./armor.js";
import {itemIcon,itemTile,bonuses,btn,esc,rarity,sprite,rankBadge} from "./components.js";

const positions=["helmet","neck","accessory","weapon","armor","wrist","boots","shield","relic"];
const marks={helmet:"♜",neck:"▽",accessory:"◯",weapon:"⚔",armor:"♖",wrist:"◈",boots:"♟",shield:"⬡",relic:"✧"};
function outfit(p,slot){
 return positions.map(k=>{
  const id=p.equipment[k],item=ITEMS[id],off=k==="shield"&&p.classId!=="warrior";
  if(off)return '<div class="engraving" aria-label="Escudo exclusivo do guerreiro" title="Escudo exclusivo do guerreiro">✥</div>';
  return `<button class="gear-cell" aria-pressed="${slot===k}" data-action="inspectSlot" data-id="${k}"
  style="--tone:${item?rarity(id).color:'#536275'}" title="${slots[k]} · ${item?.name||'Vazio'}">
  ${item?itemIcon(id):'<i>'+marks[k]+'</i>'}<small>${slots[k]}</small></button>`;
 }).join("");
}
function sheet(p,s){
 const cl=CLASSES[p.classId];
 return `<div class="figure">${sprite(heroId(p),cl.name)}<strong>${cl.name}</strong><small>${RACES[p.raceId].name}${p.skeletal?" esqueleto":""} · Nível ${p.level}</small></div>
 <div class="numbers"><div class="micro-heading">Atributos totais</div>
 ${Object.entries(attributes).map(([k,[name,help]])=>{
 const extra=s[k]-(p.attributes[k]||0);
 return `<div title="${help}"><span>${name}</span><b>${extra?'<em>+'+extra+'</em> ':''}${s[k]}</b></div>`;
 }).join("")}<small>Em verde, bônus já incluído.</small></div>`;
}
function detailView(p,id,worn,busy,slot){
 const item=ITEMS[id];
 if(!item){
  const recipe=RECIPES.find(r=>ITEMS[r.item].slot===slot&&canEquip(p,r.item));
  return `<div class="pad"><h3>${slots[slot]||'Bolsa'} · Vazio</h3><p>Nenhuma peça disponível na bolsa.</p>${recipe?btn("Ver receita de "+ITEMS[recipe.item].name,"openRecipe",recipe.id):""}</div>`;
 }
 const button=worn?btn("Retirar","removeGear",slot,busy,"secondary"):item.slot?
 btn(canEquip(p,id)?"Equipar":item.classId===p.classId&&item.slot==="weapon"?(item.branch?"Requer Caçador":"Caçador usa balestra"):"Classe incompatível","equip",id,busy||!canEquip(p,id)):
 item.heal?btn("Usar item","consume",id,busy):"";
 return `<div class="pad">
 <div class="detail-art" style="--rarity:${rarity(id).color}">${itemIcon(id)}</div>
 <div class="eyebrow" style="color:${rarity(id).color}">${rarity(id).name} · ${worn?"Equipado":"Bolsa × "+p.inventory[id]}</div>
 <h3>${item.name}</h3><div class="bonus-list">${bonuses(item.bonus)}${item.heal?bonuses({hp:item.heal}):''}</div>
 <p>${item.description}</p>${worn?"":compare(p,id)}${button}
 ${busy&&button?'<small>Disponível ao fim da batalha.</small>':""}</div>`;
}
export function dressing(state,ui){
 const p=state.player,s=getStats(p),slot=ui.slot,filter=ui.inventoryFilter||"all";
 const list=Object.entries(p.inventory).filter(([id,n])=>n>0&&(slot?ITEMS[id].slot===slot:
 filter==="all"||(filter==="jewel"?ITEMS[id].gem:ITEMS[id].type===filter)));
 const choice=list.find(([id])=>id===ui.selectedItem)?.[0];
 const worn=!!(!choice&&slot&&p.equipment[slot]);
 const id=worn?p.equipment[slot]:choice||list[0]?.[0];
 const filters={all:"Todos",equipment:"Equipamentos",jewel:"Acessórios",material:"Materiais",consumable:"Consumíveis"};
 return `<div class="dressing">
 <div class="dress-top"><h2>Equipamentos</h2><span>${esc(p.name)} &nbsp; ${rankBadge(p.rank)}</span></div>
 <div class="content-grid inventory-layout"><div class="rack">
 <section class="panel"><div class="fitting"><div class="slot-board">${outfit(p,slot)}</div>${sheet(p,s)}</div>
 <div class="combat-strip">${[["Ataque",s.attack],["Defesa",s.defense],["Dano mágico","+"+s.magic],["Crítico",s.crit+"%"],["Esquiva",s.evade+"%"]].map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join("")}</div></section>
 <section class="panel pad"><div class="panel-top"><h3>Bolsa${slot?" · "+slots[slot]:""}</h3><span class="muted">${list.length} tipos</span></div>
 <div class="filters">${Object.entries(filters).map(([k,v])=>btn(v,"filterInventory",k,false,"filter "+(!slot&&filter===k?"active":""))).join("")}</div>
 <div class="inventory-grid">${list.map(([key,n])=>itemTile(key,n,id===key)).join("")||'<small class="muted">Nenhum item nesta seleção.</small>'}</div></section>
 ${Object.keys(sets).filter(k=>setProgress(p.equipment,k).count).map(k=>progress(p,k)).join("")}</div>
 <section class="panel item-detail">${detailView(p,id,worn,state.battle?.status==="active",slot)}</section></div></div>`;
}
