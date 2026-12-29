import { ITEMS, canEquip, RECIPES, PROFESSIONS } from "../data/items.js";
import { addItem, removeItem, getStats, clamp, logEvent } from "./state.js";

export function addProfessionXp(player,id,amount){
  const p=player.profession[id];p.xp+=amount;
  while(p.xp>=30+(p.level-1)*15){p.xp-=30+(p.level-1)*15;p.level++;}
}
export function recipeStatus(player,recipe) {
  return {funds:player.gold>=(recipe.gold||0),level:player.profession[recipe.profession].level>=recipe.level,materials:Object.entries(recipe.ingredients).every(([id,n])=>(player.inventory[id]||0)>=n)};
}
export function craftItem(state,recipeId){
  if(state.battle?.status==="active")return {ok:false,message:"Fabrique equipamentos fora de combate."};
  const r=RECIPES.find(x=>x.id===recipeId);
  if(!r)return {ok:false,message:"Receita não encontrada."};
  const status=recipeStatus(state.player,r);
  if(!status.level||!status.materials)return {ok:false,message:"Materiais ou nível de profissão insuficientes."};
  if(!status.funds)return {ok:false,message:"Ouro insuficiente."};
  state.player.gold-=r.gold||0;
  for(const [id,n] of Object.entries(r.ingredients))removeItem(state.player,id,n);
  addItem(state.player,r.item,r.amount||1);addProfessionXp(state.player,r.profession,15);
  logEvent(state,"Fabricou "+(r.amount||1)+" × "+ITEMS[r.item].name+".","loot");
  return {ok:true,message:"Fabricado: "+ITEMS[r.item].name+"!"};
}
export function gatherResource(state,professionId){
  if(state.battle?.status==="active")return {ok:false,message:"Colete recursos fora de combate."};
  const p=PROFESSIONS[professionId];
  if(!p?.gather)return {ok:false,message:"Profissão sem ação de coleta."};
  const amount=1+Math.floor((state.player.profession[professionId].level-1)/2);
  addItem(state.player,p.gather,amount);addProfessionXp(state.player,professionId,10);
  logEvent(state,"Coletou "+amount+" × "+ITEMS[p.gather].name+".","loot");
  return {ok:true,message:"Coleta concluída: +"+amount+" "+ITEMS[p.gather].name+"."};
}
export function equipItem(state,id){
  if(state.battle?.status==="active")return {ok:false,message:"Troque equipamentos fora de combate."};
  const p=state.player,item=ITEMS[id];if(item?.type!=="equipment"||!p.inventory[id])return {ok:false,message:"Equipamento indisponível."};
  if(!canEquip(p,id))return {ok:false,message:"Equipamento incompatível com sua classe ou especialização."};
  const old=p.equipment[item.slot];removeItem(p,id,1);if(old)addItem(p,old,1);p.equipment[item.slot]=id;
  const stats=getStats(p);p.hp=clamp(p.hp,0,stats.hp);p.mana=clamp(p.mana,0,stats.mana);
  return {ok:true,message:item.name+" equipado."};
}
export function useConsumable(state,id){
  if(state.battle?.status==="active")return {ok:false,message:"Use a poção como ação durante o combate."};
  const p=state.player,item=ITEMS[id];if(item?.type!=="consumable"||!p.inventory[id])return {ok:false,message:"Consumível indisponível."};
  removeItem(p,id);p.hp=Math.min(getStats(p).hp,p.hp+item.heal);return {ok:true,message:"Vida restaurada."};
}
// Cada entrada da tabela tem uma rolagem independente. rng pode ser injetado para testes.
export function rollLoot(table,rng=Math.random){
  return table.flatMap(d=>rng()<d.chance?[{item:d.item,quantity:d.min+Math.floor(rng()*(d.max-d.min+1))}]:[]);
}

export function removeGear(state,slot){
 if(state.battle?.status==="active")return {ok:false,message:"Troque equipamentos fora de combate."};
 const p=state.player,id=p.equipment[slot];
 if(!id||ITEMS[id]?.slot!==slot)return {ok:false,message:"Espaço vazio."};
 p.equipment[slot]=null;
 addItem(p,id);
 const stats=getStats(p);
 p.hp=Math.min(p.hp,stats.hp);p.mana=Math.min(p.mana,stats.mana);
 return {ok:true,message:ITEMS[id].name+" voltou à bolsa."};
}
