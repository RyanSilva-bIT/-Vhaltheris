import {test} from "node:test";
import assert from "node:assert/strict";
import {RACES,CLASSES} from "../src/data/characters.js";
import {SKILLS} from "../src/data/skills.js";
import {ITEMS,RECIPES} from "../src/data/items.js";
import {PORTALS,ENEMIES} from "../src/data/world.js";
import {createCharacter, getStats, addItem, saveGame,loadGame} from "../src/engine/state.js";
import {advanceCampaign} from "../src/engine/adventure.js";
import {chooseRoom,continueRun,performAction,leaveBattle,portalStatus,enterPortal} from "../src/engine/combat.js";
import {craftItem,equipItem,gatherResource,rollLoot} from "../src/engine/economy.js";
import {learnSkill,setBranch} from "../src/engine/progression.js";

const newGame=()=>createCharacter({name:"Testador",raceId:"human",classId:"necromancer"});
function finishFight(state){
  for(let i=0;i<25&&state.battle.status==="active";i++) {
    const action=state.battle.enemyId==="guardian"&&state.battle.turn%3===0?"brace":["raise","curse","shadow","basic"].find(id=>!state.battle.wait[id]&&state.player.mana>=SKILLS[id].cost);
    assert.equal(performAction(state,action,()=>0).ok,true);
  }
  assert.equal(state.battle.status,"won");
}
test("dados de conteúdo não têm referências inválidas",()=>{
 for(const c of Object.values(CLASSES)){for(const s of [...c.skills,...c.unlock])assert.ok(SKILLS[s]);assert.ok(ITEMS[c.weapon]);}
 for(const p of PORTALS.filter(p=>!p.planned))assert.ok(ENEMIES[p.enemy]);
 for(const r of RECIPES){assert.ok(ITEMS[r.item]);for(const id of Object.keys(r.ingredients))assert.ok(ITEMS[id]);}
});
test("42 combinações de raça/classe geram personagens válidos",()=>{
 for(const raceId of Object.keys(RACES))for(const classId of Object.keys(CLASSES)){
  const state=createCharacter({name:"Aventureiro",raceId,classId});
  assert.equal(state.player.hp,getStats(state.player).hp);assert.ok(state.player.knownSkills.length>=4);
 }
});
test("campanha libera portal, vitória gera loot e permite aprender habilidades",()=>{
 const state=newGame();assert.equal(portalStatus(state,PORTALS[0]).ready,false);
 assert.equal(advanceCampaign(state).ok,true);finishFight(state);assert.equal(state.campaignStage,1);
 leaveBattle(state);assert.equal(enterPortal(state,"crypt").ok,true);
 for(const id of ["fight","path0","fight","answer0","boss"]){
   assert.ok(chooseRoom(state,id).ok);
   if(state.battle){finishFight(state);if(state.battle.after)assert.ok(continueRun(state).ok);}
 }
 assert.equal(state.campaignStage,2);
 assert.equal(state.player.level,2);assert.ok(state.player.inventory.grimoire>=1);
 assert.equal(learnSkill(state,"soulDrain").ok,true);assert.ok(state.player.knownSkills.includes("soulDrain"));
 assert.equal(setBranch(state,"sovereign").ok,true);
 addItem(state.player,"etherE",2);const old=state.player.inventory.etherE;
 assert.equal(setBranch(state,"ruin").ok,true);assert.equal(state.player.inventory.etherE||0,old-2);
});
test("craft consome materiais, equipa sem duplicar e coleta progride",()=>{
 const s=newGame();const before=s.player.inventory.iron;
 assert.equal(gatherResource(s,"mining").ok,true);assert.equal(s.player.inventory.iron,before+1);
 assert.equal(craftItem(s,"bladeRecipe").ok,false);
 addItem(s.player,"etherE",2);assert.equal(craftItem(s,"bladeRecipe").ok,true);assert.equal(s.player.inventory.etherBlade,1);
 assert.equal(equipItem(s,"etherBlade").ok,false);assert.equal(s.player.inventory.etherBlade,1);
 addItem(s.player,"etherStaff");assert.ok(equipItem(s,"etherStaff").ok);assert.equal(s.player.equipment.weapon,"etherStaff");assert.equal(s.player.inventory.etherStaff,undefined);
 assert.equal(s.player.inventory.staff,1);assert.ok(getStats(s.player).attack>14);
});
test("rolagem de loot usa probabilidades independentes e quantidade definida",()=>{
 const d=[{item:"etherE",chance:.5,min:1,max:2}];assert.deepEqual(rollLoot(d,()=>.8),[]);assert.deepEqual(rollLoot(d,()=>0),[{item:"etherE",quantity:1}]);
});
test("restrições de combate impedem equipar, craftar ou coletar",()=>{
 const s=newGame();advanceCampaign(s);assert.equal(gatherResource(s,"mining").ok,false);assert.equal(craftItem(s,"potionRecipe").ok,false);assert.equal(equipItem(s,"staff").ok,false);
});
test("save pode ser restaurado",()=>{
 const s=newGame(),memory=new Map(),storage={setItem:(key,value)=>memory.set(key,value),getItem:key=>memory.get(key)};
 saveGame(s,storage);assert.deepEqual(loadGame(storage),s);
});
