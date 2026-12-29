import {canEquip} from "../data/items.js";
import {addItem,syncRangedWeapon} from "./state.js";
import {xpNeeded,rankAt} from "../data/balance.js";
import { CLASSES } from "../data/characters.js";
import { SKILLS } from "../data/skills.js";
import { getStats, removeItem, fullRecovery, logEvent } from "./state.js";

export {xpNeeded};
export function awardXp(player,amount) {
  player.xp+=amount;const levels=[];
  while(player.xp>=xpNeeded(player.level)){player.xp-=xpNeeded(player.level);player.level++;levels.push(player.level);}
  player.rank=rankAt(player.level);
  if(levels.length)fullRecovery(player);
  return levels;
}
export function skillStatus(player,skillId) {
  if(player.knownSkills.includes(skillId))return {known:true,ready:false,reason:"Habilidade conhecida"};
  const skill=SKILLS[skillId];
  if(skill?.branch){
    const active=skill.branch===player.branch;
    const known=active&&(player.level>=skill.unlockLevel);
    return {known,ready:false,reason:known?"Técnica exclusiva ativa":active?"Libera automaticamente no nível "+skill.unlockLevel:"Requer outra ramificação"};
  }
  if(!CLASSES[player.classId].unlock.includes(skillId))return {known:false,ready:false,reason:"Outra classe"};
  const levelOk=player.level>=skill.unlockLevel;
  const bookOk=(player.inventory.grimoire||0)>=1;
  return {known:false,ready:levelOk&&bookOk,reason:!levelOk?"Requer nível "+skill.unlockLevel:!bookOk?"Requer 1 Fragmento de Grimório":"Pronta para aprender"};
}
export function learnSkill(state,skillId) {
  if(state.battle?.status==="active")return {ok:false,message:"Aprenda habilidades fora de combate."};
  if(!skillStatus(state.player,skillId).ready)return {ok:false,message:"Os requisitos ainda não foram cumpridos."};
  removeItem(state.player,"grimoire",1);state.player.knownSkills.push(skillId);
  logEvent(state,"Aprendeu "+SKILLS[skillId].name+".","skill");
  return {ok:true,message:"Nova habilidade aprendida: "+SKILLS[skillId].name+"."};
}
export function setBranch(state,id) {
  const p=state.player;
  if(state.battle?.status==="active")return {ok:false,message:"Altere sua build fora de combate."};
  if(p.level<2)return {ok:false,message:"Especializações desbloqueiam no nível 2."};
  if(!CLASSES[p.classId].branches.includes(id))return {ok:false,message:"Especialização incompatível."};
  if(p.branch===id)return {ok:false,message:"Esta especialização já está ativa."};
  if(p.branch&&!removeItem(p,"etherE",2))return {ok:false,message:"Você precisa de 2 cristais de Éter E."};
  p.branch=id;
  syncRangedWeapon(p);
  for(const [slot,item] of Object.entries(p.equipment)){
    if(item&&!canEquip(p,item)){addItem(p,item);p.equipment[slot]=null;logEvent(state,"Peça incompatível devolvida à bolsa.","loot");}
  }
  fullRecovery(p);logEvent(state,"Especialização alterada.","skill");return {ok:true,message:"Especialização configurada."};
}
