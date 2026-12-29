import {test} from "node:test";
import assert from "node:assert/strict";
import {createCharacter,addItem,getStats,loadGame,saveGame} from "../src/engine/state.js";
import {jewels,jewelRecipes,jewelLoot} from "../src/data/jewelry.js";
import {points} from "../src/data/balance.js";
import {ENEMIES} from "../src/data/world.js";
import {equipItem,removeGear,craftItem} from "../src/engine/economy.js";
import {beginCombat,performAction} from "../src/engine/combat.js";
import {inventoryView} from "../src/ui/views.js";
const game=()=>createCharacter({name:"Humanus",classId:"necromancer",raceId:"undead"});
function wear(s,id){addItem(s.player,id);assert.ok(equipItem(s,id).ok);}
test("Cada joia tem receita funcional ou drop disponível",()=>{
 for(const r of jewelRecipes){
  const s=game();Object.assign(s.player.inventory,r.ingredients);s.player.profession.smithing.level=r.level;
  assert.ok(craftItem(s,r.id).ok);assert.ok(equipItem(s,r.item).ok);
 }
 for(const [boss,drops] of Object.entries(jewelLoot))for(const drop of drops)assert.ok(ENEMIES[boss].loot.includes(drop));
 assert.equal(new Set([...jewelRecipes,...Object.values(jewelLoot).flat()].map(r=>r.item)).size,Object.keys(jewels).length);
});
test("Quatro posições, comparação, troca, remoção e limites",()=>{
 const s=game(),p=s.player,base=getStats(p);
 for(const id of ["ashRing","star","hawk","bear"])wear(s,id);
 const a=getStats(p);
 assert.equal(a.hp,base.hp+12);assert.equal(a.magic,base.magic+2);assert.equal(a.physical,2);
 assert.equal(a.crit,4);assert.equal(a.mana,base.mana+10);assert.equal(a.resist,2);
 assert.equal(points(p),0);
 addItem(p,"wolfRing");assert.match(inventoryView(s,{selectedItem:"wolfRing"}),/Dano mágico 3 → 1/);
 assert.ok(equipItem(s,"wolfRing").ok);assert.equal(p.inventory.ashRing,1);
 assert.equal(getStats(p).physical,4);assert.equal(getStats(p).magic,base.magic);
 p.hp=a.hp;p.mana=a.mana;removeGear(s,"neck");removeGear(s,"relic");
 assert.equal(p.hp,base.hp);assert.equal(p.mana,base.mana);
 wear(s,"mist");assert.equal(getStats(p).evade,3);assert.equal(getStats(p).crit,0);
});
test("Inteligência fortalece magia e invocação e não permite troca durante a luta",()=>{
 for(const skill of ["shadow","raise"]){
  const result=[false,true].map(use=>{
   const s=game();if(use)wear(s,"ashRing");
   beginCombat(s,"guardian");assert.ok(performAction(s,skill,()=>.5).ok);
   assert.ok(!removeGear(s,"accessory").ok);
   return s.battle.lastAction.damage;
  });assert.equal(result[1]-result[0],2);
 }
});
test("Save anterior conserva o anel e abre mais três espaços",()=>{
 const s=game();wear(s,"guardianRing");
 for(const k of ["neck","wrist","relic"])delete s.player.equipment[k];
 let raw;const mem={setItem:(k,v)=>raw=v,getItem:()=>raw};saveGame(s,mem);
 const t=loadGame(mem);assert.equal(t.player.equipment.accessory,"guardianRing");
 for(const k of ["neck","wrist","relic"]){
  assert.equal(t.player.equipment[k],null);assert.match(inventoryView(t,{slot:k}),/Ver receita/);
 }
});
