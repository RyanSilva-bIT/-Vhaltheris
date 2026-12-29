import {test} from "node:test";
import assert from "node:assert/strict";
import {sets,armorDrops,armorRecipes,armorItems} from "../src/data/armor.js";
import {createCharacter,addItem,getStats,saveGame,loadGame,fullRecovery} from "../src/engine/state.js";
import {craftItem,equipItem,removeGear,rollLoot} from "../src/engine/economy.js";
import {beginCombat,performAction} from "../src/engine/combat.js";
import {inventoryView,craftView,portalsView} from "../src/ui/views.js";
import {PORTALS} from "../src/data/world.js";
const game=()=>createCharacter({name:"Teste",raceId:"undead",classId:"necromancer"});
for(const [id,set] of Object.entries(sets)){
 const drops=armorDrops[set.enemy];
 test(id+" · cada chance é independente e a vitória entrega as peças",()=>{
  for(const d of drops){
   assert.equal(rollLoot([d],()=>d.chance).length,0);
   assert.equal(rollLoot([d],()=>d.chance-.001)[0].quantity,1);
  }
  const s=game();s.campaignStage=2;s.player.level=5;
  assert.ok(beginCombat(s,set.enemy,"portal",PORTALS.find(x=>x.enemy===set.enemy).id));
  s.battle.enemyHp=1;
  performAction(s,"basic",()=>0);
  for(const d of drops)assert.equal(s.player.inventory[d.item],1);
  assert.ok(s.report.drops.every(d=>!armorItems[d.item]?.forged));
 });
 test(id+" · forja sem saque, custo e melhoria estrita",()=>{
  for(const d of drops){
   const s=game(),p=s.player,r=armorRecipes.find(r=>r.item===d.item+"_forge");
   p.inventory={...r.ingredients};p.gold=r.gold-1;p.profession.smithing.level=r.level;
   assert.equal(craftItem(s,r.id).ok,false);
   p.gold++;
   assert.ok(craftItem(s,r.id).ok);
   assert.equal(p.gold,0);assert.deepEqual(p.inventory,{[r.item]:1});
   const a=armorItems[d.item].bonus,b=armorItems[r.item].bonus;
   for(const [k,v] of Object.entries(a))assert.ok(b[k]>=v);
   assert.notDeepEqual(a,b);
   assert.match(craftView(s,{selectedRecipe:r.id}),/Ao equipar/);
  }
 });
 test(id+" · combinar, reforçar, retirar e limitar vida",()=>{
  const s=game(),p=s.player;
  removeGear(s,"armor");
  const expected=getStats(p);
  function sum(b){for(const [k,v] of Object.entries(b)){
    expected[k]+=v;
    if(k==="spi"){expected.mana+=5*v;expected.resist+=v;}
    if(k==="int"){expected.magic+=v;expected.summonBonus+=v;}
  }}
  for(const [i,d] of drops.entries()){
   const key=d.item+(i?"_forge":"");
   addItem(p,key);assert.ok(equipItem(s,key).ok);sum(armorItems[key].bonus);
   sum(set.bonus[i+1]||{});assert.deepEqual(getStats(p),expected);
  }
  const key=drops[0].item+"_forge";
  addItem(p,key);equipItem(s,key);sum(armorItems[key].bonus);sum(set.complete);
  for(const [k,v] of Object.entries(armorItems[drops[0].item].bonus))sum({[k]:-v});
  assert.deepEqual(getStats(p),expected);
  assert.match(inventoryView(s,{}),/✓ 3 forjadas/);
  fullRecovery(p);s.battle={status:"active"};
  assert.equal(removeGear(s,"helmet").ok,false);
  s.battle=null;assert.ok(removeGear(s,"helmet").ok);
  assert.equal(p.hp,getStats(p).hp);assert.equal(p.inventory[key],1);
  assert.doesNotMatch(inventoryView(s,{}),/✓ 3 forjadas/);
 });
}
test("Save anterior mantém manto, espaços novos vazios e lista de saques",()=>{
 const s=game();delete s.player.equipment.helmet;delete s.player.equipment.boots;
 let raw;const storage={getItem:()=>raw,setItem:(k,v)=>raw=v};
 saveGame(s,storage);const t=loadGame(storage);
 assert.deepEqual(t.player.equipment,game().player.equipment);
 const html=portalsView(t);
 for(const item of Object.values(armorItems))if(!item.forged&&item.material==="cloth")assert.ok(html.includes(item.name));
});
