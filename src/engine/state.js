import {sets,setProgress} from "../data/armor.js";
import { rankAt,xpNeeded } from "../data/balance.js";
import { RACES, CLASSES, BRANCHES } from "../data/characters.js";
import { ITEMS, canEquip, PROFESSIONS } from "../data/items.js";

export const SAVE_KEY = "vhaltheris-v02";
export const SAVE_VERSION = 2;
export const clamp = (value,min,max) => Math.min(max,Math.max(min,value));
export function getStats(player) {
  const result = {...CLASSES[player.classId].stats};
  const add = bonus => {for(const [key,value] of Object.entries(bonus||{})) result[key]=(result[key]||0)+value;};
  add(RACES[player.raceId].bonus);
  add({hp:(player.level-1)*8,mana:(player.level-1)*4,attack:Math.floor((player.level-1)*1.5),defense:Math.floor((player.level-1)/2)});
  for(const id of Object.values(player.equipment)) if(canEquip(player,id))add(ITEMS[id].bonus);
  for(const id of Object.keys(sets))for(const tier of setProgress(player.equipment,id).tiers)if(tier.active)add(tier.bonus);
  add(BRANCHES[player.branch]?.name ? Object.fromEntries(Object.entries(BRANCHES[player.branch]).filter(([,v])=>typeof v==="number")) : {});
  const a=player.attributes||{};
  add({hp:6*(a.vit||0),mana:5*(a.spi||0),summonBonus:a.int||0});
  result.physical=a.str||0;
  result.magic=a.int||0;
  result.crit=Math.min(40,2*(a.dex||0));
  result.evade=Math.min(20,a.agi||0);
  result.resist=a.spi||0;
  return result;
}
export function createCharacter({name,raceId,classId}) {
  if(!name.trim() || name.trim().length>24 || !RACES[raceId] || !CLASSES[classId]) throw new Error("Escolha nome, raça e classe válidos.");
  const cl=CLASSES[classId];
  const player={name:name.trim(),raceId,classId,level:1,xp:0,gold:50,hp:0,mana:0,rank:"E",attributes:{},equipment:{shield:classId==="warrior"?"buckler":null,helmet:null,boots:null,weapon:cl.weapon,armor:"cloak",accessory:null},inventory:{potion:3,herb:2,wood:2,iron:2},knownSkills:[...cl.skills],mastery:{},branch:null,profession:Object.fromEntries(Object.keys(PROFESSIONS).map(id=>[id,{level:1,xp:0}]))};
  const stats=getStats(player);player.hp=stats.hp;player.mana=stats.mana;
  return {version:SAVE_VERSION,player,campaignStage:0,victories:{},battle:null,report:null,journal:[{text:"Você chegou a Veyr, na fronteira dos portais.",type:"story"}],tab:"campaign"};
}
export function addItem(player,id,quantity=1){if(!ITEMS[id] || quantity<=0)return;player.inventory[id]=(player.inventory[id]||0)+quantity;}
export function removeItem(player,id,quantity=1){if((player.inventory[id]||0)<quantity)return false;player.inventory[id]-=quantity;if(!player.inventory[id])delete player.inventory[id];return true;}
export function fullRecovery(player){const s=getStats(player);player.hp=s.hp;player.mana=s.mana;}
export function logEvent(state,text,type="story"){state.journal.unshift({text,type});state.journal=state.journal.slice(0,80);}
export function saveGame(state,storage=globalThis.localStorage){try{if(state)storage?.setItem(SAVE_KEY,JSON.stringify(state));}catch{}}
export function loadGame(storage=globalThis.localStorage){
  try{const s=JSON.parse(storage?.getItem(SAVE_KEY)||"null");if([1,SAVE_VERSION].includes(s?.version)&&s.player&&RACES[s.player.raceId]&&CLASSES[s.player.classId]){
    const p=s.player;
    p.rank=rankAt(p.level);
    p.attributes??={};
    p.equipment.helmet??=null;p.equipment.boots??=null;
    if(!("shield" in p.equipment))p.equipment.shield=p.classId==="warrior"?"buckler":null;
    for(const [slot,id] of Object.entries(p.equipment)){
      if(!id||canEquip(p,id))continue;
      addItem(p,id);
      const replacement=slot==="weapon"?CLASSES[p.classId].weapon:null;
      if(replacement)removeItem(p,replacement);
      p.equipment[slot]=replacement;
      logEvent(s,"Equipamento incompatível devolvido à bolsa. Confira seu inventário.","loot");
    }
    const max=getStats(p);p.hp=Math.min(p.hp,max.hp);p.mana=Math.min(p.mana,max.mana);
    if(s.version===1){
      while(p.xp>=xpNeeded(p.level)){p.xp-=xpNeeded(p.level);p.level++;}
      p.rank=rankAt(p.level);
      // A luta antiga não tem recargas. Guardar o original antes da migração.
      try{storage.setItem("vhaltheris-backup-02",storage.getItem(SAVE_KEY));}catch{}
      s.version=SAVE_VERSION;s.battle=null;s.report=null;s.tab="campaign";
      fullRecovery(p);
      logEvent(s,"Alpha 0.4 · Retorno a Veyr. Distribua os pontos em Habilidades.");
    }
    return s;
  }}catch{}return null;
}
export function clearGame(storage=globalThis.localStorage){try{storage?.removeItem(SAVE_KEY);}catch{}}
