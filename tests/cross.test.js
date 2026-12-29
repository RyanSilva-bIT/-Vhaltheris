import {test} from "node:test";
import assert from "node:assert/strict";
import {createCharacter,loadGame} from "../src/engine/state.js";
import {setBranch} from "../src/engine/progression.js";
import {equipItem,craftItem,removeGear} from "../src/engine/economy.js";
import {beginCombat,performAction} from "../src/engine/combat.js";
import {ENEMIES} from "../src/data/world.js";
function game(){
 const s=createCharacter({name:"Humanus",raceId:"abyssal",classId:"archer"});
 s.player.level=5; Object.assign(s.player.inventory,{wood:20,iron:20,core:4,etherE:20});
 return s;
}
test("Balestras, receita e retorno ao arco",()=>{
 const s=game(),p=s.player;
 assert.ok(ENEMIES.overseer.loot.some(d=>d.item==="watchCrossbow"&&d.chance===.14));
 assert.ok(setBranch(s,"hunter").ok);assert.equal(p.equipment.weapon,"crossbow");
 assert.equal(p.inventory.bow,1);assert.ok(!equipItem(s,"bow").ok);
 assert.ok(craftItem(s,"etherCrossbowRecipe").ok);assert.ok(equipItem(s,"etherCrossbow").ok);
 assert.ok(setBranch(s,"ranger").ok);assert.equal(p.equipment.weapon,"bow");
 assert.ok(!equipItem(s,"etherCrossbow").ok);
 assert.ok(setBranch(s,"hunter").ok);assert.equal(p.equipment.weapon,"etherCrossbow");assert.equal(p.inventory.crossbow,1);
});
test("Caçador antigo preserva arco e não duplica a balestra",()=>{
 let s=game();s.player.branch="hunter";s.player.equipment.weapon="etherBow";
 for(let n=0;n<2;n++)s=loadGame({getItem:()=>JSON.stringify(s)});
 assert.equal(s.player.inventory.etherBow,1);assert.equal(s.player.equipment.weapon,"crossbow");assert.ok(!s.player.inventory.crossbow);
});
test("Ruptura consome a marca e interrompe o Eclipse",()=>{
 const s=game();setBranch(s,"hunter");beginCombat(s,"overseer");s.battle.turn=2;
 assert.ok(performAction(s,"mark",()=>.7).ok);assert.equal(s.battle.boltMark,3);
 const hp=s.player.hp;assert.ok(performAction(s,"killshot",()=>.7).ok);
 assert.equal(s.battle.boltMark,0);assert.equal(s.player.hp,hp);assert.ok(s.battle.enemyHp>0);
});
test("Sem arma não se gasta mana nem turno",()=>{
 const s=game();setBranch(s,"hunter");removeGear(s,"weapon");beginCombat(s,"overseer");
 const mana=s.player.mana;assert.ok(!performAction(s,"mark").ok);assert.equal(s.player.mana,mana);assert.equal(s.battle.turn,1);
});
