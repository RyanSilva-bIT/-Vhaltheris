import { RACES, CLASSES, BRANCHES } from "../data/characters.js";
import { ITEMS, PROFESSIONS } from "../data/items.js";

export const SAVE_KEY = "vhaltheris-v02";
export const SAVE_VERSION = 1;
export const clamp = (value,min,max) => Math.min(max,Math.max(min,value));
export function getStats(player) {
  const result = {...CLASSES[player.classId].stats};
  const add = bonus => {for(const [key,value] of Object.entries(bonus||{})) result[key]=(result[key]||0)+value;};
  add(RACES[player.raceId].bonus);
  add({hp:(player.level-1)*12,mana:(player.level-1)*8,attack:(player.level-1)*3,defense:Math.floor((player.level-1)/2)});
  for(const id of Object.values(player.equipment)) add(ITEMS[id]?.bonus);
  add(BRANCHES[player.branch]?.name ? Object.fromEntries(Object.entries(BRANCHES[player.branch]).filter(([,v])=>typeof v==="number")) : {});
  return result;
}
export function createCharacter({name,raceId,classId}) {
  if(!name.trim() || name.trim().length>24 || !RACES[raceId] || !CLASSES[classId]) throw new Error("Escolha nome, raça e classe válidos.");
  const cl=CLASSES[classId];
  const player={name:name.trim(),raceId,classId,level:1,xp:0,gold:50,hp:0,mana:0,rank:"E",equipment:{weapon:cl.weapon,armor:"cloak",accessory:null},inventory:{potion:3,herb:2,wood:2,iron:2},knownSkills:[...cl.skills],mastery:{},branch:null,profession:Object.fromEntries(Object.keys(PROFESSIONS).map(id=>[id,{level:1,xp:0}]))};
  const stats=getStats(player);player.hp=stats.hp;player.mana=stats.mana;
  return {version:SAVE_VERSION,player,campaignStage:0,victories:{},battle:null,report:null,journal:[{text:"Você chegou a Veyr, na fronteira dos portais.",type:"story"}],tab:"campaign"};
}
export function addItem(player,id,quantity=1){if(!ITEMS[id] || quantity<=0)return;player.inventory[id]=(player.inventory[id]||0)+quantity;}
export function removeItem(player,id,quantity=1){if((player.inventory[id]||0)<quantity)return false;player.inventory[id]-=quantity;if(!player.inventory[id])delete player.inventory[id];return true;}
export function fullRecovery(player){const s=getStats(player);player.hp=s.hp;player.mana=s.mana;}
export function logEvent(state,text,type="story"){state.journal.unshift({text,type});state.journal=state.journal.slice(0,80);}
export function saveGame(state,storage=globalThis.localStorage){try{if(state)storage?.setItem(SAVE_KEY,JSON.stringify(state));}catch{}}
export function loadGame(storage=globalThis.localStorage){
  try{const s=JSON.parse(storage?.getItem(SAVE_KEY)||"null");if(s?.version===SAVE_VERSION&&s.player&&RACES[s.player.raceId]&&CLASSES[s.player.classId])return s;}catch{}return null;
}
export function clearGame(storage=globalThis.localStorage){try{storage?.removeItem(SAVE_KEY);}catch{}}
