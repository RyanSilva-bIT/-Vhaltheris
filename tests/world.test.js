import {test} from "node:test";
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {createCharacter,loadGame,getStats,addItem} from "../src/engine/state.js";
import {setBranch} from "../src/engine/progression.js";
import {equipItem} from "../src/engine/economy.js";
import {CLASSES} from "../src/data/characters.js";
import {armorItems,personalLoot,fabric} from "../src/data/armor.js";
import {canEquip,RECIPES} from "../src/data/items.js";
import {ENEMIES} from "../src/data/world.js";
import {sceneId,imagePath} from "../src/ui/scenes.js";
const hero=classId=>createCharacter({name:"Humanus",raceId:"human",classId});
test("Mapa de 24 cenas, portais, caminhos e tronos",()=>{
 const ids=new Set("EDCBAS");
 for(const tab of ["campaign","skills","inventory","professions","craft","portals"])ids.add(sceneId({tab}));
 for(const id of ["crypt","abyss"]){
  for(const node of ["gate","fork","road","trial","seal"])for(let index=0;index<3;index++)
    ids.add(sceneId({tab:"battle",run:{id,node,index}}));
 }
 assert.equal(ids.size,24);
 for(const id of ids)assert.ok(existsSync(new URL("../"+imagePath(id),import.meta.url)),id);
});
test("Seis classes recebem e fabricam a categoria certa",()=>{
 for(const cl of Object.keys(CLASSES)){
  const p=hero(cl).player;
  for(const d of personalLoot(ENEMIES.guardian.loot,p).filter(d=>armorItems[d.item])){
   assert.equal(armorItems[d.item].material,fabric(p));
   assert.ok(canEquip(p,d.item));
  }
  assert.equal(RECIPES.filter(r=>armorItems[r.item]&&canEquip(p,r.item)).length,6);
 }
});
test("Placas voltam à bolsa ao entrar no ramo Berserker",()=>{
 const s=hero("warrior"),p=s.player;p.level=3;
 addItem(p,"sentinel_armor_plate");assert.ok(equipItem(s,"sentinel_armor_plate").ok);
 assert.ok(setBranch(s,"berserker").ok);assert.equal(p.equipment.armor,null);
 assert.equal(p.inventory.sentinel_armor_plate,1);assert.ok(!equipItem(s,"sentinel_armor_plate").ok);
 assert.ok(canEquip(p,"sentinel_armor_leather"));assert.ok(!canEquip(p,"sentinel_armor"));
});
test("Save de arqueiro da 0.5.4 migra equipamentos e estoque uma vez",()=>{
 const s=hero("archer");delete s.player.armorVersion;
 s.player.equipment.armor="sentinel_armor";addItem(s.player,"abyssal_helmet_forge",2);
 const p=loadGame({getItem:()=>JSON.stringify(s)}).player;
 assert.equal(p.equipment.armor,"sentinel_armor_leather");assert.equal(p.inventory.abyssal_helmet_forge_leather,2);
});
test("Passivas de combate e limite de crítico",()=>{
 const p=hero("necromancer").player;
 p.raceId="elf";assert.equal(getStats(p).crit,3);p.attributes.dex=20;assert.equal(getStats(p).crit,40);
 p.raceId="orc";const attack=getStats(p).attack;p.hp=2;assert.equal(getStats(p).attack,attack+3);
 p.raceId="dwarf";assert.equal(getStats(p).resist,2);
 p.raceId="abyssal";assert.equal(getStats(p).magic,3);
 p.raceId="undead";assert.equal(getStats(p).summonBonus,3);
});

test("Os fundos usam a raiz do jogo mesmo quando o CSS está em styles/",()=>{
 for(const base of ["https://ryansilva-bit.github.io/-Vhaltheris/","http://localhost:5500/"]){
  for(const id of ["city","forest","library","tavern","crypt4","E","S"]){
   const path=imagePath(id,base+"index.html");
   assert.equal(new URL(path,base+"styles/game.css").href,base+"assets/scenes/"+id+".webp");
  }
 }
});
