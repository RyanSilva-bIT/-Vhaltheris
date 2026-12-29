import {edition,version} from "../edition.js";
import {sets,setProgress,fabric,variant,armorItems} from "../data/armor.js";
import { attributes,rankAt,xpNeeded } from "../data/balance.js";
import { RACES, CLASSES, BRANCHES } from "../data/characters.js";
import {crossbows} from "../data/arsenal.js";
import { ITEMS, canEquip, PROFESSIONS } from "../data/items.js";

export const SAVE_KEY = edition.save;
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
  const a={};
  for(const key of Object.keys(attributes)){
    a[key]=(player.attributes?.[key]||0)+(result[key]||0);
    result[key]=a[key];
  }
  add({hp:6*(a.vit||0),mana:5*(a.spi||0),summonBonus:a.int||0});
  result.physical=a.str||0;
  result.magic=a.int||0;
  result.crit=Math.min(40,2*(a.dex||0)+(player.classId==="rogue"?8:0));
  result.evade=Math.min(20,a.agi||0);
  result.resist=a.spi||0;
  switch(player.raceId){
    case "elf":result.crit=Math.min(40,result.crit+3);break;
    case "dwarf":result.resist+=2;break;
    case "undead":result.summonBonus+=2;break;
    case "abyssal":result.magic+=2;break;
    case "orc":if(player.hp>0&&player.hp*2<result.hp)result.attack+=3;break;
  }
  return result;
}
export function createCharacter({name,raceId,classId,skeletal=false}) {
  if(!name.trim() || name.trim().length>24 || !RACES[raceId] || !CLASSES[classId]) throw new Error("Escolha nome, raça e classe válidos.");
  const cl=CLASSES[classId];
  const player={skeletal:raceId==="dwarf"&&!!skeletal,armorVersion:1,name:name.trim(),raceId,classId,level:1,xp:0,gold:50,hp:0,mana:0,rank:"E",attributes:{},equipment:{shield:classId==="warrior"?"buckler":null,helmet:null,boots:null,weapon:cl.weapon,armor:variant("cloak",fabric({classId})),accessory:null,neck:null,wrist:null,relic:null},inventory:{potion:3,herb:2,wood:2,iron:2},knownSkills:[...cl.skills],mastery:{},branch:null,profession:Object.fromEntries(Object.keys(PROFESSIONS).map(id=>[id,{level:1,xp:0}]))};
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
    for(const slot of ["neck","wrist","relic"])p.equipment[slot]??=null;
    p.equipment.helmet??=null;p.equipment.boots??=null;
    if(!p.armorVersion){
      const convert=id=>armorItems[id]||id==="cloak"||id==="etherArmor"?variant(id,fabric(p)):id;
      for(const [slot,id] of Object.entries(p.equipment))p.equipment[slot]=convert(id);
      for(const [id,n] of Object.entries(p.inventory)){
       if(id!==convert(id)){addItem(p,convert(id),n);delete p.inventory[id];}
      }
      p.armorVersion=1;
    }
    if(p.classId==="archer"&&p.branch==="hunter"&&!p.crossbowVersion)syncRangedWeapon(p);
    if(!("shield" in p.equipment))p.equipment.shield=p.classId==="warrior"?"buckler":null;
    for(const [slot,id] of Object.entries(p.equipment)){
      if(!id||canEquip(p,id))continue;
      addItem(p,id);
      const replacement=slot==="weapon"?(p.branch==="hunter"?"crossbow":CLASSES[p.classId].weapon):null;
      if(replacement)removeItem(p,replacement);
      p.equipment[slot]=replacement;
      logEvent(s,"Equipamento incompatível devolvido à bolsa. Confira seu inventário.","loot");
    }
    const max=getStats(p);p.hp=Math.min(p.hp,max.hp);p.mana=Math.min(p.mana,max.mana);
    if(s.version===1){
      while(p.xp>=xpNeeded(p.level)){p.xp-=xpNeeded(p.level);p.level++;}
      p.rank=rankAt(p.level);
      // A luta antiga não tem recargas. Guardar o original antes da migração.
      try{storage.setItem(edition.backup,storage.getItem(SAVE_KEY));}catch{}
      s.version=SAVE_VERSION;s.battle=null;s.report=null;s.tab="campaign";
      fullRecovery(p);
      logEvent(s,"Alpha 0.4 · Retorno a Veyr. Distribua os pontos em Habilidades.");
    }
    return s;
  }}catch{}return null;
}
export function clearGame(storage=globalThis.localStorage){try{storage?.removeItem(SAVE_KEY);}catch{}}

export function syncRangedWeapon(p){
 if(p.classId!=="archer")return;
 const hunting=p.branch==="hunter", current=p.equipment.weapon;
 if(hunting&&!p.crossbowVersion){
  if(current!=="crossbow"&&!p.inventory.crossbow)addItem(p,"crossbow");
  p.crossbowVersion=1;
 }
 if(current&&canEquip(p,current))return;
 if(current)addItem(p,current);
 const choices=hunting?crossbows:["etherBow","bow"];
 const next=choices.find(id=>p.inventory[id]>0);
 if(next)removeItem(p,next);
 p.equipment.weapon=next||null;
}
