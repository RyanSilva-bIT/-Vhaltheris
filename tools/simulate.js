import {variant,fabric} from "../src/data/armor.js";
import {arsenal} from "../src/data/arsenal.js";
import {createCharacter} from "../src/engine/state.js";
import {beginCombat,performAction} from "../src/engine/combat.js";
import {CLASSES,RACES} from "../src/data/characters.js";
import {SKILLS} from "../src/data/skills.js";
import {patterns} from "../src/data/balance.js";
// Mesma sequência inicial para cada par de estratégias.
function fight(classId,raceId,enemy,level,gear,smart,seed){
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const s=createCharacter({name:"Teste",classId,raceId}),p=s.player,c=CLASSES[classId];
 p.level=level;
 if(level>=2){
  p.branch=c.branches[0];p.attributes.vit=(level-1)*2;
  p.knownSkills.push(...c.unlock.filter(k=>SKILLS[k].unlockLevel<=level));
 }
 if(gear){p.equipment.weapon=arsenal[p.classId][2];p.equipment.armor=variant("etherArmor",fabric(p));}
 beginCombat(s,enemy);
 const b=s.battle;
 while(b.status==="active"&&b.turn<=60){
  const ready=p.knownSkills.filter(id=>!b.wait[id]&&p.mana>=SKILLS[id].cost);
  const find=kind=>ready.find(id=>id!=="basic"&&SKILLS[id].kind===kind);
  const heavy=b.turn%patterns[enemy].every===0;
  let action=find("damage")||"basic";
  if(smart)action=(heavy&&(find("stun")||find("guard")||"brace"))||
   (!b.summon?.hp&&find("summon"))||(!b.curse&&find("curse"))||
   (p.hp<55&&!b.wait.potion&&p.inventory.potion&&"potion")||
   find("drain")||find("stun")||ready.find(id=>SKILLS[id].unlockLevel&&SKILLS[id].kind==="damage")||action;
  if(!performAction(s,action,rng).ok)throw Error(action);
 }
 return Number(b.status==="won");
}
console.log("enemy,level,gear,class,repeat_pct,tactical_pct");
for(const [enemy,level,gear] of [["guardian",1,false],["overseer",3,false],["overseer",5,false],["overseer",5,true]]){
 for(const cl of Object.keys(CLASSES)){
  const rates=[false,true].map(smart=>{
   let wins=0;
   for(const race of Object.keys(RACES))for(let i=0;i<30;i++)wins+=fight(cl,race,enemy,level,gear,smart,i*1234567);
   return Math.round(100*wins/180);
  });
  console.log([enemy,level,gear,cl,...rates].join(","));
 }
}
