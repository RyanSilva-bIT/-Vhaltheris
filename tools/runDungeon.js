import {variant,fabric} from "../src/data/armor.js";
// Uma rota completa de cada portal para cada classe, sem alterar PV dos oponentes.
import {createCharacter} from "../src/engine/state.js";
import {chooseRoom,continueRun,enterPortal,performAction} from "../src/engine/combat.js";
import {advanceCampaign} from "../src/engine/adventure.js";
import {arsenal} from "../src/data/arsenal.js";
import {patterns} from "../src/data/balance.js";
import {SKILLS} from "../src/data/skills.js";
import {CLASSES} from "../src/data/characters.js";
import {dungeons} from "../src/data/dungeons.js";
import assert from "node:assert/strict";
function fight(s){
 const b=s.battle,p=s.player;
 while(b.status==="active"&&b.turn<=45){
  const ready=p.knownSkills.filter(id=>!b.wait[id]&&p.mana>=SKILLS[id].cost);
  const find=kind=>ready.find(id=>id!=="basic"&&SKILLS[id].kind===kind);
  const heavy=b.turn%patterns[b.enemyId].every===0;
  const action=(heavy&&(find("stun")||find("guard")||"brace"))||
   (!b.summon?.hp&&find("summon"))||(!b.curse&&find("curse"))||
   (p.hp<50&&!b.wait.potion&&p.inventory.potion&&"potion")||
   find("drain")||find("stun")||find("damage")||"basic";
  assert.ok(performAction(s,action,()=>0.5).ok);
 }
 assert.equal(b.status,"won",p.classId+" · "+b.enemyId);
 return b.turn;
}
for(const cl of Object.keys(arsenal)){
 for(const id of ["crypt","abyss"]){
  const s=createCharacter({classId:cl,raceId:cl==="necromancer"?"undead":"human",name:"Teste"});
  const p=s.player;
  if(id==="crypt"){advanceCampaign(s);fight(s);}
  else{
   s.campaignStage=2;p.level=5;p.attributes.vit=8;
   p.knownSkills.push(...CLASSES[cl].unlock);
   p.equipment.weapon=arsenal[cl][2];p.equipment.armor=variant("etherArmor",fabric(p));
  }
  assert.ok(enterPortal(s,id).ok);
  let turns=0;
  for(const key of ["fight","path0","fight","answer"+dungeons[id].correct,"boss"]){
   assert.ok(chooseRoom(s,key).ok);
   if(s.battle){turns+=fight(s);if(s.battle.after)assert.ok(continueRun(s).ok);}
  }
  assert.equal(s.victories[id],1);
  console.log(cl,id,turns,"turnos");
 }
}
