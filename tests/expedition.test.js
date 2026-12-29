import {test} from "node:test";
import assert from "node:assert/strict";
import {arsenal,weapons} from "../src/data/arsenal.js";
import {dungeons} from "../src/data/dungeons.js";
import {createCharacter,getStats,saveGame,loadGame,addItem} from "../src/engine/state.js";
import {enterPortal,chooseRoom,continueRun,leaveBattle,performAction} from "../src/engine/combat.js";
import {combatStats} from "../src/engine/expedition.js";
import {equipItem} from "../src/engine/economy.js";
import {battleView} from "../src/ui/battle.js";
import {inventoryView} from "../src/ui/views.js";
function game(classId="necromancer"){
 const s=createCharacter({classId,name:"Humanus",raceId:"undead"});
 s.campaignStage=2;s.player.level=5;return s;
}
function reload(s){
 let raw;const memory={setItem:(key,v)=>raw=v,getItem:()=>raw};
 saveGame(s,memory);return loadGame(memory);
}
test("Armas e escudos respeitam as seis classes e a mão secundária",()=>{
 for(const [cl,[base]] of Object.entries(arsenal)){
  const s=game(cl),p=s.player;
  assert.equal(p.equipment.weapon,base);
  for(const [id,item] of Object.entries(weapons)){
   addItem(p,id);const old=JSON.stringify(s);
   assert.equal(equipItem(s,id).ok,item.classId===cl&&!item.branch);
   if(item.classId!==cl){
    assert.equal(JSON.stringify(s),old);
    assert.match(inventoryView(s,{selectedItem:id}),/Classe incompatível/);
   }
  }
  if(cl==="warrior"){assert.equal(p.equipment.shield,"aegis");assert.equal(p.equipment.weapon,"etherBlade");}
 }
});
test("Save com espada no necromante devolve a arma uma vez",()=>{
 const s=game();s.player.equipment.weapon="etherBlade";delete s.player.equipment.shield;
 const p=reload(reload(s)).player;
 assert.equal(p.equipment.weapon,"staff");assert.equal(p.inventory.etherBlade,1);
});
for(const [id,d] of Object.entries(dungeons)){
 test(id+" · três caminhos, pacto, enigma, recarga do save e chefe",()=>{
  for(let i=0;i<3;i++)for(const talk of [true,false])for(const answer of ["answer0","answer1","answer2","avoid"]){
   let s=game();assert.ok(enterPortal(s,id).ok);
   const act=key=>{
    assert.doesNotMatch(battleView(s),/undefined|NaN/);
    assert.ok(chooseRoom(s,key).ok,key);
    s=reload(s);
   };
   const win=()=>{
    assert.doesNotMatch(battleView(s),/undefined|NaN/);
    s.battle.enemyHp=1;assert.ok(performAction(s,"basic",()=>0).ok);
    assert.equal(s.battle.status,"won");assert.doesNotMatch(battleView(s),/undefined|NaN/);
    if(s.battle.after){
     assert.equal(s.victories[id],undefined);assert.ok(continueRun(s).ok);
     assert.ok(!continueRun(s).ok);
    }
   };
   assert.ok(!chooseRoom(s,"boss").ok);
   if(talk){act("talk");act("peace");}else{act("fight");win();}
   const crystal=id==="crypt"?"etherE":"etherD",before=s.player.inventory[crystal]||0;
   act("path"+i);assert.equal(s.player.inventory[crystal]||0,before);assert.ok(!chooseRoom(s,"path"+i).ok);
   act("fight");assert.ok(!enterPortal(s,id).ok);
   const stats=getStats(s.player),modified=combatStats(stats,s.battle);
   assert.equal(modified.defense-stats.defense,[4,-3,0][i]);
   assert.equal(modified.attack-stats.attack,i===2?4:0);
   win();if(i===1)assert.ok(s.player.inventory[crystal]>=before+2);act(answer);act("boss");
   assert.equal(s.battle.effect?.defense||0,talk&&i===1?2:0);
   assert.equal(s.battle.effect?.attack||0,answer==="avoid"?0:answer==="answer"+d.correct?3:-2);
   win();assert.equal(s.victories[id],1);assert.ok(!s.run);
   assert.ok(!performAction(s,"basic").ok);assert.ok(!continueRun(s).ok);
  }
 });
}
test("Sair ou morrer encerra a visita e conserva o saque sem concluir",()=>{
 for(const retreat of [true,false]){
  const s=game();enterPortal(s,"crypt");chooseRoom(s,"fight");
  s.battle.enemyHp=1;performAction(s,"basic",()=>0);continueRun(s);
  if(retreat)leaveBattle(s);
  else{
   chooseRoom(s,"path0");chooseRoom(s,"fight");s.player.hp=1;
   performAction(s,"basic",()=>0);assert.equal(s.battle.status,"lost");
  }
  assert.ok(!s.run);assert.equal(s.player.inventory.bone,1);assert.ok(!s.victories.crypt);
 }
});
