import {syncRangedWeapon} from "../engine/state.js";
import {initMixer,refresh} from "../audio/mixer.js";
import {RACES,CLASSES,BRANCHES} from "../data/characters.js";
import {ENEMIES} from "../data/world.js";
import {SKILLS} from "../data/skills.js";
import {patterns} from "../data/balance.js";
import {pathArts} from "../data/paths.js";
import {createCharacter} from "../engine/state.js";
import {beginCombat,performAction} from "../engine/combat.js";
import {battleView} from "../ui/battle.js";
import {play,toggle} from "./engine.js";
initMixer(true);
const $=id=>document.getElementById(id);
const hero=$("hero"),art=$("art"),foe=$("foe"),stage=$("stage");
const form=document.querySelector("form");
let busy=false;
const race=$("race");
for(const [key,r] of Object.entries(RACES))race.add(new Option(r.name,key));
race.add(new Option("Anão esqueleto","dwarfBones"));
for(const [id,c] of Object.entries(CLASSES))hero.add(new Option(c.name,id));
for(const [id,e] of Object.entries(ENEMIES))foe.add(new Option(e.name+" · "+patterns[id].name,id));
foe.value="guardian";
function list(){
 const cl=CLASSES[hero.value];
 art.replaceChildren();
 for(const id of [...cl.skills,...cl.unlock,...cl.branches.flatMap(k=>pathArts(k).map(s=>s.id))]){
  const s=SKILLS[id];
  art.add(new Option((s.branch?BRANCHES[s.branch].name+" · ":"")+s.name,id));
 }
 art.add(new Option("Defender","brace"));art.add(new Option("Poção de Vida","potion"));
 reset();
}
function reset(){
 const s=SKILLS[art.value];
 const state=createCharacter({name:"Viajante",raceId:race.value==="dwarfBones"?"dwarf":race.value,skeletal:race.value==="dwarfBones",classId:hero.value});
 const p=state.player;
 p.level=4;p.branch=s?.branch||null;syncRangedWeapon(p);p.knownSkills.push(...CLASSES[hero.value].unlock);
 beginCombat(state,foe.value);
 p.hp-=55;
 const b=state.battle;
 b.turn=patterns[foe.value].every;
 if(s?.silence||s?.breakSeal)b.curse=3;
 if(s?.ignite)b.dot={ticks:2,damage:8,name:SKILLS.cinder.name};
 if(s?.order||s?.petHeal||s?.petMana||s?.sacrifice){
  const summon=SKILLS[CLASSES[hero.value].skills.find(id=>SKILLS[id].summon)].summon;
  b.summon={...summon,maxHp:summon.hp,hp:24};
 }
 $("info").textContent=s?.description||(art.value==="brace"?"Reduz 80% do dano e recupera mana.":"Recupera até 50 PV.");
 stage.innerHTML=battleView(state);
 refresh();return state;
}
hero.onchange=list;
race.onchange=foe.onchange=art.onchange=reset;
stage.onclick=e=>{
 const id=e.target.closest("button")?.dataset.action;
 if(!busy&&id==="fxSpeed"){toggle(id);reset();}
};
form.onsubmit=async e=>{
 e.preventDefault();if(busy)return;
 const state=reset();
 const result=performAction(state,art.value);
 if(!result.ok){$("info").textContent=result.message;return;}
 busy=true;form.inert=true;
 try{await play(stage,state.battle,hero.value);}
 finally{busy=false;form.inert=false;reset();}
};
list();
