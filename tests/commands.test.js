import {test} from "node:test";
import assert from "node:assert/strict";
import {execute} from "../src/engine/commands.js";
import {createCharacter,loadGame,saveGame} from "../src/engine/state.js";
import {RACES,CLASSES} from "../src/data/characters.js";
test("Comandos desconhecidos e ações repetidas não alteram o jogo",()=>{
 const s=createCharacter({name:"Ryan",raceId:"undead",classId:"rogue"});
 assert.ok(execute(s,{action:"campaign"}).ok);
 const cmd={action:"cast",id:"basic",turn:s.battle.turn};
 assert.ok(execute(s,cmd,()=>.8).ok);
 const snapshot=structuredClone(s);
 for(const c of [cmd,{action:"constructor"},null,{action:"cast",id:"basic"}]){
  assert.equal(execute(s,c).ok,false);
  assert.deepEqual(s,snapshot);
 }
});
test("42 personagens podem iniciar, salvar e retomar o combate",()=>{
 for(const raceId in RACES)for(const classId in CLASSES){
  const s=createCharacter({name:"Teste",raceId,classId});
  execute(s,{action:"campaign"});
  const data=new Map(),store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  saveGame(s,store);
  const copy=loadGame(store);
  assert.deepEqual(copy.battle,s.battle);
  assert.ok(execute(copy,{action:"cast",id:"basic",turn:copy.battle.turn}).ok);
 }
});
