import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {RACES,CLASSES} from "../src/data/characters.js";
import {heroId,ASSETS} from "../src/data/assets.js";
import {createCharacter,loadGame} from "../src/engine/state.js";
import {beginCombat} from "../src/engine/combat.js";
import {renderCreation} from "../src/ui/creation.js";
import {shell} from "../src/ui/components.js";
import {inventoryView} from "../src/ui/views.js";
import {battleView} from "../src/ui/battle.js";

test("Todas as raças e classes têm arquivos WebP distintos e transparentes",()=>{
 const seen=new Set();
 for(const raceId in RACES)for(const classId in CLASSES){
  const file=ASSETS.sprites[heroId({raceId,classId})];
  const data=readFileSync(new URL("../"+file,import.meta.url));
  assert.equal(data.toString("ascii",8,12),"WEBP");
  assert.ok(data.includes("ALPH")||data.includes("VP8L"),file);
  seen.add(data.toString("base64"));
 }
 assert.equal(seen.size,42);
});
for(const raceId in RACES)test(RACES[raceId].name+" · criação, save, ficha, inventário, iniciativa e arena",()=>{
 for(const classId in CLASSES){
  const draft={name:"Humanus",raceId,classId},pic=ASSETS.sprites[heroId(draft)];
  const view=renderCreation(draft);
  assert.ok(view.split('class="hero-preview"')[1].includes(pic));
  for(const id in CLASSES)assert.ok(view.includes(ASSETS.sprites[heroId({raceId,classId:id})]));
  for(const id in RACES)assert.ok(view.includes(ASSETS.sprites[heroId({raceId:id,classId})]));
  const s=loadGame({getItem:()=>JSON.stringify(createCharacter(draft))});
  assert.ok(shell(s,"").includes(pic));assert.ok(inventoryView(s,{}).includes(pic));
  beginCombat(s,"scout");
  const arena=battleView(s);
  assert.equal(arena.split(pic).length,3);
  assert.ok(arena.includes(ASSETS.sprites.skeleton));
 }
});

test("Anão esqueleto · seis aparências opcionais, mesma raça e mesmos atributos",()=>{
 for(const classId in CLASSES){
  const opt={name:"Teste",raceId:"dwarf",classId};
  const normal=createCharacter(opt),s=createCharacter({...opt,skeletal:true});
  const filename=ASSETS.sprites[heroId(s.player)];
  const bytes=readFileSync(new URL("../"+filename,import.meta.url));
  assert.ok(bytes.includes("ALPH")||bytes.includes("VP8L"));
  assert.notEqual(filename,ASSETS.sprites[heroId(normal.player)]);
  assert.deepEqual({...s.player,skeletal:false},normal.player);
  assert.doesNotMatch(renderCreation(s.player),/dwarfBones|dwarf-skin|Anão esqueleto|data-action="skin"/);assert.ok(inventoryView(s,{}).includes(filename));
  beginCombat(s,"guardian");assert.ok(battleView(s).includes(filename));
 }
});

import {pathsView} from "../src/ui/paths.js";
test("Prévia e troca de ramo em todas as raças",()=>{
 for(const raceId in RACES)for(const classId in CLASSES){
  const s=createCharacter({name:"Humanus",raceId,classId});
  const p=s.player,base=heroId(p),preview=pathsView(s);
  p.level=5;
  beginCombat(s,"scout");
  for(const branch of CLASSES[classId].branches){
   p.branch=branch;
   const pic=ASSETS.sprites[heroId(p)];
   assert.equal(pic,"assets/heroes/"+raceId+"/"+branch+".webp");
   assert.ok(readFileSync(new URL("../"+pic,import.meta.url)).length>1000);
   for(const view of [preview,shell(s,""),inventoryView(s,{}),battleView(s)])assert.ok(view.includes(pic),pic);
  }
  p.branch=null;
  assert.equal(heroId(p),base);
 }
});
